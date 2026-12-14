import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Not, Repository } from 'typeorm';
import { Booking } from './entities/booking.entity';
import { Customer } from './entities/customer.entity';
import { PointHistory } from './entities/point-history.entity';
import { Shop } from '../shops/entities/shop.entity';
import { Service } from '../services/entities/service.entity';
import { Staff } from '../staffs/entities/staff.entity';
import { StaffHoliday } from '../staffs/entities/staff-holiday.entity';
import { Coupon } from '../coupons/entities/coupon.entity';
import { Promotion } from '../promotions/entities/promotion.entity';

@Injectable()
export class BookingsService {
  constructor(
    private dataSource: DataSource,
    @InjectRepository(Booking) private bookingRepo: Repository<Booking>,
    @InjectRepository(Customer) private customerRepo: Repository<Customer>,
    @InjectRepository(PointHistory) private pointRepo: Repository<PointHistory>,
    @InjectRepository(Shop) private shopRepo: Repository<Shop>,
    @InjectRepository(Service) private serviceRepo: Repository<Service>,
    @InjectRepository(Staff) private staffRepo: Repository<Staff>,
    @InjectRepository(StaffHoliday) private holidayRepo: Repository<StaffHoliday>,
    @InjectRepository(Coupon) private couponRepo: Repository<Coupon>,
    @InjectRepository(Promotion) private promoRepo: Repository<Promotion>,
  ) {}

  private timeToMinutes(timeStr: string): number {
    const [h, m] = (timeStr || '00:00').split(':').map(Number);
    return h * 60 + m;
  }

  private minutesToTime(totalMins: number): string {
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  // 1. ดึงรายการคิวทั้งหมดของร้าน (สำหรับ Admin)
findAllByShop(shopId: number, date?: string) {
    const where: any = { shop_id: shopId };
    if (date) where.booking_date = date;

    return this.bookingRepo.find({
      where,
      relations: { service: true, staff: true, customer: true, coupon: true },
      order: { id: 'DESC' }, // คิวที่เพิ่งจองเข้ามาล่าสุดอยู่บนสุดเสมอ
    });
  }

  // 2. เช็กช่วงเวลาที่ว่างของพนักงานในวันที่เลือก (ใช้ร่วมกันทั้ง Online และ Walk-in)
 async getAvailableSlots(
    shopId: number,
    date: string,
    serviceId: number,
    staffId?: number,
  ) {
    // ป้องกันการส่ง NaN เข้าไปคิวรีใน PostgreSQL
    if (!serviceId || Number.isNaN(Number(serviceId)) || !date) {
      return [];
    }

    const shop = await this.shopRepo.findOneBy({ id: shopId });
    if (!shop) throw new NotFoundException('ไม่พบร้านค้า');

    const service = await this.serviceRepo.findOneBy({
      id: Number(serviceId),
      shop_id: shopId,
    });
    if (!service) throw new NotFoundException('ไม่พบบริการที่เลือก');

    const duration = Number(service.duration_minutes) || 60;
    const openMins = this.timeToMinutes(shop.open_time || '09:00');
    const closeMins = this.timeToMinutes(shop.close_time || '20:00');

    const validStaffId =
      staffId && !Number.isNaN(Number(staffId)) ? Number(staffId) : undefined;

    const staffs = validStaffId
      ? await this.staffRepo.find({ where: { id: validStaffId, shop_id: shopId } })
      : await this.staffRepo.find({ where: { shop_id: shopId }, order: { id: 'ASC' } });

    if (!staffs.length) return [];

    const holidays = await this.holidayRepo.find({
      where: { shop_id: shopId, holiday_date: date },
    });
    const holidayStaffIds = new Set(holidays.map((h) => h.staff_id));

    const bookings = await this.bookingRepo.find({
      where: {
        shop_id: shopId,
        booking_date: date,
        status: Not('ยกเลิก'),
      },
    });

    const slots: {
      time: string;
      end_time: string;
      available_staffs: { id: number; name: string; avatar_url?: string }[];
    }[] = [];

    for (let start = openMins; start + duration <= closeMins; start += 30) {
      const end = start + duration;

      const freeStaffs = staffs.filter((st) => {
        if (holidayStaffIds.has(st.id)) return false;

        const staffBookings = bookings.filter((b) => b.staff_id === st.id);
        const isOverlap = staffBookings.some((b) => {
          const bStart = this.timeToMinutes(b.start_time);
          const bEnd = this.timeToMinutes(b.end_time);
          return start < bEnd && end > bStart;
        });

        return !isOverlap;
      });

      if (freeStaffs.length > 0) {
        slots.push({
          time: this.minutesToTime(start),
          end_time: this.minutesToTime(end),
          available_staffs: freeStaffs.map((s) => ({
            id: s.id,
            name: s.name,
            avatar_url: s.avatar_url,
          })),
        });
      }
    }

    return slots;
  }

  // เรียกใช้เมธอดนี้ต่อท้ายตอนสร้างการจองคิวสำเร็จ (createPublicBooking)
  async sendLinePushMessage(
    channelAccessToken: string,
    lineUserId: string,
    text: string,
  ) {
    if (!channelAccessToken || !lineUserId) return;

    try {
      const response = await fetch('https://api.line.me/v2/bot/message/push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${channelAccessToken}`,
        },
        body: JSON.stringify({
          to: lineUserId,
          messages: [{ type: 'text', text }],
        }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        console.error('LINE Push API Error:', response.status, errBody);
      }
    } catch (error) {
      console.error('Failed to send LINE message:', error);
    }
  }

  // 3. สร้างการจองคิวใหม่ (ใช้ Transaction + Pessimistic Lock กันคิวชน 100%)
  async createBooking(
    shopId: number,
    payload: {
      service_id: number;
      staff_id?: number;
      booking_date: string;
      start_time: string;
      booking_type: 'Online' | 'Walk-in';
      first_name: string;
      last_name?: string;
      phone: string;
      line_user_id?: string;
      coupon_code?: string;
    },
  ) {
    console.log('createBooking payload:', payload);
    const cleanPhone = (payload.phone || '').trim();
    if (!cleanPhone || !payload.first_name?.trim()) {
      throw new BadRequestException('กรุณากรอกชื่อและเบอร์โทรศัพท์ลูกค้า');
    }

    const { fullBooking, shop } = await this.dataSource.transaction(
      async (manager) => {
        const shop = await manager.findOneBy(Shop, { id: shopId });
        if (!shop) throw new NotFoundException('ไม่พบร้านค้า');

        const service = await manager.findOneBy(Service, {
          id: Number(payload.service_id),
          shop_id: shopId,
        });
        if (!service) throw new NotFoundException('ไม่พบบริการที่เลือก');

        const duration = Number(service.duration_minutes) || 60;
        const startMins = this.timeToMinutes(payload.start_time);
        const endMins = startMins + duration;
        const endTimeStr = this.minutesToTime(endMins);

        const openMins = this.timeToMinutes(shop.open_time || '09:00');
        const closeMins = this.timeToMinutes(shop.close_time || '20:00');

        if (startMins < openMins || endMins > closeMins) {
          throw new BadRequestException(
            `เวลาจองอยู่นอกเวลาทำการ (${shop.open_time} - ${shop.close_time} น.)`,
          );
        }

        let candidateStaffs: Staff[] = [];
        if (payload.staff_id) {
          const st = await manager.findOne(Staff, {
            where: { id: Number(payload.staff_id), shop_id: shopId },
            lock: { mode: 'pessimistic_write' },
          });
          if (!st) throw new NotFoundException('ไม่พบพนักงานที่เลือก');
          candidateStaffs = [st];
        } else {
          candidateStaffs = await manager.find(Staff, {
            where: { shop_id: shopId },
            order: { id: 'ASC' },
            lock: { mode: 'pessimistic_write' },
          });
        }

        if (!candidateStaffs.length) {
          throw new BadRequestException('ร้านยังไม่มีพนักงานเปิดรับคิว');
        }

        const holidays = await manager.find(StaffHoliday, {
          where: { shop_id: shopId, holiday_date: payload.booking_date },
        });
        const holidayStaffIds = new Set(holidays.map((h) => h.staff_id));

        const sameDayBookings = await manager.find(Booking, {
          where: {
            shop_id: shopId,
            booking_date: payload.booking_date,
            status: Not('ยกเลิก'),
          },
        });

        let selectedStaff: Staff | null = null;
        for (const st of candidateStaffs) {
          if (holidayStaffIds.has(st.id)) continue;

          const isOverlap = sameDayBookings
            .filter((b) => b.staff_id === st.id)
            .some((b) => {
              const bStart = this.timeToMinutes(b.start_time);
              const bEnd = this.timeToMinutes(b.end_time);
              return startMins < bEnd && endMins > bStart;
            });

          if (!isOverlap) {
            selectedStaff = st;
            break;
          }
        }

        if (!selectedStaff) {
          throw new BadRequestException(
            payload.staff_id
              ? 'ขออภัย ช่าง/พนักงานที่เลือกไม่ว่างในช่วงเวลานี้ (มีคิวอื่นจองแล้วหรือเป็นวันหยุด)'
              : 'ขออภัย ไม่มีพนักงานว่างในช่วงเวลานี้แล้ว กรุณาเลือกเวลาอื่น',
          );
        }

        let customer = await manager.findOneBy(Customer, {
          shop_id: shopId,
          phone: cleanPhone,
        });

        if (!customer) {
          customer = manager.create(Customer, {
            shop_id: shopId,
            first_name: payload.first_name.trim(),
            last_name: (payload.last_name || '').trim(),
            phone: cleanPhone,
            line_user_id: payload.line_user_id || null,
            points: 0,
          });
        } else {
          customer.first_name = payload.first_name.trim();
          if (payload.last_name !== undefined)
            customer.last_name = payload.last_name.trim();
          if (payload.line_user_id) customer.line_user_id = payload.line_user_id;
        }
        customer = await manager.save(Customer, customer);

        const originalPrice = Number(service.price) || 0;
        let discountAmount = 0;
        let appliedCoupon: Coupon | null = null;

        if (payload.coupon_code && payload.coupon_code.trim()) {
          const cleanCode = payload.coupon_code.trim().toUpperCase();
          const coupon = await manager.findOne(Coupon, {
            where: { shop_id: shopId, code: cleanCode },
            lock: { mode: 'pessimistic_write' },
          });

          if (!coupon || !coupon.is_active) {
            throw new BadRequestException(
              `ไม่พบโค้ดส่วนลด "${cleanCode}" หรือปิดใช้งานแล้ว`,
            );
          }

          const now = new Date();
          const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
          const exp = String(coupon.expired_at || '').split('T')[0];

          if (exp && exp < today) {
            throw new BadRequestException(`คูปอง "${cleanCode}" หมดอายุแล้ว`);
          }
          if (Number(coupon.used_count) >= Number(coupon.usage_limit)) {
            throw new BadRequestException(
              `คูปอง "${cleanCode}" ถูกใช้ครบจำนวนสิทธิ์แล้ว`,
            );
          }

          if (coupon.discount_type === 'percent') {
            discountAmount = Math.round(
              (originalPrice * Number(coupon.discount_value)) / 100,
            );
          } else {
            discountAmount = Number(coupon.discount_value);
          }
          if (discountAmount > originalPrice) discountAmount = originalPrice;

          coupon.used_count = Number(coupon.used_count) + 1;
          appliedCoupon = await manager.save(Coupon, coupon);
        }

        const netPrice = Math.max(0, originalPrice - discountAmount);

        const booking = manager.create(Booking, {
          shop_id: shopId,
          service_id: service.id,
          staff_id: selectedStaff.id,
          customer_id: customer.id,
          coupon_id: appliedCoupon ? appliedCoupon.id : null,
          booking_date: payload.booking_date,
          start_time: payload.start_time,
          end_time: endTimeStr,
          booking_type: payload.booking_type || 'Online',
          status: 'รอรับบริการ',
          discount_amount: discountAmount,
          net_price: netPrice,
          points_awarded: false,
        });

        const saved = await manager.save(Booking, booking);
        const fullBooking = await manager.findOne(Booking, {
          where: { id: saved.id },
          relations: { service: true, staff: true, customer: true, coupon: true },
        });

        return { fullBooking, shop };
      },
    );

    // ส่งข้อความยืนยันเข้าแชท LINE ของลูกค้าทันทีหลัง Transaction บันทึกสำเร็จ
    const accessToken = (shop as any)?.line_channel_access_token;
    const lineUserId = fullBooking?.customer?.line_user_id;

    if (lineUserId && accessToken) {
      const msg = [
        `✅ จองคิวสำเร็จเรียบร้อย!`,
        `ร้าน: ${shop.name}`,
        `บริการ: ${fullBooking.service?.name}`,
        `วันที่: ${fullBooking.booking_date}`,
        `เวลา: ${fullBooking.start_time} - ${fullBooking.end_time} น.`,
        `ช่างผู้ให้บริการ: ${fullBooking.staff?.name}`,
        `ยอดชำระหน้าร้าน: ฿${Number(fullBooking.net_price).toLocaleString()}`,
        ``,
        `ขอบคุณที่ใช้บริการครับ 🙏`,
      ].join('\n');

      await this.sendLinePushMessage(accessToken, lineUserId, msg);
    }

    return fullBooking;
  }

 

  // 4. อัปเดตสถานะคิว (ถ้าเปลี่ยนเป็น 'เสร็จสิ้น' จะแจกแต้มให้ลูกค้าอัตโนมัติ)
  async updateStatus(shopId: number, bookingId: number, status: string) {
    const allowedStatuses = ['รอรับบริการ', 'กำลังนวด', 'เสร็จสิ้น', 'ยกเลิก'];
    if (!allowedStatuses.includes(status)) {
      throw new BadRequestException('สถานะคิวไม่ถูกต้อง');
    }

    return this.dataSource.transaction(async (manager) => {
      const booking = await manager.findOne(Booking, {
        where: { id: bookingId, shop_id: shopId },
        relations: { service: true, customer: true },
      });
      if (!booking) throw new NotFoundException('ไม่พบรายการจองคิวนี้');

      booking.status = status;

      if (status === 'เสร็จสิ้น' && !booking.points_awarded) {
        const earnedPoints = Number(booking.service?.points) || 0;
        booking.points_awarded = true;

        if (earnedPoints > 0 && booking.customer) {
          booking.customer.points = Number(booking.customer.points) + earnedPoints;
          await manager.save(Customer, booking.customer);

          const history = manager.create(PointHistory, {
            customer_id: booking.customer.id,
            shop_id: shopId,
            booking_id: booking.id,
            promotion_id: null,
            points: earnedPoints,
            type: 'ได้รับ',
            note: `ใช้บริการ ${booking.service?.name || ''}`,
          });
          await manager.save(PointHistory, history);
        }
      }

      return manager.save(Booking, booking);
    });
  }

 // 5. ลูกค้าเช็กคิวของฉัน + แต้มสะสม + ประวัติแต้ม (ค้นหาจาก line_user_id เป็นหลัก ถ้าไม่มีค่อยหาจากเบอร์โทร)
  async getCustomerPortal(
    shopId: number,
    query: { phone?: string; line_user_id?: string },
  ) {
    const cleanLineId = (query.line_user_id || '').trim();
    const cleanPhone = (query.phone || '').trim();

    let customer = cleanLineId
      ? await this.customerRepo.findOneBy({
          shop_id: shopId,
          line_user_id: cleanLineId,
        })
      : null;

    if (!customer && cleanPhone) {
      customer = await this.customerRepo.findOneBy({
        shop_id: shopId,
        phone: cleanPhone,
      });
    }

    if (!customer) {
      throw new NotFoundException('ไม่พบประวัติการจองหรือแต้มสะสม');
    }

    const [bookings, histories] = await Promise.all([
      this.bookingRepo.find({
        where: { shop_id: shopId, customer_id: customer.id },
        relations: { service: true, staff: true },
        order: { booking_date: 'DESC', start_time: 'DESC' },
      }),
      this.pointRepo.find({
        where: { shop_id: shopId, customer_id: customer.id },
        relations: { promotion: true },
        order: { id: 'DESC' },
      }),
    ]);

    return { customer, bookings, histories };
  }

 // 6. ลูกค้ากดแลกโปรโมชั่นด้วยแต้มสะสม
  async redeemPromotion(shopId: number, phone: string, promotionId: number) {
    return this.dataSource.transaction(async (manager) => {
      const customer = await manager.findOne(Customer, {
        where: { shop_id: shopId, phone: phone.trim() },
        lock: { mode: 'pessimistic_write' },
      });
      if (!customer) throw new NotFoundException('ไม่พบข้อมูลลูกค้า');

      const promo = await manager.findOneBy(Promotion, {
        id: promotionId,
        shop_id: shopId,
        is_active: true,
      });
      if (!promo) throw new NotFoundException('ไม่พบโปรโมชั่นนี้');

      if (Number(customer.points) < Number(promo.points_required)) {
        throw new BadRequestException('แต้มสะสมของคุณไม่เพียงพอสำหรับแลกโปรโมชั่นนี้');
      }

      customer.points = Number(customer.points) - Number(promo.points_required);
      await manager.save(Customer, customer);

      const history = manager.create(PointHistory, {
        customer_id: customer.id,
        shop_id: shopId,
        booking_id: null,
        promotion_id: promo.id,
        points: Number(promo.points_required),
        type: 'ใช้ไป',
        note: `แลกโปรโมชั่น: ${promo.name}`,
        is_used: false,
        used_at: null,
      });
      const savedHistory = await manager.save(PointHistory, history);

      return {
        customer,
        promotion: promo,
        redemption: {
          ...savedHistory,
          promotion: promo,
        },
      };
    });
  }

  // 7. พนักงานหน้าร้าน (Admin) กดยืนยันว่าลูกค้าใช้สิทธิ์โปรโมชั่นแล้ว
  async markPromotionUsed(shopId: number, historyId: number) {
    const record = await this.pointRepo.findOne({
      where: { id: historyId, shop_id: shopId, type: 'ใช้ไป' },
      relations: { promotion: true, customer: true },
    });

    if (!record) {
      throw new NotFoundException('ไม่พบรายการแลกโปรโมชั่นนี้');
    }
    if (record.is_used) {
      throw new BadRequestException('รายการนี้ถูกกดยืนยันใช้สิทธิ์ไปแล้ว');
    }

    record.is_used = true;
    record.used_at = new Date();
    return this.pointRepo.save(record);
  }


  // 8. ดึงรายการแลกโปรโมชั่นทั้งหมดของร้าน (สำหรับเมนูตรวจรับสิทธิ์ของ Admin)
  async getShopRedemptions(shopId: number, status?: 'pending' | 'used') {
    const whereCondition: any = {
      shop_id: shopId,
      type: 'ใช้ไป',
    };

    if (status === 'pending') {
      whereCondition.is_used = false;
    } else if (status === 'used') {
      whereCondition.is_used = true;
    }

    return this.pointRepo.find({
      where: whereCondition,
      relations: {
        customer: true,
        promotion: true,
      },
      order: {
        is_used: 'ASC', // เอาอันที่ยังไม่ใช้สิทธิ์ขึ้นก่อนเสมอ
        id: 'DESC',     // เรียงจากรายการล่าสุดลงไป
      },
    });
  }
}