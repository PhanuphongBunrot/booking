<template>
  <div class="min-h-screen bg-slate-50/80 flex flex-col lg:flex-row">
    <!-- 1. Desktop Sidebar -->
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
          <p class="text-[11px] text-slate-400 truncate">
            {{ shop?.package?.name ? `แพ็คเกจ: ${shop.package.name}` : 'Admin Dashboard' }}
          </p>
        </div>
      </div>

      <!-- รายการเมนูหลัก (Desktop) -->
      <div class="flex-1 px-3.5 py-5 space-y-1.5 overflow-y-auto">
        <p class="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
          เมนูการจัดการ
        </p>

        <template v-if="!isShopLoaded">
          <div v-for="n in 4" :key="n" class="h-11 rounded-xl bg-slate-100 animate-pulse"></div>
        </template>

        <template v-else>
          <!-- เมนู 1: จัดการคิวบริการ -->
          <NuxtLink
            v-if="canAccessMenu('bookings')"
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
            v-if="canAccessMenu('staffs')"
            id="tour-staffs-btn"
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
            v-if="canAccessMenu('services')"
            id="tour-services-btn"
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
            v-if="canAccessMenu('promotions')"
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

          <!-- เมนู 5: ตรวจรับสิทธิ์โปรโมชั่น -->
          <NuxtLink
            v-if="canAccessMenu('redemptions')"
            to="/admin/redemptions"
            class="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all"
            :class="route.path === '/admin/redemptions'
              ? 'bg-emerald-50 text-emerald-700 font-semibold ring-1 ring-emerald-200/80'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
          >
            <div class="flex items-center gap-3 min-w-0">
              <div
                class="w-8 h-8 rounded-lg flex items-center justify-center transition shrink-0"
                :class="route.path === '/admin/redemptions' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-slate-800'"
              >
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span class="truncate">ตรวจรับสิทธิ์โปรฯ</span>
            </div>
            <span
              v-if="pendingRedemptionCount > 0"
              class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-white shrink-0"
            >
              {{ pendingRedemptionCount }}
            </span>
          </NuxtLink>

          <!-- เมนู 6: คูปองส่วนลด -->
          <NuxtLink
            v-if="canAccessMenu('coupons')"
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

          <!-- เมนู 7: ตกแต่ง & ตั้งค่าร้าน -->
          <NuxtLink
            v-if="canAccessMenu('settings')"
            id="tour-copy-link-btn"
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
        </template>
      </div>

      <!-- ส่วนล่าง Sidebar: แพ็คเกจ & ต่ออายุ + ลิงก์เปิดหน้าร้าน + ปุ่มออกจากระบบ -->
      <div class="p-4 border-t border-slate-100 space-y-2">
        <NuxtLink
          to="/admin/billing"
          class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition"
          :class="route.path === '/admin/billing'
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
            : 'bg-indigo-50/70 hover:bg-indigo-100/80 text-indigo-700 border-indigo-200/70'"
        >
          <span class="truncate">แพ็คเกจ & ต่ออายุ</span>
          <span v-if="daysRemaining !== null" class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/80 text-indigo-800">
            {{ daysRemaining > 0 ? `${daysRemaining} วัน` : 'หมดอายุ' }}
          </span>
        </NuxtLink>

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

    <!-- 2. Mobile & Tablet Top Header (ดีไซน์ใหม่ คลีน & ทันสมัย) -->
    <header class="lg:hidden bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 shadow-2xs">
      <!-- แถวบน: โลโก้ + ชื่อร้าน + ปุ่มลัดแบบไอคอน -->
      <div class="px-4 h-14 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5 min-w-0">
          <div
            :style="{ backgroundColor: shop?.theme_color || '#059669' }"
            class="w-8.5 h-8.5 rounded-xl text-white flex items-center justify-center shadow-xs shrink-0"
          >
            <svg class="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <div class="min-w-0">
            <p class="font-bold text-slate-800 text-sm leading-tight truncate">
              {{ shop?.name || 'ระบบจัดการร้าน' }}
            </p>
            <p v-if="shop?.package?.name" class="text-[10px] text-slate-400 leading-tight truncate">
              {{ shop.package.name }}
            </p>
          </div>
        </div>

        <!-- กลุ่มปุ่มขวาบน: แพ็คเกจ / หน้าร้าน / ออกจากระบบ -->
        <div class="flex items-center gap-1.5 shrink-0">
          <NuxtLink
            to="/admin/billing"
            class="h-8 px-2.5 rounded-full inline-flex items-center gap-1 bg-indigo-50 border border-indigo-100 text-indigo-700 text-[11px] font-semibold active:scale-95 transition"
          >
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <span>แพ็คเกจ</span>
          </NuxtLink>

          <a
            v-if="shop?.url"
            :href="`/${shop.url}`"
            target="_blank"
            title="เปิดดูหน้าร้านลูกค้า"
            class="w-8 h-8 rounded-full inline-flex items-center justify-center bg-emerald-50 border border-emerald-100 text-emerald-700 active:scale-95 transition"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>

          <button
            @click="logout"
            title="ออกจากระบบ"
            aria-label="ออกจากระบบ"
            class="w-8 h-8 rounded-full inline-flex items-center justify-center bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200/70 active:scale-95 transition cursor-pointer"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      <!-- แถวล่าง: เมนูทรง Pill เลื่อนแนวนอนพร้อมไอคอน -->
      <nav v-if="isShopLoaded" class="flex items-center gap-2 px-4 pb-2.5 pt-0.5 overflow-x-auto no-scrollbar">
        <NuxtLink
          v-if="canAccessMenu('bookings')"
          to="/admin/bookings"
          class="h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 border"
          :class="route.path === '/admin/bookings'
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>จัดการคิว</span>
        </NuxtLink>

        <NuxtLink
          v-if="canAccessMenu('staffs')"
          id="tour-staffs-btn-mobile"
          to="/admin/staffs"
          class="h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 border"
          :class="route.path === '/admin/staffs'
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="9" cy="7" r="4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>พนักงาน</span>
        </NuxtLink>

        <NuxtLink
          v-if="canAccessMenu('services')"
          id="tour-services-btn-mobile"
          to="/admin/services"
          class="h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 border"
          :class="route.path === '/admin/services'
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <span>บริการ</span>
        </NuxtLink>

        <NuxtLink
          v-if="canAccessMenu('promotions')"
          to="/admin/promotions"
          class="h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 border"
          :class="route.path === '/admin/promotions'
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
          </svg>
          <span>แลกแต้ม</span>
        </NuxtLink>

        <NuxtLink
          v-if="canAccessMenu('redemptions')"
          to="/admin/redemptions"
          class="h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 border"
          :class="route.path === '/admin/redemptions'
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>ตรวจสิทธิ์</span>
          <span
            v-if="pendingRedemptionCount > 0"
            class="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500 text-white"
          >
            {{ pendingRedemptionCount }}
          </span>
        </NuxtLink>

        <NuxtLink
          v-if="canAccessMenu('coupons')"
          to="/admin/coupons"
          class="h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 border"
          :class="route.path === '/admin/coupons'
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
          </svg>
          <span>คูปอง</span>
        </NuxtLink>

        <NuxtLink
          v-if="canAccessMenu('settings')"
          id="tour-copy-link-btn-mobile"
          to="/admin/settings"
          class="h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 border"
          :class="route.path === '/admin/settings'
            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
            : 'bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50'"
        >
          <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            <polyline stroke-linecap="round" stroke-linejoin="round" points="9 22 9 12 15 12 15 22" />
          </svg>
          <span>ตั้งค่าร้าน</span>
        </NuxtLink>
      </nav>
    </header>

    <!-- 3. พื้นที่แสดงเนื้อหาหลัก + แถบแจ้งเตือนวันหมดอายุแพ็คเกจ + Footer -->
    <div class="flex-1 lg:pl-64 flex flex-col min-w-0">
      <!-- แบนเนอร์แจ้งเตือนเมื่อใกล้หมดอายุ (1-7 วัน) หรืออยู่ในช่วงผ่อนผัน (0 ถึง -3 วัน) -->
      <div
        v-if="isShopLoaded && expiryWarning"
        :class="expiryWarning.urgent
          ? 'bg-rose-600 text-white'
          : 'bg-amber-50 border-b border-amber-200 text-amber-900'"
        class="px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
      >
        <div class="flex items-center gap-2">
          <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span class="font-medium">{{ expiryWarning.message }}</span>
        </div>

        <NuxtLink
          v-if="route.path !== '/admin/billing'"
          to="/admin/billing"
          :class="expiryWarning.urgent
            ? 'bg-white text-rose-700 hover:bg-rose-50'
            : 'bg-amber-600 text-white hover:bg-amber-700'"
          class="self-start sm:self-auto px-3 py-1 rounded-lg font-bold shrink-0 transition"
        >
          อัปเกรด / ต่ออายุ
        </NuxtLink>
      </div>

      <!-- Modal ล็อกหน้าจอเมื่อหมดอายุเกินระยะผ่อนผัน (> 3 วัน) ยกเว้นหน้า /admin/billing -->
      <div
        v-if="isShopLoaded && isHardLocked && route.path !== '/admin/billing'"
        class="fixed inset-0 lg:left-64 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50"
      >
        <div class="bg-white rounded-3xl max-w-md w-full p-6 text-center shadow-2xl space-y-4">
          <div class="w-14 h-14 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 class="text-lg font-extrabold text-slate-800">แพ็คเกจของคุณหมดอายุแล้ว</h2>
          <p class="text-xs sm:text-sm text-slate-500">
            ข้อมูลร้านค้าและรายการจองทั้งหมดของคุณยังคงปลอดภัย กรุณาเลือกแพ็คเกจหรือต่ออายุเพื่อกลับมาใช้งานระบบต่อได้ทันที
          </p>
          <NuxtLink
            to="/admin/billing"
            class="block w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md transition"
          >
            เลือกแพ็คเกจ & ต่ออายุเลย
          </NuxtLink>
        </div>
      </div>

      <main class="flex-1">
        <slot />
      </main>

      <!-- Footer: นโยบายการยกเลิกและขอคืนเงิน & แจ้งปัญหาระบบ -->
      <footer class="border-t border-slate-200/80 bg-white/80 px-4 sm:px-6 py-4 mt-8">
        <div class="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-500">
          <p>© {{ new Date().getFullYear() }} <strong class="text-slate-700">MeQ Booking</strong>. All rights reserved.</p>

          <div class="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              @click="isPolicyModalOpen = true"
              class="hover:text-emerald-600 transition cursor-pointer underline-offset-2 hover:underline"
            >
              นโยบายการยกเลิกและขอคืนเงิน
            </button>

            <span class="text-slate-300">|</span>

            <a
              href="https://lin.ee/5R1s6g2d"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 hover:text-emerald-600 transition underline-offset-2 hover:underline"
            >
              <span>แจ้งปัญหาระบบ</span>
              <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </div>

    <!-- Modal: นโยบายการยกเลิกและขอคืนเงิน (Refund & Cancellation Policy) -->
    <div
      v-if="isPolicyModalOpen"
      @click.self="isPolicyModalOpen = false"
      class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50"
    >
      <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden max-h-[90dvh] flex flex-col">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div>
            <h2 class="text-base font-bold text-slate-800">นโยบายการยกเลิกและขอคืนเงิน</h2>
            <p class="text-[11px] text-slate-500">Refund & Cancellation Policy</p>
          </div>
          <button
            type="button"
            @click="isPolicyModalOpen = false"
            class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer"
          >
            &times;
          </button>
        </div>

        <div class="p-5 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <div class="space-y-1">
            <h3 class="font-bold text-slate-800">1. การทดลองใช้ฟรี</h3>
            <p>
              ผู้ใช้งานใหม่สามารถทดลองใช้งานระบบได้ฟรี 30 วันโดยไม่มีค่าใช้จ่าย เพื่อตรวจสอบความพึงพอใจก่อนตัดสินใจสมัครแพ็กเกจแบบชำระเงิน
            </p>
          </div>

          <div class="space-y-1">
            <h3 class="font-bold text-slate-800">2. การขอคืนเงินค่าบริการ</h3>
            <p>
              เนื่องจากบริการของ MeQ เป็นซอฟต์แวร์ออนไลน์ (SaaS) ที่เปิดสิทธิ์การใช้งานทันทีหลังชำระเงิน บริษัทฯ ขอสงวนสิทธิ์ไม่คืนเงินค่าบริการในทุกกรณีหลังจากที่บัญชีได้รับการเปิดใช้งานแพ็กเกจเรียบร้อยแล้ว
            </p>
          </div>

          <div class="space-y-1">
            <h3 class="font-bold text-slate-800">3. ข้อยกเว้นการคืนเงิน</h3>
            <p>
              บริษัทฯ ยินดีพิจารณาคืนเงินเต็มจำนวน (100%) เฉพาะในกรณีที่เกิดความผิดพลาดทางเทคนิคจากระบบ เช่น ระบบตัดเงินซ้ำซ้อน หรือชำระเงินสำเร็จแล้วแต่ไม่สามารถเปิดใช้งานแพ็กเกจได้ภายใน 24 ชั่วโมง
            </p>
          </div>

          <div class="space-y-1">
            <h3 class="font-bold text-slate-800">4. ช่องทางติดต่อขอตรวจสอบ/คืนเงิน</h3>
            <p>
              หากพบปัญหาการชำระเงิน กรุณาติดต่อทีมงานผ่านทาง
              <strong class="text-slate-800">LINE OA ด้านล่างได้เลย</strong>
              
              พร้อมแนบหลักฐานการโอนเงิน ภายใน 7 วันนับจากวันที่ทำรายการ โดยจะดำเนินการคืนเงินเข้าบัญชีเดิมภายใน 7–14 วันทำการ
            </p>
          </div>
        </div>

        <div class="px-5 py-3.5 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-2">
          <a
            href="https://lin.ee/5R1s6g2d"
            target="_blank"
            rel="noopener noreferrer"
            class="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            แจ้งปัญหาผ่าน LINE
          </a>
          <button
            type="button"
            @click="isPolicyModalOpen = false"
            class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer transition"
          >
            รับทราบ / ปิด
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2'
import { ADMIN_MENUS } from '~/constants/adminMenus'

const route = useRoute()
const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const token = useCookie('shop_admin_token')

const shop = useState<any>('admin_my_shop', () => null)
const isShopLoaded = useState<boolean>('admin_my_shop_loaded', () => false)
const pendingRedemptionCount = useState<number>('pending_redemption_count', () => 0)
const isPolicyModalOpen = ref(false)

let badgePollTimer: ReturnType<typeof setInterval> | null = null

// คำนวณวันคงเหลือของแพ็คเกจ
const daysRemaining = computed<number | null>(() => {
  if (!shop.value?.package_expired_at) return null
  const exp = new Date(shop.value.package_expired_at)
  const now = new Date()
  exp.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return Math.round((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
})

// แจ้งเตือนล่วงหน้า 7 วัน และช่วงผ่อนผัน 3 วัน
const expiryWarning = computed(() => {
  const days = daysRemaining.value
  if (days === null || days > 7) return null

  if (days > 0) {
    return {
      urgent: false,
      message: `แพ็คเกจ "${shop.value?.package?.name || 'ปัจจุบัน'}" จะหมดอายุในอีก ${days} วัน กรุณาต่ออายุหรืออัปเกรดเพื่อใช้งานต่อเนื่อง`,
    }
  }
  if (days >= -3) {
    const graceLeft = 3 + days
    return {
      urgent: true,
      message: `แพ็คเกจของคุณหมดอายุแล้ว! กรุณาต่ออายุภายใน ${graceLeft} วันก่อนระบบระงับการใช้งานชั่วคราว`,
    }
  }
  return {
    urgent: true,
    message: 'แพ็คเกจของคุณหมดอายุเกินกำหนดผ่อนผันแล้ว กรุณาต่ออายุเพื่อปลดล็อกระบบ',
  }
})

// ล็อกระบบเมื่อหมดอายุเกิน 3 วัน
const isHardLocked = computed(() => {
  const days = daysRemaining.value
  return days !== null && days < -3
})

const canAccessMenu = (menuKey: string) => {
  if (!isShopLoaded.value) return false
  if (!shop.value?.package) return true

  let rawMenus = shop.value.package.allowed_menus
  if (typeof rawMenus === 'string') {
    try { rawMenus = JSON.parse(rawMenus) } catch { rawMenus = [] }
  }
  const allowed: string[] = Array.isArray(rawMenus) ? rawMenus : []
  return allowed.includes(menuKey)
}

const enforcePackageRouteGuard = () => {
  if (!isShopLoaded.value || !shop.value?.package) return
  if (route.path === '/admin/billing') return

  const matchedMenu = ADMIN_MENUS.find(
    (m) => route.path === m.to || route.path.startsWith(`${m.to}/`)
  )
  if (matchedMenu && !canAccessMenu(matchedMenu.key)) {
    const firstAllowed = ADMIN_MENUS.find((m) => canAccessMenu(m.key))
    if (firstAllowed) {
      navigateTo(firstAllowed.to)
    }
  }
}

const fetchPendingCount = async () => {
  if (!token.value || !canAccessMenu('redemptions')) return
  try {
    const list = await $fetch<any[]>(`${apiBase}/admin/redemptions?status=pending`, {
      headers: { Authorization: `Bearer ${token.value}` },
    })
    pendingRedemptionCount.value = list?.length || 0
  } catch {
    // ปล่อยผ่านถ้ายังไม่มีรายการ
  }
}

const handleVisibilityChange = () => {
  if (document.visibilityState === 'visible') {
    fetchPendingCount()
  }
}

onMounted(async () => {
  if (!token.value) return
  try {
    shop.value = await $fetch(`${apiBase}/admin/my-shop`, {
      headers: { Authorization: `Bearer ${token.value}` },
    })
  } catch {
    // ปล่อยผ่านถ้ายังโหลดข้อมูลร้านไม่สำเร็จ
  } finally {
    isShopLoaded.value = true
    enforcePackageRouteGuard()
  }

  await fetchPendingCount()

  badgePollTimer = setInterval(() => {
    if (document.visibilityState === 'visible') {
      fetchPendingCount()
    }
  }, 10000)

  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  if (badgePollTimer) clearInterval(badgePollTimer)
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})

watch(() => route.path, () => {
  enforcePackageRouteGuard()
  fetchPendingCount()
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
  shop.value = null
  isShopLoaded.value = false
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