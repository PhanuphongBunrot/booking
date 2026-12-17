import 'multer';
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ShopsService } from './shops.service';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';
import { SuperAdminGuard } from '../auth/super-admin.guard';
import { ShopAdminGuard } from '../auth/shop-admin.guard';
import { NotFoundException } from '@nestjs/common'; 

@UseGuards(SuperAdminGuard)
@Controller('super-admin/shops')
export class ShopsController {
  constructor(private readonly shopsService: ShopsService) {}

  @Post()
  create(@Body() createShopDto: CreateShopDto) {
    return this.shopsService.create(createShopDto);
  }

  @Get()
  findAll() {
    return this.shopsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.shopsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateShopDto: UpdateShopDto) {
    return this.shopsService.update(+id, updateShopDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.shopsService.remove(+id);
  }
}

@UseGuards(ShopAdminGuard)
@Controller('admin/my-shop')
export class MyShopController {
  constructor(private readonly shopsService: ShopsService) {}

  @Get()
  getMyShop(@Req() req: any) {
    return this.shopsService.findOne(req.user.shop_id);
  }

  @Patch()
  updateMyShop(@Req() req: any, @Body() updateShopDto: UpdateShopDto) {
    return this.shopsService.update(req.user.shop_id, updateShopDto);
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 2 * 1024 * 1024 },
      fileFilter: (_req: any, file: Express.Multer.File, cb: any) => {
        if (!file.mimetype.match(/^image\/(jpeg|png|webp|gif)$/)) {
          return cb(new BadRequestException('รองรับเฉพาะไฟล์รูปภาพ (JPG, PNG, WebP)'), false);
        }
        cb(null, true);
      },
    }),
  )
  uploadImage(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File,
    @Body('type') type: string,
  ) {
    return this.shopsService.uploadImage(req.user.shop_id, file, type);
  }
}





@Controller('public/shops')
export class PublicShopController {
  constructor(private readonly shopsService: ShopsService) {}

  @Get(':url')
  async getShopByUrl(@Param('url') url: string) {
    const shop = await this.shopsService.findByUrl(url);
    if (!shop) {
      throw new NotFoundException('ไม่พบร้านค้านี้');
    }
    // ส่งกลับเฉพาะข้อมูลหน้าร้านที่ลูกค้าควรเห็น (ไม่ส่ง LINE Secret / Token ออกไป)
    return {
      id: shop.id,
      name: shop.name,
      service_type: shop.service_type,
      url: shop.url,
      logo_url: shop.logo_url,
      banner_url: shop.banner_url,
      theme_color: shop.theme_color,
      description: shop.description,
      announcement: shop.announcement,
      phone: shop.phone,
      line_id: shop.line_id,
      open_time: shop.open_time,
      close_time: shop.close_time,
      promotions: shop.promotions,
      coupons: shop.coupons,
      services: shop.services,
      staffs: shop.staffs,
      can_use_points:shop.can_use_points,
      closed_days:shop.closed_days
      
    };
  }
}