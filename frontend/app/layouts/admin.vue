<template>
  <div class="min-h-screen bg-slate-50 flex flex-col">
    <!-- แถบเมนูบาร์ด้านบน (Top Navigation Bar) -->
    <header class="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="h-16 flex items-center justify-between gap-4">
          
          <!-- โลโก้ระบบ & ชื่อเมนู -->
          <div class="flex items-center gap-6 overflow-x-auto no-scrollbar">
            <div class="flex items-center gap-2.5 shrink-0">
              <div class="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                Q
              </div>
              <span class="font-bold text-slate-800 text-sm sm:text-base hidden sm:inline">ระบบจัดการร้าน</span>
            </div>

            <!-- รายการเมนูนำทาง -->
            <nav class="flex items-center gap-1.5">
              <NuxtLink
                v-for="item in menuItems"
                :key="item.to"
                :to="item.to"
                class="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition flex items-center gap-2"
                :class="route.path === item.to
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'"
              >
                <span>{{ item.icon }}</span>
                <span>{{ item.label }}</span>
              </NuxtLink>
            </nav>
          </div>

          <!-- ปุ่มด้านขวา: ดูหน้าร้านจริง & ออกจากระบบ -->
          <div class="flex items-center gap-2 shrink-0">
            <button
              @click="logout"
              class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-xs font-semibold transition cursor-pointer"
            >
              ออกจากระบบ
            </button>
          </div>

        </div>
      </div>
    </header>

    <!-- พื้นที่แสดงเนื้อหาของแต่ละหน้า -->
    <main class="flex-1">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const token = useCookie('shop_admin_token')

const menuItems = [
  { label: 'ตกแต่ง & ตั้งค่าร้าน', to: '/admin/settings', icon: '🏪' },
  { label: 'พนักงาน & วันหยุด', to: '/admin/staffs', icon: '👥' },
  // เตรียมไว้สำหรับขั้นตอนถัดไป (เปิดใช้งานได้ทันทีเมื่อสร้างหน้าเสร็จ)
  // { label: 'เมนูบริการ', to: '/admin/services', icon: '✨' },
  // { label: 'คิวลูกค้า', to: '/admin/bookings', icon: '📅' },
  // { label: 'โปรโมชั่น & คูปอง', to: '/admin/promotions', icon: '🎟️' },
]

const logout = () => {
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