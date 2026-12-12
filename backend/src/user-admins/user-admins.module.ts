import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserAdminsService } from './user-admins.service';
import { UserAdminsController } from './user-admins.controller';
import { UserAdmin } from './entities/user-admin.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserAdmin])], // <-- เพิ่มบรรทัดนี้
  controllers: [UserAdminsController],
  providers: [UserAdminsService],
})
export class UserAdminsModule {}