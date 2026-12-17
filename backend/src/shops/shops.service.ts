import 'multer';
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Shop } from './entities/shop.entity';
import { Package } from '../packages/entities/package.entity';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { Promotion } from '../promotions/entities/promotion.entity';
import { Coupon } from '../coupons/entities/coupon.entity';
import { Service } from '../services/entities/service.entity';
import { Staff } from '../staffs/entities/staff.entity';

@Injectable()
export class ShopsService {
  private supabase: SupabaseClient;

  constructor(
    @InjectRepository(Shop)
    private shopsRepository: Repository<Shop>,
    @InjectRepository(Package)
    private packageRepo: Repository<Package>,
    @InjectRepository(Promotion)
    private promoRepo: Repository<Promotion>,
    @InjectRepository(Coupon)
    private couponRepo: Repository<Coupon>,
    @InjectRepository(Service)
    private serviceRepo: Repository<Service>,
    @InjectRepository(Staff)
    private staffRepo: Repository<Staff>,
    private configService: ConfigService,
  ) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL')!;
    const supabaseKey = this.configService.get<string>(
      'SUPABASE_SERVICE_ROLE_KEY',
    )!;
    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  async create(createShopDto: CreateShopDto) {
    const shop = this.shopsRepository.create(createShopDto);

    shop.closed_days = Array.isArray(createShopDto.closed_days)
      ? createShopDto.closed_days
      : [];

    if (createShopDto.package_id) {
      const pkg = await this.packageRepo.findOneBy({
        id: createShopDto.package_id,
      });
      if (pkg) {
        const exp = new Date();
        exp.setDate(exp.getDate() + Number(pkg.duration_days || 30));
        shop.package_expired_at = exp;
      }
    }

    const saved = await this.shopsRepository.save(shop);
    return this.findOne(saved.id);
  }

  findAll() {
    return this.shopsRepository.find({
      relations: { package: true },
      order: { id: 'DESC' },
    });
  }

  findOne(id: number) {
    return this.shopsRepository.findOne({
      where: { id },
      relations: { package: true },
    });
  }

  async update(id: number, updateShopDto: UpdateShopDto) {
    const shop = await this.shopsRepository.findOneBy({ id });
    if (!shop) throw new NotFoundException('ไม่พบร้านค้านี้');

    // คำนวณวันหมดอายุใหม่เมื่อเปลี่ยนแพ็คเกจ หรือร้านเดิมยังไม่เคยกำหนดวันหมดอายุ
    if (updateShopDto.package_id !== undefined) {
      if (updateShopDto.package_id === null) {
        shop.package_expired_at = null;
      } else if (
        updateShopDto.package_id !== shop.package_id ||
        !shop.package_expired_at
      ) {
        const pkg = await this.packageRepo.findOneBy({
          id: updateShopDto.package_id,
        });
        if (pkg) {
          const exp = new Date();
          exp.setDate(exp.getDate() + Number(pkg.duration_days || 30));
          shop.package_expired_at = exp;
        }
      }
    }

    Object.assign(shop, updateShopDto);

    if (updateShopDto.closed_days !== undefined) {
      shop.closed_days = Array.isArray(updateShopDto.closed_days)
        ? updateShopDto.closed_days
        : [];
    }

    await this.shopsRepository.save(shop);
    return this.findOne(id);
  }

  async remove(id: number) {
    const shop = await this.shopsRepository.findOneBy({ id });
    if (!shop) throw new NotFoundException('ไม่พบร้านค้านี้');
    return this.shopsRepository.remove(shop);
  }

  async uploadImage(shopId: number, file: Express.Multer.File, type: string) {
    if (!file) throw new BadRequestException('กรุณาเลือกไฟล์รูปภาพ');
    const fileExt = file.originalname.split('.').pop();
    const filePath = `shops/shop-${shopId}-${type}-${Date.now()}.${fileExt}`;

    const { error } = await this.supabase.storage
      .from('shop-assets')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    if (error)
      throw new BadRequestException(`อัปโหลดรูปไม่สำเร็จ: ${error.message}`);
    const { data } = this.supabase.storage
      .from('shop-assets')
      .getPublicUrl(filePath);
    return { url: data.publicUrl };
  }

  async findByUrl(url: string) {
    const shop = await this.shopsRepository.findOne({
      where: { url },
      relations: { package: true },
    });
    if (!shop) throw new NotFoundException('ไม่พบร้านค้านี้');

    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const normalizeDate = (val: any) => {
      if (!val) return '';
      if (val instanceof Date) return val.toISOString().split('T')[0];
      return String(val).split('T')[0];
    };

    // ตรวจสอบสิทธิ์แพ็คเกจของร้าน (สะสมแต้ม & คูปอง)
    const expStr = normalizeDate(shop.package_expired_at);
    const isExpired = Boolean(expStr && expStr < today);
    let allowedMenus: string[] = [];
    if (shop.package?.allowed_menus) {
      if (Array.isArray(shop.package.allowed_menus)) {
        allowedMenus = shop.package.allowed_menus;
      } else if (typeof shop.package.allowed_menus === 'string') {
        try {
          allowedMenus = JSON.parse(shop.package.allowed_menus);
        } catch {
          allowedMenus = [];
        }
      }
    }

    const hasUnlimitedAccess = !shop.package_id && !shop.package;
    const canUsePoints =
      !isExpired &&
      (hasUnlimitedAccess ||
        allowedMenus.includes('promotions') ||
        allowedMenus.includes('points') ||
        allowedMenus.includes('loyalty'));

    const canUseCoupons =
      !isExpired &&
      (hasUnlimitedAccess || allowedMenus.includes('coupons'));

    const [promotions, allCoupons, services, staffs] = await Promise.all([
      canUsePoints
        ? this.promoRepo.find({
            where: { shop_id: shop.id, is_active: true },
            order: { points_required: 'ASC' },
          })
        : Promise.resolve([]),
      canUseCoupons
        ? this.couponRepo.find({
            where: { shop_id: shop.id, is_active: true },
            order: { id: 'DESC' },
          })
        : Promise.resolve([]),
      this.serviceRepo.find({
        where: { shop_id: shop.id, is_active: true },
        order: { id: 'ASC' },
      }),
      this.staffRepo.find({
        where: { shop_id: shop.id },
        order: { id: 'ASC' },
      }),
    ]);

    const activePromotions = promotions.filter((p) => {
      const exp = normalizeDate(p.expired_at);
      return !exp || exp >= today;
    });

    const activeCoupons = allCoupons.filter((c) => {
      const exp = normalizeDate(c.expired_at);
      return (
        (!exp || exp >= today) && Number(c.used_count) < Number(c.usage_limit)
      );
    });

    // หากแพ็คเกจไม่มีสิทธิ์สะสมแต้ม ให้ซ่อนค่า points ของบริการเป็น 0
    const sanitizedServices = services.map((s) => ({
      ...s,
      points: canUsePoints ? s.points : 0,
    }));

    return {
      ...shop,
      closed_days: Array.isArray(shop.closed_days) ? shop.closed_days : [],
      can_use_points: canUsePoints,
      promotions: activePromotions,
      coupons: activeCoupons,
      services: sanitizedServices,
      staffs,
    };
  }
}