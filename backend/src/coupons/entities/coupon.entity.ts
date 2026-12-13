import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Shop } from '../../shops/entities/shop.entity';

@Entity('coupons')
export class Coupon {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  shop_id: number;

  @ManyToOne(() => Shop, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'shop_id' })
  shop: Shop;

  @Column({ type: 'varchar', length: 50 })
  code: string; // โค้ดส่วนลด เช่น NEW50, SAVE10

  @Column({ type: 'varchar', length: 20, default: 'baht' })
  discount_type: string; // 'baht' (บาท) | 'percent' (%)

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount_value: number; // มูลค่าส่วนลด

  @Column({ type: 'date' })
  expired_at: string; // วันหมดอายุ เช่น '2026-12-31'

  @Column({ type: 'int', default: 100 })
  usage_limit: number; // จำนวนสิทธิ์ทั้งหมด

  @Column({ type: 'int', default: 0 })
  used_count: number; // จำนวนสิทธิ์ที่ถูกใช้ไปแล้ว

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}