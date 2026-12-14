<template>
  <div class="pb-12">
    <main class="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <!-- หัวข้อหน้า + ตัวกรองวันที่ + ปุ่มเพิ่มคิว Walk-in -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-lg sm:text-xl font-bold text-slate-800">จัดการคิวบริการ (Online & Walk-in)</h1>
          <p class="text-xs text-slate-500 mt-0.5">ตารางคิวรวมทั้งจองออนไลน์และหน้าร้าน ระบบล็อกเวลาอัตโนมัติไม่ให้คิวชนกัน</p>
        </div>

        <div class="flex items-center gap-2.5">
          <input
            v-model="selectedDate"
            type="date"
            @change="loadBookings"
            class="border border-slate-200 bg-white rounded-xl px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 outline-none focus:border-emerald-500"
          />
          <button
            v-if="selectedDate"
            @click="selectedDate = ''; loadBookings()"
            class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold cursor-pointer"
          >
            ดูทั้งหมด
          </button>
          <button
            @click="openWalkInModal"
            class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer shrink-0"
          >
            + รับคิว Walk-in
          </button>
        </div>
      </div>

      <!-- รายการคิว -->
      <div v-if="bookings.length" class="space-y-3">
        <div
          v-for="b in bookings"
          :key="b.id"
          class="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <!-- ข้อมูลเวลา + ประเภท (Online/Walk-in) + ลูกค้า + ช่าง -->
          <div class="flex items-start gap-3.5">
            <div class="px-3 py-2 rounded-xl bg-slate-900 text-white text-center shrink-0 min-w-[84px]">
              <p class="text-[10px] text-slate-300">{{ formatDate(b.booking_date) }}</p>
              <p class="font-bold text-sm mt-0.5">{{ b.start_time }} - {{ b.end_time }}</p>
            </div>

            <div class="space-y-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span
                  class="px-2 py-0.5 rounded-md text-[11px] font-bold"
                  :class="b.booking_type === 'Walk-in' ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-sky-50 text-sky-700 border border-sky-200'"
                >
                  {{ b.booking_type }}
                </span>
                <h3 class="font-bold text-slate-800 text-sm sm:text-base">{{ b.service?.name }}</h3>
                <span class="text-xs font-semibold text-emerald-600">
                  ฿{{ Number(b.net_price).toLocaleString() }}
                </span>
              </div>

              <p class="text-xs text-slate-600">
                ลูกค้า: <strong>{{ b.customer?.first_name }} {{ b.customer?.last_name }}</strong> ({{ b.customer?.phone }})
                • ช่าง/พนักงาน: <strong class="text-slate-800">{{ b.staff?.name }}</strong>
              </p>

              <p v-if="b.coupon" class="text-[11px] text-emerald-700">
                ใช้คูปอง <span class="font-mono font-bold">{{ b.coupon.code }}</span> (ลด ฿{{ Number(b.discount_amount).toLocaleString() }})
              </p>
            </div>
          </div>

          <!-- ปุ่มเปลี่ยนสถานะคิว -->
          <div class="flex flex-wrap items-center justify-end gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
            <span
              class="px-3 py-1 rounded-full text-xs font-bold"
              :class="{
                'bg-amber-50 text-amber-700 border border-amber-200': b.status === 'รอรับบริการ',
                'bg-blue-50 text-blue-700 border border-blue-200': b.status === 'กำลังนวด',
                'bg-emerald-50 text-emerald-700 border border-emerald-200': b.status === 'เสร็จสิ้น',
                'bg-rose-50 text-rose-600 border border-rose-200': b.status === 'ยกเลิก',
              }"
            >
              {{ b.status }}
            </span>

            <select
              :value="b.status"
              @change="changeStatus(b, ($event.target as HTMLSelectElement).value)"
              class="border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold bg-slate-50 text-slate-700 outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="รอรับบริการ">รอรับบริการ</option>
              <option value="กำลังนวด">กำลังนวด</option>
              <option value="เสร็จสิ้น">เสร็จสิ้น (+{{ b.service?.points || 0 }} แต้ม)</option>
              <option value="ยกเลิก">ยกเลิกคิว</option>
            </select>
          </div>
        </div>
      </div>

      <div
        v-else
        class="bg-white rounded-2xl p-12 text-center text-slate-400 text-sm border border-dashed border-slate-200"
      >
        ยังไม่มีรายการจองคิวในวันที่เลือก กดปุ่ม "+ รับคิว Walk-in" เพื่อเพิ่มคิวหน้าร้านได้เลย
      </div>
    </main>

    <!-- Modal เพิ่มคิว Walk-in หน้าร้าน -->
    <div v-if="isModalOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden max-h-[92vh] flex flex-col">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 class="text-base font-bold text-slate-800">รับคิวลูกค้าหน้าร้าน (Walk-in)</h2>
          <button @click="isModalOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="submitWalkIn" class="p-6 space-y-4 text-sm overflow-y-auto">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-medium text-slate-700 mb-1">บริการที่ใช้ *</label>
              <select v-model="walkInForm.service_id" @change="fetchSlots" required class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500">
                <option value="" disabled>-- เลือกบริการ --</option>
                <option v-for="s in services" :key="s.id" :value="s.id">
                  {{ s.name }} (฿{{ Number(s.price).toLocaleString() }} / {{ s.duration_minutes }} น.)
                </option>
              </select>
            </div>

            <div>
              <label class="block font-medium text-slate-700 mb-1">วันที่เข้ารับบริการ *</label>
              <input v-model="walkInForm.booking_date" @change="fetchSlots" type="date" required class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500" />
            </div>
          </div>

          <div>
            <label class="block font-medium text-slate-700 mb-1">เลือกช่าง / พนักงาน (ว่างเฉพาะที่ไม่ชนกับคิวออนไลน์)</label>
            <select v-model="walkInForm.staff_id" @change="fetchSlots" class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500">
              <option value="">ไม่ระบุช่าง (ระบบจัดช่างที่ว่างให้อัตโนมัติ)</option>
              <option v-for="st in staffs" :key="st.id" :value="st.id">{{ st.name }}</option>
            </select>
          </div>

          <!-- เลือกช่วงเวลาที่ว่าง -->
          <div>
            <label class="block font-medium text-slate-700 mb-1.5">เลือกช่วงเวลาที่ว่าง *</label>
            <div v-if="loadingSlots" class="text-xs text-slate-400 py-2">กำลังตรวจสอบตารางคิวว่าง...</div>
            <div v-else-if="availableSlots.length" class="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-36 overflow-y-auto p-1">
              <button
                v-for="slot in availableSlots"
                :key="slot.time"
                type="button"
                @click="walkInForm.start_time = slot.time"
                class="py-2 px-2 rounded-xl text-xs font-semibold border transition cursor-pointer"
                :class="walkInForm.start_time === slot.time
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'"
              >
                {{ slot.time }} น.
              </button>
            </div>
            <p v-else class="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-100">
              ไม่มีช่วงเวลาว่างในวันที่เลือก (คิวเต็มหรือเป็นวันหยุดพนักงาน)
            </p>
          </div>

          <div class="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label class="block font-medium text-slate-700 mb-1">ชื่อลูกค้า *</label>
              <input v-model="walkInForm.first_name" required placeholder="ชื่อจริง / ชื่อเล่น" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500" />
            </div>
            <div>
              <label class="block font-medium text-slate-700 mb-1">เบอร์โทรศัพท์ *</label>
              <input v-model="walkInForm.phone" required placeholder="08xxxxxxxx (ใช้สะสมแต้ม)" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" @click="isModalOpen = false" class="px-4 py-2 border border-slate-200 rounded-xl text-slate-700 font-medium cursor-pointer">
              ยกเลิก
            </button>
            <button type="submit" :disabled="saving || !walkInForm.start_time" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold cursor-pointer disabled:opacity-50">
              {{ saving ? 'กำลังบันทึกคิว...' : 'ยืนยันรับคิว Walk-in' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2'

definePageMeta({
  layout: 'admin',
  middleware: 'shop-admin-auth',
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const token = useCookie('shop_admin_token')
const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }))

const today = new Date().toISOString().split('T')[0]
const selectedDate = ref(today)
const bookings = ref<any[]>([])
const services = ref<any[]>([])
const staffs = ref<any[]>([])
const availableSlots = ref<any[]>([])

const isModalOpen = ref(false)
const loadingSlots = ref(false)
const saving = ref(false)
const isSyncing = ref(false) // สถานะกำลังซิงค์ข้อมูลเบื้องหลัง

let pollingTimer: ReturnType<typeof setInterval> | null = null

const walkInForm = reactive({
  service_id: '' as number | '',
  staff_id: '' as number | '',
  booking_date: today,
  start_time: '',
  first_name: '',
  last_name: '',
  phone: '',
})

const loadBookings = async (silent = false) => {
  if (isSyncing.value) return
  if (!silent) isSyncing.value = true

  try {
    const query = selectedDate.value ? `?date=${selectedDate.value}` : ''
    const latestBookings = await $fetch<any[]>(`${apiBase}/admin/bookings${query}`, {
      headers: headers.value,
    })

    // อัปเดตข้อมูลเฉพาะเมื่อรายการหรือสถานะมีการเปลี่ยนแปลง
    if (JSON.stringify(bookings.value) !== JSON.stringify(latestBookings)) {
      bookings.value = latestBookings
    }
  } catch (error) {
    // หากเป็นการดึงข้อมูลอัตโนมัติเบื้องหลัง (silent) ไม่ต้องเด้ง Error รบกวนแอดมิน
    if (!silent) console.error('โหลดข้อมูลคิวไม่สำเร็จ:', error)
  } finally {
    isSyncing.value = false
  }
}

const loadMasterData = async () => {
  const [srvRes, stfRes] = await Promise.all([
    $fetch<any[]>(`${apiBase}/admin/services`, { headers: headers.value }),
    $fetch<any[]>(`${apiBase}/admin/staffs`, { headers: headers.value }),
  ])
  services.value = srvRes.filter((s) => s.is_active)
  staffs.value = stfRes
}

// เริ่มระบบดึงข้อมูลอัตโนมัติทุกๆ 10 วินาที
const startPolling = () => {
  stopPolling()
  pollingTimer = setInterval(() => {
    // หยุดดึงข้อมูลชั่วคราวถ้ากำลังเปิดหน้าต่างรับคิว Walk-in หรือไม่ได้เปิดแท็บนี้ค้างไว้
    if (!isModalOpen.value && document.visibilityState === 'visible') {
      loadBookings(true)
    }
  }, 10000) // 10000 ms = 10 วินาที (ปรับเพิ่ม-ลดได้ตามต้องการ)
}

const stopPolling = () => {
  if (pollingTimer) {
    clearInterval(pollingTimer)
    pollingTimer = null
  }
}

// ดึงข้อมูลทันทีเมื่อแอดมินสลับแท็บหรือเปิดหน้าจอจอมือถือกลับมาดู
const handleVisibilityChange = () => {
  if (document.visibilityState === 'visible') {
    loadBookings(true)
  }
}

onMounted(async () => {
  await Promise.all([loadBookings(), loadMasterData()])
  startPolling()
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  stopPolling()
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})

const openWalkInModal = async () => {
  walkInForm.service_id = services.value[0]?.id || ''
  walkInForm.staff_id = ''
  walkInForm.booking_date = selectedDate.value || today
  walkInForm.start_time = ''
  walkInForm.first_name = ''
  walkInForm.phone = ''
  isModalOpen.value = true
  if (walkInForm.service_id) await fetchSlots()
}

const fetchSlots = async () => {
  if (!walkInForm.service_id || !walkInForm.booking_date) return
  loadingSlots.value = true
  walkInForm.start_time = ''
  try {
    const params = new URLSearchParams({
      date: walkInForm.booking_date,
      service_id: String(walkInForm.service_id),
    })
    if (walkInForm.staff_id) params.append('staff_id', String(walkInForm.staff_id))

    availableSlots.value = await $fetch<any[]>(
      `${apiBase}/admin/bookings/slots?${params.toString()}`,
      { headers: headers.value }
    )
  } finally {
    loadingSlots.value = false
  }
}

const submitWalkIn = async () => {
  saving.value = true
  try {
    await $fetch(`${apiBase}/admin/bookings`, {
      method: 'POST',
      headers: headers.value,
      body: {
        ...walkInForm,
        staff_id: walkInForm.staff_id ? Number(walkInForm.staff_id) : undefined,
        booking_type: 'Walk-in',
      },
    })
    isModalOpen.value = false
    await loadBookings()

    Swal.fire({
      icon: 'success',
      title: 'บันทึกคิว Walk-in เรียบร้อย!',
      text: 'ระบบล็อกช่วงเวลานี้ในตารางคิวออนไลน์แล้ว',
      timer: 1800,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'ไม่สามารถจองคิวได้',
      text: err?.data?.message || 'ช่วงเวลานี้ถูกจองตัดหน้าไปแล้ว กรุณาเลือกเวลาใหม่',
      confirmButtonColor: '#059669',
    })
    await fetchSlots()
  } finally {
    saving.value = false
  }
}

const changeStatus = async (booking: any, nextStatus: string) => {
  try {
    await $fetch(`${apiBase}/admin/bookings/${booking.id}/status`, {
      method: 'PATCH',
      headers: headers.value,
      body: { status: nextStatus },
    })
    await loadBookings()

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title:
        nextStatus === 'เสร็จสิ้น'
          ? `อัปเดตเสร็จสิ้น และเพิ่มแต้มให้ ${booking.customer?.first_name} แล้ว`
          : `เปลี่ยนสถานะคิวเป็น "${nextStatus}"`,
      showConfirmButton: false,
      timer: 2200,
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

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
  })
}
</script>