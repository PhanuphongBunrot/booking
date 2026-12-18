<template>
  <div class="pb-12">
    <main class="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <!-- หัวข้อหน้าและปุ่มสร้างคูปอง -->
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-lg sm:text-xl font-bold text-slate-800">จัดการคูปองส่วนลด</h1>
          <p class="text-xs text-slate-500 mt-0.5">สร้างโค้ดส่วนลดแบบบาทหรือเปอร์เซ็นต์ กำหนดจำนวนสิทธิ์ และวันหมดอายุ</p>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <!-- ปุ่มกดดูสอนใช้งานซ้ำได้ตลอด -->
          <button
            type="button"
            @click="startCouponsTour(true)"
            class="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <span>? สอนใช้งาน</span>
          </button>

          <button
            id="tour-add-coupon-btn"
            @click="openModal()"
            class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer shrink-0"
          >
            + สร้างคูปองส่วนลด
          </button>
        </div>
      </div>

      <!-- โซนรายการคูปอง -->
      <div id="tour-coupon-list-section">
        <!-- รายการคูปอง -->
        <div v-if="coupons.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="item in coupons"
            :key="item.id"
            class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between gap-4 transition hover:border-emerald-200"
            :class="(!item.is_active || isExpired(item.expired_at) || item.used_count >= item.usage_limit) ? 'opacity-70' : ''"
          >
            <div class="space-y-3">
              <!-- แถวโค้ดส่วนลด + ปุ่มเปิด/ปิด -->
              <div class="flex items-center justify-between gap-2">
                <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-dashed border-emerald-400 text-emerald-800">
                  <span class="font-mono font-bold text-sm sm:text-base tracking-wider">{{ item.code }}</span>
                  <button
                    type="button"
                    @click="copyCode(item.code)"
                    title="คัดลอกโค้ด"
                    class="text-emerald-600 hover:text-emerald-900 cursor-pointer"
                  >
                    <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                    </svg>
                  </button>
                </div>

                <button
                  @click="toggleActive(item)"
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer shrink-0 transition"
                  :class="item.is_active
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-500 border border-slate-200'"
                >
                  {{ item.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน' }}
                </button>
              </div>

              <!-- มูลค่าส่วนลด -->
              <div class="bg-slate-50 rounded-xl p-3 border border-slate-100 flex items-center justify-between">
                <span class="text-xs text-slate-500">มูลค่าส่วนลด</span>
                <span class="font-bold text-emerald-600 text-base sm:text-lg">
                  {{ item.discount_type === 'percent' ? `ลด ${Number(item.discount_value)}%` : `ลด ฿${Number(item.discount_value).toLocaleString()}` }}
                </span>
              </div>

              <!-- จำนวนสิทธิ์ & วันหมดอายุ -->
              <div class="grid grid-cols-2 gap-2.5">
                <div
                  class="rounded-xl p-2.5 border"
                  :class="item.used_count >= item.usage_limit ? 'bg-rose-50/80 border-rose-100' : 'bg-slate-50 border-slate-100'"
                >
                  <p class="text-[11px] text-slate-400">สิทธิ์ที่ใช้ไป</p>
                  <p
                    class="font-bold text-xs sm:text-sm mt-0.5"
                    :class="item.used_count >= item.usage_limit ? 'text-rose-700' : 'text-slate-700'"
                  >
                    {{ item.used_count }} / {{ item.usage_limit }} สิทธิ์
                  </p>
                </div>

                <div
                  class="rounded-xl p-2.5 border"
                  :class="isExpired(item.expired_at) ? 'bg-rose-50/80 border-rose-100' : 'bg-slate-50 border-slate-100'"
                >
                  <p class="text-[11px]" :class="isExpired(item.expired_at) ? 'text-rose-600' : 'text-slate-400'">
                    {{ isExpired(item.expired_at) ? 'หมดอายุแล้ว' : 'วันหมดอายุ' }}
                  </p>
                  <p
                    class="font-bold text-xs sm:text-sm mt-0.5"
                    :class="isExpired(item.expired_at) ? 'text-rose-700' : 'text-slate-700'"
                  >
                    {{ formatDate(item.expired_at) }}
                  </p>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 text-xs">
              <button
                @click="openModal(item)"
                class="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
              >
                แก้ไข
              </button>
              <button
                @click="deleteCoupon(item)"
                class="px-3.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-medium cursor-pointer"
              >
                ลบ
              </button>
            </div>
          </div>
        </div>

        <!-- กรณียังไม่มีคูปอง -->
        <div
          v-else
          class="bg-white rounded-2xl p-12 text-center text-slate-400 text-sm border border-dashed border-slate-200"
        >
          ยังไม่มีคูปองส่วนลด กดปุ่ม "+ สร้างคูปองส่วนลด" ด้านบนเพื่อสร้างโค้ดให้ลูกค้าใช้ตอนจองคิว
        </div>
      </div>
    </main>

    <!-- Modal เพิ่ม/แก้ไขคูปอง -->
    <div v-if="isModalOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 class="text-base font-bold text-slate-800">{{ editingId ? 'แก้ไขคูปองส่วนลด' : 'สร้างคูปองส่วนลดใหม่' }}</h2>
          <button @click="isModalOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="saveCoupon" class="p-6 space-y-4 text-sm">
          <div>
            <label class="block font-medium text-slate-700 mb-1">โค้ดส่วนลด *</label>
            <input
              v-model="form.code"
              required
              placeholder="เช่น NEW50, WELCOME10"
              class="w-full border border-slate-200 rounded-xl p-2.5 font-mono uppercase outline-none focus:border-emerald-500"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-medium text-slate-700 mb-1">ประเภทส่วนลด *</label>
              <select v-model="form.discount_type" class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500">
                <option value="baht">ลดเป็นบาท (฿)</option>
                <option value="percent">ลดเป็นเปอร์เซ็นต์ (%)</option>
              </select>
            </div>

            <div>
              <label class="block font-medium text-slate-700 mb-1">
                {{ form.discount_type === 'percent' ? 'จำนวนส่วนลด (%) *' : 'จำนวนส่วนลด (บาท) *' }}
              </label>
              <input
                v-model.number="form.discount_value"
                type="number"
                min="1"
                :max="form.discount_type === 'percent' ? 100 : undefined"
                required
                placeholder="50"
                class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-medium text-slate-700 mb-1">จำนวนสิทธิ์ทั้งหมด *</label>
              <input
                v-model.number="form.usage_limit"
                type="number"
                min="1"
                required
                placeholder="50"
                class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label class="block font-medium text-slate-700 mb-1">วันหมดอายุ *</label>
              <input
                v-model="form.expired_at"
                type="date"
                required
                class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label class="block font-medium text-slate-700 mb-1">สถานะการใช้งาน</label>
            <select v-model="form.is_active" class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500">
              <option :value="true">เปิดใช้งาน</option>
              <option :value="false">ปิดใช้งานชั่วคราว</option>
            </select>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" @click="isModalOpen = false" class="px-4 py-2 border border-slate-200 rounded-xl text-slate-700 font-medium cursor-pointer">
              ยกเลิก
            </button>
            <button type="submit" :disabled="saving" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold cursor-pointer disabled:opacity-50">
              {{ saving ? 'กำลังบันทึก...' : 'บันทึกคูปอง' }}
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

const coupons = ref<any[]>([])
const isModalOpen = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)

const form = reactive({
  code: '',
  discount_type: 'baht',
  discount_value: 50,
  usage_limit: 50,
  expired_at: '',
  is_active: true,
})

// =========================================================
// Product Tour สอนใช้งานหน้าจัดการคูปองส่วนลด (ธีม MeQ Booking)
// =========================================================
const startCouponsTour = (force = false) => {
  if (typeof window === 'undefined') return
  const storageKey = 'meq_coupons_tour_done'
  if (localStorage.getItem(storageKey) === '1' && !force) return

  const isEmpty = coupons.value.length === 0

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
        element: '#tour-add-coupon-btn',
        popover: {
          title: '1. สร้างโค้ดส่วนลดให้ลูกค้า',
          description:
            'กดปุ่ม <strong>"+ สร้างคูปองส่วนลด"</strong> เพื่อตั้งชื่อโค้ด เลือกลดเป็น <strong>บาท / เปอร์เซ็นต์</strong> กำหนดจำนวนสิทธิ์ และวันหมดอายุ',
          side: 'bottom',
          align: 'end',
        },
      },
      {
        element: '#tour-coupon-list-section',
        popover: {
          title: '2. คัดลอกโค้ด & จัดการสถานะ',
          description: isEmpty
            ? 'เมื่อสร้างคูปองแล้ว รายการจะมาแสดงตรงนี้ คุณจะสามารถกด<strong>คัดลอกโค้ด</strong>ไปโปรโมท หรือเปิด/ปิดใช้งานได้ตลอดเวลา'
            : 'รายการคูปองทั้งหมดจะแสดงตรงนี้ กดไอคอนข้างโค้ดเพื่อ<strong>คัดลอก</strong> หรือกดป้าย <strong>"เปิด / ปิดใช้งาน"</strong> รวมถึงแก้ไข/ลบได้ตลอดเวลา',
          side: 'bottom',
          align: 'start',
        },
      },
    ],
  })

  driverObj.drive()
}

const loadCoupons = async () => {
  coupons.value = await $fetch<any[]>(`${apiBase}/admin/coupons`, {
    headers: headers.value,
  })
}

onMounted(async () => {
  await loadCoupons()
  setTimeout(() => {
    startCouponsTour(false)
  }, 500)
})

const openModal = (item?: any) => {
  if (item) {
    editingId.value = item.id
    form.code = item.code
    form.discount_type = item.discount_type
    form.discount_value = Number(item.discount_value)
    form.usage_limit = item.usage_limit
    form.expired_at = item.expired_at
    form.is_active = item.is_active
  } else {
    editingId.value = null
    form.code = ''
    form.discount_type = 'baht'
    form.discount_value = 50
    form.usage_limit = 50
    form.expired_at = ''
    form.is_active = true
  }
  isModalOpen.value = true
}

const saveCoupon = async () => {
  saving.value = true
  try {
    const payload = { ...form, code: form.code.trim().toUpperCase() }
    if (editingId.value) {
      await $fetch(`${apiBase}/admin/coupons/${editingId.value}`, {
        method: 'PATCH',
        headers: headers.value,
        body: payload,
      })
    } else {
      await $fetch(`${apiBase}/admin/coupons`, {
        method: 'POST',
        headers: headers.value,
        body: payload,
      })
    }
    isModalOpen.value = false
    await loadCoupons()

    Swal.fire({
      icon: 'success',
      title: editingId.value ? 'แก้ไขคูปองเรียบร้อย!' : 'สร้างคูปองเรียบร้อย!',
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
    saving.value = false
  }
}

const toggleActive = async (item: any) => {
  try {
    await $fetch(`${apiBase}/admin/coupons/${item.id}`, {
      method: 'PATCH',
      headers: headers.value,
      body: { is_active: !item.is_active },
    })
    await loadCoupons()

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: !item.is_active ? 'เปิดใช้งานคูปองแล้ว' : 'ปิดใช้งานชั่วคราวแล้ว',
      showConfirmButton: false,
      timer: 1800,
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

const deleteCoupon = async (item: any) => {
  const res = await Swal.fire({
    title: 'ยืนยันการลบคูปอง?',
    text: `ต้องการลบโค้ด "${item.code}" ใช่หรือไม่?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'ลบคูปอง',
    cancelButtonText: 'ยกเลิก',
  })

  if (!res.isConfirmed) return

  try {
    await $fetch(`${apiBase}/admin/coupons/${item.id}`, {
      method: 'DELETE',
      headers: headers.value,
    })
    await loadCoupons()

    Swal.fire({
      icon: 'success',
      title: 'ลบคูปองเรียบร้อยแล้ว',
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

const copyCode = async (code: string) => {
  await navigator.clipboard.writeText(code)
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'success',
    title: `คัดลอกโค้ด "${code}" แล้ว`,
    showConfirmButton: false,
    timer: 1500,
  })
}

const isExpired = (dateStr: string) => {
  if (!dateStr) return false
  const today = new Date().toISOString().split('T')[0]
  return dateStr < today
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