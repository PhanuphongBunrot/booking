import { Injectable, ConflictException,BadRequestException,NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserAdmin } from './entities/user-admin.entity';
import { CreateUserAdminDto } from './dto/create-user-admin.dto';

@Injectable()
export class UserAdminsService {
  constructor(
    @InjectRepository(UserAdmin)
    private userAdminsRepo: Repository<UserAdmin>,
  ) {}

  async create(dto: CreateUserAdminDto) {
    const existing = await this.userAdminsRepo.findOneBy({ username: dto.username });
    if (existing) {
      throw new ConflictException('Username นี้มีผู้ใช้งานแล้ว');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const admin = this.userAdminsRepo.create({
      shop_id: dto.shop_id,
      username: dto.username,
      password: hashedPassword,
    });

    const saved = await this.userAdminsRepo.save(admin);
    const { password, ...result } = saved; // ไม่ส่ง password กลับไปหน้าเว็บ
    return result;
  }

  async changePassword(adminId: number, currentPassword: string, newPassword: string) {
    const admin = await this.userAdminsRepo.findOneBy({ id: adminId });
    if (!admin) {
      throw new NotFoundException('ไม่พบบัญชีผู้ใช้งาน');
    }

    const isMatch = await bcrypt.compare(currentPassword, admin.password);
    if (!isMatch) {
      throw new BadRequestException('รหัสผ่านเดิมไม่ถูกต้อง');
    }

    if (!newPassword || newPassword.length < 6) {
      throw new BadRequestException('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
    }

    admin.password = await bcrypt.hash(newPassword, 10);
    await this.userAdminsRepo.save(admin);

    return { message: 'เปลี่ยนรหัสผ่านเรียบร้อยแล้ว' };
  }

  findByShop(shopId: number) {
    return this.userAdminsRepo.find({
      where: { shop_id: shopId },
      select: {
        id: true,
        shop_id: true,
        username: true,
        created_at: true,
      },
    });
  }

  remove(id: number) {
    return this.userAdminsRepo.delete(id);
  }
}