import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Omise from 'omise';

@Injectable()
export class OmisePaymentService {
  private omise: any;

  constructor(private configService: ConfigService) {
    this.omise = Omise({
      publicKey: this.configService.get<string>('OMISE_PUBLIC_KEY')!,
      secretKey: this.configService.get<string>('OMISE_SECRET_KEY')!,
    });
  }

  // 1. สร้าง PromptPay QR Code (คืนค่า URL รูป QR Code)
  async createPromptPayCharge(amountBaht: number, orderId: number, shopId: number) {
    const amountSubunits = Math.round(amountBaht * 100); // Omise ใช้หน่วยสตางค์ (100 = 1 บาท)
    if (amountSubunits < 2000) {
      throw new BadRequestException('ยอดชำระขั้นต่ำผ่าน Omise คือ 20 บาท');
    }

    const charge = await this.omise.charges.create({
      amount: amountSubunits,
      currency: 'thb',
      source: { type: 'promptpay' },
      metadata: { order_id: orderId, shop_id: shopId },
    });

    return {
      charge_id: charge.id,
      status: charge.status,
      qr_image_url: charge.source?.scannable_code?.image?.download_uri || null,
      expires_at: charge.expires_at,
    };
  }

  // 2. ตัดบัตรเครดิต/เดบิตผ่าน Omise Token
  async createCardCharge(amountBaht: number, cardToken: string, orderId: number, shopId: number) {
    const amountSubunits = Math.round(amountBaht * 100);
    if (amountSubunits < 2000) {
      throw new BadRequestException('ยอดชำระขั้นต่ำผ่าน Omise คือ 20 บาท');
    }

    const charge = await this.omise.charges.create({
      amount: amountSubunits,
      currency: 'thb',
      card: cardToken,
      metadata: { order_id: orderId, shop_id: shopId },
    });

    if (charge.status === 'failed') {
      throw new BadRequestException(charge.failure_message || 'ตัดบัตรเครดิตไม่สำเร็จ');
    }

    return {
      charge_id: charge.id,
      status: charge.status, // 'successful' หรือ 'pending' (กรณีติด 3DS OTP)
      authorize_uri: charge.authorize_uri || null,
    };
  }

  // 3. ตรวจสอบสถานะ Charge ล่าสุดจาก Omise โดยตรง (ใช้ยืนยันความปลอดภัยใน Webhook)
  async retrieveCharge(chargeId: string) {
    return this.omise.charges.retrieve(chargeId);
  }
}