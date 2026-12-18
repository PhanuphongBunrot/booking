<template>
  <div class="pb-12">
    <main class="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <!-- หัวข้อหน้าและปุ่มเพิ่มบริการ -->
      <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-lg sm:text-xl font-bold text-slate-800">จัดการเมนูบริการ</h1>
          <p class="text-xs text-slate-500 mt-0.5">
            {{ canUsePoints
              ? 'กำหนดรายการบริการ ระยะเวลา ราคา และแต้มสะสมที่ลูกค้าจะได้รับ'
              : 'กำหนดรายการบริการ ระยะเวลา และราคาค่าบริการของร้าน' }}
          </p>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <!-- ปุ่มกดดูสอนใช้งานซ้ำได้ตลอด -->
          <button
            type="button"
            @click="startServicesTour(true)"
            class="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <span>? สอนใช้งาน</span>
          </button>

          <button
            id="tour-add-service-btn"
            @click="openModal()"
            class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer shrink-0"
          >
            + เพิ่มเมนูบริการ
          </button>
        </div>
      </div>

      <!-- โซนรายการบริการ -->
      <div id="tour-service-list-section">
        <!-- ตารางแสดงรายการบริการ (Desktop) / การ์ด (Mobile) -->
        <div v-if="services.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="item in services"
            :key="item.id"
            class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between gap-4 transition hover:border-emerald-200"
            :class="!item.is_active ? 'opacity-65' : ''"
          >
            <div class="space-y-3">
              <div class="flex items-start justify-between gap-2">
                <h3 class="font-bold text-slate-800 text-base leading-snug">{{ item.name }}</h3>
                <button
                  @click="toggleActive(item)"
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer shrink-0 transition"
                  :class="item.is_active
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-500 border border-slate-200'"
                >
                  {{ item.is_active ? 'เปิดให้บริการ' : 'ปิดชั่วคราว' }}
                </button>
              </div>

              <!-- รายละเอียด เวลา / ราคา / แต้ม (ปรับเป็น 2 คอลัมน์อัตโนมัติถ้าไม่มีสิทธิ์สะสมแต้ม) -->
              <div class="grid gap-2 pt-2" :class="canUsePoints ? 'grid-cols-3' : 'grid-cols-2'">
                <div class="bg-slate-50 rounded-xl p-2.5 text-center border border-slate-100">
                  <p class="text-[11px] text-slate-400">ระยะเวลา</p>
                  <p class="font-bold text-slate-700 text-xs sm:text-sm mt-0.5">{{ formatDuration(item.duration_minutes) }}</p>
                </div>
                <div class="bg-slate-50 rounded-xl p-2.5 text-center border border-slate-100">
                  <p class="text-[11px] text-slate-400">ราคา</p>
                  <p class="font-bold text-emerald-600 text-xs sm:text-sm mt-0.5">฿{{ Number(item.price).toLocaleString() }}</p>
                </div>
                <div v-if="canUsePoints" class="bg-amber-50/70 rounded-xl p-2.5 text-center border border-amber-100">
                  <p class="text-[11px] text-amber-700/80">แต้มที่ได้</p>
                  <p class="font-bold text-amber-700 text-xs sm:text-sm mt-0.5">+{{ item.points }} แต้ม</p>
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
                @click="deleteService(item)"
                class="px-3.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-medium cursor-pointer"
              >
                ลบ
              </button>
            </div>
          </div>
        </div>

        <!-- กรณียังไม่มีบริการ -->
        <div
          v-else
          class="bg-white rounded-2xl p-12 text-center text-slate-400 text-sm border border-dashed border-slate-200"
        >
          ยังไม่มีเมนูบริการ กดปุ่ม "+ เพิ่มเมนูบริการ" ด้านบนเพื่อสร้างรายการแรกของร้าน
        </div>
      </div>
    </main>

    <!-- Modal เพิ่ม/แก้ไขเมนูบริการ -->
    <div v-if="isModalOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 class="text-base font-bold text-slate-800">{{ editingId ? 'แก้ไขเมนูบริการ' : 'เพิ่มเมนูบริการใหม่' }}</h2>
          <button @click="isModalOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="saveService" class="p-6 space-y-4 text-sm">
          <div>
            <label class="block font-medium text-slate-700 mb-1">ชื่อบริการ *</label>
            <input
              v-model="form.name"
              required
              placeholder="เช่น นวดแผนไทย 1 ชั่วโมง, ตัดผมชาย"
              class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-medium text-slate-700 mb-1">ระยะเวลา (นาที) *</label>
              <input
                v-model.number="form.duration_minutes"
                type="number"
                min="10"
                step="5"
                required
                placeholder="60"
                class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500"
              />
              <p class="text-[11px] text-slate-400 mt-1">60 นาที = 1 ชั่วโมง</p>
            </div>

            <div>
              <label class="block font-medium text-slate-700 mb-1">ราคา (บาท) *</label>
              <input
                v-model.number="form.price"
                type="number"
                min="0"
                step="1"
                required
                placeholder="300"
                class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div class="grid gap-3" :class="canUsePoints ? 'grid-cols-2' : 'grid-cols-1'">
            <!-- แสดงช่องกรอกแต้มเฉพาะร้านที่มีสิทธิ์สะสมแต้มในแพ็คเกจ -->
            <div v-if="canUsePoints">
              <label class="block font-medium text-slate-700 mb-1">แต้มที่ได้รับ *</label>
              <input
                v-model.number="form.points"
                type="number"
                min="0"
                required
                placeholder="10"
                class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label class="block font-medium text-slate-700 mb-1">สถานะ</label>
              <select v-model="form.is_active" class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500">
                <option :value="true">เปิดให้บริการ</option>
                <option :value="false">ปิดชั่วคราว</option>
              </select>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" @click="isModalOpen = false" class="px-4 py-2 border border-slate-200 rounded-xl text-slate-700 font-medium cursor-pointer">
              ยกเลิก
            </button>
            <button type="submit" :disabled="saving" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold cursor-pointer disabled:opacity-50">
              {{ saving ? 'กำลังบันทึก...' : 'บันทึกบริการ' }}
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

const shop = useState<any>('admin_my_shop')
const services = ref<any[]>([])
const isModalOpen = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)

const form = reactive({
  name: '',
  duration_minutes: 60,
  price: 0,
  points: 10,
  is_active: true,
})

// เช็กสิทธิ์สะสมแต้มจากแพ็คเกจของร้าน
const isPackageExpired = computed(() => {
  if (!shop.value?.package_expired_at) return false
  const exp = new Date(shop.value.package_expired_at)
  const now = new Date()
  exp.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return exp.getTime() < now.getTime()
})

const canUsePoints = computed(() => {
  if (!shop.value) return false
  if (isPackageExpired.value) return false
  // กรณีร้านค้าไม่ผูกแพ็คเกจ (เปิดทั้งหมดไม่จำกัด)
  if (!shop.value.package_id && !shop.value.package) return true

  let allowed = shop.value.package?.allowed_menus
  if (typeof allowed === 'string') {
    try { allowed = JSON.parse(allowed) } catch { allowed = [] }
  }
  if (!Array.isArray(allowed)) return false

  // รองรับทั้ง key 'promotions' (โปรโมชั่นแลกแต้ม) หรือ 'points' / 'loyalty'
  return allowed.includes('promotions') || allowed.includes('points') || allowed.includes('loyalty')
})

// =========================================================
// Product Tour สอนใช้งานหน้าจัดการเมนูบริการ (ธีม MeQ Booking)
// =========================================================
const startServicesTour = (force = false) => {
  if (typeof window === 'undefined') return
  const storageKey = 'meq_services_tour_done'
  if (localStorage.getItem(storageKey) === '1' && !force) return

  const isEmpty = services.value.length === 0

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
        element: '#tour-add-service-btn',
        popover: {
          title: '1. สร้างบริการอย่างน้อย 1 รายการ',
          description:
            'กดปุ่ม <strong>"+ เพิ่มเมนูบริการ"</strong> เพื่อใส่ชื่อบริการ <strong>ระยะเวลา</strong> และ <strong>ราคา</strong> เพื่อให้ลูกค้าเลือกจองได้',
          side: 'bottom',
          align: 'end',
        },
      },
      {
        element: '#tour-service-list-section',
        popover: {
          title: '2. จัดการรายการบริการ',
          description: isEmpty
            ? 'เมื่อคุณเพิ่มบริการแล้ว รายการจะมาแสดงตรงนี้ คุณจะสามารถกดป้าย <strong>"เปิดให้บริการ / ปิดชั่วคราว"</strong> หรือแก้ไข/ลบได้ตลอดเวลา'
            : 'รายการบริการทั้งหมดจะแสดงตรงนี้ คุณสามารถกดป้าย <strong>"เปิดให้บริการ / ปิดชั่วคราว"</strong> เพื่อซ่อนบริการ หรือกดแก้ไข/ลบได้ตลอดเวลา',
          side: 'bottom',
          align: 'start',
        },
      },
    ],
  })

  driverObj.drive()
}

const loadServices = async () => {
  const [servicesRes, shopRes] = await Promise.all([
    $fetch<any[]>(`${apiBase}/admin/services`, { headers: headers.value }),
    shop.value
      ? Promise.resolve(shop.value)
      : $fetch<any>(`${apiBase}/admin/my-shop`, { headers: headers.value }).catch(() => null),
  ])
  services.value = servicesRes
  if (shopRes) shop.value = shopRes
}

onMounted(async () => {
  await loadServices()
  setTimeout(() => {
    startServicesTour(false)
  }, 500)
})

const openModal = (item?: any) => {
  if (item) {
    editingId.value = item.id
    form.name = item.name
    form.duration_minutes = item.duration_minutes
    form.price = Number(item.price)
    form.points = canUsePoints.value ? item.points : 0
    form.is_active = item.is_active
  } else {
    editingId.value = null
    form.name = ''
    form.duration_minutes = 60
    form.price = 0
    form.points = canUsePoints.value ? 10 : 0
    form.is_active = true
  }
  isModalOpen.value = true
}

const saveService = async () => {
  saving.value = true
  try {
    const payload = {
      ...form,
      points: canUsePoints.value ? Number(form.points || 0) : 0,
    }

    if (editingId.value) {
      await $fetch(`${apiBase}/admin/services/${editingId.value}`, {
        method: 'PATCH',
        headers: headers.value,
        body: payload,
      })
    } else {
      await $fetch(`${apiBase}/admin/services`, {
        method: 'POST',
        headers: headers.value,
        body: payload,
      })
    }
    isModalOpen.value = false
    await loadServices()

    Swal.fire({
      icon: 'success',
      title: editingId.value ? 'แก้ไขเมนูบริการเรียบร้อย!' : 'เพิ่มเมนูบริการเรียบร้อย!',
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
    await $fetch(`${apiBase}/admin/services/${item.id}`, {
      method: 'PATCH',
      headers: headers.value,
      body: { is_active: !item.is_active },
    })
    await loadServices()
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: !item.is_active ? 'เปิดให้บริการแล้ว' : 'ปิดให้บริการชั่วคราวแล้ว',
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

const deleteService = async (item: any) => {
  const res = await Swal.fire({
    title: 'ยืนยันการลบเมนูบริการ?',
    text: `ต้องการลบ "${item.name}" ใช่หรือไม่?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'ลบบริการ',
    cancelButtonText: 'ยกเลิก',
  })

  if (!res.isConfirmed) return

  try {
    await $fetch(`${apiBase}/admin/services/${item.id}`, {
      method: 'DELETE',
      headers: headers.value,
    })
    await loadServices()
    Swal.fire({
      icon: 'success',
      title: 'ลบเมนูบริการเรียบร้อยแล้ว',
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

const formatDuration = (mins: number) => {
  if (mins < 60) return `${mins} นาที`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m > 0 ? `${h} ชม. ${m} น.` : `${h} ชั่วโมง`
}
</script>