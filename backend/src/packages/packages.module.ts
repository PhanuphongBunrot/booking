import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PackagesService } from './packages.service';
import { PackagesController } from './packages.controller';
import { Package } from './entities/package.entity';
import { PackageOrder } from './entities/package-order.entity';
import { Shop } from '../shops/entities/shop.entity';
import { OmisePaymentService } from './omise-payment/omise-payment.service';

@Module({
  imports: [TypeOrmModule.forFeature([Package, PackageOrder, Shop])],
  controllers: [PackagesController],
  providers: [PackagesService, OmisePaymentService],
  exports: [PackagesService],
})
export class PackagesModule {}