<template>
  <div class="pb-12">
    <main class="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
      <!-- หัวข้อหน้า -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-lg sm:text-xl font-bold text-slate-800">แพ็คเกจและการต่ออายุบริการ</h1>
          <p class="text-xs text-slate-500 mt-0.5">
            ตรวจสอบวันหมดอายุ อัปเกรดแพ็คเกจ หรือต่ออายุอัตโนมัติผ่าน PromptPay QR Code และบัตรเครดิต/เดบิต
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
                @click="openPaymentModal(pkg)"
                class="w-full py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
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

      <!-- ประวัติการชำระเงิน / อัปเกรดแพ็คเกจ -->
      <div v-if="orders.length" class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-100">
          <h3 class="font-bold text-slate-800 text-sm">ประวัติการชำระเงิน / อัปเกรดแพ็คเกจ</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-500 border-b border-slate-100">
              <tr>
                <th class="py-3 px-4 font-semibold">วันที่ทำรายการ</th>
                <th class="py-3 px-4 font-semibold">แพ็คเกจ</th>
                <th class="py-3 px-4 font-semibold">ยอดชำระ</th>
                <th class="py-3 px-4 font-semibold">ช่องทาง</th>
                <th class="py-3 px-4 font-semibold">สถานะ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="ord in orders" :key="ord.id">
                <td class="py-3 px-4 text-slate-600">{{ formatThaiDateTime(ord.created_at) }}</td>
                <td class="py-3 px-4 font-bold text-slate-800">{{ ord.package?.name || '-' }}</td>
                <td class="py-3 px-4 font-semibold text-slate-800">฿{{ Number(ord.amount).toLocaleString() }}</td>
                <td class="py-3 px-4 text-slate-600">
                  <a v-if="ord.slip_url" :href="ord.slip_url" target="_blank" class="text-indigo-600 hover:underline font-medium">
                    ดูสลิปโอนเงิน
                  </a>
                  <span v-else class="font-medium text-indigo-600">ชำระออนไลน์อัตโนมัติ (Omise)</span>
                </td>
                <td class="py-3 px-4">
                  <span
                    v-if="ord.status === 'approved'"
                    class="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold"
                  >
                    ชำระสำเร็จ / เปิดใช้งานแล้ว
                  </span>
                  <span
                    v-else-if="ord.status === 'rejected'"
                    class="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 font-bold"
                  >
                    ยกเลิก / ไม่สำเร็จ
                  </span>
                  <span
                    v-else
                    class="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-bold"
                  >
                    รอชำระเงิน
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>

    <!-- ========================================================= -->
    <!-- MODAL ชำระเงินอัตโนมัติผ่าน Omise (PromptPay QR & บัตรเครดิต) -->
    <!-- ========================================================= -->
    <div v-if="selectedPkg" class="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <h3 class="font-bold text-slate-800 text-base">ชำระค่าแพ็คเกจ {{ selectedPkg.name }}</h3>
            <p class="text-xs text-slate-500">เปิดใช้งานอัตโนมัติทันทีหลังชำระเงินสำเร็จ ({{ selectedPkg.duration_days || 30 }} วัน)</p>
          </div>
          <button @click="closePaymentModal" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <div class="p-5 space-y-4 text-sm max-h-[85dvh] overflow-y-auto">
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
              <span>ยอดชำระสุทธิ</span>
              <span>฿{{ upgradeSummary.netAmount.toLocaleString() }}</span>
            </div>
          </div>

          <!-- แท็บเลือกวิธีชำระเงิน -->
          <div class="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl text-xs font-bold">
            <button
              type="button"
              @click="switchPaymentTab('promptpay')"
              class="py-2.5 rounded-lg transition cursor-pointer"
              :class="paymentMethod === 'promptpay' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'"
            >
              PromptPay QR Code
            </button>
            <button
              type="button"
              @click="switchPaymentTab('card')"
              class="py-2.5 rounded-lg transition cursor-pointer"
              :class="paymentMethod === 'card' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-800'"
            >
              บัตรเครดิต / เดบิต
            </button>
          </div>

          <!-- แท็บ 1: PromptPay QR Code -->
          <div v-if="paymentMethod === 'promptpay'" class="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 text-center space-y-3">
            <div v-if="generatingQr" class="py-10 text-xs text-slate-500">
              กำลังสร้าง QR Code รับชำระเงิน...
            </div>

            <template v-else-if="qrData.qrUrl">
              <p class="text-xs font-bold text-slate-800">สแกน QR Code ด้วยแอปธนาคารใดก็ได้</p>
              <div class="bg-white p-3 rounded-2xl border border-slate-200 inline-block shadow-xs">
                <img :src="qrData.qrUrl" alt="Omise PromptPay QR" class="w-48 h-48 object-contain mx-auto" />
              </div>
              <div class="flex items-center justify-center gap-2 text-xs text-emerald-700 font-semibold">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span>กำลังรอรับยอดชำระ... ระบบจะต่ออายุอัตโนมัติทันทีที่โอนเสร็จ</span>
              </div>
            </template>

            <div v-else class="py-6 space-y-3">
              <p class="text-xs text-rose-600">{{ qrError || 'ไม่สามารถสร้าง QR Code ได้' }}</p>
              <button
                type="button"
                @click="initPromptPayQr"
                class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
              >
                ลองสร้าง QR Code ใหม่
              </button>
            </div>
          </div>

          <!-- แท็บ 2: บัตรเครดิต / เดบิต -->
          <form v-else @submit.prevent="submitCardPayment" class="space-y-3 text-xs">
            <div>
              <label class="block font-bold text-slate-700 mb-1">ชื่อผู้ถือบัตร (ภาษาอังกฤษตามหน้าบัตร) *</label>
              <input
                v-model="cardForm.name"
                required
                placeholder="SOMCHAI JAIDEE"
                class="w-full border border-slate-200 rounded-xl p-2.5 uppercase outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label class="block font-bold text-slate-700 mb-1">หมายเลขบัตรเครดิต / เดบิต (16 หลัก) *</label>
              <input
                :value="cardForm.number"
                @input="onCardNumberInput"
                required
                maxlength="19"
                inputmode="numeric"
                placeholder="4242 4242 4242 4242"
                class="w-full border border-slate-200 rounded-xl p-2.5 font-mono tracking-wider outline-none focus:border-indigo-500"
              />
            </div>

            <div class="grid grid-cols-3 gap-2.5">
              <div>
                <label class="block font-bold text-slate-700 mb-1">เดือนหมดอายุ *</label>
                <select
                  v-model="cardForm.expiration_month"
                  required
                  class="w-full border border-slate-200 rounded-xl p-2.5 bg-white font-mono outline-none focus:border-indigo-500"
                >
                  <option value="" disabled>เดือน (MM)</option>
                  <option v-for="m in monthOptions" :key="m.value" :value="m.value">
                    {{ m.label }}
                  </option>
                </select>
              </div>

              <div>
                <label class="block font-bold text-slate-700 mb-1">ปี ค.ศ. *</label>
                <select
                  v-model="cardForm.expiration_year"
                  required
                  class="w-full border border-slate-200 rounded-xl p-2.5 bg-white font-mono outline-none focus:border-indigo-500"
                >
                  <option value="" disabled>ปี (YYYY)</option>
                  <option v-for="yr in yearOptions" :key="yr" :value="yr">
                    {{ yr }}
                  </option>
                </select>
              </div>

              <div>
                <label class="block font-bold text-slate-700 mb-1">รหัส CVV *</label>
                <input
                  :value="cardForm.security_code"
                  @input="onCvvInput"
                  required
                  maxlength="4"
                  type="password"
                  inputmode="numeric"
                  placeholder="123"
                  class="w-full border border-slate-200 rounded-xl p-2.5 font-mono text-center outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              :disabled="submittingCard"
              class="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-sm cursor-pointer disabled:opacity-50 mt-2"
            >
              {{ submittingCard ? 'กำลังดำเนินการตัดบัตร...' : `ชำระเงิน ฿${upgradeSummary.netAmount.toLocaleString()}` }}
            </button>
          </form>

          <!-- เงื่อนไขการให้บริการ & คืนเงิน (จำเป็นสำหรับผ่านการตรวจสอบ Omise Live) -->
          <p class="text-[11px] text-slate-400 text-center leading-relaxed pt-1 border-t border-slate-100">
            การชำระค่าแพ็คเกจเป็นการเปิดสิทธิ์ใช้งานระบบตามรอบวันที่กำหนด เมื่อระบบเปิดใช้งานแพ็คเกจแล้วไม่สามารถขอคืนเงินได้ (Non-refundable)
          </p>
        </div>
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
const omisePublicKey = (config.public.omisePublicKey as string) || 'pkey_test_6a0gt24jxtg28h6en8a'
const token = useCookie('shop_admin_token')
const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }))

const shop = useState<any>('admin_my_shop')
const loading = ref(true)
const packages = ref<any[]>([])
const orders = ref<any[]>([])

const selectedPkg = ref<any>(null)
const paymentMethod = ref<'promptpay' | 'card'>('promptpay')
const generatingQr = ref(false)
const qrError = ref('')
const qrData = reactive({
  orderId: null as number | null,
  qrUrl: '',
})
let pollTimer: any = null

const submittingCard = ref(false)
const cardForm = reactive({
  name: '',
  number: '',
  expiration_month: '',
  expiration_year: '',
  security_code: '',
})

// ตัวเลือกเดือน 01 - 12 สำหรับ Dropdown
const monthOptions = Array.from({ length: 12 }, (_, i) => {
  const num = i + 1
  const padded = String(num).padStart(2, '0')
  return { value: num, label: padded }
})

// ตัวเลือกปี ค.ศ. ตั้งแต่ปีปัจจุบันไปอีก 15 ปี
const currentYear = new Date().getFullYear()
const yearOptions = Array.from({ length: 16 }, (_, i) => currentYear + i)

// จัดรูปแบบหมายเลขบัตรเว้นวรรคทีละ 4 ตัว (เช่น 4242 4242 4242 4242)
const onCardNumberInput = (e: Event) => {
  const target = e.target as HTMLInputElement
  const digits = target.value.replace(/\D/g, '').slice(0, 16)
  const formatted = digits.replace(/(\d{4})(?=\d)/g, '$1 ')
  cardForm.number = formatted
  target.value = formatted
}

// บังคับรับเฉพาะตัวเลขในช่อง CVV
const onCvvInput = (e: Event) => {
  const target = e.target as HTMLInputElement
  const digits = target.value.replace(/\D/g, '').slice(0, 4)
  cardForm.security_code = digits
  target.value = digits
}

const activePackages = computed(() => packages.value.filter((p) => p.is_active))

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

const calculateNetUpgradePrice = (targetPkg: any) => {
  const newPrice = Number(targetPkg.price_monthly || 0)
  const currentPkg = shop.value?.package
  const currentPrice = Number(currentPkg?.price_monthly || 0)
  const remainDays = daysRemaining.value ?? 0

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

const stopPolling = () => {
  if (pollTimer) {
    clearInterval(pollTimer)
    pollTimer = null
  }
}

onUnmounted(stopPolling)

const startPollingStatus = (orderId: number) => {
  stopPolling()
  pollTimer = setInterval(async () => {
    try {
      const res = await $fetch<{ status: string }>(`${apiBase}/admin/package-orders/${orderId}/status`, {
        headers: headers.value,
      })
      if (res.status === 'approved') {
        stopPolling()
        selectedPkg.value = null
        await fetchBillingData()
        Swal.fire({
          icon: 'success',
          title: 'ชำระเงินสำเร็จ!',
          text: 'ระบบเปิดใช้งานแพ็คเกจใหม่ให้คุณเรียบร้อยแล้ว',
          confirmButtonColor: '#059669',
        })
      } else if (res.status === 'rejected') {
        stopPolling()
        qrError.value = 'รายการชำระเงินหมดอายุหรือไม่สำเร็จ กรุณาสร้าง QR ใหม่'
        qrData.qrUrl = ''
      }
    } catch {}
  }, 3000)
}

const initPromptPayQr = async () => {
  if (!selectedPkg.value) return
  generatingQr.value = true
  qrError.value = ''
  qrData.qrUrl = ''
  stopPolling()

  try {
    const res = await $fetch<any>(`${apiBase}/admin/package-orders/omise/promptpay`, {
      method: 'POST',
      headers: headers.value,
      body: {
        package_id: selectedPkg.value.id,
        amount: upgradeSummary.value.netAmount,
      },
    })
    qrData.orderId = res.order_id
    qrData.qrUrl = res.qr_image_url
    if (res.order_id) {
      startPollingStatus(res.order_id)
    }
  } catch (err: any) {
    qrError.value = err?.data?.message || 'สร้าง QR Code ไม่สำเร็จ กรุณาตรวจสอบการตั้งค่า Omise'
  } finally {
    generatingQr.value = false
  }
}

const openPaymentModal = async (pkg: any) => {
  selectedPkg.value = pkg
  paymentMethod.value = 'promptpay'
  Object.assign(cardForm, {
    name: '',
    number: '',
    expiration_month: '',
    expiration_year: '',
    security_code: '',
  })
  await initPromptPayQr()
}

const switchPaymentTab = async (tab: 'promptpay' | 'card') => {
  paymentMethod.value = tab
  if (tab === 'promptpay') {
    await initPromptPayQr()
  } else {
    stopPolling()
  }
}

const closePaymentModal = () => {
  stopPolling()
  selectedPkg.value = null
}

// โหลดสคริปต์ Omise.js อัตโนมัติหากยังไม่ได้โหลดในหน้าเว็บ
const loadOmiseScript = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if ((window as any).Omise) {
      return resolve((window as any).Omise)
    }
    const existing = document.querySelector('script[src="https://cdn.omise.co/omise.js"]')
    if (existing) {
      existing.addEventListener('load', () => resolve((window as any).Omise))
      existing.addEventListener('error', () => reject(new Error('โหลดสคริปต์ Omise.js ไม่สำเร็จ')))
      return
    }
    const script = document.createElement('script')
    script.src = 'https://cdn.omise.co/omise.js'
    script.async = true
    script.onload = () => resolve((window as any).Omise)
    script.onerror = () => reject(new Error('โหลดสคริปต์ Omise.js ไม่สำเร็จ (กรุณาเช็กอินเทอร์เน็ตหรือปิด AdBlock)'))
    document.head.appendChild(script)
  })
}

const submitCardPayment = async () => {
  if (!selectedPkg.value) return
  submittingCard.value = true

  let Omise: any
  try {
    Omise = await loadOmiseScript()
  } catch (err: any) {
    submittingCard.value = false
    Swal.fire({
      icon: 'error',
      title: 'โหลดระบบชำระเงินไม่สำเร็จ',
      text: err?.message || 'กรุณารีเฟรชหน้าเว็บแล้วลองใหม่',
    })
    return
  }

  Omise.setPublicKey(omisePublicKey)

  Omise.createToken(
    'card',
    {
      name: cardForm.name.trim(),
      number: cardForm.number.replace(/\s+/g, ''),
      expiration_month: Number(cardForm.expiration_month),
      expiration_year: Number(cardForm.expiration_year),
      security_code: cardForm.security_code.trim(),
    },
    async (statusCode: number, response: any) => {
      if (statusCode !== 200 || response.object === 'error') {
        submittingCard.value = false
        Swal.fire({
          icon: 'error',
          title: 'ข้อมูลบัตรไม่ถูกต้อง',
          text: response.message || 'กรุณาตรวจสอบหมายเลขบัตรและวันหมดอายุ',
        })
        return
      }

      try {
        const res = await $fetch<any>(`${apiBase}/admin/package-orders/omise/card`, {
          method: 'POST',
          headers: headers.value,
          body: {
            package_id: selectedPkg.value.id,
            amount: upgradeSummary.value.netAmount,
            token: response.id,
          },
        })

        if (res.status === 'successful') {
          selectedPkg.value = null
          await fetchBillingData()
          Swal.fire({
            icon: 'success',
            title: 'ตัดบัตรเครดิตสำเร็จ!',
            text: 'ระบบเปิดใช้งานแพ็คเกจใหม่ให้คุณเรียบร้อยแล้ว',
            confirmButtonColor: '#059669',
          })
        } else if (res.authorize_uri) {
          window.open(res.authorize_uri, '_blank')
          if (res.order_id) startPollingStatus(res.order_id)
          Swal.fire({
            icon: 'info',
            title: 'กรุณายืนยันรหัส OTP',
            text: 'ระบบได้เปิดหน้าต่างยืนยัน OTP ของธนาคารแล้ว เมื่อยืนยันเสร็จระบบจะอัปเดตแพ็คเกจให้อัตโนมัติ',
          })
        }
      } catch (err: any) {
        Swal.fire({
          icon: 'error',
          title: 'ตัดบัตรไม่สำเร็จ',
          text: err?.data?.message || 'กรุณาลองใหม่อีกครั้ง',
        })
      } finally {
        submittingCard.value = false
      }
    },
  )
}
</script>