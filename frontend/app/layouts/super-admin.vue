<template>
  <div class="min-h-screen bg-slate-50/80 flex flex-col lg:flex-row">
    <!-- 1. Desktop Sidebar (แสดงด้านซ้ายเมื่อเปิดบนจอใหญ่ lg ขึ้นไป) -->
    <aside class="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-900 text-white z-40">
      <!-- โลโก้ระบบ Super Admin -->
      <div class="h-16 px-6 flex items-center gap-3 border-b border-slate-800">
        <div class="w-9 h-9 rounded-xl bg-indigo-500 text-white flex items-center justify-center shadow-sm shrink-0">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <div class="min-w-0">
          <p class="font-bold text-white text-sm truncate">System Control</p>
          <p class="text-[11px] text-indigo-300 truncate">Super Admin Console</p>
        </div>
      </div>

      <!-- รายการเมนูหลัก (Desktop) -->
      <div class="flex-1 px-3.5 py-5 space-y-1.5 overflow-y-auto">
        <p class="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
          จัดการระบบส่วนกลาง
        </p>

        <!-- เมนู 0: ภาพรวมระบบ (Dashboard) -->
        <NuxtLink
          to="/super-admin/dashboard"
          class="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          :class="isMenuActive('/super-admin/dashboard')
            ? 'bg-indigo-600 text-white font-semibold shadow-sm'
            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'"
        >
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center transition shrink-0"
            :class="isMenuActive('/super-admin/dashboard') ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-white'"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </div>
          <span class="truncate">Dashboard</span>
        </NuxtLink>

        <!-- เมนู 1: จัดการร้านค้า & สร้างร้าน -->
        <NuxtLink
          to="/super-admin/shops"
          class="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          :class="isMenuActive('/super-admin/shops')
            ? 'bg-indigo-600 text-white font-semibold shadow-sm'
            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'"
        >
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center transition shrink-0"
            :class="isMenuActive('/super-admin/shops') ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-white'"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              <polyline stroke-linecap="round" stroke-linejoin="round" points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <span class="truncate">จัดการร้านค้าทั้งหมด</span>
        </NuxtLink>

        <!-- เมนู 2: แพ็คเกจ & กำหนดสิทธิ์ -->
        <NuxtLink
          to="/super-admin/packages"
          class="group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          :class="isMenuActive('/super-admin/packages')
            ? 'bg-indigo-600 text-white font-semibold shadow-sm'
            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'"
        >
          <div
            class="w-8 h-8 rounded-lg flex items-center justify-center transition shrink-0"
            :class="isMenuActive('/super-admin/packages') ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-white'"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <span class="truncate">แพ็คเกจ & สิทธิ์ร้านค้า</span>
        </NuxtLink>

        <!-- เมนู 3: อนุมัติสลิป & อัปเกรดแพ็คเกจ -->
        <NuxtLink
          to="/super-admin/orders"
          class="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
          :class="isMenuActive('/super-admin/orders')
            ? 'bg-indigo-600 text-white font-semibold shadow-sm'
            : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div
              class="w-8 h-8 rounded-lg flex items-center justify-center transition shrink-0"
              :class="isMenuActive('/super-admin/orders') ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-white'"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span class="truncate">ประวัติชำระเงิน & อัปเกรด</span>
          </div>

          <span
            v-if="pendingOrderCount > 0"
            class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-slate-950 shrink-0"
          >
            {{ pendingOrderCount }}
          </span>
        </NuxtLink>
      </div>

      <!-- ส่วนล่าง Sidebar: ปุ่มออกจากระบบ -->
      <div class="p-4 border-t border-slate-800">
        <button
          @click="logout"
          class="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 text-xs font-semibold transition cursor-pointer"
        >
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>ออกจากระบบ Super Admin</span>
        </button>
      </div>
    </aside>

    <!-- 2. Mobile & Tablet Top Header -->
    <header class="lg:hidden bg-slate-900 text-white sticky top-0 z-40">
      <div class="px-4 h-14 flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-8 h-8 rounded-xl bg-indigo-500 text-white flex items-center justify-center shrink-0">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <span class="font-bold text-white text-sm truncate">Super Admin Console</span>
        </div>

        <button
          @click="logout"
          class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 hover:text-rose-300 text-slate-300 text-xs font-semibold transition cursor-pointer"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          <span>ออก</span>
        </button>
      </div>

      <!-- แถบเมนูแนวนอนบนมือถือ -->
      <nav class="flex items-center gap-2 px-4 pb-2.5 overflow-x-auto no-scrollbar">
        <NuxtLink
          to="/super-admin/dashboard"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5"
          :class="isMenuActive('/super-admin/dashboard')
            ? 'bg-indigo-600 text-white shadow-2xs'
            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
          <span>ภาพรวมระบบ</span>
        </NuxtLink>

        <NuxtLink
          to="/super-admin/shops"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5"
          :class="isMenuActive('/super-admin/shops')
            ? 'bg-indigo-600 text-white shadow-2xs'
            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline stroke-linecap="round" stroke-linejoin="round" points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>จัดการร้านค้าทั้งหมด</span>
        </NuxtLink>

        <NuxtLink
          to="/super-admin/packages"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5"
          :class="isMenuActive('/super-admin/packages')
            ? 'bg-indigo-600 text-white shadow-2xs'
            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <span>แพ็คเกจ & สิทธิ์ร้านค้า</span>
        </NuxtLink>

        <NuxtLink
          to="/super-admin/orders"
          class="px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5"
          :class="isMenuActive('/super-admin/orders')
            ? 'bg-indigo-600 text-white shadow-2xs'
            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>ประวัติชำระเงิน & อัปเกรด</span>
          <span
            v-if="pendingOrderCount > 0"
            class="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950"
          >
            {{ pendingOrderCount }}
          </span>
        </NuxtLink>
      </nav>
    </header>

    <!-- 3. พื้นที่แสดงเนื้อหาหลัก -->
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
const token = useCookie('super_admin_token')

const pendingOrderCount = useState<number>('super_pending_order_count', () => 0)
let pollTimer: ReturnType<typeof setInterval> | null = null

const isMenuActive = (path: string) => {
  return route.path === path || route.path.startsWith(`${path}/`)
}

const fetchPendingOrderCount = async () => {
  if (!token.value) return
  try {
    const list = await $fetch<any[]>(`${apiBase}/super-admin/package-orders?status=pending`, { headers: { Authorization: `Bearer ${token.value}` },
    })
    pendingOrderCount.value = list?.length || 0
  } catch {
    // ปล่อยผ่านถ้ายังไม่มีรายการหรือ Endpoint ยังไม่พร้อม
  }
}

onMounted(async () => {
  await fetchPendingOrderCount()
  pollTimer = setInterval(() => {
    if (document.visibilityState === 'visible') {
      fetchPendingOrderCount()
    }
  }, 15000)
})

onUnmounted(() => {
  if (pollTimer) clearInterval(pollTimer)
})

watch(() => route.path, () => {
  fetchPendingOrderCount()
})

const logout = async () => {
  const res = await Swal.fire({
    title: 'ออกจากระบบ Super Admin?',
    text: 'คุณต้องการออกจากระบบจัดการส่วนกลางใช่หรือไม่',
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'ออกจากระบบ',
    cancelButtonText: 'ยกเลิก',
  })

  if (!res.isConfirmed) return
  token.value = null
  navigateTo('/super-admin/login')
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