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
import { SuperAdminGuard } from '../auth/super-admin.guard';
import { ShopAdminGuard } from '../auth/shop-admin.guard';
import { PackagesService } from './packages.service';
import { OmisePaymentService } from './omise-payment/omise-payment.service';

@Controller()
export class PackagesController {
  constructor(
    private readonly packagesService: PackagesService,
    private readonly omisePaymentService: OmisePaymentService,
  ) {}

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
    return this.packagesService.update(Number(id), body);
  }

  @UseGuards(SuperAdminGuard)
  @Delete('super-admin/packages/:id')
  remove(@Param('id') id: string) {
    return this.packagesService.remove(Number(id));
  }

  @UseGuards(SuperAdminGuard)
  @Get('super-admin/package-orders')
  findAllOrders(@Query('status') status?: string) {
    return this.packagesService.findAllOrders(status);
  }

  @UseGuards(SuperAdminGuard)
  @Patch('super-admin/package-orders/:id/approve')
  approveOrder(@Param('id') id: string) {
    return this.packagesService.approveOrder(Number(id));
  }

  @UseGuards(SuperAdminGuard)
  @Patch('super-admin/package-orders/:id/reject')
  rejectOrder(@Param('id') id: string, @Body('admin_note') adminNote?: string) {
    return this.packagesService.rejectOrder(Number(id), adminNote);
  }

  // ==================== ฝั่งร้านค้า (Shop Admin) ====================
  @UseGuards(ShopAdminGuard)
  @Get('admin/packages')
  findActivePackages() {
    return this.packagesService.findActivePackages();
  }

  @UseGuards(ShopAdminGuard)
  @Get('admin/package-orders')
  findOrdersByShop(@Req() req: any) {
    const shopId = req.user.shop_id;
    return this.packagesService.findOrdersByShop(shopId);
  }

  // อัปโหลดสลิปแบบเดิม (เผื่อใช้สำรอง)
  @UseGuards(ShopAdminGuard)
  @Post('admin/package-orders')
  @UseInterceptors(
    FileInterceptor('slip', {
      storage: diskStorage({
        destination: './uploads/slips',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `slip-${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  createOrder(
    @Req() req: any,
    @Body() body: { package_id: string; amount: string },
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('กรุณาแนบรูปสลิปโอนเงิน');
    const shopId = req.user.shop_id;
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const slipUrl = `${baseUrl}/uploads/slips/${file.filename}`;

    return this.packagesService.createOrder(
      shopId,
      Number(body.package_id),
      Number(body.amount),
      slipUrl,
    );
  }

  // 1. สร้าง PromptPay QR Code ผ่าน Omise
  @UseGuards(ShopAdminGuard)
  @Post('admin/package-orders/omise/promptpay')
  async payWithOmisePromptPay(
    @Req() req: any,
    @Body() body: { package_id: number; amount: number },
  ) {
    const shopId = req.user.shop_id;
    // [จุดที่ 1] ระบุช่องทาง 'promptpay' ตอนสร้างออเดอร์
    const order = await this.packagesService.createOmiseOrder(
      shopId,
      Number(body.package_id),
      Number(body.amount),
      'promptpay',
    );

    const charge = await this.omisePaymentService.createPromptPayCharge(
      Number(body.amount),
      order.id,
      shopId,
    );

    await this.packagesService.attachOmiseCharge(order.id, charge.charge_id);

    return {
      order_id: order.id,
      ...charge,
    };
  }

  // 2. ชำระเงินด้วยบัตรเครดิต/เดบิตผ่าน Omise Token
  @UseGuards(ShopAdminGuard)
  @Post('admin/package-orders/omise/card')
  async payWithOmiseCard(
    @Req() req: any,
    @Body() body: { package_id: number; amount: number; token: string },
  ) {
    const shopId = req.user.shop_id;
    // [จุดที่ 2] ระบุช่องทาง 'card' ตอนสร้างออเดอร์
    const order = await this.packagesService.createOmiseOrder(
      shopId,
      Number(body.package_id),
      Number(body.amount),
      'card',
    );

    const charge = await this.omisePaymentService.createCardCharge(
      Number(body.amount),
      body.token,
      order.id,
      shopId,
    );

    await this.packagesService.attachOmiseCharge(order.id, charge.charge_id);

    if (charge.status === 'successful') {
      // [จุดที่ 3] ส่ง charge เข้าไปเพื่อบันทึก fee และ net_amount จริง
      await this.packagesService.approveOrder(order.id, charge).catch(() => null);
    }

    return {
      order_id: order.id,
      ...charge,
    };
  }

  // 3. ตรวจสอบสถานะการชำระเงินของออเดอร์ (รองรับทั้ง Webhook และ Polling)
  @UseGuards(ShopAdminGuard)
  @Get('admin/package-orders/:id/status')
  async checkOmiseOrderStatus(@Req() req: any, @Param('id') id: string) {
    const shopId = req.user.shop_id;
    const order = await this.packagesService.findOrderById(Number(id), shopId);

    if (order.status === 'pending' && order.admin_note?.startsWith('omise:')) {
      const chargeId = order.admin_note.replace('omise:', '');
      const charge = await this.omisePaymentService.retrieveCharge(chargeId);

      if (charge.status === 'successful') {
        // [จุดที่ 4] ส่ง charge เข้าไปเพื่อบันทึก fee และ net_amount จริง
        const approved = await this.packagesService.approveOrder(order.id, charge);
        return { status: approved.status };
      }
      if (charge.status === 'failed' || charge.status === 'expired') {
        await this.packagesService.rejectOrder(order.id, 'รายการชำระเงินหมดอายุหรือไม่สำเร็จ');
        return { status: 'rejected' };
      }
    }

    return { status: order.status };
  }

  // 4. Webhook รับผลยืนยันจาก Omise อัตโนมัติ (Public Endpoint)
  @Post('webhooks/omise')
  async handleOmiseWebhook(@Body() payload: any) {
    if (payload?.key === 'charge.complete' && payload?.data?.id) {
      const verifiedCharge = await this.omisePaymentService.retrieveCharge(payload.data.id);

      if (verifiedCharge.status === 'successful') {
        const orderId = Number(verifiedCharge.metadata?.order_id);
        if (orderId) {
          // [จุดที่ 5] ส่ง verifiedCharge เข้าไปเพื่อบันทึก fee และ net_amount จริง
          await this.packagesService.approveOrder(orderId, verifiedCharge).catch(() => null);
        }
      }
    }
    return { received: true };
  }
}