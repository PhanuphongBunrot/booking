import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BookingsService } from './bookings.service';
import { ShopAdminGuard } from '../auth/shop-admin.guard';
import { Shop } from '../shops/entities/shop.entity';

@Controller()
export class BookingsController {
  constructor(
    private readonly bookingsService: BookingsService,
    @InjectRepository(Shop) private shopRepo: Repository<Shop>,
  ) {}

  // ================= ADMIN ENDPOINTS =================
  @UseGuards(ShopAdminGuard)
  @Get('admin/bookings')
  findAllAdmin(@Req() req: any, @Query('date') date?: string) {
    return this.bookingsService.findAllByShop(req.user.shop_id, date);
  }

  @UseGuards(ShopAdminGuard)
  @Get('admin/bookings/slots')
  getSlotsAdmin(
    @Req() req: any,
    @Query('date') date: string,
    @Query('service_id') serviceId: string,
    @Query('staff_id') staffId?: string,
  ) {
    return this.bookingsService.getAvailableSlots(
      req.user.shop_id,
      date,
      +serviceId,
      staffId ? +staffId : undefined,
    );
  }

  @UseGuards(ShopAdminGuard)
  @Post('admin/bookings')
  createWalkIn(@Req() req: any, @Body() body: any) {
    return this.bookingsService.createBooking(req.user.shop_id, {
      ...body,
      booking_type: body.booking_type || 'Walk-in',
    });
  }

  @UseGuards(ShopAdminGuard)
  @Patch('admin/bookings/:id/status')
  updateStatus(
    @Req() req: any,
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.bookingsService.updateStatus(req.user.shop_id, +id, status);
  }

  // ================= PUBLIC (CUSTOMER) ENDPOINTS =================
  @Get('public/shops/:url/slots')
  async getPublicSlots(
    @Param('url') url: string,
    @Query('date') date: string,
    @Query('service_id') serviceId: string,
    @Query('staff_id') staffId?: string,
  ) {
    // 1. ดักค่าว่างหรือค่าที่ไม่ใช่ตัวเลขทันที ป้องกัน +serviceId กลายเป็น NaN
    const parsedServiceId = Number(serviceId);
    if (!serviceId || Number.isNaN(parsedServiceId) || !date) {
      return [];
    }

    const shop = await this.shopRepo.findOneBy({ url });
    if (!shop) throw new NotFoundException('ไม่พบร้านค้านี้');

    const parsedStaffId =
      staffId && !Number.isNaN(Number(staffId)) ? Number(staffId) : undefined;

    return this.bookingsService.getAvailableSlots(
      shop.id,
      date,
      parsedServiceId,
      parsedStaffId,
    );
  }

  @Post('public/shops/:url/bookings')
  async createOnlineBooking(@Param('url') url: string, @Body() body: any) {
    const shop = await this.shopRepo.findOneBy({ url });
    if (!shop) throw new NotFoundException('ไม่พบร้านค้านี้');
    return this.bookingsService.createBooking(shop.id, {
      ...body,
      booking_type: 'Online',
    });
  }

  @Get('public/shops/:url/customer')
  async getCustomerInfo(
    @Param('url') url: string,
    @Query('phone') phone?: string,
    @Query('line_user_id') lineUserId?: string,
  ) {
    const shop = await this.shopRepo.findOneBy({ url });
    if (!shop) throw new NotFoundException('ไม่พบร้านค้านี้');
    return this.bookingsService.getCustomerPortal(shop.id, {
      phone,
      line_user_id: lineUserId,
    });
  }

  @Post('public/shops/:url/redeem')
  async redeemPromo(
    @Param('url') url: string,
    @Body() body: { phone: string; promotion_id: number },
  ) {
    const shop = await this.shopRepo.findOneBy({ url });
    if (!shop) throw new NotFoundException('ไม่พบร้านค้านี้');
    return this.bookingsService.redeemPromotion(
      shop.id,
      body.phone,
      Number(body.promotion_id),
    );
  }
  @UseGuards(ShopAdminGuard)
  @Get('admin/redemptions')
  async getRedemptions(
    @Req() req: any,
    @Query('status') status?: 'pending' | 'used',
  ) {
    const shopId = req.user.shop_id;
    return this.bookingsService.getShopRedemptions(shopId, status);
  }

  @UseGuards(ShopAdminGuard)
  @Patch('admin/redemptions/:id/use')
  async useRedemption(@Req() req: any, @Param('id') id: string) {
    const shopId = req.user.shop_id;
    return this.bookingsService.markPromotionUsed(shopId, Number(id));
  }
}
