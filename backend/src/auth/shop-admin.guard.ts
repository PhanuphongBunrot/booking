import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class ShopAdminGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('กรุณาเข้าสู่ระบบ');
    }

    try {
      const payload = await this.jwtService.verifyAsync(token);
      if (payload.role !== 'shop_admin' || !payload.shop_id) {
        throw new UnauthorizedException('ไม่มีสิทธิ์เข้าถึงส่วนจัดการร้านค้า');
      }
      request['user'] = payload; // <-- ต้องมีบรรทัดนี้เพื่อส่ง shop_id ไปที่ Controller
    } catch {
      throw new UnauthorizedException('Token ไม่ถูกต้องหรือหมดอายุ');
    }
    return true;
  }
}