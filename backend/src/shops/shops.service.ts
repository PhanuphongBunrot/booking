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
    const supabaseKey = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY')!;
    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  create(createShopDto: CreateShopDto) {
    const shop = this.shopsRepository.create(createShopDto);
    return this.shopsRepository.save(shop);
  }

  findAll() {
    return this.shopsRepository.find({
      order: { id: 'DESC' },
    });
  }

  findOne(id: number) {
    return this.shopsRepository.findOneBy({ id });
  }

  async update(id: number, updateShopDto: UpdateShopDto) {
    const shop = await this.shopsRepository.findOneBy({ id });
    if (!shop) throw new NotFoundException('ไม่พบร้านค้านี้');
    Object.assign(shop, updateShopDto);
    return this.shopsRepository.save(shop);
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

    if (error) throw new BadRequestException(`อัปโหลดรูปไม่สำเร็จ: ${error.message}`);
    const { data } = this.supabase.storage.from('shop-assets').getPublicUrl(filePath);
    return { url: data.publicUrl };
  }

async findByUrl(url: string) {
    const shop = await this.shopsRepository.findOneBy({ url });
    if (!shop) throw new NotFoundException('ไม่พบร้านค้านี้');

    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    const normalizeDate = (val: any) => {
      if (!val) return '';
      if (val instanceof Date) return val.toISOString().split('T')[0];
      return String(val).split('T')[0];
    };

    const [promotions, allCoupons, services, staffs] = await Promise.all([
      this.promoRepo.find({
        where: { shop_id: shop.id, is_active: true },
        order: { points_required: 'ASC' },
      }),
      this.couponRepo.find({
        where: { shop_id: shop.id, is_active: true },
        order: { id: 'DESC' },
      }),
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
      return (!exp || exp >= today) && Number(c.used_count) < Number(c.usage_limit);
    });

    return {
      ...shop,
      promotions: activePromotions,
      coupons: activeCoupons,
      services,
      staffs,
    };
  }
}