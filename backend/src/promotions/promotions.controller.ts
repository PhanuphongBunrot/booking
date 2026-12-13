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
import { PromotionsService } from './promotions.service';
import { ShopAdminGuard } from '../auth/shop-admin.guard';

@UseGuards(ShopAdminGuard)
@Controller('admin/promotions')
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.promotionsService.findAllByShop(req.user.shop_id);
  }

  @Post()
  create(@Req() req: any, @Body() body: any) {
    return this.promotionsService.create(req.user.shop_id, body);
  }

  @Patch(':id')
  update(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    return this.promotionsService.update(req.user.shop_id, +id, body);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.promotionsService.remove(req.user.shop_id, +id);
  }
}