import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

export const useAdminTour = () => {
  const startWelcomeTour = (force = false) => {
    if (typeof window === 'undefined') return
    const isDone = localStorage.getItem('meq_admin_tour_done') === '1'
    if (isDone && !force) return

    // เช็กว่าเป็นมือถือ/แท็บเล็ต (< 1024px ซึ่งตรงกับ breakpoint lg: ของ Tailwind)
    const isMobile = window.innerWidth < 1024
    const suffix = isMobile ? '-mobile' : ''

    const driverObj = driver({
      showProgress: true,
      animate: true,
      overlayColor: '#0f172a',
      overlayOpacity: 0.55,
      stagePadding: 6,
      stageRadius: 12,
      popoverClass: 'meq-tour-popover',
      nextBtnText: 'ถัดไป →',
      prevBtnText: '← ย้อนกลับ',
      doneBtnText: 'เริ่มเลย!',
      progressText: 'ขั้นที่ {{current}} / {{total}}',
      onDestroyStarted: () => {
        localStorage.setItem('meq_admin_tour_done', '1')
        driverObj.destroy()
      },
      steps: [
        {
          element: `#tour-services-btn${suffix}`,
          popover: {
            title: '1. สร้างบริการของร้าน',
            description:
              'กดเมนูนี้เพื่อเพิ่มรายการบริการ <strong>ราคา</strong> และ <strong>ระยะเวลา</strong> (อย่างน้อย 1 รายการ)',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: `#tour-staffs-btn${suffix}`,
          popover: {
            title: '2. เพิ่มพนักงาน / ช่าง',
            description:
              'เพิ่มผู้ให้บริการอย่างน้อย 1 คน เพื่อให้ระบบคำนวณคิวว่างให้ลูกค้าเลือกจองได้',
            side: 'bottom',
            align: 'start',
          },
        },
        {
          element: `#tour-copy-link-btn${suffix}`,
          popover: {
            title: '3. ตกแต่ง & คัดลอกลิงก์ร้าน',
            description:
              'ทำข้อ 1–2 เสร็จแล้ว กดคัดลอกลิงก์ร้านไปแปะหน้า Bio ใน <strong>IG / Facebook</strong> ได้เลยครับ!',
            side: 'bottom',
            align: isMobile ? 'center' : 'end',
          },
        },
      ],
    })

    driverObj.drive()
  }

  return { startWelcomeTour }
}