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
        <div class="lg:col-span-5 lg:sticky lg:top-24">
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 text-center">
            ตัวอย่างหน้าจอลูกค้า (Live Preview)
          </p>
          <div class="max-w-[340px] mx-auto bg-white rounded-[2.2rem] shadow-xl border-[6px] border-slate-800 overflow-hidden">
            <!-- แบนเนอร์ -->
            <div class="h-32 bg-slate-200 relative">
              <img v-if="shop.banner_url" :src="shop.banner_url" class="w-full h-full object-cover" />
              <div v-else :style="{ backgroundColor: shop.theme_color || '#059669' }" class="w-full h-full opacity-80"></div>
            </div>

            <!-- โลโก้ + ชื่อร้าน -->
            <div class="px-5 pb-6 -mt-10 relative">
              <img
                :src="shop.logo_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(shop.name || 'S')"
                class="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
              />
              <h3 class="text-lg font-bold text-slate-800 mt-2.5">{{ shop.name || 'ชื่อร้านค้าของคุณ' }}</h3>
              <p class="text-xs text-slate-500 mt-0.5">{{ shop.description || 'คำอธิบายร้านค้าจะแสดงตรงนี้' }}</p>

              <div class="flex items-center gap-3 mt-3 text-[11px] text-slate-600">
                <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                  เปิด {{ shop.open_time }} - {{ shop.close_time }}
                </span>
                <span v-if="shop.phone">โทร {{ shop.phone }}</span>
              </div>

              <!-- ประกาศ -->
              <div
                v-if="shop.announcement"
                class="mt-3 p-2.5 rounded-xl text-xs bg-amber-50 text-amber-800 border border-amber-200/70"
              >
                📢 {{ shop.announcement }}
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

const shop = ref<any>(null)
const saving = ref(false)
const uploadingLogo = ref(false)
const uploadingBanner = ref(false)

const presetColors = ['#059669', '#2563eb', '#7c3aed', '#db2777', '#d97706', '#0f172a']

const fetchMyShop = async () => {
  shop.value = await $fetch(`${apiBase}/admin/my-shop`, {
    headers: { Authorization: `Bearer ${token.value}` },
  })
  if (!shop.value.theme_color) shop.value.theme_color = '#059669'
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
      headers: { Authorization: `Bearer ${token.value}` },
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
      headers: { Authorization: `Bearer ${token.value}` },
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