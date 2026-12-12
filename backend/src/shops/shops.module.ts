import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShopsService } from './shops.service';
import { ShopsController, MyShopController ,PublicShopController} from './shops.controller';
import { Shop } from './entities/shop.entity';


@Module({
  imports: [TypeOrmModule.forFeature([Shop])],
  controllers: [ShopsController, MyShopController, PublicShopController],
  providers: [ShopsService],
})
export class ShopsModule {}