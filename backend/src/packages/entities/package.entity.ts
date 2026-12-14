import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Shop } from '../../shops/entities/shop.entity';

@Entity('packages')
export class Package {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price_monthly: number;

  // เก็บรหัสเมนูที่เปิดสิทธิ์เป็น Array เช่น ["bookings", "staffs", ...]
  @Column({ type: 'simple-json', default: '[]' })
  allowed_menus: string[];

  @Column({ default: true })
  is_active: boolean;

  @OneToMany(() => Shop, (shop) => shop.package)
  shops: Shop[];

@Column({ type: 'int', default: 30 })
duration_days: number; // เช่น 30 วัน

@Column({ default: false })
is_trial: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}