import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Package } from '../../packages/entities/package.entity';

@Entity('shops')
export class Shop {
  @PrimaryGeneratedColumn()
  id: number; // PK: ID

  @Column({ type: 'varchar', length: 255 })
  name: string; // ชื่อร้านค้า

  @Column({ type: 'varchar', length: 100 })
  service_type: string; // ประเภทบริการ

  @Column({ type: 'text', nullable: true })
  logo_url: string; // โลโก้ร้าน

  // --- คอลัมน์ใหม่สำหรับการตกแต่งและข้อมูลหน้าร้าน ---
  @Column({ type: 'text', nullable: true })
  banner_url: string; // รูปปกแบนเนอร์หน้าร้าน

  @Column({ type: 'varchar', length: 20, default: '#059669' })
  theme_color: string; // สีธีมหลักของร้าน

  @Column({ type: 'text', nullable: true })
  description: string; // คำแนะนำร้านสั้นๆ

  @Column({ type: 'text', nullable: true })
  announcement: string; // แถบประกาศโปรโมชั่น / แจ้งเตือนลูกค้า

  @Column({ type: 'varchar', length: 30, nullable: true })
  phone: string; // เบอร์โทรศัพท์ติดต่อร้าน
  // ------------------------------------------------

  @Column({ type: 'varchar', length: 100, nullable: true })
  line_id: string; // Line

  @Column({ type: 'varchar', length: 255, unique: true })
  url: string; // URL

  @Column({ type: 'text', nullable: true })
  line_channel_access_token: string; // line_channel_access_token

  @Column({ type: 'varchar', length: 255, nullable: true })
  line_channel_secret: string; // line_channel_secret

  @Column({ type: 'varchar', length: 10 })
  open_time: string; // เวลาเปิดร้าน (เช่น "09:00")

  @Column({ type: 'varchar', length: 10 })
  close_time: string; // เวลาปิดร้าน (เช่น "20:00")

  @Column({ type: 'json', nullable: true })
  closed_days: number[]; // วันหยุดประจำสัปดาห์ (0=อาทิตย์, 1=จันทร์, ..., 6=เสาร์)

  @Column({ nullable: true })
  liff_id: string;

  // --- ผูกแพ็คเกจสิทธิ์การใช้งานของร้าน ---
  @Column({ nullable: true })
  package_id: number | null;

  @ManyToOne(() => Package, (pkg) => pkg.shops, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'package_id' })
  package: Package | null;
  // ---------------------------------------

  @Column({ type: 'timestamp', nullable: true })
  package_expired_at: Date | null; // วันและเวลาที่แพ็คเกจหมดอายุ

  @Column({ default: false })
  has_used_trial: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}