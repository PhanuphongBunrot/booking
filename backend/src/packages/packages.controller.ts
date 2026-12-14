import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { PackagesService } from './packages.service';
import { SuperAdminGuard } from '../auth/super-admin.guard';
import { ShopAdminGuard } from '../auth/shop-admin.guard';

@Controller()
export class PackagesController {
  constructor(private readonly packagesService: PackagesService) {}

  // ==================== ฝั่ง Super Admin ====================
  @UseGuards(SuperAdminGuard)
  @Get('super-admin/packages')
  findAll() {
    return this.packagesService.findAll();
  }

  @UseGuards(SuperAdminGuard)
  @Post('super-admin/packages')
  create(@Body() body: any) {
    return this.packagesService.create(body);
  }

  @UseGuards(SuperAdminGuard)
  @Patch('super-admin/packages/:id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.packagesService.update(+id, body);
  }

  @UseGuards(SuperAdminGuard)
  @Delete('super-admin/packages/:id')
  remove(@Param('id') id: string) {
    return this.packagesService.remove(+id);
  }

  @UseGuards(SuperAdminGuard)
  @Get('super-admin/package-orders')
  findAllOrders(@Query('status') status?: string) {
    return this.packagesService.findAllOrders(status);
  }

  @UseGuards(SuperAdminGuard)
  @Patch('super-admin/package-orders/:id/approve')
  approveOrder(@Param('id') id: string) {
    return this.packagesService.approveOrder(+id);
  }

  @UseGuards(SuperAdminGuard)
  @Patch('super-admin/package-orders/:id/reject')
  rejectOrder(@Param('id') id: string, @Body() body: { admin_note?: string }) {
    return this.packagesService.rejectOrder(+id, body?.admin_note);
  }

  // ==================== ฝั่งร้านค้า (Shop Admin) ====================
  @UseGuards(ShopAdminGuard)
  @Get('admin/packages')
  getAvailablePackages() {
    return this.packagesService.findActivePackages();
  }

  @UseGuards(ShopAdminGuard)
  @Get('admin/package-orders')
  getMyOrders(@Req() req: any) {
    return this.packagesService.findOrdersByShop(req.user.shop_id);
  }

  @UseGuards(ShopAdminGuard)
  @Post('admin/package-orders')
  @UseInterceptors(
    FileInterceptor('slip', {
      storage: diskStorage({
        destination: './uploads/slips',
        filename: (_req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `slip-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  createOrder(
    @Req() req: any,
    @Body() body: { package_id: string; amount: string },
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('กรุณาแนบรูปสลิปหลักฐานการโอนเงิน');
    }

    const baseUrl = process.env.APP_URL || 'http://localhost:5000';
    const slipUrl = `${baseUrl}/uploads/slips/${file.filename}`;

    return this.packagesService.createOrder(
      req.user.shop_id,
      Number(body.package_id),
      Number(body.amount),
      slipUrl,
    );
  }
}