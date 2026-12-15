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
import { Package } from './package.entity';

@Entity('package_orders')
export class PackageOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  shop_id: number;

  @ManyToOne(() => Shop, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'shop_id' })
  shop: Shop;

  @Column()
  package_id: number;

  @ManyToOne(() => Package, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'package_id' })
  package: Package;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'varchar', length: 30, nullable: true })
  payment_channel: string | null; // 'promptpay' | 'card' | 'transfer'

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  fee_amount: number | null; // ค่าธรรมเนียม + VAT ที่ Omise หักจริง (บาท)

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  net_amount: number | null; // ยอดเงินเข้าบัญชีจริงหลังหักค่าธรรมเนียม (บาท)

  @Column({ type: 'text', nullable: true })
  slip_url: string | null;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status: 'pending' | 'approved' | 'rejected';

  @Column({ type: 'text', nullable: true })
  admin_note: string | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}