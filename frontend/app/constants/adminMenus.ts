export interface AdminMenuConfig {
  key: string
  label: string
  to: string
}

export const ADMIN_MENUS: AdminMenuConfig[] = [
  { key: 'bookings', label: 'จัดการคิวบริการ', to: '/admin/bookings' },
  { key: 'staffs', label: 'พนักงาน & วันหยุด', to: '/admin/staffs' },
  { key: 'services', label: 'เมนูบริการ', to: '/admin/services' },
  { key: 'promotions', label: 'ระบบสะสมแต้มสมาชิก', to: '/admin/promotions' },
  { key: 'redemptions', label: 'ระบบสแกน/ตัดสิทธิ์โปรโมชั่น', to: '/admin/redemptions' },
  { key: 'coupons', label: 'คูปองส่วนลด', to: '/admin/coupons' },
  { key: 'settings', label: 'ตกแต่ง & ตั้งค่าร้าน', to: '/admin/settings' },
  // { key: 'line_oa', label: 'เชื่อมต่อ LINE OA', to: '' },
  { key: 'line_liff', label: 'เชื่อมต่อ LINE LIFF', to: '' },
]
