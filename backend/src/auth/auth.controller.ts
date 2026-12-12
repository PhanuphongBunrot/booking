import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('super-admin/login')
  loginSuperAdmin(@Body() body: { username: string; password: string }) {
    return this.authService.loginSuperAdmin(body.username, body.password);
  }

  @HttpCode(HttpStatus.OK)
  @Post('admin/login')
  loginShopAdmin(@Body() body: { username: string; password: string }) {
    return this.authService.loginShopAdmin(body.username, body.password);
  }
}