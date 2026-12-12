import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UserAdmin } from '../user-admins/entities/user-admin.entity';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectRepository(UserAdmin)
    private userAdminsRepo: Repository<UserAdmin>,
  ) {}

  async loginSuperAdmin(username: string, pass: string) {
    const validUser = this.configService.get<string>('SUPER_ADMIN_USERNAME');
    const validPass = this.configService.get<string>('SUPER_ADMIN_PASSWORD');

    if (username !== validUser || pass !== validPass) {
      throw new UnauthorizedException('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }

    const payload = { username, role: 'super_admin' };
    return {
      access_token: await this.jwtService.signAsync(payload),
      user: { username, role: 'super_admin' },
    };
  }


  async loginShopAdmin(username: string, pass: string) {
    const admin = await this.userAdminsRepo.findOne({
      where: { username },
      relations: {
        shop: true, // <-- เปลี่ยนจาก ['shop'] เป็น Object { shop: true }
      },
    });

    if (!admin || !(await bcrypt.compare(pass, admin.password))) {
      throw new UnauthorizedException('ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }

    const payload = {
      sub: admin.id,
      username: admin.username,
      shop_id: admin.shop_id,
      role: 'shop_admin',
    };

    return {
      access_token: await this.jwtService.signAsync(payload),
      user: {
        id: admin.id,
        username: admin.username,
        shop_id: admin.shop_id,
        shop_name: admin.shop?.name,
        role: 'shop_admin',
      },
    };
  }
}