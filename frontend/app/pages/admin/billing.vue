<template>
  <div class="pb-12">
    <main class="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
      <!-- หัวข้อหน้า -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-lg sm:text-xl font-bold text-slate-800">แพ็คเกจและการต่ออายุบริการ</h1>
          <p class="text-xs text-slate-500 mt-0.5">
            ตรวจสอบวันหมดอายุ อัปเกรดแพ็คเกจเพื่อปลดล็อกฟีเจอร์เพิ่มเติม หรือส่งหลักฐานการชำระเงิน
          </p>
        </div>
      </div>

      <!-- การ์ดสถานะแพ็คเกจปัจจุบันของร้าน -->
      <div class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold text-slate-500">แพ็คเกจปัจจุบัน:</span>
            <span class="px-3 py-0.5 rounded-full text-xs font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {{ shop?.package?.name || 'ไม่ได้ระบุแพ็คเกจ' }}
            </span>

            <span
              v-if="daysRemaining !== null"
              :class="daysRemaining > 7
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : daysRemaining >= 0
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'"
              class="px-2.5 py-0.5 rounded-full text-[11px] font-bold border"
            >
              <template v-if="daysRemaining > 0">เหลืออีก {{ daysRemaining }} วัน</template>
              <template v-else-if="daysRemaining === 0">หมดอายุวันนี้</template>
              <template v-else>หมดอายุแล้ว {{ Math.abs(daysRemaining) }} วัน</template>
            </span>
          </div>

          <p class="text-xs text-slate-500">
            วันหมดอายุแพ็คเกจ:
            <strong class="text-slate-700">
              {{ shop?.package_expired_at ? formatThaiDate(shop.package_expired_at) : 'ไม่กำหนดวันหมดอายุ' }}
            </strong>
          </p>
        </div>

        <div v-if="pendingOrder" class="px-4 py-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
          <p class="font-bold">คุณมีคำขออัปเกรดที่รอตรวจสอบ 1 รายการ</p>
          <p class="mt-0.5">
            แพ็คเกจ: <strong>{{ pendingOrder.package?.name }}</strong> • ยอดโอน: <strong>฿{{ Number(pendingOrder.amount).toLocaleString() }}</strong>
          </p>
        </div>
      </div>

      <!-- รายการแพ็คเกจทั้งหมดให้เลือกอัปเกรด -->
      <div>
        <h2 class="text-base font-bold text-slate-800 mb-3">เลือกแพ็คเกจที่ต้องการ</h2>

        <div v-if="loading" class="text-center py-12 text-slate-400 text-sm">กำลังโหลดรายการแพ็คเกจ...</div>

        <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
          <div
            v-for="pkg in activePackages"
            :key="pkg.id"
            class="relative rounded-2xl border p-5 flex flex-col justify-between gap-5 transition"
            :class="isCurrentPackage(pkg.id)
              ? 'bg-white border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm'
              : getThemeStyle(parseMeta(pkg.description).theme).card"
          >
            <!-- ป้ายแนะนำลอยมุมขวาบน -->
            <div
              v-if="parseMeta(pkg.description).badge"
              class="absolute -top-3 right-4 px-3 py-0.5 rounded-full text-[11px] font-extrabold shadow-xs"
              :class="getThemeStyle(parseMeta(pkg.description).theme).badge"
            >
              ★ {{ parseMeta(pkg.description).badge }}
            </div>

            <div class="space-y-4">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <h3 class="text-lg font-extrabold text-slate-800">{{ pkg.name }}</h3>
                  <p class="text-xs text-slate-500 mt-0.5">{{ parseMeta(pkg.description).text || 'แพ็คเกจสำหรับจัดการร้านค้า' }}</p>
                </div>
                <span
                  v-if="isCurrentPackage(pkg.id)"
                  class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 shrink-0"
                >
                  ใช้งานอยู่
                </span>
              </div>

              <!-- ราคา + ส่วนลดวันคงเหลือ (ถ้ามี) -->
              <div class="rounded-xl p-3.5 border space-y-1" :class="getThemeStyle(parseMeta(pkg.description).theme).priceBox">
                <div class="flex items-baseline gap-1">
                  <span class="text-2xl font-extrabold" :class="getThemeStyle(parseMeta(pkg.description).theme).priceText">
                    {{ Number(pkg.price_monthly) === 0 ? 'ฟรี' : `฿${Number(pkg.price_monthly).toLocaleString()}` }}
                  </span>
                  <span class="text-xs text-slate-500">/ {{ pkg.duration_days || 30 }} วัน</span>
                </div>

                <p
                  v-if="!isCurrentPackage(pkg.id) && calculateNetUpgradePrice(pkg).discount > 0"
                  class="text-[11px] text-emerald-600 font-semibold"
                >
                  หักส่วนลดวันคงเหลือ -฿{{ calculateNetUpgradePrice(pkg).discount.toLocaleString() }}
                  (จ่ายสุทธิ ฿{{ calculateNetUpgradePrice(pkg).netAmount.toLocaleString() }})
                </p>
              </div>

              <!-- สิทธิ์เมนูและฟีเจอร์ในแพ็คเกจ -->
              <ul class="space-y-2 text-xs">
                <li
                  v-for="m in ADMIN_MENUS"
                  :key="m.key"
                  class="flex items-center gap-2"
                  :class="hasMenuInPackage(pkg, m.key) ? 'text-slate-700 font-medium' : 'text-slate-400 line-through'"
                >
                  <svg
                    v-if="hasMenuInPackage(pkg, m.key)"
                    class="w-4 h-4 text-emerald-500 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2.5"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <svg
                    v-else
                    class="w-4 h-4 text-slate-300 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  <span>{{ m.label }}</span>
                </li>
              </ul>
            </div>

            <!-- ปุ่มกดเลือก / ต่ออายุ -->
            <div>
              <button
                v-if="pkg.is_trial || Number(pkg.price_monthly) === 0"
                disabled
                class="w-full py-2.5 rounded-xl bg-slate-100 text-slate-400 text-xs font-semibold cursor-not-allowed"
              >
                {{ isCurrentPackage(pkg.id) ? 'แพ็คเกจทดลองใช้ปัจจุบัน' : 'สำหรับเปิดร้านใหม่เท่านั้น' }}
              </button>

              <button
                v-else
                type="button"
                @click="openUpgradeModal(pkg)"
                :disabled="!!pendingOrder"
                class="w-full py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                :class="isCurrentPackage(pkg.id)
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : getThemeStyle(parseMeta(pkg.description).theme).button"
              >
                {{ isCurrentPackage(pkg.id) ? `ต่ออายุแพ็คเกจนี้ (+${pkg.duration_days || 30} วัน)` : 'อัปเกรดเป็นแพ็คเกจนี้' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- ประวัติคำขออัปเกรดและต่ออายุ -->
      <div v-if="orders.length" class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-100">
          <h3 class="font-bold text-slate-800 text-sm">ประวัติการแจ้งชำระเงิน / อัปเกรดแพ็คเกจ</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-500 border-b border-slate-100">
              <tr>
                <th class="py-3 px-4 font-semibold">วันที่ทำรายการ</th>
                <th class="py-3 px-4 font-semibold">แพ็คเกจ</th>
                <th class="py-3 px-4 font-semibold">ยอดชำระ</th>
                <th class="py-3 px-4 font-semibold">สลิป</th>
                <th class="py-3 px-4 font-semibold">สถานะ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="ord in orders" :key="ord.id">
                <td class="py-3 px-4 text-slate-600">{{ formatThaiDateTime(ord.created_at) }}</td>
                <td class="py-3 px-4 font-bold text-slate-800">{{ ord.package?.name || '-' }}</td>
                <td class="py-3 px-4 font-semibold text-slate-800">฿{{ Number(ord.amount).toLocaleString() }}</td>
                <td class="py-3 px-4">
                  <a v-if="ord.slip_url" :href="ord.slip_url" target="_blank" class="text-indigo-600 hover:underline font-medium">
                    ดูสลิป
                  </a>
                  <span v-else class="text-slate-400">-</span>
                </td>
                <td class="py-3 px-4">
                  <span
                    v-if="ord.status === 'approved'"
                    class="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold"
                  >
                    อนุมัติแล้ว
                  </span>
                  <span
                    v-else-if="ord.status === 'rejected'"
                    class="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold"
                  >
                    ปฏิเสธ ({{ ord.admin_note || 'สลิปไม่ถูกต้อง' }})
                  </span>
                  <span
                    v-else
                    class="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold"
                  >
                    รอตรวจสอบ
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>

    <!-- Modal ชำระเงิน & แนบสลิป -->
    <div v-if="selectedPkg" class="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h3 class="font-bold text-slate-800 text-base">ชำระค่าแพ็คเกจ {{ selectedPkg.name }}</h3>
            <p class="text-xs text-slate-500">อายุการใช้งาน {{ selectedPkg.duration_days || 30 }} วัน นับจากวันที่อนุมัติ</p>
          </div>
          <button @click="selectedPkg = null" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="submitUpgradeOrder" class="p-5 space-y-4 text-sm max-h-[85dvh] overflow-y-auto">
          <!-- สรุปยอดคำนวณ -->
          <div class="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 space-y-1.5 text-xs">
            <div class="flex justify-between text-slate-600">
              <span>ราคาแพ็คเกจ {{ selectedPkg.name }}</span>
              <span>฿{{ Number(selectedPkg.price_monthly).toLocaleString() }}</span>
            </div>
            <div v-if="upgradeSummary.discount > 0" class="flex justify-between text-emerald-700 font-semibold">
              <span>หักส่วนลดมูลค่าวันที่เหลือของแพ็คเกจเดิม</span>
              <span>-฿{{ upgradeSummary.discount.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between text-base font-extrabold text-indigo-700 pt-2 border-t border-indigo-200/60">
              <span>ยอดโอนสุทธิ</span>
              <span>฿{{ upgradeSummary.netAmount.toLocaleString() }}</span>
            </div>
          </div>

          <!-- ช่องทางโอนเงิน / PromptPay QR -->
          <div class="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-center space-y-2">
            <p class="text-xs font-bold text-slate-700">สแกน QR PromptPay เพื่อชำระเงิน</p>
            <img
              :src="`https://promptpay.io/${promptpayId}/${upgradeSummary.netAmount}.png`"
              alt="PromptPay QR"
              class="w-44 h-44 mx-auto rounded-xl border border-slate-200 bg-white p-2 object-contain"
            />
            <p class="text-[11px] text-slate-500">พร้อมเพย์: <strong class="font-mono text-slate-700">{{ promptpayId }}</strong></p>
          </div>

          <!-- แนบสลิปโอนเงิน -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">แนบสลิปหลักฐานการโอนเงิน *</label>
            <label class="block border-2 border-dashed border-slate-300 hover:border-indigo-400 rounded-xl p-4 text-center cursor-pointer transition bg-slate-50/50">
              <img v-if="slipPreviewUrl" :src="slipPreviewUrl" class="max-h-44 mx-auto rounded-lg object-contain mb-2" />
              <span class="text-xs font-semibold text-indigo-600">
                {{ slipPreviewUrl ? 'เปลี่ยนรูปสลิป' : '+ คลิกเพื่อเลือกรูปสลิปโอนเงิน' }}
              </span>
              <input type="file" accept="image/*" required class="hidden" @change="onSelectSlip" />
            </label>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="selectedPkg = null" class="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer">
              ยกเลิก
            </button>
            <button
              type="submit"
              :disabled="submitting || !slipFile"
              class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-50"
            >
              {{ submitting ? 'กำลังส่งข้อมูล...' : 'แจ้งชำระเงินและอัปเกรด' }}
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
  layout: 'admin',
  middleware: 'shop-admin-auth',
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const token = useCookie('shop_admin_token')
const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }))

// เปลี่ยนเป็นเบอร์พร้อมเพย์หรือเลขประจำตัวผู้เสียภาษีรับเงินของคุณ
const promptpayId = '0800000000'

const shop = useState<any>('admin_my_shop')
const loading = ref(true)
const packages = ref<any[]>([])
const orders = ref<any[]>([])

const selectedPkg = ref<any>(null)
const slipFile = ref<File | null>(null)
const slipPreviewUrl = ref('')
const submitting = ref(false)

const activePackages = computed(() => packages.value.filter((p) => p.is_active))
const pendingOrder = computed(() => orders.value.find((o) => o.status === 'pending'))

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
  } catch {}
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
        button: 'bg-indigo-600 hover:bg-indigo-700 text-white',
      }
    case 'emerald':
      return {
        card: 'bg-gradient-to-b from-emerald-50/70 via-white to-white border-emerald-400 ring-2 ring-emerald-500/15 shadow-md',
        badge: 'bg-emerald-600 text-white',
        priceBox: 'bg-emerald-50/80 border-emerald-100',
        priceText: 'text-emerald-700',
        button: 'bg-emerald-600 hover:bg-emerald-700 text-white',
      }
    case 'amber':
      return {
        card: 'bg-gradient-to-b from-amber-50/80 via-white to-white border-amber-400 ring-2 ring-amber-500/15 shadow-md',
        badge: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
        priceBox: 'bg-amber-50/80 border-amber-100',
        priceText: 'text-amber-700',
        button: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white',
      }
    default:
      return {
        card: 'bg-white border-slate-200/80 shadow-xs hover:border-indigo-300',
        badge: 'bg-slate-800 text-white',
        priceBox: 'bg-slate-50 border-slate-100',
        priceText: 'text-slate-900',
        button: 'bg-indigo-600 hover:bg-indigo-700 text-white',
      }
  }
}

// คำนวณจำนวนวันที่เหลือของแพ็คเกจปัจจุบัน (เทียบเที่ยงคืนตรงทั้งคู่)
const daysRemaining = computed<number | null>(() => {
  if (!shop.value?.package_expired_at) return null
  const exp = new Date(shop.value.package_expired_at)
  const now = new Date()
  exp.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return Math.round((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
})

const isCurrentPackage = (pkgId: number) => shop.value?.package_id === pkgId

const hasMenuInPackage = (pkg: any, key: string) => {
  let list = pkg.allowed_menus
  if (typeof list === 'string') {
    try { list = JSON.parse(list) } catch { list = [] }
  }
  return Array.isArray(list) && list.includes(key)
}

// คำนวณราคาสุทธิแบบ Reset รอบบิลใหม่ + หักส่วนลดมูลค่าวันที่เหลือของแพ็คเกจเดิม
const calculateNetUpgradePrice = (targetPkg: any) => {
  const newPrice = Number(targetPkg.price_monthly || 0)
  const currentPkg = shop.value?.package
  const currentPrice = Number(currentPkg?.price_monthly || 0)
  const remainDays = daysRemaining.value ?? 0

  // ถ้าต่ออายุแพ็คเกจเดิม หรือแพ็คเกจเดิมเป็นแพ็คเกจฟรี หรือหมดอายุแล้ว -> จ่ายเต็มราคา
  if (
    isCurrentPackage(targetPkg.id) ||
    !currentPkg ||
    currentPrice <= 0 ||
    remainDays <= 0
  ) {
    return { discount: 0, netAmount: newPrice }
  }

  const currentDuration = Number(currentPkg.duration_days || 30)
  const dailyValue = currentPrice / currentDuration
  const discount = Math.min(newPrice, Math.floor(dailyValue * remainDays))
  return {
    discount,
    netAmount: Math.max(0, newPrice - discount),
  }
}

const upgradeSummary = computed(() => {
  if (!selectedPkg.value) return { discount: 0, netAmount: 0 }
  return calculateNetUpgradePrice(selectedPkg.value)
})

const formatThaiDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const formatThaiDateTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('th-TH', {
    year: '2-digit',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const fetchBillingData = async () => {
  loading.value = true
  try {
    const [shopRes, pkgRes, orderRes] = await Promise.all([
      $fetch<any>(`${apiBase}/admin/my-shop`, { headers: headers.value }),
      $fetch<any[]>(`${apiBase}/admin/packages`, { headers: headers.value }).catch(() => []),
      $fetch<any[]>(`${apiBase}/admin/package-orders`, { headers: headers.value }).catch(() => []),
    ])
    shop.value = shopRes
    packages.value = pkgRes
    orders.value = orderRes
  } finally {
    loading.value = false
  }
}

onMounted(fetchBillingData)

const openUpgradeModal = (pkg: any) => {
  selectedPkg.value = pkg
  slipFile.value = null
  slipPreviewUrl.value = ''
}

const onSelectSlip = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  slipFile.value = file
  slipPreviewUrl.value = URL.createObjectURL(file)
}

const submitUpgradeOrder = async () => {
  if (!selectedPkg.value || !slipFile.value) return
  submitting.value = true
  try {
    const formData = new FormData()
    formData.append('package_id', String(selectedPkg.value.id))
    formData.append('amount', String(upgradeSummary.value.netAmount))
    formData.append('slip', slipFile.value)

    await $fetch(`${apiBase}/admin/package-orders`, {
      method: 'POST',
      headers: headers.value,
      body: formData,
    })

    selectedPkg.value = null
    await fetchBillingData()

    Swal.fire({
      icon: 'success',
      title: 'ส่งหลักฐานการชำระเงินเรียบร้อย!',
      text: 'ระบบกำลังตรวจสอบสลิปและจะเปิดใช้งานแพ็คเกจใหม่ให้คุณโดยเร็วที่สุด',
      confirmButtonColor: '#059669',
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'ส่งข้อมูลไม่สำเร็จ',
      text: err?.data?.message || 'กรุณาลองใหม่อีกครั้ง',
      confirmButtonColor: '#059669',
    })
  } finally {
    submitting.value = false
  }
}
</script>