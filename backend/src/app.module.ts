import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopsModule } from './shops/shops.module';
import { Shop } from './shops/entities/shop.entity';
import { Staff } from './staffs/entities/staff.entity';
import { StaffHoliday } from './staffs/entities/staff-holiday.entity';
import { UserAdmin } from './user-admins/entities/user-admin.entity';
import { AuthModule } from './auth/auth.module';
import { UserAdminsModule } from './user-admins/user-admins.module';
import { StaffsModule } from './staffs/staffs.module';
import { ServicesModule } from './services/services.module';
import { Service } from './services/entities/service.entity';
import { PromotionsModule } from './promotions/promotions.module';
import { Promotion } from './promotions/entities/promotion.entity';
import { CouponsModule } from './coupons/coupons.module';
import { Coupon } from './coupons/entities/coupon.entity';
import { BookingsModule } from './bookings/bookings.module';
import { Booking } from './bookings/entities/booking.entity';
import { Customer } from './bookings/entities/customer.entity';
import { PointHistory } from './bookings/entities/point-history.entity';
import { PackagesModule } from './packages/packages.module';
import { Package } from './packages/entities/package.entity';
import { PackageOrder } from './packages/entities/package-order.entity';

@Module({
  imports: [
    // โหลดไฟล์ .env
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // เชื่อมต่อ PostgreSQL (Supabase) ผ่าน DATABASE_URL
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        entities: [
          Shop,
          UserAdmin,
          Staff,
          StaffHoliday,
          Service,
          Promotion,
          Coupon,
          Booking,
          Customer,
          PointHistory,
          Package,
          PackageOrder,
        ],
        synchronize: true, // สร้างตาราง shops ใน Supabase ให้อัตโนมัติ
        ssl: {
          rejectUnauthorized: false, // จำเป็นสำหรับการเชื่อมต่อ Supabase
        },
      }),
    }),

    ShopsModule,

    AuthModule,

    UserAdminsModule,

    StaffsModule,

    ServicesModule,

    PromotionsModule,

    CouponsModule,

    BookingsModule,

    PackagesModule,
  ],
})
export class AppModule {}
