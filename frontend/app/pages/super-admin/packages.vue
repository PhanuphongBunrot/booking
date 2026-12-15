<template>
  <div class="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-slate-800">จัดการแพ็คเกจ & สิทธิ์เมนูร้านค้า</h1>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">สร้างแพ็คเกจ กำหนดระยะเวลาใช้งาน ป้ายแนะนำ และเลือกสิทธิ์ที่อนุญาตให้ร้านค้าใช้งานได้</p>
      </div>
      <button
        @click="openPackageModal()"
        class="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer"
      >
        + สร้างแพ็คเกจใหม่
      </button>
    </div>

    <div v-if="loading" class="text-center py-12 text-slate-400 text-sm">กำลังโหลดข้อมูลแพ็คเกจ...</div>

    <div v-else-if="packages.length" class="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
      <div
        v-for="pkg in packages"
        :key="pkg.id"
        class="relative rounded-2xl border p-5 flex flex-col justify-between gap-4 transition"
        :class="getThemeStyle(parseMeta(pkg.description).theme).card"
      >
        <!-- ป้ายแนะนำลอยด้านบนการ์ด (ถ้าตั้งค่าไว้) -->
        <div
          v-if="parseMeta(pkg.description).badge"
          class="absolute -top-3 right-4 px-3 py-0.5 rounded-full text-[11px] font-extrabold shadow-xs"
          :class="getThemeStyle(parseMeta(pkg.description).theme).badge"
        >
          ★ {{ parseMeta(pkg.description).badge }}
        </div>

        <div class="space-y-4">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="text-lg font-extrabold text-slate-800">{{ pkg.name }}</h3>
              <span
                :class="pkg.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'"
                class="px-2 py-0.5 rounded-full text-[10px] font-bold"
              >
                {{ pkg.is_active ? 'เปิดใช้งาน' : 'ปิดชั่วคราว' }}
              </span>
              <span
                v-if="pkg.is_trial"
                class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800"
              >
                ทดลองใช้ฟรี
              </span>
            </div>
            <p class="text-xs text-slate-500 mt-1">{{ parseMeta(pkg.description).text || 'ไม่มีคำอธิบายแพ็คเกจ' }}</p>
          </div>

          <div class="rounded-xl p-3 border" :class="getThemeStyle(parseMeta(pkg.description).theme).priceBox">
            <span class="text-2xl font-extrabold" :class="getThemeStyle(parseMeta(pkg.description).theme).priceText">
              {{ Number(pkg.price_monthly) === 0 ? 'ฟรี' : `฿${Number(pkg.price_monthly).toLocaleString()}` }}
            </span>
            <span class="text-xs text-slate-500"> / {{ pkg.duration_days || 30 }} วัน</span>
            <p class="text-[11px] text-slate-500 mt-1">ใช้งานอยู่: <strong>{{ pkg.shops?.length || 0 }}</strong> ร้านค้า</p>
          </div>

          <ul class="space-y-2 text-xs text-slate-700">
            <li v-for="(m, idx) in ADMIN_MENUS" :key="m.key" class="flex items-center justify-between py-0.5">
              <span>{{ idx + 1 }}. {{ m.label }}</span>
              <span
                :class="(pkg.allowed_menus || []).includes(m.key)
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-100 text-slate-400 border-slate-200'"
                class="px-2 py-0.5 rounded-md text-[11px] font-bold border"
              >
                {{ (pkg.allowed_menus || []).includes(m.key) ? 'เปิดสิทธิ์' : 'ปิด' }}
              </span>
            </li>
          </ul>
        </div>

        <div class="flex items-center gap-2 pt-2 border-t border-slate-100">
          <button
            @click="openPackageModal(pkg)"
            class="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            แก้ไขแพ็คเกจ
          </button>
          <button @click="deletePackage(pkg)" class="px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-semibold cursor-pointer">
            ลบ
          </button>
        </div>
      </div>
    </div>

    <div v-else class="bg-white rounded-2xl p-12 text-center border border-slate-200/80 text-slate-400 text-sm">
      ยังไม่มีแพ็คเกจในระบบ กดปุ่ม "+ สร้างแพ็คเกจใหม่" เพื่อเริ่มต้นกำหนดสิทธิ์เมนู
    </div>

    <!-- Modal สร้าง / แก้ไขแพ็คเกจ -->
    <div v-if="isModalOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-100">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <h2 class="text-base font-bold text-slate-800">{{ form.id ? 'แก้ไขแพ็คเกจ' : 'สร้างแพ็คเกจใหม่' }}</h2>
          <button @click="isModalOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="savePackage" class="p-5 space-y-4 text-sm max-h-[85dvh] overflow-y-auto">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">ชื่อแพ็คเกจ *</label>
              <input v-model="form.name" required placeholder="เช่น Starter, Pro" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">ราคาต่อรอบบิล (บาท)</label>
              <input v-model.number="form.price_monthly" type="number" min="0" required class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-500" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">อายุแพ็คเกจ (วัน) *</label>
              <input v-model.number="form.duration_days" type="number" min="1" required placeholder="เช่น 30" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-500" />
            </div>
            <div class="flex items-end pb-2">
              <label class="flex items-center gap-2 cursor-pointer">
                <input v-model="form.is_trial" type="checkbox" class="w-4 h-4 accent-amber-600 cursor-pointer" />
                <span class="text-xs font-semibold text-slate-700">แพ็คเกจทดลองใช้ฟรี (เฉพาะร้านใหม่)</span>
              </label>
            </div>
          </div>

          <!-- ตั้งค่าความโดดเด่น: ป้ายแนะนำ + ธีมสีการ์ด -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-indigo-50/50 p-3 rounded-xl border border-indigo-100">
            <div>
              <label class="block text-xs font-bold text-indigo-900 mb-1">ป้ายแนะนำพิเศษ (ไม่บังคับ)</label>
              <input
                v-model="form.badge"
                placeholder="เช่น แนะนำ, ยอดนิยม, คุ้มที่สุด"
                class="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label class="block text-xs font-bold text-indigo-900 mb-1">สไตล์การ์ดแพ็คเกจ</label>
              <select
                v-model="form.theme"
                class="w-full bg-white border border-slate-200 rounded-xl p-2 text-xs outline-none focus:border-indigo-500"
              >
                <option value="default">มาตรฐาน (สีขาวเรียบ)</option>
                <option value="indigo">โดดเด่น / แนะนำ (กรอบม่วง-น้ำเงิน)</option>
                <option value="emerald">คุ้มค่า (กรอบเขียวมรกต)</option>
                <option value="amber">พรีเมียม / VIP (กรอบทอง-ส้ม)</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 mb-1">คำอธิบายแพ็คเกจ</label>
            <input v-model="form.description" placeholder="เช่น เหมาะสำหรับร้านเริ่มต้น ครบทุกฟังก์ชันหลัก" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-indigo-500" />
          </div>

          <div class="bg-slate-50 rounded-xl p-3.5 border border-slate-200/70 space-y-2.5">
            <div class="flex items-center justify-between pb-1 border-b border-slate-200/70">
              <p class="text-xs font-bold text-slate-700">เลือกสิทธิ์เมนูและฟีเจอร์ที่เปิดให้ร้านค้าใช้งาน</p>
              <button type="button" @click="toggleAllMenus" class="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer">
                เลือกทั้งหมด / ล้างทั้งหมด
              </button>
            </div>

            <label v-for="(m, idx) in ADMIN_MENUS" :key="m.key" class="flex items-center justify-between py-1 px-2 rounded-lg hover:bg-white cursor-pointer">
              <span class="text-xs font-medium text-slate-800">{{ idx + 1 }}. {{ m.label }}</span>
              <input type="checkbox" :value="m.key" v-model="form.allowed_menus" class="w-4 h-4 accent-indigo-600 cursor-pointer" />
            </label>

            <label class="flex items-center justify-between pt-2.5 px-2 border-t border-slate-200 cursor-pointer">
              <span class="text-xs font-bold text-slate-800">เปิดใช้งานแพ็คเกจนี้</span>
              <input v-model="form.is_active" type="checkbox" class="w-4 h-4 accent-emerald-600 cursor-pointer" />
            </label>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="isModalOpen = false" class="px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 font-medium cursor-pointer">ยกเลิก</button>
            <button type="submit" :disabled="saving" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold cursor-pointer disabled:opacity-50">
              {{ saving ? 'กำลังบันทึก...' : 'บันทึกแพ็คเกจ' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2'
import { ADMIN_MENUS } from '~/constants/adminMenus'

definePageMeta({
  layout: 'super-admin',
  middleware: 'super-admin-auth',
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const token = useCookie('super_admin_token')
const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }))

const loading = ref(true)
const saving = ref(false)
const packages = ref<any[]>([])
const isModalOpen = ref(false)

const form = reactive({
  id: null as number | null,
  name: '',
  description: '',
  badge: '',
  theme: 'default',
  price_monthly: 0,
  duration_days: 30,
  is_trial: false,
  allowed_menus: ADMIN_MENUS.map((m) => m.key),
  is_active: true,
})

// แปลงข้อมูล description ให้รองรับทั้งข้อความธรรมดาเดิม และ JSON ที่มี badge + theme
const parseMeta = (raw?: string) => {
  if (!raw) return { text: '', badge: '', theme: 'default' }
  try {
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && 'text' in parsed) {
      return {
        text: parsed.text || '',
        badge: parsed.badge || '',
        theme: parsed.theme || 'default',
      }
    }
  } catch {
    // เป็นข้อความธรรมดาเดิม
  }
  return { text: raw, badge: '', theme: 'default' }
}

const getThemeStyle = (theme: string) => {
  switch (theme) {
    case 'indigo':
      return {
        card: 'bg-gradient-to-b from-indigo-50/70 via-white to-white border-indigo-400 ring-2 ring-indigo-500/15 shadow-md',
        badge: 'bg-indigo-600 text-white',
        priceBox: 'bg-indigo-50/80 border-indigo-100',
        priceText: 'text-indigo-700',
      }
    case 'emerald':
      return {
        card: 'bg-gradient-to-b from-emerald-50/70 via-white to-white border-emerald-400 ring-2 ring-emerald-500/15 shadow-md',
        badge: 'bg-emerald-600 text-white',
        priceBox: 'bg-emerald-50/80 border-emerald-100',
        priceText: 'text-emerald-700',
      }
    case 'amber':
      return {
        card: 'bg-gradient-to-b from-amber-50/80 via-white to-white border-amber-400 ring-2 ring-amber-500/15 shadow-md',
        badge: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
        priceBox: 'bg-amber-50/80 border-amber-100',
        priceText: 'text-amber-700',
      }
    default:
      return {
        card: 'bg-white border-slate-200/80 shadow-xs',
        badge: 'bg-slate-800 text-white',
        priceBox: 'bg-slate-50 border-slate-100',
        priceText: 'text-indigo-600',
      }
  }
}

const toggleAllMenus = () => {
  form.allowed_menus = form.allowed_menus.length === ADMIN_MENUS.length ? [] : ADMIN_MENUS.map((m) => m.key)
}

const fetchPackages = async () => {
  loading.value = true
  try {
    packages.value = await $fetch<any[]>(`${apiBase}/super-admin/packages`, { headers: headers.value })
  } catch {
    packages.value = []
  } finally {
    loading.value = false
  }
}

onMounted(fetchPackages)

const openPackageModal = (pkg?: any) => {
  if (pkg) {
    const meta = parseMeta(pkg.description)
    form.id = pkg.id
    form.name = pkg.name
    form.description = meta.text
    form.badge = meta.badge
    form.theme = meta.theme
    form.price_monthly = Number(pkg.price_monthly)
    form.duration_days = Number(pkg.duration_days || 30)
    form.is_trial = Boolean(pkg.is_trial)
    form.allowed_menus = Array.isArray(pkg.allowed_menus) ? [...pkg.allowed_menus] : []
    form.is_active = pkg.is_active ?? true
  } else {
    form.id = null
    form.name = ''
    form.description = ''
    form.badge = ''
    form.theme = 'default'
    form.price_monthly = 0
    form.duration_days = 30
    form.is_trial = false
    form.allowed_menus = ADMIN_MENUS.map((m) => m.key)
    form.is_active = true
  }
  isModalOpen.value = true
}

const savePackage = async () => {
  saving.value = true
  try {
    // บันทึกคำอธิบาย + ป้ายแนะนำ + ธีมสี ลงใน description
    const packedDescription =
      form.badge || form.theme !== 'default'
        ? JSON.stringify({ text: form.description, badge: form.badge.trim(), theme: form.theme })
        : form.description

    const payload = {
      name: form.name,
      description: packedDescription,
      price_monthly: form.price_monthly,
      duration_days: form.duration_days,
      is_trial: form.is_trial,
      allowed_menus: form.allowed_menus,
      is_active: form.is_active,
    }
    if (form.id) {
      await $fetch(`${apiBase}/super-admin/packages/${form.id}`, { method: 'PATCH', headers: headers.value, body: payload })
    } else {
      await $fetch(`${apiBase}/super-admin/packages`, { method: 'POST', headers: headers.value, body: payload })
    }
    isModalOpen.value = false
    await fetchPackages()
    Swal.fire({ icon: 'success', title: 'บันทึกแพ็คเกจเรียบร้อย', timer: 1500, showConfirmButton: false })
  } catch (err: any) {
    Swal.fire({ icon: 'error', title: 'บันทึกไม่สำเร็จ', text: err?.data?.message || 'เกิดข้อผิดพลาด' })
  } finally {
    saving.value = false
  }
}

const deletePackage = async (pkg: any) => {
  const confirm = await Swal.fire({
    title: `ลบแพ็คเกจ "${pkg.name}"?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    confirmButtonText: 'ลบแพ็คเกจ',
    cancelButtonText: 'ยกเลิก',
  })
  if (!confirm.isConfirmed) return
  await $fetch(`${apiBase}/super-admin/packages/${pkg.id}`, { method: 'DELETE', headers: headers.value })
  await fetchPackages()
}
</script>