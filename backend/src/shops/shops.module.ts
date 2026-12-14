import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopsService } from './shops.service';
import {
  ShopsController,
  MyShopController,
  PublicShopController,
} from './shops.controller';
import { Shop } from './entities/shop.entity';
import { Package } from '../packages/entities/package.entity';
import { Promotion } from '../promotions/entities/promotion.entity';
import { Coupon } from '../coupons/entities/coupon.entity';
import { Service } from '../services/entities/service.entity';
import { Staff } from '../staffs/entities/staff.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Shop,
      Package,
      Promotion,
      Coupon,
      Service,
      Staff,
    ]),
  ],
  controllers: [ShopsController, MyShopController, PublicShopController],
  providers: [ShopsService],
})
export class ShopsModule {}