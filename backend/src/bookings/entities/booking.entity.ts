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
import { Service } from '../../services/entities/service.entity';
import { Staff } from '../../staffs/entities/staff.entity';
import { Customer } from './customer.entity';
import { Coupon } from '../../coupons/entities/coupon.entity';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  shop_id: number;

  @ManyToOne(() => Shop, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'shop_id' })
  shop: Shop;

  @Column()
  service_id: number;

  @ManyToOne(() => Service, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'service_id' })
  service: Service;

  @Column()
  staff_id: number;

  @ManyToOne(() => Staff, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'staff_id' })
  staff: Staff;

  @Column()
  customer_id: number;

  @ManyToOne(() => Customer, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @Column({ nullable: true })
  coupon_id: number | null;

  @ManyToOne(() => Coupon, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'coupon_id' })
  coupon: Coupon | null;

  @Column({ type: 'date' })
  booking_date: string; // วันที่จอง เช่น '2026-12-15'

  @Column({ type: 'varchar', length: 10 })
  start_time: string; // เวลาเริ่ม เช่น '10:00'

  @Column({ type: 'varchar', length: 10 })
  end_time: string; // เวลาสิ้นสุด เช่น '11:00'

  @Column({ type: 'varchar', length: 20, default: 'Online' })
  booking_type: string; // 'Online' | 'Walk-in'

  @Column({ type: 'varchar', length: 30, default: 'รอรับบริการ' })
  status: string; // 'รอรับบริการ' | 'กำลังนวด' | 'เสร็จสิ้น' | 'ยกเลิก'

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount_amount: number; // ส่วนลดที่ได้รับ

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  net_price: number; // ยอดสุทธิที่ต้องชำระ

  @Column({ type: 'boolean', default: false })
  points_awarded: boolean; // ป้องกันการแจกแต้มซ้ำถ้ากดเสร็จสิ้นหลายครั้ง

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}