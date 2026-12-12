import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Shop } from '../../shops/entities/shop.entity';

@Entity('user_admins')
export class UserAdmin {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  shop_id: number; // ID ร้าน

  @ManyToOne(() => Shop, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'shop_id' })
  shop: Shop;

  @Column({ type: 'varchar', length: 100, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 255 })
  password: string; // เก็บแบบเข้ารหัส (bcrypt)

  @CreateDateColumn()
  created_at: Date;
}