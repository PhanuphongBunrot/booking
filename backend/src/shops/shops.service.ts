import 'multer';
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Shop } from './entities/shop.entity';
import { CreateShopDto } from './dto/create-shop.dto';
import { UpdateShopDto } from './dto/update-shop.dto';

@Injectable()
export class ShopsService {
  private supabase: SupabaseClient;

  constructor(
    @InjectRepository(Shop)
    private shopsRepository: Repository<Shop>,
    private configService: ConfigService,
  ) {
    const supabaseUrl = this.configService.get<string>('SUPABASE_URL')!;
    const supabaseKey = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY')!;
    this.supabase = createClient(supabaseUrl, supabaseKey);
  }

  create(createShopDto: CreateShopDto) {
    const shop = this.shopsRepository.create(createShopDto);
    return this.shopsRepository.save(shop);
  }

  findAll() {
    return this.shopsRepository.find({
      order: { id: 'DESC' },
    });
  }

  findOne(id: number) {
    return this.shopsRepository.findOneBy({ id });
  }

  findByUrl(url: string) {
    return this.shopsRepository.findOneBy({ url });
  }

  async update(id: number, updateShopDto: UpdateShopDto) {
    await this.shopsRepository.update(id, updateShopDto);
    return this.findOne(id);
  }

  remove(id: number) {
    return this.shopsRepository.delete(id);
  }

  async uploadImage(shopId: number, file: Express.Multer.File, type: string) {
    if (!file) {
      throw new BadRequestException('กรุณาเลือกไฟล์รูปภาพ');
    }

    const folder = type === 'banner' ? 'banners' : 'logos';
    const fileExt = file.originalname.split('.').pop();
    const filePath = `${folder}/shop-${shopId}-${Date.now()}.${fileExt}`;

    const { error } = await this.supabase.storage
      .from('shop-assets')
      .upload(filePath, file.buffer, {
        contentType: file.mimetype,
        upsert: true,
      });

    if (error) {
      throw new BadRequestException(`อัปโหลดรูปไม่สำเร็จ: ${error.message}`);
    }

    const { data } = this.supabase.storage
      .from('shop-assets')
      .getPublicUrl(filePath);

    return { url: data.publicUrl };
  }
}