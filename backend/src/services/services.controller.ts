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
import { ServicesService } from './services.service';
import { ShopAdminGuard } from '../auth/shop-admin.guard';

@UseGuards(ShopAdminGuard)
@Controller('admin/services')
export class ServicesController {
  constructor(private readonly servicesService: ServicesService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.servicesService.findAllByShop(req.user.shop_id);
  }

  @Post()
  create(@Req() req: any, @Body() body: any) {
    return this.servicesService.create(req.user.shop_id, body);
  }

  @Patch(':id')
  update(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    return this.servicesService.update(req.user.shop_id, +id, body);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.servicesService.remove(req.user.shop_id, +id);
  }
}