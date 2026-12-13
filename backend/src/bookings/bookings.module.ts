import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookingsService } from './bookings.service';
import { BookingsController } from './bookings.controller';
import { Booking } from './entities/booking.entity';
import { Customer } from './entities/customer.entity';
import { PointHistory } from './entities/point-history.entity';
import { Shop } from '../shops/entities/shop.entity';
import { Service } from '../services/entities/service.entity';
import { Staff } from '../staffs/entities/staff.entity';
import { StaffHoliday } from '../staffs/entities/staff-holiday.entity';
import { Coupon } from '../coupons/entities/coupon.entity';
import { Promotion } from '../promotions/entities/promotion.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Booking,
      Customer,
      PointHistory,
      Shop,
      Service,
      Staff,
      StaffHoliday,
      Coupon,
      Promotion,
    ]),
  ],
  controllers: [BookingsController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}