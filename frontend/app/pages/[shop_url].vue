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
        <!-- 1. Banner ปกหน้าร้าน -->
        <div class="shop-banner">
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
        </div>

        <!-- 2. ส่วนหัวข้อมูลร้าน -->
        <div style="padding: 0 20px 32px 20px; margin-top: -44px; position: relative; flex: 1; display: flex; flex-direction: column;">
          <!-- แถวโลโก้ + ป้ายประเภทบริการ -->
          <div style="display: flex; align-items: flex-end; justify-content: space-between; gap: 12px;">
            <div
              style="width: 88px; height: 88px; border-radius: 20px; overflow: hidden; border: 4px solid #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.12); background-color: #ffffff; flex-shrink: 0;"
            >
              <img
                :src="shop.logo_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(shop.name)"
                alt="Shop Logo"
                style="width: 80px; height: 80px; object-fit: cover; display: block;"
              />
            </div>

            <span
              v-if="shop.service_type"
              :style="{
                color: shop.theme_color || '#059669',
                borderColor: (shop.theme_color || '#059669') + '40',
              }"
              style="padding: 5px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; background-color: #f8fafc; border: 1px solid #cbd5e1; margin-bottom: 4px; white-space: nowrap;"
            >
              {{ shop.service_type }}
            </span>
          </div>

          <!-- ชื่อร้านและคำอธิบาย -->
          <div style="margin-top: 14px;">
            <h1 style="font-size: 22px; font-weight: 700; color: #1e293b; margin: 0; line-height: 1.3;">
              {{ shop.name }}
            </h1>
            <p v-if="shop.description" style="font-size: 14px; color: #64748b; margin-top: 6px; line-height: 1.5;">
              {{ shop.description }}
            </p>
          </div>

          <!-- เวลาเปิด-ปิด เบอร์โทร และ LINE ของร้าน -->
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 14px; font-size: 12px;">
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 9999px; background-color: #ecfdf5; color: #047857; font-weight: 600;">
              <span style="width: 7px; height: 7px; border-radius: 9999px; background-color: #10b981;"></span>
              <span>เปิด {{ shop.open_time }} - {{ shop.close_time }} น.</span>
            </div>

            <a
              v-if="shop.phone"
              :href="`tel:${shop.phone}`"
              style="display: inline-flex; align-items: center; gap: 5px; padding: 5px 12px; border-radius: 9999px; background-color: #f1f5f9; color: #334155; font-weight: 500; text-decoration: none;"
            >
              <svg style="width: 13px; height: 13px; color: #64748b;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span>โทร {{ shop.phone }}</span>
            </a>

            <span
              v-if="shop.line_id"
              style="display: inline-flex; align-items: center; padding: 5px 12px; border-radius: 9999px; background-color: #f1f5f9; color: #334155; font-weight: 500;"
            >
              LINE: {{ shop.line_id }}
            </span>
          </div>

          <!-- แถบประกาศพิเศษ -->
          <div
            v-if="shop.announcement"
            style="margin-top: 16px; padding: 12px 14px; border-radius: 14px; background-color: #fffbeb; border: 1px solid #fde68a; color: #92400e; font-size: 13px; line-height: 1.5; display: flex; align-items: flex-start; gap: 10px;"
          >
            <svg style="width: 18px; height: 18px; color: #d97706; flex-shrink: 0; margin-top: 2px;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
            </svg>
            <div><strong>ประกาศ:</strong> {{ shop.announcement }}</div>
          </div>

          <!-- 3. เมนูบริการแนะนำของร้าน -->
          <div v-if="shop.services && shop.services.length" style="margin-top: 20px;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 10px;">
              <svg style="width: 16px; height: 16px; color: #059669;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span style="font-size: 13px; font-weight: 700; color: #1e293b;">รายการบริการ</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div
                v-for="srv in shop.services"
                :key="srv.id"
                @click="openBookingWithService(srv.id)"
                style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; border-radius: 14px; background-color: #f8fafc; border: 1px solid #e2e8f0; cursor: pointer;"
              >
                <div style="min-width: 0;">
                  <p style="font-size: 14px; font-weight: 700; color: #1e293b; margin: 0;">{{ srv.name }}</p>
                  <p style="font-size: 11px; color: #64748b; margin: 3px 0 0 0;">
                    ใช้เวลา {{ srv.duration_minutes }} นาที
                    <template v-if="canUsePoints && Number(srv.points) > 0"> • รับ +{{ srv.points }} แต้ม</template>
                  </p>
                </div>
                <div style="text-align: right; flex-shrink: 0;">
                  <span :style="{ color: shop.theme_color || '#059669' }" style="font-size: 15px; font-weight: 800;">
                    ฿{{ Number(srv.price).toLocaleString() }}
                  </span>
                  <p style="font-size: 10px; color: #64748b; margin: 2px 0 0 0;">กดเพื่อจอง &rarr;</p>
                </div>
              </div>
            </div>
          </div>

          <!-- 4. คูปองส่วนลดที่ใช้ได้ -->
          <div v-if="shop.coupons && shop.coupons.length" style="margin-top: 20px;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 10px;">
              <svg style="width: 16px; height: 16px; color: #059669;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
              <span style="font-size: 13px; font-weight: 700; color: #1e293b;">คูปองส่วนลดสำหรับคุณ</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div
                v-for="coupon in shop.coupons"
                :key="coupon.id"
                style="display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border-radius: 14px; background-color: #ecfdf5; border: 1.5px dashed #34d399;"
              >
                <div>
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <span style="font-family: monospace; font-weight: 800; font-size: 15px; color: #065f46; letter-spacing: 0.05em;">
                      {{ coupon.code }}
                    </span>
                    <span style="font-size: 13px; font-weight: 700; color: #059669;">
                      {{ coupon.discount_type === 'percent' ? `ลด ${Number(coupon.discount_value)}%` : `ลด ฿${Number(coupon.discount_value).toLocaleString()}` }}
                    </span>
                  </div>
                  <p style="font-size: 11px; color: #64748b; margin: 3px 0 0 0;">
                    เหลือ {{ Math.max(0, coupon.usage_limit - coupon.used_count) }} สิทธิ์ • หมดเขต {{ formatDate(coupon.expired_at) }}
                  </p>
                </div>

                <button
                  type="button"
                  @click="copyCoupon(coupon.code)"
                  style="display: inline-flex; align-items: center; gap: 5px; padding: 7px 12px; border-radius: 10px; background-color: #059669; color: #ffffff; font-size: 12px; font-weight: 600; border: none; cursor: pointer; flex-shrink: 0;"
                >
                  <svg style="width: 13px; height: 13px;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                  </svg>
                  <span>คัดลอก</span>
                </button>
              </div>
            </div>
          </div>

          <!-- 5. โปรโมชั่นแลกแต้มสะสม (แสดงเฉพาะแพ็คเกจที่มีสิทธิ์สะสมแต้ม) -->
          <div v-if="canUsePoints && shop.promotions && shop.promotions.length" style="margin-top: 20px;">
            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 10px;">
              <svg style="width: 16px; height: 16px; color: #d97706;" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
              </svg>
              <span style="font-size: 13px; font-weight: 700; color: #1e293b;">โปรโมชั่นแลกแต้มสะสม</span>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              <div
                v-for="promo in shop.promotions"
                :key="promo.id"
                style="display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; border-radius: 14px; background-color: #fffbeb; border: 1px solid #fde68a;"
              >
                <div style="min-width: 0;">
                  <p style="font-size: 13px; font-weight: 700; color: #1e293b; margin: 0;">
                    {{ promo.name }}
                  </p>
                  <p style="font-size: 11px; color: #92400e; margin: 3px 0 0 0;">
                    ใช้สิทธิ์ได้ถึง {{ formatDate(promo.expired_at) }}
                  </p>
                </div>

                <span style="padding: 5px 12px; border-radius: 9999px; background-color: #f59e0b; color: #ffffff; font-size: 12px; font-weight: 700; white-space: nowrap; flex-shrink: 0;">
                  {{ Number(promo.points_required).toLocaleString() }} แต้ม
                </span>
              </div>
            </div>
          </div>

          <!-- 6. ปุ่มเมนูหลักสำหรับลูกค้า -->
          <div style="margin-top: 24px; padding-top: 18px; border-top: 1px solid #f1f5f9; display: flex; flex-direction: column; gap: 10px;">
            <button
              @click="openBookingModal()"
              :style="{ backgroundColor: shop.theme_color || '#059669' }"
              style="width: 100%; padding: 14px 16px; border-radius: 14px; color: #ffffff; font-weight: 600; font-size: 15px; border: none; box-shadow: 0 4px 12px rgba(0,0,0,0.12); cursor: pointer;"
            >
              จองคิวใช้บริการ
            </button>

            <button
              @click="openCustomerPortal"
              style="width: 100%; padding: 13px 16px; border-radius: 14px; background-color: #ffffff; border: 1px solid #e2e8f0; color: #334155; font-weight: 600; font-size: 14px; cursor: pointer;"
            >
              {{ canUsePoints ? 'ตรวจสอบสถานะคิวของฉัน / สะสมแต้ม' : 'ตรวจสอบสถานะคิวของฉัน' }}
            </button>
          </div>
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
          <div>
            <label class="block font-semibold text-slate-700 mb-1">1. เลือกบริการ *</label>
            <select v-model="bookingForm.service_id" @change="fetchPublicSlots" required class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500">
              <option value="" disabled>-- กรุณาเลือกบริการ --</option>
              <option v-for="s in shop?.services || []" :key="s.id" :value="s.id">
                {{ s.name }} — ฿{{ Number(s.price).toLocaleString() }} ({{ s.duration_minutes }} น.{{ canUsePoints && Number(s.points) > 0 ? ` / +${s.points} แต้ม` : '' }})
              </option>
            </select>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="min-w-0">
              <label class="block font-semibold text-slate-700 mb-1">2. วันที่ต้องการจอง *</label>
              <input
                v-model="bookingForm.booking_date"
                :min="today"
                @change="fetchPublicSlots"
                type="date"
                required
                class="w-full max-w-full min-w-0 box-border appearance-none bg-white border border-slate-200 rounded-xl p-2.5 text-slate-800 outline-none focus:border-emerald-500"
              />
            </div>

            <div class="min-w-0">
              <label class="block font-semibold text-slate-700 mb-1">3. เลือกช่าง / พนักงาน</label>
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

          <!-- 4. เลือกช่วงเวลาที่ว่าง (อ้างอิงเวลาปัจจุบันด้วย) -->
          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block font-semibold text-slate-700">4. เลือกเวลาที่ว่าง *</label>
              <span v-if="bookingForm.booking_date === today" class="text-[11px] text-slate-400">
                เวลาปัจจุบัน {{ currentTimeText }} น.
              </span>
            </div>
            <div v-if="loadingSlots" class="text-xs text-slate-400 py-2">กำลังโหลดตารางเวลาว่าง...</div>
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
              {{ bookingForm.booking_date === today ? 'ไม่มีคิวว่างเหลือสำหรับวันนี้แล้ว กรุณาเลือกจองวันถัดไป' : 'ไม่มีคิวว่างในวันที่เลือก กรุณาเปลี่ยนวันที่หรือเปลี่ยนช่าง' }}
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

          <div>
            <label class="block font-semibold text-slate-700 mb-1">โค้ดคูปองส่วนลด (ถ้ามี)</label>
            <input v-model="bookingForm.coupon_code" placeholder="กรอกโค้ด เช่น NEW50" class="w-full border border-slate-200 rounded-xl p-2.5 font-mono uppercase outline-none focus:border-emerald-500" />
          </div>

          <div v-if="selectedServiceObj" class="bg-slate-50 rounded-xl p-3.5 border border-slate-200/80 space-y-1 text-xs">
            <div class="flex justify-between text-slate-600">
              <span>ค่าบริการ ({{ selectedServiceObj.name }})</span>
              <span>฿{{ Number(selectedServiceObj.price).toLocaleString() }}</span>
            </div>
            <div v-if="previewDiscount > 0" class="flex justify-between text-emerald-600 font-semibold">
              <span>ส่วนลดคูปอง ({{ bookingForm.coupon_code.toUpperCase() }})</span>
              <span>-฿{{ previewDiscount.toLocaleString() }}</span>
            </div>
            <div class="flex justify-between text-slate-900 font-bold text-sm pt-1.5 border-t border-slate-200">
              <span>ยอดสุทธิที่ต้องชำระหน้าร้าน</span>
              <span>฿{{ previewNetPrice.toLocaleString() }}</span>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="isBookingOpen = false" class="px-4 py-2.5 border border-slate-200 rounded-xl text-slate-700 font-medium cursor-pointer">
              ยกเลิก
            </button>
            <button
              type="submit"
              :disabled="submittingBooking || !bookingForm.start_time"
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
    <!-- MODAL 2: เช็กสถานะคิวของฉัน / บัตรสะสมแต้ม / แลกโปรโมชั่น -->
    <!-- ========================================================= -->
    <div v-if="isPortalOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 z-50">
      <div class="bg-white rounded-t-3xl sm:rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden max-h-[92dvh] flex flex-col">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <h2 class="text-base font-bold text-slate-800">
            {{ canUsePoints ? 'คิวของฉัน & แต้มสะสม' : 'คิวของฉัน' }}
          </h2>
          <button @click="isPortalOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <div class="p-5 space-y-4 text-sm overflow-y-auto">
          <div v-if="loadingPortal" class="text-center py-8 text-xs text-slate-500">
            กำลังโหลดข้อมูลการจองของคุณ...
          </div>

          <template v-else>
            <!-- ช่องกรอกเบอร์โทร: แสดงเฉพาะตอนไม่มี line_user_id หรือค้นหาไม่เจอ -->
            <form
              v-if="!bookingForm.line_user_id || linePortalNotFound"
              @submit.prevent="searchByPhone"
              class="flex gap-2"
            >
              <input
                v-model="portalPhone"
                required
                placeholder="กรอกเบอร์โทรศัพท์ที่ใช้จองคิว..."
                class="flex-1 border border-slate-200 rounded-xl px-3.5 py-2.5 outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                :style="{ backgroundColor: shop?.theme_color || '#059669' }"
                class="px-4 py-2.5 rounded-xl text-white font-semibold text-xs sm:text-sm cursor-pointer shrink-0"
              >
                ค้นหา
              </button>
            </form>

            <!-- แสดงผลข้อมูลลูกค้า คิว และแต้มสะสม -->
            <div v-if="portalData" class="space-y-5">
              <!-- การ์ดแต้มสะสม (แสดงเฉพาะแพ็คเกจที่มีสิทธิ์สะสมแต้ม) -->
              <div
                v-if="canUsePoints"
                :style="{ backgroundColor: shop?.theme_color || '#059669' }"
                class="rounded-2xl p-4 text-white flex items-center justify-between shadow-sm"
              >
                <div>
                  <p class="text-xs opacity-85">สมาชิก: {{ portalData.customer.first_name }} ({{ portalData.customer.phone }})</p>
                  <p class="text-2xl font-extrabold mt-1">{{ Number(portalData.customer.points).toLocaleString() }} แต้ม</p>
                </div>
                <span class="px-3 py-1 rounded-full bg-white/20 text-xs font-semibold">บัตรสะสมแต้ม</span>
              </div>

              <!-- กรณีไม่มีสิทธิ์สะสมแต้ม แสดงข้อมูลชื่อและเบอร์ลูกค้าแบบเรียบง่าย -->
              <div
                v-else
                class="rounded-2xl p-3.5 bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs"
              >
                <div>
                  <p class="text-slate-500">ข้อมูลผู้จอง</p>
                  <p class="font-bold text-slate-800 text-sm mt-0.5">{{ portalData.customer.first_name }} ({{ portalData.customer.phone }})</p>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                  สมาชิก
                </span>
              </div>

              <!-- แลกโปรโมชั่นด้วยแต้ม (แสดงเฉพาะแพ็คเกจที่มีสิทธิ์สะสมแต้ม) -->
              <div v-if="canUsePoints && shop?.promotions?.length">
                <p class="text-xs font-bold text-slate-700 mb-2">ใช้แต้มแลกโปรโมชั่น</p>
                <div class="space-y-2">
                  <div
                    v-for="promo in shop.promotions"
                    :key="promo.id"
                    class="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-50/80 border border-amber-200/80"
                  >
                    <div class="min-w-0">
                      <p class="font-bold text-slate-800 text-xs sm:text-sm truncate">{{ promo.name }}</p>
                      <p class="text-[11px] text-amber-800">ใช้ {{ promo.points_required }} แต้ม</p>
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
              </div>

              <!-- รายการคิวของฉัน (แสดงทุกแพ็คเกจ) -->
              <div>
                <p class="text-xs font-bold text-slate-700 mb-2">ประวัติการจองคิวของคุณ</p>
                <div v-if="portalData.bookings?.length" class="space-y-2">
                  <div
                    v-for="b in portalData.bookings"
                    :key="b.id"
                    class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p class="font-bold text-slate-800 text-xs sm:text-sm">{{ b.service?.name }}</p>
                      <p class="text-[11px] text-slate-500 mt-0.5">
                        {{ formatDate(b.booking_date) }} เวลา {{ b.start_time }} - {{ b.end_time }} น. • ช่าง {{ b.staff?.name }}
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
                <p v-else class="text-xs text-slate-400">ยังไม่มีรายการจองคิว</p>
              </div>

              <!-- ประวัติได้รับ/ใช้แต้ม (แสดงเฉพาะแพ็คเกจที่มีสิทธิ์สะสมแต้ม) -->
              <div v-if="canUsePoints && portalData.histories?.length">
                <p class="text-xs font-bold text-slate-700 mb-2">ประวัติคะแนนสะสม & สิทธิ์ที่แลก</p>
                <div class="space-y-2 max-h-48 overflow-y-auto">
                  <div
                    v-for="h in portalData.histories"
                    :key="h.id"
                    @click="h.type === 'ใช้ไป' ? openVoucherModal(h) : null"
                    :class="h.type === 'ใช้ไป' ? 'cursor-pointer hover:border-amber-400 bg-amber-50/40 border-amber-200/80' : 'bg-slate-50 border-slate-100'"
                    class="flex items-center justify-between text-xs px-3 py-2.5 rounded-xl border transition"
                  >
                    <div class="min-w-0 pr-2">
                      <p class="text-slate-800 font-semibold truncate">{{ h.note }}</p>
                      <p v-if="h.created_at" class="text-[10px] text-slate-400 mt-0.5">
                        แลกเมื่อ: {{ formatDateTime(h.created_at) }}
                      </p>
                      <span
                        v-if="h.type === 'ใช้ไป'"
                        class="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold"
                        :class="h.is_used ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-700'"
                      >
                        {{ h.is_used ? `ใช้สิทธิ์แล้ว (${formatDateTime(h.used_at)})` : 'กดเพื่อแสดงบัตรรับสิทธิ์หน้าร้าน →' }}
                      </span>
                    </div>
                    <span
                      class="font-bold shrink-0"
                      :class="h.type === 'ได้รับ' ? 'text-emerald-600' : 'text-rose-600'"
                    >
                      {{ h.type === 'ได้รับ' ? `+${h.points}` : `-${h.points}` }} แต้ม
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- MODAL 3: บัตรคูปองแลกสิทธิ์ (E-Voucher) แสดงให้พนักงานหน้าร้านดู -->
    <!-- ========================================================= -->
    <div v-if="activeVoucher" class="fixed inset-0 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4 z-[60]">
      <div class="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden border border-slate-100">
        <!-- ส่วนหัวบัตร -->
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

        <!-- รายละเอียดเวลาและสถานะ -->
        <div class="p-5 space-y-3 text-sm">
          <!-- นาฬิกาเวลาจริงวิ่งวินาที ป้องกันการแคปหน้าจอเก่ามาใช้ -->
          <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
            <p class="text-[11px] text-slate-500">เวลาปัจจุบัน (แสดงให้พนักงานตรวจสอบ)</p>
            <p class="text-lg font-mono font-extrabold text-slate-800 mt-0.5">{{ liveClockText }}</p>
          </div>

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

          <!-- ป้ายสถานะใหญ่ -->
          <div
            v-if="!activeVoucher.is_used"
            class="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-center"
          >
            <p class="text-xs font-extrabold text-amber-800">สถานะ: ยังไม่ได้ใช้สิทธิ์ (รอรับบริการ)</p>
            <p class="text-[11px] text-amber-700 mt-0.5">ยื่นหน้าจอนี้ให้พนักงานหน้าร้านเพื่อกดยืนยันใช้สิทธิ์</p>
          </div>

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

// เช็กสิทธิ์สะสมแต้มจากแพ็คเกจของร้าน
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
  if (isPackageExpired.value) return false
  // กรณีร้านค้าไม่ผูกแพ็คเกจ (เปิดใช้งานทั้งหมดไม่จำกัด)
  if (!shop.value.package_id && !shop.value.package) return true

  let allowed = shop.value.package?.allowed_menus
  if (typeof allowed === 'string') {
    try { allowed = JSON.parse(allowed) } catch { allowed = [] }
  }
  if (!Array.isArray(allowed)) return false

  return allowed.includes('promotions') || allowed.includes('points') || allowed.includes('loyalty')
})

const activeLiffId = computed(() => (shop.value?.liff_id || '').trim())
const lineUserIdStorageKey = `line_user_id_${shopUrl}`
const lineNameStorageKey = `line_display_name_${shopUrl}`

// คืนค่าวันที่ปัจจุบัน YYYY-MM-DD ตามเวลาท้องถิ่นเครื่องผู้ใช้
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

// State สำหรับ Modal จองคิว
const isBookingOpen = ref(false)
const loadingSlots = ref(false)
const submittingBooking = ref(false)
const publicSlots = ref<any[]>([])
const nowTimestamp = ref(Date.now())
let slotClockTimer: ReturnType<typeof setInterval> | null = null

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

// แสดงเวลาปัจจุบัน HH:mm
const currentTimeText = computed(() => {
  const d = new Date(nowTimestamp.value)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
})

// กรองเฉพาะช่วงเวลาที่ยังไม่ผ่านเวลาปัจจุบัน (ถ้าจองวันที่เป็นวันนี้)
const availableFutureSlots = computed(() => {
  if (!publicSlots.value?.length) return []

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

// หากเวลาที่ลูกค้าเลือกไว้ล่วงหน้าเกิดเลยเวลาปัจจุบันไปแล้ว ให้ล้างค่าที่เลือกอัตโนมัติ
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

  // อัปเดตเวลาปัจจุบันทุก 15 วินาทีเพื่อให้ตารางเวลาว่างอัปเดตตามเวลาจริงเสมอ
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

const previewDiscount = computed(() => {
  if (!selectedServiceObj.value || !matchedCouponObj.value) return 0
  const price = Number(selectedServiceObj.value.price) || 0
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

const openBookingModal = async (serviceId?: number) => {
  nowTimestamp.value = Date.now()
  await ensureLiffSynced()
  bookingForm.service_id = serviceId || shop.value?.services?.[0]?.id || ''
  bookingForm.staff_id = ''
  bookingForm.booking_date = getTodayLocalStr()
  bookingForm.start_time = ''
  bookingForm.first_name = localStorage.getItem('customer_name') || lineDisplayName.value || ''
  bookingForm.phone = localStorage.getItem('customer_phone') || ''
  if (!bookingForm.line_user_id) {
    bookingForm.line_user_id = localStorage.getItem(lineUserIdStorageKey) || ''
  }
  isBookingOpen.value = true
  if (bookingForm.service_id) await fetchPublicSlots()
}

const openBookingWithService = (serviceId: number) => {
  openBookingModal(serviceId)
}

const fetchPublicSlots = async () => {
  nowTimestamp.value = Date.now()
  const serviceIdNum = Number(bookingForm.service_id)
  if (!bookingForm.service_id || Number.isNaN(serviceIdNum) || !bookingForm.booking_date) {
    publicSlots.value = []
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
  submittingBooking.value = true
  try {
    const created: any = await $fetch(`${apiBase}/public/shops/${shopUrl}/bookings`, {
      method: 'POST',
      headers: ngrokHeaders,
      body: {
        ...bookingForm,
        service_id: Number(bookingForm.service_id),
        staff_id: bookingForm.staff_id ? Number(bookingForm.staff_id) : undefined,
        line_user_id: bookingForm.line_user_id || null,
      },
    })

    localStorage.setItem('customer_name', bookingForm.first_name)
    localStorage.setItem('customer_phone', bookingForm.phone)
    if (bookingForm.line_user_id) {
      localStorage.setItem(lineUserIdStorageKey, bookingForm.line_user_id)
    }
    isBookingOpen.value = false
    await refresh()

    await Swal.fire({
      icon: 'success',
      title: 'จองคิวสำเร็จเรียบร้อย!',
      html: `
        <div style="font-size: 14px; color: #334155; line-height: 1.6;">
          <p><strong>บริการ:</strong> ${created.service?.name}</p>
          <p><strong>วันที่:</strong> ${formatDate(created.booking_date)} เวลา <strong>${created.start_time} - ${created.end_time} น.</strong></p>
          <p><strong>ช่างผู้ให้บริการ:</strong> ${created.staff?.name}</p>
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

const copyCoupon = async (code: string) => {
  await navigator.clipboard.writeText(code)
  bookingForm.coupon_code = code
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'success',
    title: `คัดลอกโค้ด "${code}" และใส่ในฟอร์มจองคิวให้แล้ว!`,
    showConfirmButton: false,
    timer: 2200,
  })
}

// =========================================================
// State สำหรับ Modal เช็กคิว / แต้มสะสม & บัตร E-Voucher
// =========================================================
const isPortalOpen = ref(false)
const loadingPortal = ref(false)
const portalPhone = ref('')
const portalData = ref<any>(null)
const linePortalNotFound = ref(false)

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

    // หากลูกค้าเปิดบัตร E-Voucher ค้างอยู่ ให้อัปเดตสถานะในบัตรทันที
    if (activeVoucher.value && Array.isArray(res?.histories)) {
      const updated = res.histories.find((h: any) => h.id === activeVoucher.value.id)
      if (updated) {
        activeVoucher.value = updated
      }
    }
  } catch {
    // ข้ามหากเครือข่ายสะดุดชั่วคราว
  }
}

// เปิด/ปิดการซิงก์อัตโนมัติเมื่อเปิดหรือปิดหน้า Portal / บัตร E-Voucher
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

const openCustomerPortal = async () => {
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

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }) + ' น.'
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
  height: 190px;
  background-color: #e2e8f0;
  overflow: hidden;
}

/* ป้องกัน iPhone/iOS ซูมค้างเวลาแตะพิมพ์ในช่องกรอกข้อมูล */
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
    padding: 32px 16px;
  }

  .shop-container {
    max-width: 520px;
  }

  .shop-card {
    min-height: auto;
    border-radius: 24px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.08);
    border: 1px solid #e2e8f0;
    overflow: hidden;
  }

  .shop-banner {
    height: 200px;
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