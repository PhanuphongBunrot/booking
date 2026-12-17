<template>
  <div class="shop-page-bg">
    <!-- Loading State -->
    <div v-if="pending" style="min-height: 100dvh; display: flex; align-items: center; justify-content: center;">
      <div class="animate-spin w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full"></div>
    </div>

    <!-- ไม่พบร้านค้า -->
    <div v-else-if="error || !shop" style="min-height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; text-align: center;">
      <div style="width: 64px; height: 64px; border-radius: 16px; background-color: #e2e8f0; color: #64748b; display: flex; align-items: center; justify-content: center; margin-bottom: 16px; font-size: 24px; font-weight: 700;">
        ?
      </div>
      <h1 style="font-size: 20px; font-weight: 700; color: #1e293b; margin: 0;">ไม่พบร้านค้าที่คุณค้นหา</h1>
      <p style="font-size: 14px; color: #64748b; margin-top: 4px;">ลิงก์อาจไม่ถูกต้อง หรือร้านค้านี้ปิดให้บริการชั่วคราว</p>
    </div>

    <!-- Container หลัก -->
    <div v-else class="shop-container">
      <div class="shop-card">
        <!-- 1. Banner ปกหน้าร้าน + ปุ่มลัดดูสิทธิพิเศษมุมขวาบน -->
        <div class="shop-banner" style="position: relative;">
          <img
            v-if="shop.banner_url"
            :src="shop.banner_url"
            alt="Shop Banner"
            style="width: 100%; height: 100%; object-fit: cover; object-position: center; display: block;"
          />
          <div
            v-else
            :style="{ backgroundColor: shop.theme_color || '#059669' }"
            style="width: 100%; height: 100%; opacity: 0.92;"
          ></div>

          <!-- ปุ่มลอยมุมขวาบน แจ้งเตือนจำนวนคูปอง & โปรโมชั่น -->
          <button
            v-if="totalDealsCount > 0"
            type="button"
            @click="openDealsModal(shop.coupons?.length ? 'coupons' : 'promotions')"
            style="position: absolute; top: 12px; right: 12px; display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 9999px; background-color: rgba(15, 23, 42, 0.78); backdrop-filter: blur(6px); color: #ffffff; font-size: 11.5px; font-weight: 700; border: 1px solid rgba(255,255,255,0.2); box-shadow: 0 4px 12px rgba(0,0,0,0.2); cursor: pointer;"
          >
            <svg style="width: 14px; height: 14px; color: #fbbf24;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
            </svg>
            <span>สิทธิพิเศษ</span>
            <span style="padding: 1px 6px; border-radius: 9999px; background-color: #ef4444; color: #ffffff; font-size: 10px; font-weight: 800;">
              {{ totalDealsCount }}
            </span>
          </button>
        </div>

        <!-- 2. ส่วนเนื้อหาหลัก (ยืดรับกับพื้นที่จอเพื่อไม่ให้เหลือพื้นที่ขาวโล่งตรงกลาง) -->
        <div style="padding: 0 18px 14px 18px; margin-top: -36px; position: relative; flex: 1; display: flex; flex-direction: column;">
          <!-- แถวโลโก้ + เวลาเปิด-ปิด -->
          <div style="display: flex; align-items: flex-end; justify-content: space-between; gap: 10px;">
            <div
              style="width: 72px; height: 72px; border-radius: 18px; overflow: hidden; border: 3.5px solid #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.12); background-color: #ffffff; flex-shrink: 0;"
            >
              <img
                :src="shop.logo_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(shop.name)"
                alt="Shop Logo"
                style="width: 65px; height: 65px; object-fit: cover; display: block;"
              />
            </div>

            <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px; margin-bottom: 2px;">
              <div style="display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 9999px; background-color: #ecfdf5; color: #047857; font-size: 11px; font-weight: 700;">
                <span style="width: 6px; height: 6px; border-radius: 9999px; background-color: #10b981;"></span>
                <span>เปิด {{ shop.open_time }} - {{ shop.close_time }} น.</span>
              </div>
              <div
                v-if="closedDaysText"
                style="display: inline-flex; align-items: center; gap: 4px; padding: 2px 9px; border-radius: 9999px; background-color: #fff1f2; color: #be123c; font-size: 10px; font-weight: 700; border: 1px solid #ffe4e6;"
              >
                <span>หยุด: {{ closedDaysText }}</span>
              </div>
            </div>
          </div>

          <!-- ชื่อร้านและคำอธิบาย -->
          <div style="margin-top: 8px;">
            <h1 style="font-size: 19px; font-weight: 800; color: #0f172a; margin: 0; line-height: 1.25;">
              {{ shop.name }}
            </h1>
            <p
              v-if="shop.description"
              style="font-size: 12.5px; color: #64748b; margin: 3px 0 0 0; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;"
            >
              {{ shop.description }}
            </p>
          </div>

          <!-- เบอร์โทร และ LINE ของร้าน -->
          <div v-if="shop.phone || shop.line_id" style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 8px; font-size: 11px;">
            <a
              v-if="shop.phone"
              :href="`tel:${shop.phone}`"
              style="display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 9999px; background-color: #f1f5f9; color: #334155; font-weight: 600; text-decoration: none;"
            >
              <svg style="width: 11px; height: 11px; color: #64748b;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span>{{ shop.phone }}</span>
            </a>

            <span
              v-if="shop.line_id"
              style="display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 9999px; background-color: #f1f5f9; color: #334155; font-weight: 600;"
            >
              LINE: {{ shop.line_id }}
            </span>
          </div>

          <!-- แถบประกาศพิเศษ -->
          <div
            v-if="shop.announcement"
            style="margin-top: 10px; padding: 8px 11px; border-radius: 11px; background-color: #fffbeb; border: 1px solid #fde68a; color: #92400e; font-size: 12px; line-height: 1.4; display: flex; align-items: flex-start; gap: 7px;"
          >
            <svg style="width: 15px; height: 15px; color: #d97706; flex-shrink: 0; margin-top: 1px;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
            <div><strong>ประกาศ:</strong> {{ shop.announcement }}</div>
          </div>

          <!-- แถบปุ่มกดดู คูปองส่วนลด & โปรโมชั่นแลกแต้ม -->
          <div
            v-if="(shop.coupons && shop.coupons.length) || (canUsePoints && shop.promotions && shop.promotions.length)"
            style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 8px; margin-top: 10px;"
          >
            <button
              v-if="shop.coupons && shop.coupons.length"
              type="button"
              @click="openDealsModal('coupons')"
              style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 11px; border-radius: 13px; background-color: #ecfdf5; border: 1.5px dashed #34d399; color: #065f46; cursor: pointer; text-align: left;"
            >
              <div style="display: flex; align-items: center; gap: 7px; min-width: 0;">
                <svg style="width: 16px; height: 16px; color: #059669; flex-shrink: 0;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
                <div style="min-width: 0;">
                  <span style="font-size: 11.5px; font-weight: 800; display: block; line-height: 1.2;">คูปองส่วนลด</span>
                  <span style="font-size: 9.5px; color: #047857; display: block;">กดเก็บโค้ดเลย</span>
                </div>
              </div>
              <span style="padding: 1.5px 6.5px; border-radius: 9999px; background-color: #059669; color: #ffffff; font-size: 10.5px; font-weight: 800; flex-shrink: 0;">
                {{ shop.coupons.length }}
              </span>
            </button>

            <button
              v-if="canUsePoints && shop.promotions && shop.promotions.length"
              type="button"
              @click="openDealsModal('promotions')"
              style="display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 11px; border-radius: 13px; background-color: #fffbeb; border: 1.5px solid #fcd34d; color: #92400e; cursor: pointer; text-align: left;"
            >
              <div style="display: flex; align-items: center; gap: 7px; min-width: 0;">
                <svg style="width: 16px; height: 16px; color: #d97706; flex-shrink: 0;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
                <div style="min-width: 0;">
                  <span style="font-size: 11.5px; font-weight: 800; display: block; line-height: 1.2;">แลกแต้มสะสม</span>
                  <span style="font-size: 9.5px; color: #b45309; display: block;">ของรางวัล & บริการฟรี</span>
                </div>
              </div>
              <span style="padding: 1.5px 6.5px; border-radius: 9999px; background-color: #f59e0b; color: #ffffff; font-size: 10.5px; font-weight: 800; flex-shrink: 0;">
                {{ shop.promotions.length }}
              </span>
            </button>
          </div>

          <!-- 3. เมนูบริการของร้าน (ยืดพอดีพื้นที่จอ ไม่เหลือช่องขาวโล่ง) -->
          <div v-if="shop.services && shop.services.length" style="margin-top: 14px; flex: 1; display: flex; flex-direction: column; min-height: 0;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 7px;">
              <div style="display: flex; align-items: center; gap: 6px;">
                <div
                  :style="{
                    backgroundColor: (shop.theme_color || '#059669') + '18',
                    color: shop.theme_color || '#059669'
                  }"
                  style="width: 23px; height: 23px; border-radius: 7px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;"
                >
                  <svg style="width: 13px; height: 13px;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <span style="font-size: 13.5px; font-weight: 800; color: #0f172a;">รายการบริการ</span>
              </div>

              <span style="font-size: 10.5px; font-weight: 600; color: #64748b; background-color: #f1f5f9; padding: 2px 8px; border-radius: 999px;">
                {{ shop.services.length > 3 ? `ทั้งหมด ${shop.services.length} รายการ (เลื่อนดูเพิ่ม)` : `${shop.services.length} รายการ` }}
              </span>
            </div>

            <div
              class="vertical-scroll-box"
              style="display: flex; flex-direction: column; gap: 8px; flex: 1; max-height: 360px; overflow-y: auto; padding-right: 4px; scroll-snap-type: y mandatory;"
            >
              <div
                v-for="srv in shop.services"
                :key="srv.id"
                @click="openBookingWithService(srv.id)"
                :style="{ borderLeft: '4px solid ' + (shop.theme_color || '#059669') }"
                style="display: flex; align-items: center; justify-content: space-between; gap: 10px; height: 62px; min-height: 62px; padding: 0 11px; border-radius: 13px; background-color: #ffffff; border-top: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; box-shadow: 0 1px 4px rgba(15, 23, 42, 0.03); cursor: pointer; flex-shrink: 0; scroll-snap-align: start;"
              >
                <div style="min-width: 0; flex: 1;">
                  <p style="font-size: 13px; font-weight: 800; color: #0f172a; margin: 0; line-height: 1.25; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                    {{ srv.name }}
                  </p>

                  <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin-top: 4px;">
                    <span style="display: inline-flex; align-items: center; gap: 3px; font-size: 10px; font-weight: 600; color: #475569; background-color: #f1f5f9; padding: 1px 6.5px; border-radius: 999px;">
                      <svg style="width: 9.5px; height: 9.5px; color: #64748b;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {{ srv.duration_minutes }} นาที
                    </span>

                    <span
                      v-if="canUsePoints && Number(srv.points) > 0"
                      style="display: inline-flex; align-items: center; gap: 2px; font-size: 10px; font-weight: 700; color: #b45309; background-color: #fef3c7; border: 1px solid #fde68a; padding: 1px 6.5px; border-radius: 999px;"
                    >
                      ★ +{{ srv.points }} แต้ม
                    </span>
                  </div>
                </div>

                <div style="display: flex; align-items: center; gap: 7px; flex-shrink: 0;">
                  <span
                    :style="{ color: shop.theme_color || '#059669' }"
                    style="font-size: 14px; font-weight: 900; letter-spacing: -0.02em;"
                  >
                    ฿{{ Number(srv.price).toLocaleString() }}
                  </span>

                  <span
                    :style="{ backgroundColor: shop.theme_color || '#059669' }"
                    style="display: inline-flex; align-items: center; gap: 2px; font-size: 10.5px; font-weight: 700; color: #ffffff; padding: 4.5px 9px; border-radius: 999px;"
                  >
                    จอง
                    <span>&rsaquo;</span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- แถบสรุปความน่าเชื่อถือ / จุดเด่นของร้านก่อนถึงปุ่มจอง -->
          <div style="margin-top: 12px; padding: 10px 12px; border-radius: 13px; background-color: #f8fafc; border: 1px solid #e2e8f0; display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11.5px; color: #475569;">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span style="width: 7px; height: 7px; border-radius: 9999px; background-color: #10b981;"></span>
              <span>ยืนยันคิวทันที • ไม่ต้องรอหน้าร้าน</span>
            </div>
            <span v-if="shop.staffs?.length" style="font-weight: 700; color: #0f172a;">
              ผู้ให้บริการ {{ shop.staffs.length }} ท่าน
            </span>
          </div>
        </div>

        <!-- 4. แถบปุ่มหลักลอยติดขอบล่างเสมอ + Footer แจ้งปัญหาระบบ -->
        <div class="sticky-bottom-bar">
          <button
            @click="openBookingModal()"
            :style="{ backgroundColor: shop.theme_color || '#059669' }"
            style="width: 100%; padding: 12px 16px; border-radius: 13px; color: #ffffff; font-weight: 700; font-size: 14.5px; border: none; box-shadow: 0 4px 12px rgba(0,0,0,0.14); cursor: pointer;"
          >
            จองคิวใช้บริการ
          </button>

          <button
            @click="openCustomerPortal('bookings')"
            style="width: 100%; padding: 9.5px 16px; border-radius: 13px; background-color: #ffffff; border: 1px solid #e2e8f0; color: #334155; font-weight: 600; font-size: 12.5px; cursor: pointer;"
          >
            {{ canUsePoints ? 'ตรวจสอบสถานะคิวของฉัน / สะสมแต้ม' : 'ตรวจสอบสถานะคิวของฉัน' }}
          </button>

          <div style="text-align: center; padding-top: 2px;">
            <a
              href="https://lin.ee/5R1s6g2d"
              target="_blank"
              rel="noopener noreferrer"
              style="font-size: 10.5px; color: #94a3b8; text-decoration: none;"
            >
              Powered by <strong style="color: #64748b;">MeQ Booking</strong> • แจ้งปัญหาระบบ
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- POPUP สิทธิพิเศษ: คูปองส่วนลด & โปรโมชั่นแลกแต้มสะสม -->
    <!-- ========================================================= -->
    <div v-if="isDealsOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
      <div class="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden max-h-[85dvh] flex flex-col">
        <div class="px-5 pt-4 pb-3 border-b border-slate-100 bg-slate-50/80 space-y-3">
          <div class="flex items-center justify-between">
            <h2 class="text-base font-extrabold text-slate-800">สิทธิพิเศษ & โปรโมชั่นของร้าน</h2>
            <button @click="isDealsOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
          </div>

          <div class="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-200/70 text-xs font-bold">
            <button
              v-if="shop?.coupons?.length"
              type="button"
              @click="dealsTab = 'coupons'"
              class="py-2 px-3 rounded-lg transition cursor-pointer"
              :class="dealsTab === 'coupons' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600'"
            >
              คูปองส่วนลด ({{ shop.coupons.length }})
            </button>

            <button
              v-if="canUsePoints && shop?.promotions?.length"
              type="button"
              @click="dealsTab = 'promotions'"
              class="py-2 px-3 rounded-lg transition cursor-pointer"
              :class="dealsTab === 'promotions' ? 'bg-white text-amber-700 shadow-2xs' : 'text-slate-600'"
            >
              โปรโมชั่นแลกแต้ม ({{ shop.promotions.length }})
            </button>
          </div>
        </div>

        <div class="p-5 overflow-y-auto space-y-2.5 text-sm max-h-[300px] vertical-scroll-box">
          <template v-if="dealsTab === 'coupons'">
            <div
              v-for="coupon in shop?.coupons || []"
              :key="coupon.id"
              class="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-emerald-50/90 border border-dashed border-emerald-400"
            >
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="font-mono font-extrabold text-base text-emerald-900">{{ coupon.code }}</span>
                  <span class="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-bold">
                    {{ coupon.discount_type === 'percent' ? `ลด ${Number(coupon.discount_value)}%` : `ลด ฿${Number(coupon.discount_value).toLocaleString()}` }}
                  </span>
                </div>
                <p class="text-xs text-slate-600 mt-1">
                  เหลือ {{ Math.max(0, coupon.usage_limit - coupon.used_count) }} สิทธิ์ • หมดเขต {{ formatDate(coupon.expired_at) }}
                </p>
              </div>

              <button
                type="button"
                @click="useCouponAndBook(coupon.code)"
                class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 cursor-pointer shadow-2xs"
              >
                เก็บโค้ด & จอง
              </button>
            </div>
          </template>

          <template v-else-if="dealsTab === 'promotions'">
            <div
              v-for="promo in shop?.promotions || []"
              :key="promo.id"
              class="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 flex items-center justify-between gap-3"
            >
              <div class="min-w-0 space-y-1">
                <span
                  class="inline-block text-[10px] font-bold px-2 py-0.5 rounded"
                  :style="getPromoTagStyle(promo.type)"
                >
                  {{ getPromoTypeText(promo) }}
                </span>
                <p class="font-bold text-slate-900 text-sm">{{ promo.name }}</p>
                <p v-if="promo.description" class="text-xs text-slate-600">{{ promo.description }}</p>
                <p class="text-[11px] text-amber-800 font-medium">
                  ใช้ {{ Number(promo.points_required).toLocaleString() }} แต้ม
                  <span v-if="promo.expired_at"> • ถึง {{ formatDate(promo.expired_at) }}</span>
                </p>
              </div>

              <button
                type="button"
                @click="goRedeemFromDeals"
                class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shrink-0 cursor-pointer shadow-2xs"
              >
                ไปแลกแต้ม &rarr;
              </button>
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- MODAL 1: จองคิวใช้บริการออนไลน์ -->
    <!-- ========================================================= -->
    <div v-if="isBookingOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
      <div class="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden max-h-[92dvh] flex flex-col">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <h2 class="text-base font-bold text-slate-800">จองคิวใช้บริการออนไลน์</h2>
          <button @click="isBookingOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="submitOnlineBooking" class="p-5 space-y-4 text-sm overflow-y-auto">
          <div
            v-if="appliedVoucher"
            class="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 flex items-start justify-between gap-2 text-xs"
          >
            <div class="space-y-0.5">
              <span class="inline-block px-2 py-0.5 rounded bg-amber-500 text-white font-bold text-[10px]">
                ใช้สิทธิ์ E-Voucher #RED-{{ String(appliedVoucher.id).padStart(4, '0') }}
              </span>
              <p class="font-bold text-slate-900 text-sm">
                {{ appliedVoucher.promotion?.name || appliedVoucher.note?.replace('แลกโปรโมชั่น: ', '') }}
              </p>
              <p class="text-[11px] text-amber-800">
                {{ appliedVoucherType === 'free_service'
                  ? 'สิทธิ์บริการฟรี 100% (ระบบล็อกบริการตามโปรโมชั่นให้แล้ว)'
                  : 'สิทธิ์ส่วนลดจากแต้มสะสม (เลือกบริการที่ต้องการด้านล่าง)' }}
              </p>
            </div>
            <button
              type="button"
              @click="clearAppliedVoucher"
              class="text-[11px] font-semibold text-rose-600 hover:underline shrink-0 cursor-pointer"
            >
              ยกเลิกใช้สิทธิ์
            </button>
          </div>

          <div>
            <label class="block font-semibold text-slate-700 mb-1">1. เลือกบริการ *</label>
            <select
              v-model="bookingForm.service_id"
              @change="fetchPublicSlots"
              :disabled="appliedVoucherType === 'free_service'"
              required
              class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500 disabled:bg-slate-100 disabled:text-slate-700"
            >
              <option value="" disabled>-- กรุณาเลือกบริการ --</option>
              <option v-for="s in shop?.services || []" :key="s.id" :value="s.id">
                {{ s.name }} — ฿{{ Number(s.price).toLocaleString() }} ({{ s.duration_minutes }} น.{{ canUsePoints && Number(s.points) > 0 ? ` / +${s.points} แต้ม` : '' }})
              </option>
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="min-w-0">
              <label class="block font-semibold text-slate-700 mb-1">2. วันที่ต้องการจอง *</label>
              <div class="relative w-full">
                <!-- กล่องแสดงผลวันที่แบบไทย -->
                <div
                  class="w-full min-h-[42px] bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 flex items-center justify-between gap-2 text-sm"
                >
                  <span class="truncate font-medium">
                    {{ selectedBookingDateThai || 'เลือกวันที่ต้องการจอง' }}
                  </span>
                  <svg class="w-4 h-4 text-slate-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>

                <!-- input date โปร่งใสซ้อนทับเพื่อให้กดเปิดปฏิทินได้ตามปกติ -->
                <input
                  v-model="bookingForm.booking_date"
                  :min="today"
                  @change="fetchPublicSlots"
                  type="date"
                  required
                  class="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </div>

            <div class="min-w-0">
              <label class="block font-semibold text-slate-700 mb-1">3. ผู้ให้บริการ</label>
              <select
                v-model="bookingForm.staff_id"
                @change="fetchPublicSlots"
                class="w-full max-w-full min-w-0 box-border border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500"
              >
                <option value="">ไม่ระบุ (เลือกคนที่ว่างให้)</option>
                <option v-for="st in shop?.staffs || []" :key="st.id" :value="st.id">{{ st.name }}</option>
              </select>
            </div>
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block font-semibold text-slate-700">4. เลือกเวลาที่ว่าง *</label>
              <span v-if="!isSelectedDateClosed && bookingForm.booking_date === today" class="text-[11px] text-slate-400">
                เวลาปัจจุบัน {{ currentTimeText }} น.
              </span>
            </div>

            <!-- แจ้งเตือนเมื่อลูกค้าเลือกตรงกับวันหยุดประจำสัปดาห์ของร้าน -->
            <div
              v-if="isSelectedDateClosed"
              class="text-xs text-rose-700 bg-rose-50 p-3 rounded-xl border border-rose-200 space-y-1"
            >
              <p class="font-bold">ร้านปิดให้บริการใน{{ selectedDateDayLabel }} (วันหยุดประจำสัปดาห์)</p>
              <p class="text-[11px] text-rose-600">กรุณาเลือกวันอื่นที่เปิดให้บริการ (วันหยุดของร้าน: {{ closedDaysText }})</p>
            </div>

            <div v-else-if="loadingSlots" class="text-xs text-slate-400 py-2">กำลังโหลดตารางเวลาว่าง...</div>
            <div v-else-if="availableFutureSlots.length" class="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-36 overflow-y-auto p-1">
              <button
                v-for="slot in availableFutureSlots"
                :key="slot.time"
                type="button"
                @click="bookingForm.start_time = slot.time"
                :style="bookingForm.start_time === slot.time ? { backgroundColor: shop?.theme_color || '#059669', borderColor: shop?.theme_color || '#059669' } : {}"
                class="py-2 px-2 rounded-xl text-xs font-semibold border transition cursor-pointer"
                :class="bookingForm.start_time === slot.time
                  ? 'text-white shadow-2xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400'"
              >
                {{ slot.time }} น.
              </button>
            </div>
            <p v-else class="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-100">
              {{ bookingForm.booking_date === today ? 'ไม่มีคิวว่างเหลือสำหรับวันนี้แล้ว กรุณาเลือกจองวันถัดไป' : 'ไม่มีคิวว่างในวันที่เลือก กรุณาเปลี่ยนวันที่หรือเปลี่ยนผู้ให้บริการ' }}
            </p>
          </div>

          <div class="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">ชื่อผู้จอง *</label>
              <input v-model="bookingForm.first_name" required placeholder="ชื่อจริง / ชื่อเล่น" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">เบอร์โทร *</label>
              <input v-model="bookingForm.phone" required placeholder="08xxxxxxxx" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500" />
            </div>
          </div>

          <div v-if="!appliedVoucher">
            <div class="flex items-center justify-between mb-1">
              <label class="block font-semibold text-slate-700">โค้ดคูปองส่วนลด (ถ้ามี)</label>
              <button
                v-if="shop?.coupons?.length"
                type="button"
                @click="isBookingOpen = false; openDealsModal('coupons')"
                class="text-[11px] font-bold text-emerald-600 hover:underline cursor-pointer"
              >
                ดูคูปองของร้าน ({{ shop.coupons.length }})
              </button>
            </div>
            <input v-model="bookingForm.coupon_code" placeholder="กรอกโค้ด เช่น NEW50" class="w-full border border-slate-200 rounded-xl p-2.5 font-mono uppercase outline-none focus:border-emerald-500" />
          </div>

          <div v-if="selectedServiceObj" class="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-1 text-xs">
            <div class="flex justify-between text-slate-600">
              <span>ค่าบริการ ({{ selectedServiceObj.name }})</span>
              <span>฿{{ Number(selectedServiceObj.price).toLocaleString() }}</span>
            </div>
            <div v-if="previewDiscount > 0" class="flex justify-between text-emerald-600 font-semibold">
              <span>
                {{ appliedVoucher
                  ? `ส่วนลดสิทธิ์แลกแต้ม (#RED-${String(appliedVoucher.id).padStart(4, '0')})`
                  : `ส่วนลดคูปอง (${bookingForm.coupon_code.toUpperCase()})` }}
              </span>
              <span>-฿{{ previewDiscount.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between text-slate-900 font-bold text-sm pt-1.5 border-t border-slate-200">
              <span>ยอดสุทธิที่ต้องชำระหน้าร้าน</span>
              <span :class="previewNetPrice === 0 ? 'text-emerald-600' : ''">
                {{ previewNetPrice === 0 ? '฿0 (ใช้สิทธิ์แลกแต้ม)' : `฿${previewNetPrice.toLocaleString()}` }}
              </span>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="isBookingOpen = false" class="px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 font-medium cursor-pointer">
              ยกเลิก
            </button>
            <button
              type="submit"
              :disabled="submittingBooking || isSelectedDateClosed || !bookingForm.start_time"
              :style="{ backgroundColor: shop?.theme_color || '#059669' }"
              class="px-5 py-2.5 text-white rounded-xl font-semibold cursor-pointer disabled:opacity-50"
            >
              {{ submittingBooking ? 'กำลังยืนยันคิว...' : 'ยืนยันการจองคิว' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- MODAL 2: คิวของฉัน / สิทธิ์ของฉัน / แลกแต้ม / ประวัติแต้ม -->
    <!-- ========================================================= -->
    <div v-if="isPortalOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
      <div class="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col">
        <!-- Header -->
        <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 shrink-0">
          <h2 class="text-base font-bold text-slate-800">
            {{ canUsePoints ? 'คิวของฉัน & แต้มสะสม' : 'คิวของฉัน' }}
          </h2>
          <button @click="isPortalOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <!-- Body -->
        <div class="p-4 sm:p-5 space-y-3.5 text-sm">
          <div v-if="loadingPortal" class="text-center py-8 text-xs text-slate-500">
            กำลังโหลดข้อมูลการจองของคุณ...
          </div>

          <template v-else>
            <form
              v-if="!bookingForm.line_user_id || linePortalNotFound"
              @submit.prevent="searchByPhone"
              class="flex gap-2"
            >
              <input
                v-model="portalPhone"
                required
                placeholder="กรอกเบอร์โทรศัพท์ที่ใช้จองคิว..."
                class="flex-1 border border-slate-200 rounded-xl px-3.5 py-2 outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                :style="{ backgroundColor: shop?.theme_color || '#059669' }"
                class="px-4 py-2 rounded-xl text-white font-semibold text-xs sm:text-sm cursor-pointer shrink-0"
              >
                ค้นหา
              </button>
            </form>

            <div v-if="portalData" class="space-y-3.5">
              <!-- บัตรสมาชิก & แต้มคงเหลือ -->
              <div
                v-if="canUsePoints"
                :style="{ backgroundColor: shop?.theme_color || '#059669' }"
                class="rounded-2xl p-3.5 text-white flex items-center justify-between shadow-sm"
              >
                <div>
                  <p class="text-xs opacity-85">สมาชิก: {{ portalData.customer.first_name }} ({{ portalData.customer.phone }})</p>
                  <p class="text-2xl font-extrabold mt-0.5">{{ Number(portalData.customer.points).toLocaleString() }} แต้ม</p>
                </div>
                <span class="px-3 py-1 rounded-full bg-white/20 text-xs font-semibold">บัตรสะสมแต้ม</span>
              </div>

              <!-- แถบสลับหมวดหมู่แยก 4 Tabs -->
              <div
                v-if="canUsePoints"
                class="grid grid-cols-4 gap-1 p-1 rounded-xl bg-slate-100 text-[11px] sm:text-xs font-bold"
              >
                <button
                  type="button"
                  @click="portalTab = 'bookings'"
                  class="py-2 px-1 rounded-lg transition cursor-pointer flex items-center justify-center gap-1"
                  :class="portalTab === 'bookings' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-700'"
                >
                  <span>คิว</span>
                  <span
                    v-if="waitingBookingsCount > 0"
                    class="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-extrabold"
                  >
                    {{ waitingBookingsCount }}
                  </span>
                </button>

                <button
                  type="button"
                  @click="portalTab = 'vouchers'"
                  class="py-2 px-1 rounded-lg transition cursor-pointer flex items-center justify-center gap-1"
                  :class="portalTab === 'vouchers' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-500 hover:text-slate-700'"
                >
                  <span>สิทธิ์</span>
                  <span
                    v-if="unusedVoucherCount > 0"
                    class="px-1.5 py-0.2 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold"
                  >
                    {{ unusedVoucherCount }}
                  </span>
                </button>

                <button
                  type="button"
                  @click="portalTab = 'redeem'"
                  class="py-2 px-1 rounded-lg transition cursor-pointer flex items-center justify-center gap-1"
                  :class="portalTab === 'redeem' ? 'bg-white text-amber-700 shadow-2xs' : 'text-slate-500 hover:text-slate-700'"
                >
                  <span>แลกแต้ม</span>
                  <span
                    v-if="redeemablePromoCount > 0"
                    class="px-1.5 py-0.2 rounded-full bg-amber-500 text-white text-[10px] font-extrabold"
                  >
                    {{ redeemablePromoCount }}
                  </span>
                </button>

                <button
                  type="button"
                  @click="portalTab = 'history'"
                  class="py-2 px-1 rounded-lg transition cursor-pointer flex items-center justify-center gap-1"
                  :class="portalTab === 'history' ? 'bg-white text-sky-700 shadow-2xs' : 'text-slate-500 hover:text-slate-700'"
                >
                  <span>ประวัติแต้ม</span>
                </button>
              </div>

              <!-- TAB 1: คิวของฉัน -->
              <div v-if="!canUsePoints || portalTab === 'bookings'">
                <div
                  v-if="portalData.bookings?.length"
                  class="space-y-2 max-h-[216px] overflow-y-auto pr-1 vertical-scroll-box"
                >
                  <div
                    v-for="b in portalData.bookings"
                    :key="b.id"
                    class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2"
                  >
                    <div class="min-w-0">
                      <p class="font-bold text-slate-800 text-xs sm:text-sm truncate">{{ b.service?.name }}</p>
                      <p class="text-[11px] text-slate-500 mt-0.5 truncate">
                        {{ formatDate(b.booking_date) }} เวลา {{ b.start_time }} - {{ b.end_time }} น. • {{ b.staff?.name }}
                      </p>
                    </div>
                    <span
                      class="px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0"
                      :class="{
                        'bg-amber-100 text-amber-800': b.status === 'รอรับบริการ',
                        'bg-blue-100 text-blue-800': b.status === 'กำลังนวด',
                        'bg-emerald-100 text-emerald-800': b.status === 'เสร็จสิ้น',
                        'bg-rose-100 text-rose-700': b.status === 'ยกเลิก',
                      }"
                    >
                      {{ b.status }}
                    </span>
                  </div>
                </div>
                <p v-else class="text-xs text-slate-400 text-center py-8">ยังไม่มีรายการจองคิว</p>
              </div>

              <!-- TAB 2: สิทธิ์ของฉัน (เรียงใบที่ยังไม่ใช้ไว้บนสุดเสมอ) -->
              <div v-else-if="portalTab === 'vouchers'">
                <div
                  v-if="voucherList.length"
                  class="space-y-2 max-h-[268px] overflow-y-auto pr-1 vertical-scroll-box"
                >
                  <div
                    v-for="v in voucherList"
                    :key="v.id"
                    @click="openVoucherModal(v)"
                    :class="v.is_used
                      ? 'cursor-pointer bg-slate-50 border-slate-200/80 opacity-75'
                      : 'cursor-pointer hover:border-amber-400 bg-amber-50/70 border-amber-300 shadow-2xs'"
                    class="flex items-center justify-between text-xs px-3 py-2.5 rounded-xl border transition"
                  >
                    <div class="min-w-0 pr-2">
                      <div class="flex items-center gap-1.5">
                        <span class="font-mono text-[10px] font-bold px-1.5 py-0.2 rounded bg-slate-800 text-white shrink-0">
                          #RED-{{ String(v.id).padStart(4, '0') }}
                        </span>
                        <p class="text-slate-800 font-bold truncate">
                          {{ v.promotion?.name || v.note?.replace('แลกโปรโมชั่น: ', '') }}
                        </p>
                      </div>
                      <p v-if="v.created_at" class="text-[10px] text-slate-500 mt-0.5">
                        แลกเมื่อ: {{ formatDateTime(v.created_at) }}
                      </p>
                      <span
                        class="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold"
                        :class="v.is_used ? 'bg-slate-200 text-slate-600' : 'bg-emerald-600 text-white'"
                      >
                        {{ v.is_used ? `ใช้สิทธิ์แล้ว (${formatDateTime(v.used_at)})` : 'เปิดบัตร E-Voucher / จองคิวใช้สิทธิ์ →' }}
                      </span>
                    </div>
                    <span class="font-bold shrink-0 text-xs text-amber-700">
                      {{ Number(v.points).toLocaleString() }} แต้ม
                    </span>
                  </div>
                </div>
                <p v-else class="text-xs text-slate-400 text-center py-8">คุณยังไม่มีสิทธิ์ E-Voucher ที่แลกไว้</p>
              </div>

              <!-- TAB 3: ใช้แต้มแลกโปรโมชั่น -->
              <div v-else-if="portalTab === 'redeem'">
                <div
                  v-if="shop?.promotions?.length"
                  class="space-y-2 max-h-[252px] overflow-y-auto pr-1 vertical-scroll-box"
                >
                  <div
                    v-for="promo in shop.promotions"
                    :key="promo.id"
                    class="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80"
                  >
                    <div class="min-w-0 space-y-0.5">
                      <span
                        class="inline-block text-[9.5px] font-bold px-2 py-0.2 rounded"
                        :style="getPromoTagStyle(promo.type)"
                      >
                        {{ getPromoTypeText(promo) }}
                      </span>
                      <p class="font-bold text-slate-800 text-xs sm:text-sm truncate">{{ promo.name }}</p>
                      <p class="text-[10.5px] text-amber-800 truncate">
                        ใช้ {{ promo.points_required }} แต้ม
                        <span v-if="promo.type === 'free_service' && promo.service">
                          • {{ promo.service.name }} ({{ promo.service.duration_minutes }} น.)
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      @click="redeemPromo(promo)"
                      :disabled="Number(portalData.customer.points) < Number(promo.points_required)"
                      class="px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer disabled:opacity-40"
                      :class="Number(portalData.customer.points) >= Number(promo.points_required)
                        ? 'bg-amber-500 hover:bg-amber-600 text-white'
                        : 'bg-slate-200 text-slate-500'"
                    >
                      {{ Number(portalData.customer.points) >= Number(promo.points_required) ? 'แลกสิทธิ์' : 'แต้มไม่พอ' }}
                    </button>
                  </div>
                </div>
                <p v-else class="text-xs text-slate-400 text-center py-8">ยังไม่มีโปรโมชั่นแลกแต้มในขณะนี้</p>
              </div>

              <!-- TAB 4: ประวัติคะแนนสะสม -->
              <div v-else-if="portalTab === 'history'">
                <div
                  v-if="portalData.histories?.length"
                  class="space-y-2 max-h-[204px] overflow-y-auto pr-1 vertical-scroll-box"
                >
                  <div
                    v-for="h in portalData.histories"
                    :key="h.id"
                    class="flex items-center justify-between text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70"
                  >
                    <div class="min-w-0 pr-2">
                      <p class="text-slate-800 font-semibold truncate">{{ h.note }}</p>
                      <p v-if="h.created_at" class="text-[10.5px] text-slate-400 mt-0.5">
                        {{ formatDateTime(h.created_at) }}
                      </p>
                    </div>
                    <span
                      class="font-extrabold shrink-0"
                      :class="h.type === 'ได้รับ' ? 'text-emerald-600' : 'text-rose-600'"
                    >
                      {{ h.type === 'ได้รับ' ? `+${Number(h.points).toLocaleString()}` : `-${Number(h.points).toLocaleString()}` }} แต้ม
                    </span>
                  </div>
                </div>
                <p v-else class="text-xs text-slate-400 text-center py-8">ยังไม่มีประวัติคะแนนสะสม</p>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- MODAL 3: บัตรคูปองแลกสิทธิ์ (E-Voucher) พร้อมปุ่มจองคิวใช้สิทธิ์ -->
    <!-- ========================================================= -->
    <div v-if="activeVoucher" class="fixed inset-0 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4 z-[60]">
      <div class="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden border border-slate-100">
        <div
          :style="{ backgroundColor: activeVoucher.is_used ? '#64748b' : (shop?.theme_color || '#059669') }"
          class="p-5 text-white text-center relative"
        >
          <p class="text-xs uppercase tracking-widest opacity-80">E-Voucher • {{ shop?.name }}</p>
          <h3 class="text-lg font-extrabold mt-1">
            {{ activeVoucher.promotion?.name || activeVoucher.note?.replace('แลกโปรโมชั่น: ', '') }}
          </h3>
          <div class="mt-2 inline-block px-3 py-0.5 rounded-full bg-white/20 font-mono text-xs font-bold">
            รหัสอ้างอิง: #RED-{{ String(activeVoucher.id).padStart(4, '0') }}
          </div>
        </div>

        <div class="p-5 space-y-3 text-sm">
          <div class="space-y-2 text-xs border-t border-b border-dashed border-slate-200 py-3">
            <div class="flex justify-between">
              <span class="text-slate-500">ชื่อลูกค้า:</span>
              <span class="font-bold text-slate-800">{{ portalData?.customer?.first_name }} ({{ portalData?.customer?.phone }})</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">ใช้แต้มแลก:</span>
              <span class="font-bold text-amber-600">{{ Number(activeVoucher.points).toLocaleString() }} แต้ม</span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">วัน-เวลาที่กดแลก:</span>
              <span class="font-semibold text-slate-800">{{ formatDateTime(activeVoucher.created_at) }}</span>
            </div>
            <div v-if="activeVoucher.is_used && activeVoucher.used_at" class="flex justify-between">
              <span class="text-slate-500">วัน-เวลาที่ใช้สิทธิ์จริง:</span>
              <span class="font-semibold text-emerald-700">{{ formatDateTime(activeVoucher.used_at) }}</span>
            </div>
          </div>

          <template v-if="!activeVoucher.is_used">
            <button
              v-if="resolveVoucherPromo(activeVoucher)?.type === 'free_service'"
              type="button"
              @click="bookWithVoucher(activeVoucher)"
              :style="{ backgroundColor: shop?.theme_color || '#059669' }"
              class="w-full py-3 rounded-2xl text-white font-bold text-sm shadow-sm cursor-pointer"
            >
              จองคิวใช้สิทธิ์บริการฟรีนี้ทันที &rarr;
            </button>

            <button
              v-else-if="resolveVoucherPromo(activeVoucher)?.type === 'discount'"
              type="button"
              @click="bookWithVoucher(activeVoucher)"
              :style="{ backgroundColor: shop?.theme_color || '#059669' }"
              class="w-full py-3 rounded-2xl text-white font-bold text-sm shadow-sm cursor-pointer"
            >
              ใช้ส่วนลดนี้จองคิวออนไลน์ &rarr;
            </button>

            <div class="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-center">
              <p class="text-xs font-extrabold text-amber-800">สถานะ: ยังไม่ได้ใช้สิทธิ์ (รอรับบริการ)</p>
              <p class="text-[11px] text-amber-700 mt-0.5">
                {{ resolveVoucherPromo(activeVoucher)?.type === 'free_service'
                  ? 'กดปุ่มด้านบนเพื่อเลือกวัน-เวลาจองคิวช่าง หรือยื่นหน้าจอนี้ให้พนักงานหน้าร้าน'
                  : 'ยื่นหน้าจอนี้ให้พนักงานหน้าร้านเพื่อกดยืนยันใช้สิทธิ์' }}
              </p>
            </div>
          </template>

          <div
            v-else
            class="p-3 rounded-2xl bg-slate-100 border border-slate-200 text-center"
          >
            <p class="text-xs font-extrabold text-slate-700">สถานะ: ใช้สิทธิ์เรียบร้อยแล้ว</p>
            <p class="text-[11px] text-slate-500 mt-0.5">คูปองนี้ถูกใช้งานแล้ว ไม่สามารถใช้ซ้ำได้</p>
          </div>

          <button
            type="button"
            @click="closeVoucherModal"
            class="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm cursor-pointer"
          >
            ปิดหน้าต่างบัตรคูปอง
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2'
import liff from '@line/liff'

const route = useRoute()
const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const shopUrl = route.params.shop_url as string

const ngrokHeaders = {
  'ngrok-skip-browser-warning': 'true',
}

const { data: shop, pending, error, refresh } = await useFetch<any>(
  `${apiBase}/public/shops/${shopUrl}`,
  { headers: ngrokHeaders }
)

// =========================================================
// จัดการวันหยุดประจำสัปดาห์ของร้าน (0=อาทิตย์, 1=จันทร์, ..., 6=เสาร์)
// =========================================================
const DAY_LABELS: Record<number, string> = {
  0: 'วันอาทิตย์',
  1: 'วันจันทร์',
  2: 'วันอังคาร',
  3: 'วันพุธ',
  4: 'วันพฤหัสบดี',
  5: 'วันศุกร์',
  6: 'วันเสาร์',
}

const closedDaysList = computed<number[]>(() => {
  const raw = shop.value?.closed_days
  if (!raw) return []
  if (Array.isArray(raw)) {
    return raw.map((d) => Number(d)).filter((n) => !Number.isNaN(n) && n >= 0 && n <= 6)
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed.map((d) => Number(d)).filter((n) => !Number.isNaN(n) && n >= 0 && n <= 6)
      }
    } catch {}
  }
  return []
})

const closedDaysText = computed(() => {
  if (!closedDaysList.value.length) return ''
  const order = [1, 2, 3, 4, 5, 6, 0]
  return order
    .filter((d) => closedDaysList.value.includes(d))
    .map((d) => DAY_LABELS[d])
    .join(', ')
})

const isDateClosed = (dateStr: string) => {
  if (!dateStr || !closedDaysList.value.length) return false
  const dayNum = new Date(`${dateStr}T00:00:00`).getDay()
  return closedDaysList.value.includes(dayNum)
}

const isPackageExpired = computed(() => {
  if (!shop.value?.package_expired_at) return false
  const exp = new Date(shop.value.package_expired_at)
  const now = new Date()
  exp.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return exp.getTime() < now.getTime()
})

const canUsePoints = computed(() => {
  if (!shop.value) return false
  if (typeof shop.value.can_use_points === 'boolean') {
    return shop.value.can_use_points
  }
  if (isPackageExpired.value) return false
  if (shop.value.package_id && !shop.value.package) return false
  if (!shop.value.package_id && !shop.value.package) return true

  let allowed = shop.value.package?.allowed_menus
  if (typeof allowed === 'string') {
    try { allowed = JSON.parse(allowed) } catch { allowed = [] }
  }
  if (!Array.isArray(allowed)) return false

  return allowed.includes('promotions') || allowed.includes('points') || allowed.includes('loyalty')
})

const totalDealsCount = computed(() => {
  const cCount = shop.value?.coupons?.length || 0
  const pCount = canUsePoints.value ? (shop.value?.promotions?.length || 0) : 0
  return cCount + pCount
})

const isDealsOpen = ref(false)
const dealsTab = ref<'coupons' | 'promotions'>('coupons')

const openDealsModal = (tab: 'coupons' | 'promotions') => {
  dealsTab.value = tab
  isDealsOpen.value = true
}

const useCouponAndBook = async (code: string) => {
  await navigator.clipboard.writeText(code).catch(() => {})
  isDealsOpen.value = false
  appliedVoucher.value = null
  bookingForm.coupon_code = code
  await openBookingModal()
}

const goRedeemFromDeals = async () => {
  isDealsOpen.value = false
  await openCustomerPortal('redeem')
}

const getPromoTypeText = (promo: any) => {
  if (promo?.type === 'free_service') return 'บริการฟรี (จองคิวช่าง)'
  if (promo?.type === 'discount') {
    const val = Number(promo.discount_value || 0)
    return promo.discount_type === 'percent' ? `ส่วนลด ${val}%` : `ส่วนลด ฿${val.toLocaleString()}`
  }
  return 'ของแถมหน้าร้าน'
}

const getPromoTagStyle = (type?: string) => {
  if (type === 'free_service') {
    return { backgroundColor: '#e0e7ff', color: '#3730a3' }
  }
  if (type === 'discount') {
    return { backgroundColor: '#d1fae5', color: '#065f46' }
  }
  return { backgroundColor: '#fef3c7', color: '#92400e' }
}

const activeLiffId = computed(() => (shop.value?.liff_id || '').trim())
const lineUserIdStorageKey = `line_user_id_${shopUrl}`
const lineNameStorageKey = `line_display_name_${shopUrl}`

const getTodayLocalStr = () => {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const today = getTodayLocalStr()
const lineDisplayName = ref('')
let liffInitPromise: Promise<void> | null = null
let initializedLiffId = ''

const isBookingOpen = ref(false)
const loadingSlots = ref(false)
const submittingBooking = ref(false)
const publicSlots = ref<any[]>([])
const nowTimestamp = ref(Date.now())
let slotClockTimer: ReturnType<typeof setInterval> | null = null

const appliedVoucher = ref<any>(null)

const bookingForm = reactive({
  service_id: '' as number | '',
  staff_id: '' as number | '',
  booking_date: today,
  start_time: '',
  first_name: '',
  phone: '',
  coupon_code: '',
  line_user_id: '',
})

const isSelectedDateClosed = computed(() => isDateClosed(bookingForm.booking_date))
const selectedDateDayLabel = computed(() => {
  if (!bookingForm.booking_date) return ''
  const dayNum = new Date(`${bookingForm.booking_date}T00:00:00`).getDay()
  return DAY_LABELS[dayNum] || ''
})

const selectedBookingDateThai = computed(() => {
  if (!bookingForm.booking_date) return ''
  const date = new Date(`${bookingForm.booking_date}T00:00:00`)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('th-TH', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
})

const currentTimeText = computed(() => {
  const d = new Date(nowTimestamp.value)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
})

const availableFutureSlots = computed(() => {
  if (isSelectedDateClosed.value || !publicSlots.value?.length) return []

  const todayStr = getTodayLocalStr()
  if (bookingForm.booking_date !== todayStr) {
    return publicSlots.value
  }

  const now = new Date(nowTimestamp.value)
  const currentTotalMinutes = now.getHours() * 60 + now.getMinutes()

  return publicSlots.value.filter((slot) => {
    const [hh, mm] = String(slot.time || '00:00').split(':').map(Number)
    if (Number.isNaN(hh) || Number.isNaN(mm)) return false
    const slotMinutes = hh * 60 + mm
    return slotMinutes > currentTotalMinutes
  })
})

watch(availableFutureSlots, (slots) => {
  if (bookingForm.start_time && !slots.some((s) => s.time === bookingForm.start_time)) {
    bookingForm.start_time = ''
  }
})

const ensureLiffSynced = () => {
  const currentLiffId = activeLiffId.value
  if (!currentLiffId) return Promise.resolve()

  if (liffInitPromise && initializedLiffId === currentLiffId) {
    return liffInitPromise
  }

  initializedLiffId = currentLiffId
  liffInitPromise = (async () => {
    try {
      await liff.init({ liffId: currentLiffId })
      if (liff.isLoggedIn()) {
        const profile = await liff.getProfile()
        bookingForm.line_user_id = profile.userId
        lineDisplayName.value = profile.displayName
        localStorage.setItem(lineUserIdStorageKey, profile.userId)
        localStorage.setItem(lineNameStorageKey, profile.displayName)
        if (!bookingForm.first_name) {
          bookingForm.first_name = profile.displayName
        }
      }
    } catch (err) {
      console.warn('LIFF Init Warning:', err)
    }
  })()

  return liffInitPromise
}

onMounted(() => {
  bookingForm.line_user_id = localStorage.getItem(lineUserIdStorageKey) || ''
  lineDisplayName.value = localStorage.getItem(lineNameStorageKey) || ''

  slotClockTimer = setInterval(() => {
    nowTimestamp.value = Date.now()
  }, 15000)

  watch(
    activeLiffId,
    (newLiffId) => {
      if (newLiffId) {
        ensureLiffSynced()
      }
    },
    { immediate: true }
  )
})

const selectedServiceObj = computed(() =>
  (shop.value?.services || []).find((s: any) => s.id === Number(bookingForm.service_id))
)

const matchedCouponObj = computed(() => {
  const code = bookingForm.coupon_code.trim().toUpperCase()
  if (!code) return null
  return (shop.value?.coupons || []).find((c: any) => c.code === code) || null
})

const resolveVoucherPromo = (voucher: any) => {
  if (!voucher) return null
  if (voucher.promotion) return voucher.promotion
  const promoName = String(voucher.note || '').replace('แลกโปรโมชั่น: ', '').trim()
  if (!promoName || !Array.isArray(shop.value?.promotions)) return null
  return shop.value.promotions.find((p: any) => p.name.trim() === promoName) || null
}

const appliedVoucherPromo = computed(() => resolveVoucherPromo(appliedVoucher.value))
const appliedVoucherType = computed(() => appliedVoucherPromo.value?.type || null)

const previewDiscount = computed(() => {
  if (!selectedServiceObj.value) return 0
  const price = Number(selectedServiceObj.value.price) || 0

  if (appliedVoucher.value && appliedVoucherPromo.value) {
    const promo = appliedVoucherPromo.value
    if (promo.type === 'free_service') {
      return price
    }
    if (promo.type === 'discount') {
      const disc =
        promo.discount_type === 'percent'
          ? Math.round((price * Number(promo.discount_value || 0)) / 100)
          : Number(promo.discount_value || 0)
      return Math.min(price, disc)
    }
  }

  if (!matchedCouponObj.value) return 0
  const c = matchedCouponObj.value
  const disc =
    c.discount_type === 'percent'
      ? Math.round((price * Number(c.discount_value)) / 100)
      : Number(c.discount_value)
  return Math.min(price, disc)
})

const previewNetPrice = computed(() => {
  if (!selectedServiceObj.value) return 0
  return Math.max(0, Number(selectedServiceObj.value.price) - previewDiscount.value)
})

const clearAppliedVoucher = () => {
  appliedVoucher.value = null
}

const openBookingModal = async (serviceId?: number, keepVoucher = false) => {
  nowTimestamp.value = Date.now()
  await ensureLiffSynced()
  if (!keepVoucher) {
    appliedVoucher.value = null
  }
  bookingForm.service_id = serviceId || shop.value?.services?.[0]?.id || ''
  bookingForm.staff_id = ''
  bookingForm.booking_date = getTodayLocalStr()
  bookingForm.start_time = ''
  bookingForm.first_name =
    portalData.value?.customer?.first_name ||
    localStorage.getItem('customer_name') ||
    lineDisplayName.value ||
    ''
  bookingForm.phone =
    portalData.value?.customer?.phone ||
    localStorage.getItem('customer_phone') ||
    ''
  if (!bookingForm.line_user_id) {
    bookingForm.line_user_id = localStorage.getItem(lineUserIdStorageKey) || ''
  }
  isBookingOpen.value = true
  if (bookingForm.service_id) await fetchPublicSlots()
}

const openBookingWithService = (serviceId: number) => {
  openBookingModal(serviceId, false)
}

const bookWithVoucher = async (voucher: any) => {
  const promo = resolveVoucherPromo(voucher)
  appliedVoucher.value = voucher
  bookingForm.coupon_code = ''

  const targetServiceId =
    promo?.type === 'free_service' && promo?.service_id
      ? Number(promo.service_id)
      : shop.value?.services?.[0]?.id

  closeVoucherModal()
  isPortalOpen.value = false
  await openBookingModal(targetServiceId, true)
}

const fetchPublicSlots = async () => {
  nowTimestamp.value = Date.now()
  const serviceIdNum = Number(bookingForm.service_id)
  if (!bookingForm.service_id || Number.isNaN(serviceIdNum) || !bookingForm.booking_date) {
    publicSlots.value = []
    return
  }

  if (isDateClosed(bookingForm.booking_date)) {
    publicSlots.value = []
    bookingForm.start_time = ''
    return
  }

  loadingSlots.value = true
  bookingForm.start_time = ''
  try {
    const params = new URLSearchParams({
      date: bookingForm.booking_date,
      service_id: String(serviceIdNum),
    })
    if (bookingForm.staff_id) params.append('staff_id', String(bookingForm.staff_id))

    publicSlots.value = await $fetch<any[]>(
      `${apiBase}/public/shops/${shopUrl}/slots?${params.toString()}`,
      { headers: ngrokHeaders }
    )
  } catch (err) {
    console.error('Fetch slots error:', err)
    publicSlots.value = []
  } finally {
    loadingSlots.value = false
  }
}

const submitOnlineBooking = async () => {
  if (isSelectedDateClosed.value) {
    Swal.fire({
      icon: 'warning',
      title: 'ร้านปิดให้บริการในวันที่เลือก',
      text: `กรุณาเลือกวันอื่น (วันหยุดของร้าน: ${closedDaysText.value})`,
      confirmButtonColor: shop.value?.theme_color || '#059669',
    })
    return
  }

  submittingBooking.value = true
  try {
    const voucherCode = appliedVoucher.value
      ? `#RED-${String(appliedVoucher.value.id).padStart(4, '0')}`
      : null

    const created: any = await $fetch(`${apiBase}/public/shops/${shopUrl}/bookings`, {
      method: 'POST',
      headers: ngrokHeaders,
      body: {
        ...bookingForm,
        service_id: Number(bookingForm.service_id),
        staff_id: bookingForm.staff_id ? Number(bookingForm.staff_id) : undefined,
        line_user_id: bookingForm.line_user_id || null,
        redemption_id: appliedVoucher.value ? Number(appliedVoucher.value.id) : undefined,
        voucher_code: voucherCode || undefined,
      },
    })

    localStorage.setItem('customer_name', bookingForm.first_name)
    localStorage.setItem('customer_phone', bookingForm.phone)
    if (bookingForm.line_user_id) {
      localStorage.setItem(lineUserIdStorageKey, bookingForm.line_user_id)
    }
    appliedVoucher.value = null
    isBookingOpen.value = false
    await refresh()

    await Swal.fire({
      icon: 'success',
      title: 'จองคิวสำเร็จเรียบร้อย!',
      html: `
        <div style="font-size: 14px; color: #334155; line-height: 1.6;">
          <p><strong>บริการ:</strong> ${created.service?.name}</p>
          <p><strong>วันที่:</strong> ${formatDate(created.booking_date)} เวลา <strong>${created.start_time} - ${created.end_time} น.</strong></p>
          <p><strong>ผู้ให้บริการ:</strong> ${created.staff?.name}</p>
          ${voucherCode ? `<p style="color: #b45309;"><strong>สิทธิ์ที่แนบ:</strong> E-Voucher ${voucherCode}</p>` : ''}
          <p><strong>ยอดชำระหน้าร้าน:</strong> ฿${Number(created.net_price).toLocaleString()}</p>
        </div>
      `,
      confirmButtonColor: shop.value?.theme_color || '#059669',
      confirmButtonText: 'ตกลง',
    })

    if (activeLiffId.value && liff.isInClient()) {
      liff.closeWindow()
    }
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'ไม่สามารถจองคิวได้',
      text: err?.data?.message || 'ช่วงเวลานี้อาจถูกจองตัดหน้าไปแล้ว กรุณาเลือกเวลาใหม่',
      confirmButtonColor: shop.value?.theme_color || '#059669',
    })
    await fetchPublicSlots()
  } finally {
    submittingBooking.value = false
  }
}

const isPortalOpen = ref(false)
const portalTab = ref<'bookings' | 'vouchers' | 'redeem' | 'history'>('bookings')
const loadingPortal = ref(false)
const portalPhone = ref('')
const portalData = ref<any>(null)
const linePortalNotFound = ref(false)

const waitingBookingsCount = computed(() => {
  if (!Array.isArray(portalData.value?.bookings)) return 0
  return portalData.value.bookings.filter((b: any) => b.status === 'รอรับบริการ').length
})

const voucherList = computed(() => {
  if (!Array.isArray(portalData.value?.histories)) return []
  return portalData.value.histories
    .filter((h: any) => h.type === 'ใช้ไป')
    .sort((a: any, b: any) => {
      if (Boolean(a.is_used) !== Boolean(b.is_used)) {
        return a.is_used ? 1 : -1
      }
      return Number(b.id) - Number(a.id)
    })
})

const unusedVoucherCount = computed(() => {
  return voucherList.value.filter((v: any) => !v.is_used).length
})

const redeemablePromoCount = computed(() => {
  if (!Array.isArray(shop.value?.promotions) || !portalData.value?.customer) return 0
  const myPoints = Number(portalData.value.customer.points) || 0
  return shop.value.promotions.filter((p: any) => myPoints >= Number(p.points_required || 0)).length
})

const activeVoucher = ref<any>(null)
const liveClockText = ref('')
let clockTimer: ReturnType<typeof setInterval> | null = null

const updateLiveClock = () => {
  liveClockText.value = new Date().toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }) + ' น.'
}

const openVoucherModal = (historyItem: any) => {
  if (!canUsePoints.value) return
  activeVoucher.value = historyItem
  updateLiveClock()
  if (clockTimer) clearInterval(clockTimer)
  clockTimer = setInterval(updateLiveClock, 1000)
}

const closeVoucherModal = () => {
  activeVoucher.value = null
  if (clockTimer) {
    clearInterval(clockTimer)
    clockTimer = null
  }
}

let portalPollTimer: ReturnType<typeof setInterval> | null = null

const syncPortalSilent = async () => {
  if (!isPortalOpen.value && !activeVoucher.value) return
  try {
    const query = bookingForm.line_user_id && !linePortalNotFound.value
      ? `line_user_id=${encodeURIComponent(bookingForm.line_user_id)}`
      : portalPhone.value.trim()
        ? `phone=${encodeURIComponent(portalPhone.value.trim())}`
        : ''

    if (!query) return

    const res: any = await $fetch(
      `${apiBase}/public/shops/${shopUrl}/customer?${query}`,
      { headers: ngrokHeaders }
    )
    portalData.value = res

    if (activeVoucher.value && Array.isArray(res?.histories)) {
      const updated = res.histories.find((h: any) => h.id === activeVoucher.value.id)
      if (updated) {
        activeVoucher.value = updated
      }
    }
  } catch {}
}

watch([isPortalOpen, activeVoucher], ([portalOpen, voucherOpen]) => {
  if (portalOpen || voucherOpen) {
    if (!portalPollTimer) {
      portalPollTimer = setInterval(syncPortalSilent, 3000)
    }
  } else if (portalPollTimer) {
    clearInterval(portalPollTimer)
    portalPollTimer = null
  }
})

onUnmounted(() => {
  if (clockTimer) clearInterval(clockTimer)
  if (slotClockTimer) clearInterval(slotClockTimer)
  if (portalPollTimer) clearInterval(portalPollTimer)
})

const searchByLineId = async () => {
  if (!bookingForm.line_user_id) {
    loadingPortal.value = false
    return
  }
  loadingPortal.value = true
  try {
    const res: any = await $fetch(
      `${apiBase}/public/shops/${shopUrl}/customer?line_user_id=${encodeURIComponent(bookingForm.line_user_id)}`,
      { headers: ngrokHeaders }
    )
    portalData.value = res
    linePortalNotFound.value = false
    if (res?.customer?.phone) {
      portalPhone.value = res.customer.phone
      localStorage.setItem('customer_phone', res.customer.phone)
    }
  } catch {
    linePortalNotFound.value = true
    if (portalPhone.value) {
      await searchByPhone()
      return
    }
  } finally {
    loadingPortal.value = false
  }
}

const openCustomerPortal = async (defaultTab: 'bookings' | 'vouchers' | 'redeem' | 'history' = 'bookings') => {
  portalTab.value = defaultTab
  portalPhone.value = localStorage.getItem('customer_phone') || ''
  portalData.value = null
  linePortalNotFound.value = false
  isPortalOpen.value = true
  loadingPortal.value = true

  await ensureLiffSynced()

  if (bookingForm.line_user_id) {
    await searchByLineId()
  } else if (portalPhone.value) {
    await searchByPhone()
  } else {
    loadingPortal.value = false
  }
}

const searchByPhone = async () => {
  if (!portalPhone.value.trim()) {
    loadingPortal.value = false
    return
  }
  loadingPortal.value = true
  try {
    const res: any = await $fetch(
      `${apiBase}/public/shops/${shopUrl}/customer?phone=${encodeURIComponent(portalPhone.value.trim())}`,
      { headers: ngrokHeaders }
    )
    portalData.value = res
    localStorage.setItem('customer_phone', portalPhone.value.trim())
  } catch (err: any) {
    portalData.value = null
    Swal.fire({
      icon: 'warning',
      title: 'ไม่พบข้อมูลลูกค้า',
      text: err?.data?.message || 'ไม่พบประวัติการจองของเบอร์โทรนี้',
      confirmButtonColor: shop.value?.theme_color || '#059669',
    })
  } finally {
    loadingPortal.value = false
  }
}

const redeemPromo = async (promo: any) => {
  if (!canUsePoints.value) return
  const confirm = await Swal.fire({
    title: 'ยืนยันการใช้แต้มแลกโปรโมชั่น?',
    text: `ใช้ ${promo.points_required} แต้ม เพื่อแลกรับ "${promo.name}"`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#d97706',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'ยืนยันแลกสิทธิ์',
    cancelButtonText: 'ยกเลิก',
  })
  if (!confirm.isConfirmed) return

  try {
    const res: any = await $fetch(`${apiBase}/public/shops/${shopUrl}/redeem`, {
      method: 'POST',
      headers: ngrokHeaders,
      body: {
        phone: portalData.value?.customer?.phone || portalPhone.value.trim(),
        line_user_id: bookingForm.line_user_id || undefined,
        promotion_id: promo.id,
      },
    })

    if (bookingForm.line_user_id && !linePortalNotFound.value) {
      await searchByLineId()
    } else {
      await searchByPhone()
    }

    portalTab.value = 'vouchers'

    const latestVoucher =
      res?.redemption ||
      portalData.value?.histories?.find((h: any) => h.type === 'ใช้ไป')

    if (latestVoucher) {
      openVoucherModal(latestVoucher)
    }
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'แลกสิทธิ์ไม่สำเร็จ',
      text: err?.data?.message || 'เกิดข้อผิดพลาด',
      confirmButtonColor: shop.value?.theme_color || '#059669',
    })
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const formatDateTime = (dateStr: any) => {
  if (!dateStr) return '-'

  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return String(dateStr)

  const thaiTime = new Date(parsed.getTime() + 14 * 60 * 60 * 1000)

  const thMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
  const day = thaiTime.getUTCDate()
  const month = thMonths[thaiTime.getUTCMonth()]
  const year = thaiTime.getUTCFullYear() + 543
  const hour = String(thaiTime.getUTCHours()).padStart(2, '0')
  const minute = String(thaiTime.getUTCMinutes()).padStart(2, '0')

  return `${day} ${month} ${year} ${hour}:${minute} น.`
}
</script>

<style scoped>
.shop-page-bg {
  background-color: #ffffff;
  min-height: 100dvh;
  overflow-x: hidden;
}

.shop-container {
  width: 100%;
  margin: 0 auto;
}

.shop-card {
  background-color: #ffffff;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

.shop-banner {
  width: 100%;
  height: 145px;
  background-color: #e2e8f0;
  overflow: hidden;
  flex-shrink: 0;
}

.vertical-scroll-box::-webkit-scrollbar {
  width: 4px;
}
.vertical-scroll-box::-webkit-scrollbar-track {
  background: transparent;
}
.vertical-scroll-box::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 999px;
}

.sticky-bottom-bar {
  position: sticky;
  bottom: 0;
  z-index: 20;
  margin-top: auto;
  padding: 10px 18px calc(12px + env(safe-area-inset-bottom));
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(8px);
  border-top: 1px solid #f1f5f9;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

@media screen and (max-width: 767px) {
  :deep(input),
  :deep(select),
  :deep(textarea) {
    font-size: 16px !important;
  }
}

@media (min-width: 640px) {
  .shop-page-bg {
    background-color: #f1f5f9;
    padding: 20px 16px;
  }

  .shop-container {
    max-width: 500px;
  }

  .shop-card {
    min-height: auto;
    border-radius: 24px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.08);
    border: 1px solid #e2e8f0;
    overflow: hidden;
  }

  .shop-banner {
    height: 165px;
  }
}

input[type="date"] {
  display: block;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  -webkit-appearance: none;
}

input[type="date"]::-webkit-date-and-time-value {
  text-align: left;
  min-height: 1.4em;
}
</style>