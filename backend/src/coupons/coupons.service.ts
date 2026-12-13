import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Coupon } from './entities/coupon.entity';

@Injectable()
export class CouponsService {
  constructor(
    @InjectRepository(Coupon)
    private couponRepo: Repository<Coupon>,
  ) {}

  findAllByShop(shopId: number) {
    return this.couponRepo.find({
      where: { shop_id: shopId },
      order: { id: 'DESC' },
    });
  }

  async create(shopId: number, data: Partial<Coupon>) {
    const cleanCode = (data.code || '').trim().toUpperCase();
    if (!cleanCode) {
      throw new BadRequestException('กรุณาระบุโค้ดส่วนลด');
    }

    // เช็กโค้ดซ้ำภายในร้านเดียวกัน
    const existing = await this.couponRepo.findOneBy({
      shop_id: shopId,
      code: cleanCode,
    });
    if (existing) {
      throw new BadRequestException(`โค้ด "${cleanCode}" มีอยู่ในร้านแล้ว`);
    }

    const coupon = this.couponRepo.create({
      shop_id: shopId,
      code: cleanCode,
      discount_type: data.discount_type === 'percent' ? 'percent' : 'baht',
      discount_value: Number(data.discount_value) || 0,
      expired_at: data.expired_at,
      usage_limit: Number(data.usage_limit) || 1,
      used_count: 0,
      is_active: data.is_active ?? true,
    });
    return this.couponRepo.save(coupon);
  }

  async update(shopId: number, id: number, data: Partial<Coupon>) {
    const coupon = await this.couponRepo.findOneBy({ id, shop_id: shopId });
    if (!coupon) throw new NotFoundException('ไม่พบคูปองนี้');

    if (data.code !== undefined) {
      const cleanCode = data.code.trim().toUpperCase();
      if (!cleanCode) throw new BadRequestException('กรุณาระบุโค้ดส่วนลด');

      const existing = await this.couponRepo.findOneBy({
        shop_id: shopId,
        code: cleanCode,
      });
      if (existing && existing.id !== id) {
        throw new BadRequestException(`โค้ด "${cleanCode}" มีอยู่ในร้านแล้ว`);
      }
      coupon.code = cleanCode;
    }

    if (data.discount_type !== undefined) {
      coupon.discount_type = data.discount_type === 'percent' ? 'percent' : 'baht';
    }
    if (data.discount_value !== undefined) {
      coupon.discount_value = Number(data.discount_value) || 0;
    }
    if (data.expired_at !== undefined) {
      coupon.expired_at = data.expired_at;
    }
    if (data.usage_limit !== undefined) {
      coupon.usage_limit = Number(data.usage_limit) || 1;
    }
    if (data.is_active !== undefined) {
      coupon.is_active = data.is_active;
    }

    return this.couponRepo.save(coupon);
  }

  async remove(shopId: number, id: number) {
    const coupon = await this.couponRepo.findOneBy({ id, shop_id: shopId });
    if (!coupon) throw new NotFoundException('ไม่พบคูปองนี้');
    return this.couponRepo.remove(coupon);
  }
}