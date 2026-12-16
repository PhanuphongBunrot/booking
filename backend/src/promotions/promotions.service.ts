import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Promotion, PromotionType } from './entities/promotion.entity';

@Injectable()
export class PromotionsService {
  constructor(
    @InjectRepository(Promotion)
    private promoRepo: Repository<Promotion>,
  ) {}

  findAllByShop(shopId: number) {
    return this.promoRepo.find({
      where: { shop_id: shopId },
      relations: { service: true },
      order: { id: 'DESC' },
    });
  }

  private normalizePromotionData(data: Partial<Promotion>) {
    const type: PromotionType = data.type || 'voucher';

    if (type === 'free_service' && !data.service_id) {
      throw new BadRequestException('กรุณาเลือกบริการที่ต้องการให้ลูกค้าแลกฟรี');
    }

    if (
      type === 'discount' &&
      (!data.discount_value || Number(data.discount_value) <= 0)
    ) {
      throw new BadRequestException('กรุณาระบุมูลค่าส่วนลดให้ถูกต้อง');
    }

    return {
      type,
      service_id: type === 'free_service' ? Number(data.service_id) : null,
      discount_type:
        type === 'discount' ? data.discount_type || 'fixed' : null,
      discount_value:
        type === 'discount' ? Number(data.discount_value) : null,
    };
  }

  async create(shopId: number, data: Partial<Promotion>) {
    const normalized = this.normalizePromotionData(data);

    const promo = this.promoRepo.create({
      shop_id: shopId,
      name: data.name,
      description: data.description || null,
      points_required: Number(data.points_required) || 0,
      expired_at: data.expired_at || null,
      is_active: data.is_active ?? true,
      ...normalized,
    });

    const saved = await this.promoRepo.save(promo);
    return this.promoRepo.findOne({
      where: { id: saved.id },
      relations: { service: true },
    });
  }

  async update(shopId: number, id: number, data: Partial<Promotion>) {
    const promo = await this.promoRepo.findOneBy({ id, shop_id: shopId });
    if (!promo) throw new NotFoundException('ไม่พบโปรโมชั่นนี้');

    const mergedType = data.type ?? promo.type ?? 'voucher';
    const normalized = this.normalizePromotionData({
      ...promo,
      ...data,
      type: mergedType,
    });

    Object.assign(promo, {
      ...data,
      ...normalized,
      description:
        data.description !== undefined
          ? data.description || null
          : promo.description,
      expired_at:
        data.expired_at !== undefined
          ? data.expired_at || null
          : promo.expired_at,
      points_required:
        data.points_required !== undefined
          ? Number(data.points_required)
          : promo.points_required,
    });

    await this.promoRepo.save(promo);
    return this.promoRepo.findOne({
      where: { id: promo.id },
      relations: { service: true },
    });
  }

  async remove(shopId: number, id: number) {
    const promo = await this.promoRepo.findOneBy({ id, shop_id: shopId });
    if (!promo) throw new NotFoundException('ไม่พบโปรโมชั่นนี้');
    return this.promoRepo.remove(promo);
  }
}