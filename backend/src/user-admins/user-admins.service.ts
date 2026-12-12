import { Injectable, ConflictException } from '@nestjs/common';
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