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
        entities: [Shop, UserAdmin, Staff, StaffHoliday],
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

   
  ],
})
export class AppModule {}