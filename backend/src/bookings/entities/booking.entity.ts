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
import { Promotion } from '../../promotions/entities/promotion.entity';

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

  @Column({ type: 'int', nullable: true })
  coupon_id: number | null;

  @ManyToOne(() => Coupon, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'coupon_id' })
  coupon: Coupon | null;

  @Column({ type: 'int', nullable: true })
  promotion_id: number | null;

  @ManyToOne(() => Promotion, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'promotion_id' })
  promotion: Promotion | null;

  @Column({ type: 'int', nullable: true })
  redemption_id: number | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  voucher_code: string | null;

  @Column({ type: 'date' })
  booking_date: string;

  @Column({ type: 'varchar', length: 10 })
  start_time: string;

  @Column({ type: 'varchar', length: 10 })
  end_time: string;

  @Column({ type: 'varchar', length: 20, default: 'Online' })
  booking_type: string;

  @Column({ type: 'varchar', length: 30, default: 'รอรับบริการ' })
  status: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  discount_amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  net_price: number;

  @Column({ type: 'boolean', default: false })
  points_awarded: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}