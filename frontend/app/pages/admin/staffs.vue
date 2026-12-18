<template>
  <div class="pb-12">
    <main class="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <!-- หัวข้อหน้าและปุ่มเพิ่มพนักงาน -->
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-lg sm:text-xl font-bold text-slate-800">จัดการพนักงาน & วันหยุด</h1>
          <p class="text-xs text-slate-500 mt-0.5">เพิ่มรายชื่อช่าง/พนักงาน อัปโหลดรูป และกำหนดวันหยุดประจำวัน</p>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <!-- ปุ่มกดดูสอนใช้งานซ้ำได้ตลอด -->
          <button
            type="button"
            @click="startStaffTour(true)"
            class="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <span>? สอนใช้งาน</span>
          </button>

          <button
            id="tour-add-staff-btn"
            @click="openStaffModal()"
            class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer shrink-0"
          >
            + เพิ่มพนักงาน
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- ฝั่งซ้าย: รายชื่อพนักงาน (7 คอลัมน์) -->
        <div id="tour-staff-list-section" class="lg:col-span-7 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="font-bold text-slate-800 text-base">รายชื่อพนักงานในร้าน ({{ staffs.length }})</h2>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              v-for="staff in staffs"
              :key="staff.id"
              class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col justify-between gap-4"
            >
              <div class="flex items-center gap-3.5">
                <img
                  :src="staff.avatar_url || 'https://ui-avatars.com/api/?background=ecfdf5&color=059669&name=' + encodeURIComponent(staff.name)"
                  style="width: 56px; height: 56px; border-radius: 14px; object-fit: cover; border: 1px solid #e2e8f0; flex-shrink: 0;"
                />
                <div class="min-w-0 flex-1">
                  <h3 class="font-bold text-slate-800 text-sm truncate">{{ staff.name }}</h3>
                  <button
                    @click="toggleStatus(staff)"
                    class="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition"
                    :class="staff.status === 'ว่าง' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'"
                  >
                    <span
                      class="w-1.5 h-1.5 rounded-full"
                      :class="staff.status === 'ว่าง' ? 'bg-emerald-500' : 'bg-rose-500'"
                    ></span>
                    <span>{{ staff.status }} (กดสลับ)</span>
                  </button>
                </div>
              </div>

              <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 text-xs">
                <button
                  @click="openStaffModal(staff)"
                  class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
                >
                  แก้ไข
                </button>
                <button
                  @click="deleteStaff(staff)"
                  class="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-medium cursor-pointer"
                >
                  ลบ
                </button>
              </div>
            </div>
          </div>

          <div
            v-if="!staffs.length"
            class="bg-white rounded-2xl p-10 text-center text-slate-400 text-sm border border-dashed border-slate-200"
          >
            ยังไม่มีข้อมูลพนักงาน กดปุ่ม "+ เพิ่มพนักงาน" ด้านบนเพื่อเริ่มต้น
          </div>
        </div>

        <!-- ฝั่งขวา: จัดการวันหยุดของพนักงาน (5 คอลัมน์) -->
        <div id="tour-staff-holiday-section" class="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-5">
          <div>
            <h2 class="font-bold text-slate-800 text-base">วันหยุดของพนักงาน</h2>
            <p class="text-xs text-slate-500 mt-0.5">วันที่กำหนดหยุดจะไม่เปิดให้ลูกค้าจองคิวพนักงานคนนั้น</p>
          </div>

          <!-- ฟอร์มเพิ่มวันหยุด -->
          <form @submit.prevent="addHoliday" class="bg-slate-50 p-4 rounded-xl border border-slate-200/70 space-y-3 text-sm">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">เลือกพนักงาน *</label>
              <select v-model="holidayForm.staff_id" required class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500">
                <option value="" disabled>-- เลือกพนักงาน --</option>
                <option v-for="s in staffs" :key="s.id" :value="s.id">{{ s.name }}</option>
              </select>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">วันที่หยุด *</label>
                <input v-model="holidayForm.holiday_date" type="date" required class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">หมายเหตุ (ถ้ามี)</label>
                <input v-model="holidayForm.reason" placeholder="เช่น ลากิจ, หยุดประจำสัปดาห์" class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500" />
              </div>
            </div>

            <button
              type="submit"
              :disabled="!staffs.length || savingHoliday"
              class="w-full bg-slate-800 hover:bg-slate-900 text-white py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer disabled:opacity-40"
            >
              {{ savingHoliday ? 'กำลังบันทึก...' : '+ บันทึกวันหยุดพนักงาน' }}
            </button>
          </form>

          <!-- รายการวันหยุดที่บันทึกไว้ -->
          <div class="space-y-2 max-h-80 overflow-y-auto">
            <div
              v-for="h in holidays"
              :key="h.id"
              class="flex items-center justify-between p-3 rounded-xl border border-slate-200/80 bg-white text-xs sm:text-sm"
            >
              <div>
                <div class="font-semibold text-slate-800">
                  {{ h.staff?.name || 'พนักงาน #' + h.staff_id }}
                  <span class="ml-1.5 px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-xs font-medium">
                    {{ formatDate(h.holiday_date) }}
                  </span>
                </div>
                <p v-if="h.reason" class="text-xs text-slate-400 mt-0.5">{{ h.reason }}</p>
              </div>
              <button
                @click="deleteHoliday(h)"
                class="text-xs text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg font-medium cursor-pointer"
              >
                ลบ
              </button>
            </div>

            <p v-if="!holidays.length" class="text-center text-slate-400 text-xs py-6 bg-slate-50/60 rounded-xl border border-dashed border-slate-200">
              ยังไม่มีรายการวันหยุดพนักงาน
            </p>
          </div>
        </div>
      </div>
    </main>

    <!-- Modal เพิ่ม/แก้ไขพนักงาน -->
    <div v-if="isModalOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 class="text-base font-bold text-slate-800">{{ editingId ? 'แก้ไขข้อมูลพนักงาน' : 'เพิ่มพนักงานใหม่' }}</h2>
          <button @click="isModalOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="saveStaff" class="p-6 space-y-4 text-sm">
          <!-- อัปโหลดรูปพนักงาน -->
          <div class="flex flex-col items-center gap-2">
            <div class="relative rounded-2xl overflow-hidden bg-slate-100 border-2 border-dashed border-slate-300 group" style="width: 96px; height: 96px;">
              <img
                :src="staffForm.avatar_url || 'https://ui-avatars.com/api/?background=ecfdf5&color=059669&name=' + encodeURIComponent(staffForm.name || 'Staff')"
                style="width: 96px; height: 96px; object-fit: cover;"
              />
              <label class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold cursor-pointer text-center p-1">
                {{ uploading ? 'กำลังอัปโหลด...' : 'เลือกรูปภาพ' }}
                <input type="file" accept="image/*" class="hidden" @change="handleAvatarUpload" />
              </label>
            </div>
            <span class="text-xs text-slate-400">คลิกที่รูปเพื่ออัปโหลดรูปโปรไฟล์พนักงาน</span>
          </div>

          <div>
            <label class="block font-medium text-slate-700 mb-1">ชื่อพนักงาน / ชื่อเล่น *</label>
            <input v-model="staffForm.name" required placeholder="เช่น พี่นก, ช่างบอย" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500" />
          </div>

          <div>
            <label class="block font-medium text-slate-700 mb-1">สถานะการทำงาน</label>
            <select v-model="staffForm.status" class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500">
              <option value="ว่าง">ว่าง (พร้อมรับคิว)</option>
              <option value="ไม่ว่าง">ไม่ว่าง (พักเบรก / ติดลูกค้า)</option>
            </select>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" @click="isModalOpen = false" class="px-4 py-2 border border-slate-200 rounded-xl text-slate-700 font-medium cursor-pointer">
              ยกเลิก
            </button>
            <button type="submit" :disabled="uploading || savingStaff" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold cursor-pointer disabled:opacity-50">
              {{ savingStaff ? 'กำลังบันทึก...' : 'บันทึกข้อมูล' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2'
import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

definePageMeta({
  layout: 'admin',
  middleware: 'shop-admin-auth',
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const token = useCookie('shop_admin_token')

const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }))

const staffs = ref<any[]>([])
const holidays = ref<any[]>([])
const isModalOpen = ref(false)
const editingId = ref<number | null>(null)
const uploading = ref(false)
const savingStaff = ref(false)
const savingHoliday = ref(false)

const staffForm = reactive({
  name: '',
  avatar_url: '',
  status: 'ว่าง',
})

const holidayForm = reactive({
  staff_id: '' as number | '',
  holiday_date: '',
  reason: '',
})


// =========================================================
// Product Tour สอนใช้งานหน้าจัดการพนักงาน & วันหยุด (ธีม MeQ Booking)
// =========================================================
const startStaffTour = (force = false) => {
  if (typeof window === 'undefined') return
  const storageKey = 'meq_staffs_tour_done'
  if (localStorage.getItem(storageKey) === '1' && !force) return

  const isEmpty = staffs.value.length === 0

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
    doneBtnText: 'เข้าใจแล้ว!',
    progressText: 'ขั้นที่ {{current}} / {{total}}',
    onDestroyStarted: () => {
      localStorage.setItem(storageKey, '1')
      driverObj.destroy()
    },
    steps: [
      {
        element: '#tour-add-staff-btn',
        popover: {
          title: '1. เพิ่มพนักงานอย่างน้อย 1 คน',
          description:
            'กดปุ่ม <strong>"+ เพิ่มพนักงาน"</strong> เพื่อใส่ชื่อ รูปโปรไฟล์ และสถานะการทำงาน (จำเป็นต้องมีอย่างน้อย 1 คน เพื่อให้ลูกค้าจองคิวได้)',
          side: 'bottom',
          align: 'end',
        },
      },
      {
        element: '#tour-staff-list-section',
        popover: {
          title: '2. จัดการรายชื่อและสถานะ',
          description: isEmpty
            ? 'เมื่อคุณเพิ่มพนักงานแล้ว รายชื่อจะมาแสดงตรงนี้ คุณจะสามารถกดป้าย <strong>"ว่าง / ไม่ว่าง"</strong> เพื่อสลับสถานะชั่วคราว หรือกดแก้ไข/ลบได้ตลอดเวลา'
            : 'รายชื่อช่าง/พนักงานทั้งหมดจะแสดงตรงนี้ คุณสามารถกดป้าย <strong>"ว่าง / ไม่ว่าง"</strong> เพื่อสลับสถานะชั่วคราว หรือกดแก้ไข/ลบได้ตลอดเวลา',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '#tour-staff-holiday-section',
        popover: {
          title: '3. กำหนดวันหยุดเฉพาะพนักงาน',
          description:
            'หากช่างคนไหนลากิจหรือหยุดเป็นบางวัน เลือกชื่อและวันที่หยุดตรงนี้ได้เลย ระบบจะ<strong>ปิดรับจองคิว</strong>ช่างคนนั้นในวันที่เลือกครับ',
          side: 'left',
          align: 'start',
        },
      },
    ],
  })

  driverObj.drive()
}

const loadData = async () => {
  const [staffRes, holidayRes] = await Promise.all([
    $fetch<any[]>(`${apiBase}/admin/staffs`, { headers: headers.value }),
    $fetch<any[]>(`${apiBase}/admin/staffs/holidays/all`, { headers: headers.value }),
  ])
  staffs.value = staffRes
  holidays.value = holidayRes
}

onMounted(async () => {
  await loadData()
  // เด้งสอนใช้งานอัตโนมัติในครั้งแรกที่เข้าหน้านี้
  setTimeout(() => {
    startStaffTour(false)
  }, 500)
})

const openStaffModal = (staff?: any) => {
  if (staff) {
    editingId.value = staff.id
    staffForm.name = staff.name
    staffForm.avatar_url = staff.avatar_url || ''
    staffForm.status = staff.status
  } else {
    editingId.value = null
    staffForm.name = ''
    staffForm.avatar_url = ''
    staffForm.status = 'ว่าง'
  }
  isModalOpen.value = true
}

const handleAvatarUpload = async (event: Event) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', file)
    const res: any = await $fetch(`${apiBase}/admin/staffs/upload`, {
      method: 'POST',
      headers: headers.value,
      body: formData,
    })
    staffForm.avatar_url = res.url

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'อัปโหลดรูปโปรไฟล์เรียบร้อย',
      showConfirmButton: false,
      timer: 2000,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'อัปโหลดรูปไม่สำเร็จ',
      text: err?.data?.message || 'กรุณาตรวจสอบขนาดหรือประเภทไฟล์อีกครั้ง',
      confirmButtonColor: '#059669',
    })
  } finally {
    uploading.value = false
  }
}

const saveStaff = async () => {
  savingStaff.value = true
  try {
    if (editingId.value) {
      await $fetch(`${apiBase}/admin/staffs/${editingId.value}`, {
        method: 'PATCH',
        headers: headers.value,
        body: staffForm,
      })
    } else {
      await $fetch(`${apiBase}/admin/staffs`, {
        method: 'POST',
        headers: headers.value,
        body: staffForm,
      })
    }
    isModalOpen.value = false
    await loadData()

    Swal.fire({
      icon: 'success',
      title: editingId.value ? 'แก้ไขข้อมูลเรียบร้อย!' : 'เพิ่มพนักงานเรียบร้อย!',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'บันทึกไม่สำเร็จ',
      text: err?.data?.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล',
      confirmButtonColor: '#059669',
    })
  } finally {
    savingStaff.value = false
  }
}

const toggleStatus = async (staff: any) => {
  const nextStatus = staff.status === 'ว่าง' ? 'ไม่ว่าง' : 'ว่าง'
  try {
    await $fetch(`${apiBase}/admin/staffs/${staff.id}`, {
      method: 'PATCH',
      headers: headers.value,
      body: { status: nextStatus },
    })
    await loadData()

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: `เปลี่ยนสถานะ "${staff.name}" เป็น "${nextStatus}"`,
      showConfirmButton: false,
      timer: 2000,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'เปลี่ยนสถานะไม่สำเร็จ',
      text: err?.data?.message || 'เกิดข้อผิดพลาด',
      confirmButtonColor: '#059669',
    })
  }
}

const deleteStaff = async (staff: any) => {
  const result = await Swal.fire({
    title: 'ยืนยันการลบพนักงาน?',
    text: `ต้องการลบ "${staff.name}" ออกจากระบบใช่หรือไม่?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'ลบพนักงาน',
    cancelButtonText: 'ยกเลิก',
  })

  if (!result.isConfirmed) return

  try {
    await $fetch(`${apiBase}/admin/staffs/${staff.id}`, {
      method: 'DELETE',
      headers: headers.value,
    })
    await loadData()

    Swal.fire({
      icon: 'success',
      title: 'ลบพนักงานเรียบร้อยแล้ว',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'ลบไม่สำเร็จ',
      text: err?.data?.message || 'เกิดข้อผิดพลาด',
      confirmButtonColor: '#059669',
    })
  }
}

const addHoliday = async () => {
  savingHoliday.value = true
  try {
    await $fetch(`${apiBase}/admin/staffs/holidays`, {
      method: 'POST',
      headers: headers.value,
      body: holidayForm,
    })
    holidayForm.holiday_date = ''
    holidayForm.reason = ''
    await loadData()

    Swal.fire({
      icon: 'success',
      title: 'บันทึกวันหยุดเรียบร้อย!',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'บันทึกวันหยุดไม่สำเร็จ',
      text: err?.data?.message || 'เกิดข้อผิดพลาด',
      confirmButtonColor: '#059669',
    })
  } finally {
    savingHoliday.value = false
  }
}

const deleteHoliday = async (holiday: any) => {
  const result = await Swal.fire({
    title: 'ลบรายการวันหยุด?',
    text: `ต้องการลบวันหยุดวันที่ ${formatDate(holiday.holiday_date)} ใช่หรือไม่?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'ลบวันหยุด',
    cancelButtonText: 'ยกเลิก',
  })

  if (!result.isConfirmed) return

  try {
    await $fetch(`${apiBase}/admin/staffs/holidays/${holiday.id}`, {
      method: 'DELETE',
      headers: headers.value,
    })
    await loadData()

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'ลบวันหยุดเรียบร้อยแล้ว',
      showConfirmButton: false,
      timer: 2000,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'ลบไม่สำเร็จ',
      text: err?.data?.message || 'เกิดข้อผิดพลาด',
      confirmButtonColor: '#059669',
    })
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
</script>