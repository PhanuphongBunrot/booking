import { IsString, IsNotEmpty, IsNumber, MinLength } from 'class-validator';

export class CreateUserAdminDto {
  @IsNumber()
  @IsNotEmpty()
  shop_id: number;

  @IsString()
  @IsNotEmpty()
  username: string;

  @IsString()
  @MinLength(6, { message: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' })
  password: string;
}