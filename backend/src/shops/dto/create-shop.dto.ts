import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsArray,
} from 'class-validator';

export class CreateShopDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  service_type: string;

  @IsString()
  @IsOptional()
  logo_url?: string;

  // --- ฟิลด์ใหม่สำหรับการตกแต่งและข้อมูลหน้าร้าน ---
  @IsString()
  @IsOptional()
  banner_url?: string;

  @IsString()
  @IsOptional()
  theme_color?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  announcement?: string;

  @IsString()
  @IsOptional()
  phone?: string;
  // ----------------------------------------------

  @IsString()
  @IsOptional()
  line_id?: string;

  @IsString()
  @IsOptional()
  liff_id?: string;

  @IsString()
  @IsNotEmpty()
  url: string;

  @IsString()
  @IsOptional()
  line_channel_access_token?: string;

  @IsString()
  @IsOptional()
  line_channel_secret?: string;

  @IsString()
  @IsNotEmpty()
  open_time: string;

  @IsString()
  @IsNotEmpty()
  close_time: string;

  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  closed_days?: number[];

  @IsOptional()
  @IsNumber()
  package_id?: number | null;
}