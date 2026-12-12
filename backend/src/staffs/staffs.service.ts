import 'multer';
import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Staff } from './entities/staff.entity';
import { StaffHoliday } from './entities/staff-holiday.entity';

@Injectable()
export class StaffsService {
  private supabase: SupabaseClient;

  constructor(
    @InjectRepository(Staff)
    private staffRepo: Repository<Staff>,
    @InjectRepository(StaffHoliday)
    private holidayRepo: Repository<StaffHoliday>,
    private configService: ConfigService,
  ) {
    this.supabase = createClient(
      this.configService.get<string>('SUPABASE_URL')!,
      this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY')!,
    );
  }

  findAllByShop(shopId: number) {
    return this.staffRepo.find({
      where: { shop_id: shopId },
      relations: { holidays: true },
      order: { id: 'DESC' },
    });
  }

  createStaff(shopId: number, data: { name: string; avatar_url?: string; status?: string }) {
    const staff = this.staffRepo.create({
      shop_id: shopId,
      name: data.name,
      avatar_url: data.avatar_url,
      status: data.status || 'ว่าง',
    });
    return this.staffRepo.save(staff);
  }

  async updateStaff(shopId: number, id: number, data: Partial<Staff>) {
    const staff = await this.staffRepo.findOneBy({ id, shop_id: shopId });
    if (!staff) throw new NotFoundException('ไม่พบข้อมูลพนักงาน');
    Object.assign(staff, data);
    return this.staffRepo.save(staff);
  }

  async removeStaff(shopId: number, id: number) {
    const staff = await this.staffRepo.findOneBy({ id, shop_id: shopId });
    if (!staff) throw new NotFoundException('ไม่พบข้อมูลพนักงาน');
    return this.staffRepo.remove(staff);
  }

  async uploadAvatar(shopId: number, file: Express.Multer.File) {
    if (!file) throw new BadRequestException('กรุณาเลือกไฟล์รูปภาพ');

    const fileExt = file.originalname.split('.').pop();
    const filePath = `staff/shop-${shopId}-${Date.now()}.${fileExt}`;

    const { error } = await this.supabase.storage
      .from('shop-assets')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    if (error) throw new BadRequestException(`อัปโหลดรูปไม่สำเร็จ: ${error.message}`);

    const { data } = this.supabase.storage.from('shop-assets').getPublicUrl(filePath);
    return { url: data.publicUrl };
  }

  findHolidaysByShop(shopId: number) {
    return this.holidayRepo.find({
      where: { shop_id: shopId },
      relations: { staff: true },
      order: { holiday_date: 'ASC' },
    });
  }

  async addHoliday(shopId: number, data: { staff_id: number; holiday_date: string; reason?: string }) {
    const staff = await this.staffRepo.findOneBy({ id: data.staff_id, shop_id: shopId });
    if (!staff) throw new NotFoundException('ไม่พบพนักงานในร้านนี้');

    const holiday = this.holidayRepo.create({
      shop_id: shopId,
      staff_id: data.staff_id,
      holiday_date: data.holiday_date,
      reason: data.reason,
    });
    return this.holidayRepo.save(holiday);
  }

  async removeHoliday(shopId: number, id: number) {
    const holiday = await this.holidayRepo.findOneBy({ id, shop_id: shopId });
    if (!holiday) throw new NotFoundException('ไม่พบรายการวันหยุด');
    return this.holidayRepo.remove(holiday);
  }
}