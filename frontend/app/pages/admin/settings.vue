<template>
  <div class="pb-12">
    <main v-if="shop" class="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <!-- หัวข้อหน้าและลิงก์หน้าร้านลูกค้า -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <div>
          <h1 class="text-lg sm:text-xl font-bold text-slate-800">ตกแต่งและตั้งค่าร้านค้า</h1>
          <p class="text-xs text-slate-500 mt-0.5">
            ลิงก์หน้าร้านลูกค้า:
            <a :href="`/${shop?.url}`" target="_blank" class="text-emerald-600 font-semibold hover:underline">
              http://localhost:3000/{{ shop?.url }}
            </a>
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- ฝั่งซ้าย: ฟอร์มตั้งค่า (7 คอลัมน์) -->
        <form @submit.prevent="saveSettings" class="lg:col-span-7 space-y-6">
          <!-- การ์ด 1: รูปภาพและธีมสี -->
          <div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200/70 space-y-5">
            <h2 class="font-bold text-slate-800 text-base border-b border-slate-100 pb-3">
              1. ภาพลักษณ์หน้าร้าน (โลโก้, แบนเนอร์, สีธีม)
            </h2>

            <!-- อัปโหลดแบนเนอร์ -->
            <div>
              <label class="block text-xs sm:text-sm font-medium text-slate-700 mb-2">รูปปกหน้าร้าน (Banner)</label>
              <div class="relative h-32 sm:h-40 rounded-xl overflow-hidden bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center group">
                <img v-if="shop.banner_url" :src="shop.banner_url" class="w-full h-full object-cover" />
                <div v-else class="text-center text-slate-400 text-xs p-4">
                  <p>แนะนำขนาด 1200 x 400 px</p>
                </div>
                <label class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold cursor-pointer">
                  <span>{{ uploadingBanner ? 'กำลังอัปโหลด...' : 'เปลี่ยนรูปแบนเนอร์' }}</span>
                  <input type="file" accept="image/*" class="hidden" @change="handleFileUpload($event, 'banner')" />
                </label>
              </div>
            </div>

            <!-- อัปโหลดโลโก้ -->
            <div class="flex items-center gap-4">
              <div class="relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 group">
                <img
                  :src="shop.logo_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(shop.name || 'Shop')"
                  class="w-full h-full object-cover"
                />
                <label class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[11px] font-medium cursor-pointer text-center p-1">
                  {{ uploadingLogo ? '...' : 'เปลี่ยนโลโก้' }}
                  <input type="file" accept="image/*" class="hidden" @change="handleFileUpload($event, 'logo')" />
                </label>
              </div>
              <div class="text-xs text-slate-500 space-y-1">
                <p class="font-semibold text-slate-700 text-sm">โลโก้ร้านค้า</p>
                <p>คลิกที่รูปเพื่ออัปโหลดไฟล์จากเครื่อง (รองรับ JPG, PNG, WebP ขนาดไม่เกิน 2MB)</p>
              </div>
            </div>

            <!-- เลือกสีธีม -->
            <div>
              <label class="block text-xs sm:text-sm font-medium text-slate-700 mb-2">สีธีมหลักของร้าน</label>
              <div class="flex flex-wrap items-center gap-2.5">
                <button
                  v-for="color in presetColors"
                  :key="color"
                  type="button"
                  @click="shop.theme_color = color"
                  :style="{ backgroundColor: color }"
                  class="w-8 h-8 rounded-full transition transform hover:scale-110 cursor-pointer ring-offset-2"
                  :class="shop.theme_color === color ? 'ring-2 ring-slate-800 scale-110' : ''"
                ></button>
                <input
                  v-model="shop.theme_color"
                  type="color"
                  class="w-9 h-9 rounded-lg border border-slate-200 cursor-pointer p-0.5 bg-white"
                  title="เลือกสีอิสระ"
                />
              </div>
            </div>
          </div>

          <!-- การ์ด 2: ข้อมูลทั่วไปและเวลาทำการ -->
          <div class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200/70 space-y-4 text-sm">
            <h2 class="font-bold text-slate-800 text-base border-b border-slate-100 pb-3">
              2. ข้อมูลร้านค้าและการติดต่อ
            </h2>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label class="block font-medium text-slate-700 mb-1">ชื่อร้านค้า</label>
                <input v-model="shop.name" required class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500" />
              </div>
              <div>
                <label class="block font-medium text-slate-700 mb-1">เบอร์โทรศัพท์</label>
                <input v-model="shop.phone" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500" placeholder="08x-xxx-xxxx" />
              </div>
            </div>

            <div>
              <label class="block font-medium text-slate-700 mb-1">คำแนะนำร้านสั้นๆ</label>
              <textarea v-model="shop.description" rows="2" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500" placeholder="เช่น บริการนวดแผนไทย สปาอโรม่า โดยผู้เชี่ยวชาญ"></textarea>
            </div>

            <div>
              <label class="block font-medium text-slate-700 mb-1">แถบประกาศโปรโมชั่น / แจ้งเตือนลูกค้า</label>
              <input v-model="shop.announcement" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500" placeholder="เช่น จองคิวผ่านเว็บวันนี้ รับฟรีเครื่องดื่มสมุนไพร!" />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block font-medium text-slate-700 mb-1">เวลาเปิดร้าน</label>
                <input v-model="shop.open_time" type="time" required class="w-full border border-slate-200 rounded-xl p-2.5" />
              </div>
              <div>
                <label class="block font-medium text-slate-700 mb-1">เวลาปิดร้าน</label>
                <input v-model="shop.close_time" type="time" required class="w-full border border-slate-200 rounded-xl p-2.5" />
              </div>
            </div>
          </div>

          <div class="flex justify-end">
            <button
              type="submit"
              :disabled="saving"
              class="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-semibold shadow-md transition cursor-pointer disabled:opacity-50"
            >
              {{ saving ? 'กำลังบันทึก...' : 'บันทึกการตกแต่งร้านค้า' }}
            </button>
          </div>
        </form>

        <!-- ฝั่งขวา: ตัวอย่างหน้าร้านมือถือ (Live Mobile Preview - 5 คอลัมน์) -->
        <div class="lg:col-span-5 lg:sticky lg:top-20">
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 text-center">
            ตัวอย่างหน้าจอลูกค้า (Live Preview)
          </p>
          <div class="max-w-[350px] mx-auto bg-white rounded-[2.2rem] shadow-xl border-[6px] border-slate-800 overflow-hidden">
            <!-- แบนเนอร์ -->
            <div class="h-32 bg-slate-200 relative">
              <img v-if="shop.banner_url" :src="shop.banner_url" class="w-full h-full object-cover" />
              <div v-else :style="{ backgroundColor: shop.theme_color || '#059669' }" class="w-full h-full opacity-80"></div>
            </div>

            <!-- โลโก้ + ชื่อร้าน -->
            <div class="px-5 pb-6 -mt-10 relative">
              <div class="flex items-end justify-between">
                <img
                  :src="shop.logo_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(shop.name || 'S')"
                  class="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
                />
                <span
                  v-if="shop.service_type"
                  :style="{ color: shop.theme_color || '#059669', borderColor: (shop.theme_color || '#059669') + '40' }"
                  class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-50 border"
                >
                  {{ shop.service_type }}
                </span>
              </div>

              <h3 class="text-lg font-bold text-slate-800 mt-2.5">{{ shop.name || 'ชื่อร้านค้าของคุณ' }}</h3>
              <p class="text-xs text-slate-500 mt-0.5">{{ shop.description || 'คำอธิบายร้านค้าจะแสดงตรงนี้' }}</p>

              <div class="flex items-center gap-3 mt-3 text-[11px] text-slate-600">
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                  <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  เปิด {{ shop.open_time }} - {{ shop.close_time }}
                </span>
                <span v-if="shop.phone" class="inline-flex items-center gap-1">
                  <svg class="w-3 h-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  {{ shop.phone }}
                </span>
              </div>

              <!-- ประกาศ (SVG Megaphone) -->
              <div
                v-if="shop.announcement"
                class="mt-3 p-2.5 rounded-xl text-xs bg-amber-50 text-amber-800 border border-amber-200/70 flex items-start gap-2"
              >
                <svg class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                </svg>
                <span>{{ shop.announcement }}</span>
              </div>

              <!-- ส่วนแสดงคูปองส่วนลดใน Live Preview (SVG Ticket) -->
              <div v-if="activeCoupons.length" class="mt-4">
                <div class="flex items-center justify-between mb-1.5">
                  <p class="text-[11px] font-bold text-slate-700 inline-flex items-center gap-1.5">
                    <svg class="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                    <span>คูปองส่วนลดที่ใช้ได้</span>
                  </p>
                  <NuxtLink to="/admin/coupons" class="text-[10px] text-emerald-600 font-medium hover:underline">จัดการ</NuxtLink>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="c in activeCoupons"
                    :key="c.id"
                    class="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50/70 border border-dashed border-emerald-300 text-xs"
                  >
                    <div>
                      <span class="font-mono font-bold text-emerald-800">{{ c.code }}</span>
                      <p class="text-[10px] text-slate-500">เหลือ {{ Math.max(0, c.usage_limit - c.used_count) }} สิทธิ์</p>
                    </div>
                    <span class="font-bold text-emerald-700">
                      {{ c.discount_type === 'percent' ? `ลด ${Number(c.discount_value)}%` : `ลด ฿${Number(c.discount_value).toLocaleString()}` }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- ส่วนแสดงโปรโมชั่นแลกแต้มใน Live Preview (SVG Gift) -->
              <div v-if="activePromotions.length" class="mt-4">
                <div class="flex items-center justify-between mb-1.5">
                  <p class="text-[11px] font-bold text-slate-700 inline-flex items-center gap-1.5">
                    <svg class="w-3.5 h-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                    </svg>
                    <span>โปรโมชั่นแลกแต้มสะสม</span>
                  </p>
                  <NuxtLink to="/admin/promotions" class="text-[10px] text-emerald-600 font-medium hover:underline">จัดการ</NuxtLink>
                </div>
                <div class="space-y-1.5">
                  <div
                    v-for="p in activePromotions"
                    :key="p.id"
                    class="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-50/80 border border-amber-200/70 text-xs"
                  >
                    <span class="font-medium text-slate-800 truncate pr-2">{{ p.name }}</span>
                    <span class="px-2 py-0.5 rounded-full bg-amber-500 text-white font-bold text-[10px] shrink-0">
                      {{ p.points_required }} แต้ม
                    </span>
                  </div>
                </div>
              </div>

              <!-- ปุ่มจำลองตามสีธีม -->
              <div class="mt-5 space-y-2">
                <div
                  :style="{ backgroundColor: shop.theme_color || '#059669' }"
                  class="w-full py-2.5 rounded-xl text-white text-center text-xs font-semibold shadow-sm"
                >
                  จองคิวใช้บริการ
                </div>
                <div class="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 text-center text-xs font-medium">
                  เช็กคิวของฉัน / สะสมแต้ม
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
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

const shop = ref<any>(null)
const promotions = ref<any[]>([])
const coupons = ref<any[]>([])
const saving = ref(false)
const uploadingLogo = ref(false)
const uploadingBanner = ref(false)

const presetColors = ['#059669', '#2563eb', '#7c3aed', '#db2777', '#d97706', '#0f172a']

const todayStr = () => new Date().toISOString().split('T')[0]

const activePromotions = computed(() =>
  promotions.value.filter((p) => p.is_active && (!p.expired_at || p.expired_at >= todayStr()))
)

const activeCoupons = computed(() =>
  coupons.value.filter(
    (c) =>
      c.is_active &&
      (!c.expired_at || c.expired_at >= todayStr()) &&
      c.used_count < c.usage_limit
  )
)

const fetchMyShop = async () => {
  const [shopRes, promoRes, couponRes] = await Promise.all([
    $fetch<any>(`${apiBase}/admin/my-shop`, { headers: headers.value }),
    $fetch<any[]>(`${apiBase}/admin/promotions`, { headers: headers.value }).catch(() => []),
    $fetch<any[]>(`${apiBase}/admin/coupons`, { headers: headers.value }).catch(() => []),
  ])
  shop.value = shopRes
  if (!shop.value.theme_color) shop.value.theme_color = '#059669'
  promotions.value = promoRes
  coupons.value = couponRes
}

onMounted(fetchMyShop)

const handleFileUpload = async (event: Event, type: 'logo' | 'banner') => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  if (type === 'logo') uploadingLogo.value = true
  else uploadingBanner.value = true

  try {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', type)

    const res: any = await $fetch(`${apiBase}/admin/my-shop/upload`, {
      method: 'POST',
      headers: headers.value,
      body: formData,
    })

    if (type === 'logo') shop.value.logo_url = res.url
    else shop.value.banner_url = res.url

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'อัปโหลดรูปภาพเรียบร้อย (อย่าลืมกดบันทึก)',
      showConfirmButton: false,
      timer: 2500,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'อัปโหลดรูปภาพไม่สำเร็จ',
      text: err?.data?.message || 'กรุณาตรวจสอบขนาดหรือประเภทไฟล์อีกครั้ง',
      confirmButtonColor: '#059669',
    })
  } finally {
    uploadingLogo.value = false
    uploadingBanner.value = false
  }
}

const saveSettings = async () => {
  saving.value = true
  try {
    await $fetch(`${apiBase}/admin/my-shop`, {
      method: 'PATCH',
      headers: headers.value,
      body: {
        name: shop.value.name,
        phone: shop.value.phone,
        description: shop.value.description,
        announcement: shop.value.announcement,
        open_time: shop.value.open_time,
        close_time: shop.value.close_time,
        logo_url: shop.value.logo_url,
        banner_url: shop.value.banner_url,
        theme_color: shop.value.theme_color,
      },
    })

    await Swal.fire({
      icon: 'success',
      title: 'บันทึกข้อมูลสำเร็จ!',
      text: 'อัปเดตการตกแต่งร้านค้าเรียบร้อยแล้ว',
      timer: 1800,
      showConfirmButton: false,
    })
    await fetchMyShop()
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'บันทึกไม่สำเร็จ',
      text: err?.data?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์',
      confirmButtonColor: '#059669',
    })
  } finally {
    saving.value = false
  }
}
</script>