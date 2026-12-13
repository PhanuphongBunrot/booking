import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CouponsService } from './coupons.service';
import { ShopAdminGuard } from '../auth/shop-admin.guard';

@UseGuards(ShopAdminGuard)
@Controller('admin/coupons')
export class CouponsController {
  constructor(private readonly couponsService: CouponsService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.couponsService.findAllByShop(req.user.shop_id);
  }

  @Post()
  create(@Req() req: any, @Body() body: any) {
    return this.couponsService.create(req.user.shop_id, body);
  }

  @Patch(':id')
  update(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    return this.couponsService.update(req.user.shop_id, +id, body);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.couponsService.remove(req.user.shop_id, +id);
  }
}