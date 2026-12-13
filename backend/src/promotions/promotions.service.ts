import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Promotion } from './entities/promotion.entity';

@Injectable()
export class PromotionsService {
  constructor(
    @InjectRepository(Promotion)
    private promoRepo: Repository<Promotion>,
  ) {}

  findAllByShop(shopId: number) {
    return this.promoRepo.find({
      where: { shop_id: shopId },
      order: { id: 'DESC' },
    });
  }

  create(shopId: number, data: Partial<Promotion>) {
    const promo = this.promoRepo.create({
      shop_id: shopId,
      name: data.name,
      points_required: Number(data.points_required) || 0,
      expired_at: data.expired_at,
      is_active: data.is_active ?? true,
    });
    return this.promoRepo.save(promo);
  }

  async update(shopId: number, id: number, data: Partial<Promotion>) {
    const promo = await this.promoRepo.findOneBy({ id, shop_id: shopId });
    if (!promo) throw new NotFoundException('ไม่พบโปรโมชั่นนี้');

    Object.assign(promo, {
      ...data,
      points_required:
        data.points_required !== undefined
          ? Number(data.points_required)
          : promo.points_required,
    });
    return this.promoRepo.save(promo);
  }

  async remove(shopId: number, id: number) {
    const promo = await this.promoRepo.findOneBy({ id, shop_id: shopId });
    if (!promo) throw new NotFoundException('ไม่พบโปรโมชั่นนี้');
    return this.promoRepo.remove(promo);
  }
}