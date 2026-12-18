<template>
  <div class="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
    <!-- หัวข้อหน้า + ปุ่มสอนใช้งาน & สร้างโปรโมชั่น -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div class="min-w-0 flex-1">
        <h1 class="text-lg sm:text-xl font-bold text-slate-800">โปรโมชั่นแลกแต้มสะสม</h1>
        <p class="text-xs text-slate-500 mt-0.5">
          ตั้งค่าของรางวัลให้ลูกค้าใช้แต้มแลก แยกประเภทคูปองหน้าร้าน บริการฟรี (จองคิวช่าง) และส่วนลด
        </p>
      </div>

      <div class="flex items-center gap-2 shrink-0 flex-nowrap">
        <!-- ปุ่มกดดูสอนใช้งานซ้ำได้ตลอด -->
        <button
          type="button"
          @click="startPromotionsTour(true)"
          class="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer whitespace-nowrap"
        >
          <span>? สอนใช้งาน</span>
        </button>

        <button
          id="tour-add-promo-btn"
          @click="openModal()"
          class="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-bold shadow-xs transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <span>+ เพิ่มโปรโมชั่นใหม่</span>
        </button>
      </div>
    </div>

    <!-- โซนรายการโปรโมชั่น -->
    <div id="tour-promo-list-section">
      <!-- รายการโปรโมชั่น -->
      <div v-if="loading" class="text-center py-12 text-slate-400 text-sm">กำลังโหลดข้อมูลโปรโมชั่น...</div>

      <div v-else-if="promotions.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="promo in promotions"
          :key="promo.id"
          class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
          :class="{ 'opacity-60': !promo.is_active }"
        >
          <div class="space-y-3">
            <!-- แถวบน: ป้ายประเภท + จำนวนแต้มที่ใช้ -->
            <div class="flex items-center justify-between gap-2">
              <span
                class="px-2.5 py-1 rounded-lg text-[11px] font-bold"
                :class="getTypeBadge(promo.type).class"
              >
                {{ getTypeBadge(promo.type).label }}
              </span>

              <span class="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-extrabold">
                ใช้ {{ Number(promo.points_required).toLocaleString() }} แต้ม
              </span>
            </div>

            <!-- ชื่อโปรโมชั่น & รายละเอียด -->
            <div>
              <h3 class="font-bold text-slate-800 text-base">{{ promo.name }}</h3>
              <p v-if="promo.description" class="text-xs text-slate-500 mt-1 line-clamp-2">{{ promo.description }}</p>
            </div>

            <!-- กล่องข้อมูลเฉพาะประเภท -->
            <div
              v-if="promo.type === 'free_service'"
              class="p-2.5 rounded-xl bg-indigo-50/80 border border-indigo-100 text-xs text-indigo-800 space-y-0.5"
            >
              <p class="font-bold">ผูกบริการ: {{ promo.service?.name || `Service #${promo.service_id}` }}</p>
              <p class="text-[11px] text-indigo-600">
                ลูกค้าต้องกดจองคิวล่วงหน้า (ล็อกคิวช่าง {{ promo.service?.duration_minutes || '-' }} นาที)
              </p>
            </div>

            <div
              v-else-if="promo.type === 'discount'"
              class="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-100 text-xs text-emerald-800"
            >
              <span class="font-bold">
                มูลค่าส่วนลด:
                {{ promo.discount_type === 'percent' ? `${Number(promo.discount_value)}%` : `฿${Number(promo.discount_value).toLocaleString()}` }}
              </span>
              <span class="block text-[11px] text-emerald-600 mt-0.5">ใช้ลดราคาตอนจองคิวหรือหน้าเคาน์เตอร์</span>
            </div>

            <div
              v-else
              class="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-[11px] text-slate-600"
            >
              ออกเป็นบัตร E-Voucher ยื่นรับของแถม/บริการเสริมที่หน้าร้าน
            </div>
          </div>

          <!-- ส่วนท้าย: วันหมดอายุ + ปุ่มจัดการ -->
          <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
            <span class="text-slate-400">
              {{ promo.expired_at ? `หมดเขต ${formatThaiDate(promo.expired_at)}` : 'ไม่มีวันหมดอายุ' }}
            </span>

            <div class="flex items-center gap-1.5">
              <button
                @click="openModal(promo)"
                class="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
              >
                แก้ไข
              </button>
              <button
                @click="deletePromo(promo)"
                class="px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold cursor-pointer"
              >
                ลบ
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="bg-white rounded-2xl p-10 text-center border border-slate-200/80 text-slate-400 text-sm">
        ยังไม่มีโปรโมชั่นแลกแต้ม กดปุ่ม "+ เพิ่มโปรโมชั่นใหม่" เพื่อเริ่มต้น
      </div>
    </div>

    <!-- Modal เพิ่ม / แก้ไขโปรโมชั่น -->
    <div v-if="isModalOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden max-h-[90dvh] flex flex-col">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <h2 class="text-base font-bold text-slate-800">
            {{ isEditing ? 'แก้ไขโปรโมชั่นแลกแต้ม' : 'เพิ่มโปรโมชั่นแลกแต้มใหม่' }}
          </h2>
          <button @click="isModalOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="savePromo" class="p-5 space-y-4 text-sm overflow-y-auto">
          <!-- 1. เลือกประเภทโปรโมชั่น (3 ตัวเลือกหลัก) -->
          <div>
            <label class="block font-bold text-slate-700 mb-1.5">1. ประเภทโปรโมชั่น *</label>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                @click="form.type = 'free_service'"
                class="p-3 rounded-xl border text-left transition cursor-pointer"
                :class="form.type === 'free_service'
                  ? 'bg-indigo-50 border-indigo-500 text-indigo-900 ring-1 ring-indigo-500'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'"
              >
                <span class="font-bold block">บริการฟรี (ใช้ช่าง)</span>
                <span class="text-[10px] opacity-80">ต้องจองคิวล่วงหน้า</span>
              </button>

              <button
                type="button"
                @click="form.type = 'discount'"
                class="p-3 rounded-xl border text-left transition cursor-pointer"
                :class="form.type === 'discount'
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-1 ring-emerald-500'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'"
              >
                <span class="font-bold block">คูปองส่วนลด</span>
                <span class="text-[10px] opacity-80">ลดเงิน / ลด %</span>
              </button>

              <button
                type="button"
                @click="form.type = 'voucher'"
                class="p-3 rounded-xl border text-left transition cursor-pointer"
                :class="form.type === 'voucher'
                  ? 'bg-amber-50 border-amber-500 text-amber-900 ring-1 ring-amber-500'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'"
              >
                <span class="font-bold block">ของแถมหน้าร้าน</span>
                <span class="text-[10px] opacity-80">ยื่นบัตรรับหน้าเคาน์เตอร์</span>
              </button>
            </div>
          </div>

          <!-- ตัวเลือกย่อยตามประเภทที่เลือก -->
          <div v-if="form.type === 'free_service'" class="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200/80 space-y-2">
            <label class="block font-bold text-indigo-900 text-xs">เลือกบริการที่ลูกค้าจะได้รับฟรี *</label>
            <select
              v-model="form.service_id"
              required
              class="w-full border border-indigo-200 rounded-xl p-2.5 bg-white text-xs sm:text-sm outline-none focus:border-indigo-500"
            >
              <option :value="null" disabled>-- กรุณาเลือกบริการในร้าน --</option>
              <option v-for="srv in services" :key="srv.id" :value="srv.id">
                {{ srv.name }} (ปกติ ฿{{ Number(srv.price).toLocaleString() }} • {{ srv.duration_minutes }} นาที)
              </option>
            </select>
            <p class="text-[11px] text-indigo-700">
              เมื่อลูกค้าแลกแต้ม ระบบจะมีปุ่มให้กดจองคิวบริการนี้ (ราคา ฿0) และล็อกเวลาช่างให้อัตโนมัติ
            </p>
          </div>

          <div v-else-if="form.type === 'discount'" class="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-emerald-900 text-xs mb-1">รูปแบบส่วนลด *</label>
              <select
                v-model="form.discount_type"
                required
                class="w-full border border-emerald-200 rounded-xl p-2.5 bg-white text-xs sm:text-sm outline-none focus:border-emerald-500"
              >
                <option value="fixed">ลดเป็นบาท (฿)</option>
                <option value="percent">ลดเป็นเปอร์เซ็นต์ (%)</option>
              </select>
            </div>
            <div>
              <label class="block font-bold text-emerald-900 text-xs mb-1">มูลค่าส่วนลด *</label>
              <input
                v-model.number="form.discount_value"
                type="number"
                min="1"
                required
                :placeholder="form.discount_type === 'percent' ? 'เช่น 15' : 'เช่น 100'"
                class="w-full border border-emerald-200 rounded-xl p-2.5 bg-white text-xs sm:text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <!-- ชื่อโปรโมชั่น -->
          <div>
            <label class="block font-bold text-slate-700 mb-1">2. ชื่อโปรโมชั่น *</label>
            <input
              v-model="form.name"
              required
              placeholder="เช่น ฟรี นวดแผนไทย 60 นาที หรือ ส่วนลด 100 บาท"
              class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-amber-500"
            />
          </div>

          <!-- แต้มที่ใช้ + วันหมดอายุ -->
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">3. แต้มที่ใช้แลก *</label>
              <input
                v-model.number="form.points_required"
                type="number"
                min="1"
                required
                placeholder="100"
                class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label class="block font-bold text-slate-700 mb-1">วันหมดอายุโปรโมชั่น</label>
              <input
                v-model="form.expired_at"
                type="date"
                class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <!-- รายละเอียดเพิ่มเติม -->
          <div>
            <label class="block font-bold text-slate-700 mb-1">เงื่อนไข / รายละเอียดเพิ่มเติม</label>
            <textarea
              v-model="form.description"
              rows="2"
              placeholder="เช่น ใช้ได้ทุกวันจันทร์ - ศุกร์ ไม่สามารถแลกเปลี่ยนเป็นเงินสดได้"
              class="w-full border border-slate-200 rounded-xl p-2.5 text-xs outline-none focus:border-amber-500"
            ></textarea>
          </div>

          <label class="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input v-model="form.is_active" type="checkbox" class="rounded text-amber-500" />
            <span>เปิดใช้งานโปรโมชั่นนี้ให้ลูกค้าแลกได้ทันที</span>
          </label>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              @click="isModalOpen = false"
              class="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              :disabled="saving"
              class="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {{ saving ? 'กำลังบันทึก...' : 'บันทึกโปรโมชั่น' }}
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

const loading = ref(true)
const saving = ref(false)
const promotions = ref<any[]>([])
const services = ref<any[]>([])

const isModalOpen = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)

const form = reactive({
  type: 'free_service' as 'voucher' | 'free_service' | 'discount',
  service_id: null as number | null,
  discount_type: 'fixed' as 'fixed' | 'percent',
  discount_value: 100 as number | null,
  name: '',
  description: '',
  points_required: 100,
  expired_at: '',
  is_active: true,
})

// =========================================================
// Product Tour สอนใช้งานหน้าโปรโมชั่นแลกแต้มสะสม (ธีม MeQ Booking)
// =========================================================
const startPromotionsTour = (force = false) => {
  if (typeof window === 'undefined') return
  const storageKey = 'meq_promotions_tour_done'
  if (localStorage.getItem(storageKey) === '1' && !force) return

  const isEmpty = promotions.value.length === 0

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
        element: '#tour-add-promo-btn',
        popover: {
          title: '1. เพิ่มโปรโมชั่นแลกแต้ม',
          description:
            'กดปุ่ม <strong>"+ เพิ่มโปรโมชั่นใหม่"</strong> เพื่อสร้างของรางวัลได้ 3 แบบ คือ <strong>บริการฟรี (จองคิวช่าง)</strong>, <strong>คูปองส่วนลด</strong> และ <strong>ของแถมหน้าร้าน</strong>',
          side: 'bottom',
          align: 'end',
        },
      },
      {
        element: '#tour-promo-list-section',
        popover: {
          title: '2. จัดการรายการโปรโมชั่น',
          description: isEmpty
            ? 'เมื่อคุณสร้างโปรโมชั่นแล้ว รายการทั้งหมดจะมาแสดงตรงนี้ เพื่อให้คุณตรวจสอบแต้มที่ใช้ วันหมดอายุ และแก้ไข/ลบได้ตลอดเวลาครับ'
            : 'รายการโปรโมชั่นทั้งหมดจะแสดงตรงนี้ คุณสามารถตรวจสอบ <strong>ประเภทโปรฯ</strong>, <strong>จำนวนแต้มที่ใช้</strong> และกดแก้ไข/ลบได้ตลอดเวลา',
          side: 'bottom',
          align: 'start',
        },
      },
    ],
  })

  driverObj.drive()
}

const getTypeBadge = (type?: string) => {
  if (type === 'free_service') {
    return { label: 'บริการฟรี (จองคิวช่าง)', class: 'bg-indigo-50 text-indigo-700 border border-indigo-200/70' }
  }
  if (type === 'discount') {
    return { label: 'คูปองส่วนลด', class: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70' }
  }
  return { label: 'ของแถม / ยื่นหน้าร้าน', class: 'bg-slate-100 text-slate-700 border border-slate-200/70' }
}

const fetchAll = async () => {
  loading.value = true
  try {
    const [promoRes, srvRes] = await Promise.all([
      $fetch<any[]>(`${apiBase}/admin/promotions`, { headers: headers.value }).catch(() => []),
      $fetch<any[]>(`${apiBase}/admin/services`, { headers: headers.value }).catch(() => []),
    ])
    promotions.value = promoRes
    services.value = srvRes
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await fetchAll()
  setTimeout(() => {
    startPromotionsTour(false)
  }, 500)
})

const openModal = (promo: any = null) => {
  if (promo) {
    isEditing.value = true
    editingId.value = promo.id
    Object.assign(form, {
      type: promo.type || 'voucher',
      service_id: promo.service_id ?? promo.service?.id ?? null,
      discount_type: promo.discount_type || 'fixed',
      discount_value: promo.discount_value ? Number(promo.discount_value) : 100,
      name: promo.name || '',
      description: promo.description || '',
      points_required: Number(promo.points_required || 100),
      expired_at: promo.expired_at ? String(promo.expired_at).slice(0, 10) : '',
      is_active: promo.is_active !== false,
    })
  } else {
    isEditing.value = false
    editingId.value = null
    Object.assign(form, {
      type: 'free_service',
      service_id: services.value[0]?.id ?? null,
      discount_type: 'fixed',
      discount_value: 100,
      name: '',
      description: '',
      points_required: 100,
      expired_at: '',
      is_active: true,
    })
  }
  isModalOpen.value = true
}

const savePromo = async () => {
  saving.value = true
  try {
    const payload = {
      type: form.type,
      service_id: form.type === 'free_service' ? Number(form.service_id) : null,
      discount_type: form.type === 'discount' ? form.discount_type : null,
      discount_value: form.type === 'discount' ? Number(form.discount_value) : null,
      name: form.name.trim(),
      description: form.description?.trim() || null,
      points_required: Number(form.points_required),
      expired_at: form.expired_at || null,
      is_active: form.is_active,
    }

    if (isEditing.value && editingId.value) {
      await $fetch(`${apiBase}/admin/promotions/${editingId.value}`, {
        method: 'PATCH',
        headers: headers.value,
        body: payload,
      })
    } else {
      await $fetch(`${apiBase}/admin/promotions`, {
        method: 'POST',
        headers: headers.value,
        body: payload,
      })
    }

    isModalOpen.value = false
    await fetchAll()
    Swal.fire({ icon: 'success', title: 'บันทึกโปรโมชั่นเรียบร้อย', timer: 1400, showConfirmButton: false })
  } catch (err: any) {
    Swal.fire({ icon: 'error', title: 'บันทึกไม่สำเร็จ', text: err?.data?.message || 'เกิดข้อผิดพลาด' })
  } finally {
    saving.value = false
  }
}

const deletePromo = async (promo: any) => {
  const res = await Swal.fire({
    title: `ลบโปรโมชั่น "${promo.name}"?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'ลบรายการ',
    cancelButtonText: 'ยกเลิก',
  })
  if (!res.isConfirmed) return

  await $fetch(`${apiBase}/admin/promotions/${promo.id}`, {
    method: 'DELETE',
    headers: headers.value,
  })
  await fetchAll()
}

const formatThaiDate = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
</script>