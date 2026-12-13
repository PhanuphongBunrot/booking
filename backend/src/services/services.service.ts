import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from './entities/service.entity';

@Injectable()
export class ServicesService {
  constructor(
    @InjectRepository(Service)
    private serviceRepo: Repository<Service>,
  ) {}

  findAllByShop(shopId: number) {
    return this.serviceRepo.find({
      where: { shop_id: shopId },
      order: { id: 'DESC' },
    });
  }

  // สำหรับดึงรายการบริการที่เปิดใช้งานไปแสดงหน้าร้านลูกค้า
  findActiveByShop(shopId: number) {
    return this.serviceRepo.find({
      where: { shop_id: shopId, is_active: true },
      order: { id: 'ASC' },
    });
  }

  create(shopId: number, data: Partial<Service>) {
    const service = this.serviceRepo.create({
      shop_id: shopId,
      name: data.name,
      duration_minutes: Number(data.duration_minutes) || 60,
      price: Number(data.price) || 0,
      points: Number(data.points) || 0,
      is_active: data.is_active ?? true,
    });
    return this.serviceRepo.save(service);
  }

  async update(shopId: number, id: number, data: Partial<Service>) {
    const service = await this.serviceRepo.findOneBy({ id, shop_id: shopId });
    if (!service) throw new NotFoundException('ไม่พบเมนูบริการนี้');

    Object.assign(service, {
      ...data,
      duration_minutes:
        data.duration_minutes !== undefined ? Number(data.duration_minutes) : service.duration_minutes,
      price: data.price !== undefined ? Number(data.price) : service.price,
      points: data.points !== undefined ? Number(data.points) : service.points,
    });
    return this.serviceRepo.save(service);
  }

  async remove(shopId: number, id: number) {
    const service = await this.serviceRepo.findOneBy({ id, shop_id: shopId });
    if (!service) throw new NotFoundException('ไม่พบเมนูบริการนี้');
    return this.serviceRepo.remove(service);
  }
}