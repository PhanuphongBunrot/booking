<template>
  <div class="min-h-screen bg-slate-50/80 flex flex-col lg:flex-row">
    <!-- 1. Desktop Sidebar (แสดงด้านซ้ายเมื่อเปิดบนคอมพิวเตอร์จอใหญ่ lg ขึ้นไป) -->
    <aside class="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/80 z-40">
      <!-- โลโก้ระบบ & ชื่อร้าน -->
      <div class="h-16 px-6 flex items-center gap-3 border-b border-slate-100">
        <div
          :style="{ backgroundColor: shop?.theme_color || '#059669' }"
          class="w-9 h-9 rounded-xl text-white flex items-center justify-center shadow-sm shrink-0"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <div class="min-w-0">
          <p class="font-bold text-slate-800 text-sm truncate">{{ shop?.name || 'ระบบจัดการร้านค้า' }}</p>
          <p class="text-[11px] text-slate-400 truncate">Admin Dashboard</p>
        </div>
      </div>

      <!-- รายการเมนูหลัก (Desktop) -->
      <div class="flex-1 px-3.5 py-5 space-y-1.5 overflow-y-auto">
        <p class="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
          เมนูการจัดการ
        </p>

        <!-- เมนู 1 (บนสุด): จัดการคิวบริการ -->
        <NuxtLink
          to="/admin/bookings"
          class="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          :class="route.path === '/admin/bookings'
            ? 'bg-emerald-50 text-emerald-700 font-semibold ring-1 ring-emerald-200/80'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
        >
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center transition"
            :class="route.path === '/admin/bookings' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-800'"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span class="truncate">จัดการคิวบริการ</span>
        </NuxtLink>

        <!-- เมนู 2: พนักงาน & วันหยุด -->
        <NuxtLink
          to="/admin/staffs"
          class="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          :class="route.path === '/admin/staffs'
            ? 'bg-emerald-50 text-emerald-700 font-semibold ring-1 ring-emerald-200/80'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
        >
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center transition"
            :class="route.path === '/admin/staffs' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-800'"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
              <circle cx="9" cy="7" r="4" stroke-linecap="round" stroke-linejoin="round" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M23 21v-2a4 4 0 00-3-3.87m-4-12a4 4 0 010 7.75" />
            </svg>
          </div>
          <span class="truncate">พนักงาน & วันหยุด</span>
        </NuxtLink>

        <!-- เมนู 3: เมนูบริการ -->
        <NuxtLink
          to="/admin/services"
          class="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          :class="route.path === '/admin/services'
            ? 'bg-emerald-50 text-emerald-700 font-semibold ring-1 ring-emerald-200/80'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
        >
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center transition"
            :class="route.path === '/admin/services' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-800'"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <span class="truncate">เมนูบริการ</span>
        </NuxtLink>

        <!-- เมนู 4: โปรโมชั่นแลกแต้ม -->
        <NuxtLink
          to="/admin/promotions"
          class="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          :class="route.path === '/admin/promotions'
            ? 'bg-emerald-50 text-emerald-700 font-semibold ring-1 ring-emerald-200/80'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
        >
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center transition"
            :class="route.path === '/admin/promotions' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-800'"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
            </svg>
          </div>
          <span class="truncate">โปรโมชั่นแลกแต้ม</span>
        </NuxtLink>

        <!-- เมนู 5: คูปองส่วนลด -->
        <NuxtLink
          to="/admin/coupons"
          class="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          :class="route.path === '/admin/coupons'
            ? 'bg-emerald-50 text-emerald-700 font-semibold ring-1 ring-emerald-200/80'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
        >
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center transition"
            :class="route.path === '/admin/coupons' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-800'"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
          </div>
          <span class="truncate">คูปองส่วนลด</span>
        </NuxtLink>

        <!-- เมนู 6 (ล่างสุด): ตกแต่ง & ตั้งค่าร้าน -->
        <NuxtLink
          to="/admin/settings"
          class="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          :class="route.path === '/admin/settings'
            ? 'bg-emerald-50 text-emerald-700 font-semibold ring-1 ring-emerald-200/80'
            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
        >
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center transition"
            :class="route.path === '/admin/settings' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-800'"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline stroke-linecap="round" stroke-linejoin="round" points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span class="truncate">ตกแต่ง & ตั้งค่าร้าน</span>
        </NuxtLink>
      </div>

      <!-- ส่วนล่าง Sidebar: ลิงก์เปิดหน้าร้านจริง & ปุ่มออกจากระบบ -->
      <div class="p-4 border-t border-slate-100 space-y-2">
        <a
          v-if="shop?.url"
          :href="`/${shop.url}`"
          target="_blank"
          class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 text-xs font-semibold border border-slate-200/70 transition"
        >
          <span>เปิดดูหน้าร้านลูกค้า</span>
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>

        <button
          @click="logout"
          class="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 text-xs font-semibold transition cursor-pointer"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>ออกจากระบบ</span>
        </button>
      </div>
    </aside>

    <!-- 2. Mobile & Tablet Top Header (แสดงเฉพาะหน้าจอเล็กกว่า lg) -->
    <header class="lg:hidden bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40">
      <div class="px-4 h-14 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <div
            :style="{ backgroundColor: shop?.theme_color || '#059669' }"
            class="w-8 h-8 rounded-xl text-white flex items-center justify-center shadow-2xs shrink-0"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span class="font-bold text-slate-800 text-sm truncate">{{ shop?.name || 'ระบบจัดการร้าน' }}</span>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <a
            v-if="shop?.url"
            :href="`/${shop.url}`"
            target="_blank"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold"
          >
            <span>หน้าร้าน</span>
            <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
          <button
            @click="logout"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-semibold transition cursor-pointer"
          >
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>ออก</span>
          </button>
        </div>
      </div>

      <!-- แถบเมนูเลื่อนแนวนอนบนมือถือ (เรียงลำดับเดียวกับ Desktop) -->
      <nav class="flex items-center gap-2 px-4 pb-2.5 overflow-x-auto no-scrollbar">
        <NuxtLink
          to="/admin/bookings"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5"
          :class="route.path === '/admin/bookings'
            ? 'bg-emerald-600 text-white shadow-2xs'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>จัดการคิวบริการ</span>
        </NuxtLink>

        <NuxtLink
          to="/admin/staffs"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5"
          :class="route.path === '/admin/staffs'
            ? 'bg-emerald-600 text-white shadow-2xs'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="9" cy="7" r="4" stroke-linecap="round" stroke-linejoin="round" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M23 21v-2a4 4 0 00-3-3.87m-4-12a4 4 0 010 7.75" />
          </svg>
          <span>พนักงาน & วันหยุด</span>
        </NuxtLink>

        <NuxtLink
          to="/admin/services"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5"
          :class="route.path === '/admin/services'
            ? 'bg-emerald-600 text-white shadow-2xs'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <span>เมนูบริการ</span>
        </NuxtLink>

        <NuxtLink
          to="/admin/promotions"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5"
          :class="route.path === '/admin/promotions'
            ? 'bg-emerald-600 text-white shadow-2xs'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
          </svg>
          <span>โปรโมชั่นแลกแต้ม</span>
        </NuxtLink>

        <NuxtLink
          to="/admin/coupons"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5"
          :class="route.path === '/admin/coupons'
            ? 'bg-emerald-600 text-white shadow-2xs'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
          </svg>
          <span>คูปองส่วนลด</span>
        </NuxtLink>

        <NuxtLink
          to="/admin/settings"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5"
          :class="route.path === '/admin/settings'
            ? 'bg-emerald-600 text-white shadow-2xs'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline stroke-linecap="round" stroke-linejoin="round" points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>ตกแต่ง & ตั้งค่าร้าน</span>
        </NuxtLink>
      </nav>
    </header>

    <!-- 3. พื้นที่แสดงเนื้อหาหลัก (เว้นระยะซ้าย 256px บนจอใหญ่ให้พอดีกับ Sidebar) -->
    <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
      <main class="flex-1">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2'

const route = useRoute()
const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const token = useCookie('shop_admin_token')

const shop = ref<any>(null)

onMounted(async () => {
  if (!token.value) return
  try {
    shop.value = await $fetch(`${apiBase}/admin/my-shop`, {
      headers: { Authorization: `Bearer ${token.value}` },
    })
  } catch {
    // ปล่อยผ่านถ้ายังโหลดข้อมูลร้านไม่สำเร็จ
  }
})

const logout = async () => {
  const res = await Swal.fire({
    title: 'ออกจากระบบ?',
    text: 'คุณต้องการออกจากระบบจัดการร้านค้าใช่หรือไม่',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'ออกจากระบบ',
    cancelButtonText: 'ยกเลิก',
  })

  if (!res.isConfirmed) return
  token.value = null
  navigateTo('/admin/login')
}
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>