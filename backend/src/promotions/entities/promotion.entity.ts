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

export type PromotionType = 'voucher' | 'free_service' | 'discount';

@Entity('promotions')
export class Promotion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  shop_id: number;

  @ManyToOne(() => Shop, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'shop_id' })
  shop: Shop;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'int', default: 100 })
  points_required: number;

  // ประเภทโปรโมชั่น: 'voucher' (คูปองหน้าร้าน) | 'free_service' (บริการฟรีต้องจองคิว) | 'discount' (ส่วนลด)
  @Column({ type: 'varchar', length: 30, default: 'voucher' })
  type: PromotionType;

  // กรณี type === 'free_service' จะผูกกับบริการจริงเพื่อใช้คำนวณเวลาและล็อกคิวช่าง
  @Column({ type: 'int', nullable: true })
  service_id: number | null;

  @ManyToOne(() => Service, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'service_id' })
  service: Service | null;

  // กรณี type === 'discount' เก็บประเภทและมูลค่าส่วนลด
  @Column({ type: 'varchar', length: 20, nullable: true })
  discount_type: 'fixed' | 'percent' | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  discount_value: number | null;

  @Column({ type: 'date', nullable: true })
  expired_at: string | null;

  @Column({ default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}