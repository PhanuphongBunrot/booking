// src/user-admins/user-admins.controller.ts
import { Controller, Get, Post, Body, Param, Delete, UseGuards } from '@nestjs/common';
import { UserAdminsService } from './user-admins.service';
import { CreateUserAdminDto } from './dto/create-user-admin.dto';
import { SuperAdminGuard } from '../auth/super-admin.guard';

@UseGuards(SuperAdminGuard)
@Controller('super-admin/user-admins')
export class UserAdminsController {
  constructor(private readonly userAdminsService: UserAdminsService) {}

  @Post()
  create(@Body() dto: CreateUserAdminDto) {
    return this.userAdminsService.create(dto);
  }

  @Get('shop/:shopId')
  findByShop(@Param('shopId') shopId: string) {
    return this.userAdminsService.findByShop(+shopId);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userAdminsService.remove(+id);
  }
}