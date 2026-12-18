import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req , Patch } from '@nestjs/common';
import { UserAdminsService } from './user-admins.service';
import { CreateUserAdminDto } from './dto/create-user-admin.dto';
import { SuperAdminGuard } from '../auth/super-admin.guard';
import { ShopAdminGuard } from '../auth/shop-admin.guard';


@Controller('super-admin/user-admins')
export class UserAdminsController {
  constructor(private readonly userAdminsService: UserAdminsService) {}
  @UseGuards(SuperAdminGuard)
  @Post()
  create(@Body() dto: CreateUserAdminDto) {
    return this.userAdminsService.create(dto);
  }

  @UseGuards(SuperAdminGuard)
  @Get('shop/:shopId')
  findByShop(@Param('shopId') shopId: string) {
    return this.userAdminsService.findByShop(+shopId);
  }

  @UseGuards(SuperAdminGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userAdminsService.remove(+id);
  }

  @UseGuards(ShopAdminGuard)
  @Patch('change-password')
  changePassword(
    @Req() req: any,
    @Body() body: { current_password: string; new_password: string },
  ) {
    // ตรวจสอบ key id ของ user จาก JWT payload (ส่วนใหญ่จะเป้น sub หรือ id)
    const adminId = req.user.sub || req.user.id;
    return this.userAdminsService.changePassword(
      Number(adminId),
      body.current_password,
      body.new_password,
    );
  }
}