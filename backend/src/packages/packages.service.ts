import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Package } from './entities/package.entity';
import { PackageOrder } from './entities/package-order.entity';
import { Shop } from '../shops/entities/shop.entity';

@Injectable()
export class PackagesService {
  constructor(
    @InjectRepository(Package) private packageRepo: Repository<Package>,
    @InjectRepository(PackageOrder) private orderRepo: Repository<PackageOrder>,
    @InjectRepository(Shop) private shopRepo: Repository<Shop>,
  ) {}

  // ==================== ฝั่ง Super Admin ====================
  findAll() {
    return this.packageRepo.find({
      relations: { shops: true },
      order: { price_monthly: 'ASC', id: 'ASC' },
    });
  }

  async create(body: Partial<Package>) {
    const exists = await this.packageRepo.findOneBy({ name: body.name });
    if (exists) throw new BadRequestException('ชื่อแพ็คเกจนี้มีอยู่ในระบบแล้ว');
    const pkg = this.packageRepo.create(body);
    return this.packageRepo.save(pkg);
  }

  async update(id: number, body: Partial<Package>) {
    const pkg = await this.packageRepo.findOneBy({ id });
    if (!pkg) throw new NotFoundException('ไม่พบแพ็คเกจนี้');

    Object.assign(pkg, body);
    const savedPkg = await this.packageRepo.save(pkg);

    if (body.duration_days !== undefined) {
      const newDuration = Number(savedPkg.duration_days || 30);
      const shops = await this.shopRepo.find({
        where: { package_id: id },
      });

      const newExp = new Date();
      newExp.setDate(newExp.getDate() + newDuration);

      for (const shop of shops) {
        shop.package_expired_at = newExp;
      }

      if (shops.length > 0) {
        await this.shopRepo.save(shops);
      }
    }

    return savedPkg;
  }

  async remove(id: number) {
    const pkg = await this.packageRepo.findOneBy({ id });
    if (!pkg) throw new NotFoundException('ไม่พบแพ็คเกจนี้');
    return this.packageRepo.remove(pkg);
  }

  // ดึงรายการคำขออัปเกรดทั้งหมดให้ Super Admin ตรวจสอบ
  findAllOrders(status?: string) {
    return this.orderRepo.find({
      where: status ? { status: status as any } : {},
      relations: { shop: true, package: true },
      order: { id: 'DESC' },
    });
  }

  // ดึงข้อมูล Charge จาก Omise API (กรณีไม่ได้ส่ง charge object เข้ามาใน approveOrder)
  private async fetchOmiseChargeById(chargeId: string): Promise<any | null> {
    const secretKey = process.env.OMISE_SECRET_KEY;
    if (!secretKey || !chargeId) return null;

    try {
      const auth = Buffer.from(`${secretKey}:`).toString('base64');
      const res = await fetch(`https://api.omise.co/charges/${chargeId}`, {
        headers: { Authorization: `Basic ${auth}` },
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  // อนุมัติคำขอ (รองรับทั้ง Super Admin กดอนุมัติ และ Omise บันทึกยอดสุทธิจริง)
  async approveOrder(orderId: number, omiseCharge?: any) {
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: { package: true, shop: true },
    });
    if (!order) throw new NotFoundException('ไม่พบรายการคำสั่งซื้อนี้');
    if (order.status === 'approved') {
      return order; // คืนค่าเดิมทันทีหาก Webhook กับ Polling ยิงชนกัน
    }

    const shop = await this.shopRepo.findOneBy({ id: order.shop_id });
    if (!shop) throw new NotFoundException('ไม่พบร้านค้านี้');

    const durationDays = Number(order.package?.duration_days || 30);
    const now = new Date();
    let baseDate = now;

    // หากต่ออายุแพ็คเกจเดิมที่ยังไม่หมดอายุ ให้บวกวันเพิ่มจากวันหมดอายุเดิม
    if (
      shop.package_id === order.package_id &&
      shop.package_expired_at &&
      new Date(shop.package_expired_at) > now
    ) {
      baseDate = new Date(shop.package_expired_at);
    }

    const newExpiredAt = new Date(baseDate);
    newExpiredAt.setDate(newExpiredAt.getDate() + durationDays);

    shop.package_id = order.package_id;
    shop.package_expired_at = newExpiredAt;
    await this.shopRepo.save(shop);

    // ตรวจสอบว่าเป็นรายการจาก Omise หรือโอนแนบสลิป
    let charge = omiseCharge;
    if (!charge && order.admin_note?.startsWith('omise:')) {
      const chargeId = order.admin_note.replace('omise:', '').trim();
      charge = await this.fetchOmiseChargeById(chargeId);
    }

    if (charge) {
      const grossBaht = Number(order.amount || 0);
      const feeSatang = Number(charge.fee || 0) + Number(charge.fee_vat || 0);
      const feeBaht = Number((feeSatang / 100).toFixed(2));
      const netBaht =
        charge.net !== undefined && charge.net !== null
          ? Number((Number(charge.net) / 100).toFixed(2))
          : Number(Math.max(0, grossBaht - feeBaht).toFixed(2));

      order.payment_channel =
        charge.source?.type === 'promptpay' ? 'promptpay' : 'card';
      order.fee_amount = feeBaht;
      order.net_amount = netBaht;
    } else if (order.slip_url) {
      order.payment_channel = 'transfer';
      order.fee_amount = 0;
      order.net_amount = Number(order.amount || 0);
    }

    order.status = 'approved';
    order.admin_note = null;
    return this.orderRepo.save(order);
  }

  // ปฏิเสธคำขอ
  async rejectOrder(orderId: number, adminNote?: string) {
    const order = await this.orderRepo.findOneBy({ id: orderId });
    if (!order) throw new NotFoundException('ไม่พบรายการคำสั่งซื้อนี้');
    if (order.status !== 'pending') {
      throw new BadRequestException('ไม่สามารถเปลี่ยนสถานะรายการที่ดำเนินการแล้วได้');
    }

    order.status = 'rejected';
    order.admin_note = adminNote || 'หลักฐานการโอนเงินไม่ถูกต้อง';
    return this.orderRepo.save(order);
  }

  // ==================== ฝั่งร้านค้า (Shop Admin) ====================
  findActivePackages() {
    return this.packageRepo.find({
      where: { is_active: true },
      order: { price_monthly: 'ASC', id: 'ASC' },
    });
  }

  findOrdersByShop(shopId: number) {
    return this.orderRepo.find({
      where: { shop_id: shopId },
      relations: { package: true },
      order: { id: 'DESC' },
    });
  }

  // สร้างออเดอร์แบบแนบสลิป
  async createOrder(
    shopId: number,
    packageId: number,
    amount: number,
    slipUrl: string,
  ) {
    const pendingExists = await this.orderRepo.findOne({
      where: { shop_id: shopId, status: 'pending' },
    });
    if (pendingExists) {
      throw new BadRequestException('คุณมีรายการแจ้งชำระเงินที่รอตรวจสอบอยู่แล้ว');
    }

    const pkg = await this.packageRepo.findOneBy({ id: packageId });
    if (!pkg || !pkg.is_active) {
      throw new NotFoundException('ไม่พบแพ็คเกจที่เลือกหรือแพ็คเกจปิดใช้งานอยู่');
    }

    const order = this.orderRepo.create({
      shop_id: shopId,
      package_id: packageId,
      amount,
      payment_channel: 'transfer',
      slip_url: slipUrl,
      status: 'pending',
    });

    return this.orderRepo.save(order);
  }

  // สร้างออเดอร์ชำระเงินอัตโนมัติผ่าน Omise (PromptPay QR / บัตรเครดิต)
  async createOmiseOrder(
    shopId: number,
    packageId: number,
    amount: number,
    channel?: 'promptpay' | 'card',
  ) {
    const pkg = await this.packageRepo.findOneBy({ id: packageId });
    if (!pkg || !pkg.is_active) {
      throw new NotFoundException('ไม่พบแพ็คเกจที่เลือกหรือแพ็คเกจปิดใช้งานอยู่');
    }

    // ยกเลิกรายการ Omise เก่าที่ยังค้างชำระของร้านนี้ เพื่อสร้าง QR/ตัดบัตรใหม่ได้ทันที
    const oldPending = await this.orderRepo.find({
      where: { shop_id: shopId, status: 'pending' },
    });
    for (const item of oldPending) {
      if (!item.slip_url) {
        item.status = 'rejected';
        item.admin_note = 'ยกเลิกรายการที่ยังไม่ชำระเงิน';
        await this.orderRepo.save(item);
      }
    }

    const order = this.orderRepo.create({
      shop_id: shopId,
      package_id: packageId,
      amount,
      payment_channel: channel || null,
      slip_url: null,
      status: 'pending',
    });

    return this.orderRepo.save(order);
  }

  async attachOmiseCharge(orderId: number, chargeId: string) {
    const order = await this.orderRepo.findOneBy({ id: orderId });
    if (!order) throw new NotFoundException('ไม่พบรายการคำสั่งซื้อ');
    order.admin_note = `omise:${chargeId}`;
    return this.orderRepo.save(order);
  }

  async findOrderById(orderId: number, shopId: number) {
    const order = await this.orderRepo.findOne({
      where: { id: orderId, shop_id: shopId },
      relations: { package: true },
    });
    if (!order) throw new NotFoundException('ไม่พบรายการคำสั่งซื้อ');
    return order;
  }
}