import 'multer';
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StaffsService } from './staffs.service';
import { ShopAdminGuard } from '../auth/shop-admin.guard';

@UseGuards(ShopAdminGuard)
@Controller('admin/staffs')
export class StaffsController {
  constructor(private readonly staffsService: StaffsService) {}

  @Get()
  findAll(@Req() req: any) {
    return this.staffsService.findAllByShop(req.user.shop_id);
  }

  @Post()
  create(@Req() req: any, @Body() body: any) {
    return this.staffsService.createStaff(req.user.shop_id, body);
  }

  @Patch(':id')
  update(@Req() req: any, @Param('id') id: string, @Body() body: any) {
    return this.staffsService.updateStaff(req.user.shop_id, +id, body);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.staffsService.removeStaff(req.user.shop_id, +id);
  }

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 2 * 1024 * 1024 },
      fileFilter: (_req: any, file: Express.Multer.File, cb: any) => {
        if (!file.mimetype.match(/^image\/(jpeg|png|webp|gif)$/)) {
          return cb(new BadRequestException('รองรับเฉพาะไฟล์รูปภาพ (JPG, PNG, WebP)'), false);
        }
        cb(null, true);
      },
    }),
  )
  uploadAvatar(@Req() req: any, @UploadedFile() file: Express.Multer.File) {
    return this.staffsService.uploadAvatar(req.user.shop_id, file);
  }

  @Get('holidays/all')
  findAllHolidays(@Req() req: any) {
    return this.staffsService.findHolidaysByShop(req.user.shop_id);
  }

  @Post('holidays')
  addHoliday(@Req() req: any, @Body() body: any) {
    return this.staffsService.addHoliday(req.user.shop_id, body);
  }

  @Delete('holidays/:id')
  removeHoliday(@Req() req: any, @Param('id') id: string) {
    return this.staffsService.removeHoliday(req.user.shop_id, +id);
  }
}