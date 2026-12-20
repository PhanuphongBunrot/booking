<template>
  <div class="pb-12">
    <main v-if="shop" class="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <!-- หัวข้อหน้าและปุ่มคัดลอกลิงก์ / สร้าง QR Code -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 class="text-lg sm:text-xl font-bold text-slate-800">ตกแต่งและตั้งค่าร้านค้า</h1>
          <p class="text-xs text-slate-500 mt-0.5">
            ปรับแต่งข้อมูลหน้าร้าน แชร์ลิงก์ หรือดาวน์โหลด QR Code สำหรับลูกค้าสแกนจองคิว
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <!-- ปุ่มกดดูสอนใช้งานซ้ำได้ตลอด -->
          <button
            type="button"
            @click="startSettingsTour(true)"
            class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <span>? สอนใช้งาน</span>
          </button>

          <button
            id="tour-settings-copy-link-btn"
            type="button"
            @click="copyShopLink"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition cursor-pointer"
          >
            <svg class="w-4 h-4 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
            </svg>
            <span>คัดลอกลิงก์หน้าร้าน</span>
          </button>

          <!-- ปุ่มคัดลอกลิงก์ LIFF (แสดงเฉพาะร้านที่มีสิทธิ์ line_liff และแพ็คเกจยังไม่หมดอายุ) -->
          <button
            v-if="canUseLiff"
            type="button"
            @click="copyLiffLink"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition cursor-pointer"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
            <span>คัดลอกลิงก์ LIFF</span>
          </button>

          <button
            id="tour-settings-qr-btn"
            type="button"
            @click="openQrModal"
            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shadow-2xs transition cursor-pointer"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h7v7H3V3zm11 0h7v7h-7V3zM3 14h7v7H3v-7zm11 3h3v4h-3v-4zm4-3h3v3h-3v-3zm0 5h3v2h-3v-2z" />
            </svg>
            <span>สร้าง QR Code</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- ฝั่งซ้าย: ฟอร์มตั้งค่า (7 คอลัมน์) -->
        <div class="lg:col-span-7 space-y-6">
          <form @submit.prevent="saveSettings" class="space-y-6">
            <!-- การ์ด 1: รูปภาพและธีมสี -->
            <div id="tour-settings-branding" class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200/70 space-y-5">
              <h2 class="font-bold text-slate-800 text-base border-b border-slate-100 pb-3">
                1. ภาพลักษณ์หน้าร้าน (โลโก้, แบนเนอร์, สีธีม)
              </h2>

              <!-- อัปโหลดแบนเนอร์ -->
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="block text-xs sm:text-sm font-medium text-slate-700">รูปปกหน้าร้าน (Banner)</label>
                  <button
                    v-if="shop.banner_url"
                    type="button"
                    @click="openExistingCropper(shop.banner_url, 'banner')"
                    class="text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                  >
                    ปรับตำแหน่งรูปเดิม
                  </button>
                </div>
                <div class="relative h-32 sm:h-40 rounded-xl overflow-hidden bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center group">
                  <img v-if="shop.banner_url" :src="shop.banner_url" class="w-full h-full object-cover" />
                  <div v-else class="text-center text-slate-400 text-xs p-4">
                    <p>แนะนำขนาด 1200 x 400 px (คลิกเพื่อเลือกรูปและจัดตำแหน่ง)</p>
                  </div>
                  <label class="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold cursor-pointer">
                    <span>{{ uploadingBanner ? 'กำลังอัปโหลด...' : 'เปลี่ยนรูปแบนเนอร์ (ลากจัดตำแหน่งได้)' }}</span>
                    <input ref="bannerInputRef" type="file" accept="image/*" class="hidden" @change="onSelectImage($event, 'banner')" />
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
                    <input ref="logoInputRef" type="file" accept="image/*" class="hidden" @change="onSelectImage($event, 'logo')" />
                  </label>
                </div>
                <div class="text-xs text-slate-500 space-y-1">
                  <div class="flex items-center gap-2">
                    <p class="font-semibold text-slate-700 text-sm">โลโก้ร้านค้า</p>
                    <button
                      v-if="shop.logo_url"
                      type="button"
                      @click="openExistingCropper(shop.logo_url, 'logo')"
                      class="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                    >
                      จัดตำแหน่งรูปเดิม
                    </button>
                  </div>
                  <p>คลิกที่รูปเพื่ออัปโหลดและลากจัดตำแหน่ง/ซูมภาพได้ทันที (รองรับ JPG, PNG, WebP)</p>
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
            <div id="tour-settings-info" class="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200/70 space-y-4 text-sm">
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

              <!-- เลือกเวลาเปิด-ปิด -->
              <div ref="timePickerContainerRef" class="grid grid-cols-2 gap-4">
                <!-- เวลาเปิดร้าน -->
                <div class="relative">
                  <label class="block font-medium text-slate-700 mb-1">เวลาเปิดร้าน</label>
                  <button
                    type="button"
                    @click="toggleTimePicker('open')"
                    class="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 bg-white flex items-center justify-between text-slate-800 hover:border-slate-300 focus:border-emerald-500 outline-none transition cursor-pointer"
                  >
                    <span class="font-medium">{{ shop.open_time || '10:00' }}</span>
                    <svg class="w-4 h-4 text-slate-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="9" />
                      <polyline points="12 7 12 12 15 14" />
                    </svg>
                  </button>

                  <div
                    v-if="activeTimeField === 'open'"
                    class="absolute left-0 bottom-full mb-1.5 z-50 bg-white border border-slate-300 shadow-xl rounded-lg p-1.5 flex gap-1.5"
                  >
                    <div ref="openHourListRef" class="w-14 h-52 overflow-y-auto custom-time-scroll space-y-0.5">
                      <button
                        v-for="h in hours24"
                        :key="h"
                        type="button"
                        :data-val="h"
                        @click="selectTimePart('open', 'hour', h)"
                        class="w-full py-1.5 text-center text-sm rounded transition cursor-pointer"
                        :class="getHourPart(shop.open_time) === h
                          ? 'bg-blue-600 text-white font-bold ring-1 ring-slate-900'
                          : 'text-slate-700 hover:bg-slate-100'"
                      >
                        {{ h }}
                      </button>
                    </div>
                    <div ref="openMinuteListRef" class="w-14 h-52 overflow-y-auto custom-time-scroll space-y-0.5 border-l border-slate-100 pl-1.5">
                      <button
                        v-for="m in minutes60"
                        :key="m"
                        type="button"
                        :data-val="m"
                        @click="selectTimePart('open', 'minute', m)"
                        class="w-full py-1.5 text-center text-sm rounded transition cursor-pointer"
                        :class="getMinutePart(shop.open_time) === m
                          ? 'bg-blue-600 text-white font-bold'
                          : 'text-slate-700 hover:bg-slate-100'"
                      >
                        {{ m }}
                      </button>
                    </div>
                  </div>
                </div>

                <!-- เวลาปิดร้าน -->
                <div class="relative">
                  <label class="block font-medium text-slate-700 mb-1">เวลาปิดร้าน</label>
                  <button
                    type="button"
                    @click="toggleTimePicker('close')"
                    class="w-full border border-slate-200 rounded-xl px-3.5 py-2.5 bg-white flex items-center justify-between text-slate-800 hover:border-slate-300 focus:border-emerald-500 outline-none transition cursor-pointer"
                  >
                    <span class="font-medium">{{ shop.close_time || '20:00' }}</span>
                    <svg class="w-4 h-4 text-slate-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <circle cx="12" cy="12" r="9" />
                      <polyline points="12 7 12 12 15 14" />
                    </svg>
                  </button>

                  <div
                    v-if="activeTimeField === 'close'"
                    class="absolute right-0 sm:left-0 sm:right-auto bottom-full mb-1.5 z-50 bg-white border border-slate-300 shadow-xl rounded-lg p-1.5 flex gap-1.5"
                  >
                    <div ref="closeHourListRef" class="w-14 h-52 overflow-y-auto custom-time-scroll space-y-0.5">
                      <button
                        v-for="h in hours24"
                        :key="h"
                        type="button"
                        :data-val="h"
                        @click="selectTimePart('close', 'hour', h)"
                        class="w-full py-1.5 text-center text-sm rounded transition cursor-pointer"
                        :class="getHourPart(shop.close_time) === h
                          ? 'bg-blue-600 text-white font-bold ring-1 ring-slate-900'
                          : 'text-slate-700 hover:bg-slate-100'"
                      >
                        {{ h }}
                      </button>
                    </div>
                    <div ref="closeMinuteListRef" class="w-14 h-52 overflow-y-auto custom-time-scroll space-y-0.5 border-l border-slate-100 pl-1.5">
                      <button
                        v-for="m in minutes60"
                        :key="m"
                        type="button"
                        :data-val="m"
                        @click="selectTimePart('close', 'minute', m)"
                        class="w-full py-1.5 text-center text-sm rounded transition cursor-pointer"
                        :class="getMinutePart(shop.close_time) === m
                          ? 'bg-blue-600 text-white font-bold'
                          : 'text-slate-700 hover:bg-slate-100'"
                      >
                        {{ m }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- เลือกวันหยุดประจำสัปดาห์ของร้าน -->
              <div class="pt-3 border-t border-slate-100 space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                  <label class="block font-medium text-slate-700">วันหยุดประจำสัปดาห์ของร้าน</label>
                  <span class="text-xs font-semibold" :class="isOpenEveryDay ? 'text-emerald-600' : 'text-rose-600'">
                    {{ isOpenEveryDay ? 'เปิดให้บริการทุกวัน' : `หยุด: ${closedDaysText}` }}
                  </span>
                </div>

                <label
                  class="flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition select-none"
                  :class="isOpenEveryDay
                    ? 'bg-emerald-50/70 border-emerald-300 text-emerald-800'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100/70'"
                >
                  <input
                    type="checkbox"
                    :checked="isOpenEveryDay"
                    @change="setOpenEveryDay"
                    class="w-4 h-4 rounded accent-emerald-600 cursor-pointer"
                  />
                  <span class="text-xs sm:text-sm font-semibold">เปิดให้บริการทุกวัน (ไม่มีวันหยุดประจำสัปดาห์)</span>
                </label>

                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <label
                    v-for="day in DAYS_OF_WEEK"
                    :key="day.value"
                    class="flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium cursor-pointer transition select-none"
                    :class="isDayClosed(day.value)
                      ? 'bg-rose-50 border-rose-300 text-rose-700 font-semibold'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'"
                  >
                    <input
                      type="checkbox"
                      :checked="isDayClosed(day.value)"
                      @change="toggleClosedDay(day.value)"
                      class="w-4 h-4 rounded accent-rose-600 cursor-pointer"
                    />
                    <span>หยุด{{ day.label }}</span>
                  </label>
                </div>
              </div>
            </div>

            <!-- แถวปุ่มด้านล่างฟอร์ม: ซ้ายเปลี่ยนรหัสผ่าน / ขวาบันทึก -->
            <div class="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <button
                type="button"
                @click="openPasswordModal"
                class="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold shadow-2xs transition cursor-pointer"
              >
                <svg class="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <span>เปลี่ยนรหัสผ่าน</span>
              </button>

              <button
                type="submit"
                :disabled="saving"
                class="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-semibold shadow-md transition cursor-pointer disabled:opacity-50"
              >
                {{ saving ? 'กำลังบันทึก...' : 'บันทึกการตกแต่งร้านค้า' }}
              </button>
            </div>
          </form>
        </div>

        <!-- ฝั่งขวา: ตัวอย่างหน้าร้านมือถือ (Live Mobile Preview - 5 คอลัมน์) -->
        <div class="lg:col-span-5 lg:sticky lg:top-20">
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 text-center">
            ตัวอย่างหน้าจอลูกค้า (Live Preview)
          </p>
          <div class="max-w-[360px] mx-auto bg-white rounded-[2.2rem] shadow-xl border-[6px] border-slate-800 overflow-hidden flex flex-col">
            <!-- 1. Banner ปกหน้าร้าน + ปุ่มสิทธิพิเศษมุมขวาบน -->
            <div class="h-32 bg-slate-200 relative shrink-0">
              <img v-if="shop.banner_url" :src="shop.banner_url" class="w-full h-full object-cover" />
              <div v-else :style="{ backgroundColor: shop.theme_color || '#059669' }" class="w-full h-full opacity-90"></div>

              <div
                v-if="activeCoupons.length + activePromotions.length > 0"
                class="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/75 backdrop-blur-xs text-white text-[10px] font-bold border border-white/20"
              >
                <span class="text-amber-400">★</span>
                <span>สิทธิพิเศษ</span>
                <span class="px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[9px] font-extrabold">
                  {{ activeCoupons.length + activePromotions.length }}
                </span>
              </div>
            </div>

            <!-- 2. เนื้อหาหลัก -->
            <div class="px-4 pb-3 -mt-9 relative flex-1 flex flex-col">
              <div class="flex items-end justify-between gap-2">
                <div class="w-[68px] h-[68px] rounded-[16px] overflow-hidden border-[3px] border-white shadow-md bg-white shrink-0">
                  <img
                    :src="shop.logo_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(shop.name || 'S')"
                    class="w-full h-full object-cover"
                  />
                </div>

                <div class="flex flex-col items-end gap-1 mb-0.5">
                  <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span>เปิด {{ shop.open_time || '10:00' }} - {{ shop.close_time || '20:00' }} น.</span>
                  </div>
                  <div
                    v-if="!isOpenEveryDay"
                    class="inline-flex items-center px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[9.5px] font-bold border border-rose-100"
                  >
                    หยุด: {{ closedDaysText }}
                  </div>
                </div>
              </div>

              <div class="mt-2">
                <h3 class="text-[17px] font-extrabold text-slate-900 leading-tight">
                  {{ shop.name || 'ชื่อร้านค้าของคุณ' }}
                </h3>
                <p class="text-[11.5px] text-slate-500 mt-0.5 line-clamp-2">
                  {{ shop.description || 'คำอธิบายร้านค้าจะแสดงตรงนี้' }}
                </p>
              </div>

              <div v-if="shop.phone || shop.line_id" class="flex flex-wrap items-center gap-1.5 mt-2 text-[10px]">
                <span v-if="shop.phone" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold">
                  📞 {{ shop.phone }}
                </span>
                <span v-if="shop.line_id" class="inline-flex items-center px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-semibold">
                  LINE: {{ shop.line_id }}
                </span>
              </div>

              <div
                v-if="shop.announcement"
                class="mt-2.5 px-2.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-start gap-1.5"
              >
                <span class="shrink-0">📢</span>
                <div><strong>ประกาศ:</strong> {{ shop.announcement }}</div>
              </div>

              <div
                v-if="activeCoupons.length || activePromotions.length"
                class="grid grid-cols-2 gap-2 mt-2.5"
              >
                <div
                  v-if="activeCoupons.length"
                  class="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl bg-emerald-50 border-[1.5px] border-dashed border-emerald-400 text-emerald-800"
                >
                  <div class="min-w-0">
                    <span class="text-[10.5px] font-extrabold block leading-tight">คูปองส่วนลด</span>
                    <span class="text-[9px] text-emerald-700 block">กดเก็บโค้ดเลย</span>
                  </div>
                  <span class="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[9.5px] font-extrabold shrink-0">
                    {{ activeCoupons.length }}
                  </span>
                </div>

                <div
                  v-if="activePromotions.length"
                  class="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-xl bg-amber-50 border-[1.5px] border-amber-300 text-amber-900"
                >
                  <div class="min-w-0">
                    <span class="text-[10.5px] font-extrabold block leading-tight">แลกแต้มสะสม</span>
                    <span class="text-[9px] text-amber-700 block">ของรางวัลฟรี</span>
                  </div>
                  <span class="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[9.5px] font-extrabold shrink-0">
                    {{ activePromotions.length }}
                  </span>
                </div>
              </div>

              <div class="mt-3 space-y-1.5">
                <div class="flex items-center justify-between">
                  <span class="text-[12px] font-extrabold text-slate-900">รายการบริการ</span>
                  <span class="text-[9.5px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">ตัวอย่าง</span>
                </div>
                <div
                  :style="{ borderLeft: '4px solid ' + (shop.theme_color || '#059669') }"
                  class="flex items-center justify-between px-2.5 py-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs"
                >
                  <div>
                    <p class="text-[11.5px] font-extrabold text-slate-900">ตัวอย่างบริการของร้าน</p>
                    <span class="inline-block text-[9px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded-full mt-0.5">60 นาที</span>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <span :style="{ color: shop.theme_color || '#059669' }" class="text-[12.5px] font-black">฿500</span>
                    <span :style="{ backgroundColor: shop.theme_color || '#059669' }" class="text-[9.5px] font-bold text-white px-2 py-0.5 rounded-full">จอง ›</span>
                  </div>
                </div>
              </div>

              <div class="mt-3 px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-[10px] text-slate-600">
                <div class="flex items-center gap-1.5">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span>ยืนยันคิวทันที • ไม่ต้องรอหน้าร้าน</span>
                </div>
              </div>
            </div>

            <!-- 3. แถบปุ่มหลักลอยด้านล่าง + เครดิต MeQ Booking -->
            <div class="px-4 py-3 bg-white/95 border-t border-slate-100 space-y-1.5">
              <div
                :style="{ backgroundColor: shop.theme_color || '#059669' }"
                class="w-full py-2.5 rounded-xl text-white text-center text-[13px] font-bold shadow-xs"
              >
                จองคิวใช้บริการ
              </div>
              <div class="w-full py-2 rounded-xl border border-slate-200 text-slate-700 text-center text-[11px] font-semibold">
                {{ canUsePoints ? 'ตรวจสอบสถานะคิวของฉัน / สะสมแต้ม' : 'ตรวจสอบสถานะคิวของฉัน' }}
              </div>
              <p class="text-center text-[9.5px] text-slate-400 pt-0.5">
                Powered by <strong class="text-slate-500">MeQ Booking</strong> • แจ้งปัญหาระบบ
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- ========================================================= -->
    <!-- MODAL เปลี่ยนรหัสผ่านเข้าสู่ระบบ (พร้อมปุ่มรูปตาดูรหัสผ่าน) -->
    <!-- ========================================================= -->
    <div
      v-if="isPasswordModalOpen"
      @click.self="isPasswordModalOpen = false"
      class="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 z-50"
    >
      <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <h2 class="text-base font-bold text-slate-800">เปลี่ยนรหัสผ่านเข้าสู่ระบบ</h2>
          <button
            type="button"
            @click="isPasswordModalOpen = false"
            class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer"
          >
            &times;
          </button>
        </div>

        <form @submit.prevent="handleChangePassword" class="p-6 space-y-4 text-sm">
          <!-- รหัสผ่านเดิม -->
          <div>
            <label class="block font-medium text-slate-700 mb-1">รหัสผ่านเดิม *</label>
            <div class="relative">
              <input
                v-model="pwdForm.currentPassword"
                :type="showPwd.current ? 'text' : 'password'"
                required
                placeholder="••••••••"
                class="w-full border border-slate-200 rounded-xl p-2.5 pr-11 outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                @click="showPwd.current = !showPwd.current"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                tabindex="-1"
              >
                <svg v-if="!showPwd.current" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
          </div>

          <!-- รหัสผ่านใหม่ -->
          <div>
            <label class="block font-medium text-slate-700 mb-1">รหัสผ่านใหม่ *</label>
            <div class="relative">
              <input
                v-model="pwdForm.newPassword"
                :type="showPwd.new ? 'text' : 'password'"
                required
                placeholder="อย่างน้อย 6 ตัวอักษร"
                class="w-full border border-slate-200 rounded-xl p-2.5 pr-11 outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                @click="showPwd.new = !showPwd.new"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                tabindex="-1"
              >
                <svg v-if="!showPwd.new" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
          </div>

          <!-- ยืนยันรหัสผ่านใหม่ -->
          <div>
            <label class="block font-medium text-slate-700 mb-1">ยืนยันรหัสผ่านใหม่ *</label>
            <div class="relative">
              <input
                v-model="pwdForm.confirmPassword"
                :type="showPwd.confirm ? 'text' : 'password'"
                required
                placeholder="กรอกซ้ำอีกครั้ง"
                class="w-full border border-slate-200 rounded-xl p-2.5 pr-11 outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                @click="showPwd.confirm = !showPwd.confirm"
                class="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                tabindex="-1"
              >
                <svg v-if="!showPwd.confirm" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <svg v-else class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              @click="isPasswordModalOpen = false"
              class="px-4 py-2 border border-slate-200 rounded-xl text-slate-700 font-medium cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              :disabled="changingPassword"
              class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold cursor-pointer disabled:opacity-50"
            >
              {{ changingPassword ? 'กำลังบันทึก...' : 'อัปเดตรหัสผ่าน' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL QR Code หน้าร้านค้า -->
    <div
      v-if="isQrModalOpen"
      @click.self="isQrModalOpen = false"
      class="fixed inset-0 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4 z-50"
    >
      <div class="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden border border-slate-200">
        <div
          :style="{ backgroundColor: shop?.theme_color || '#059669' }"
          class="p-5 pr-12 text-white text-center relative"
        >
          <!-- ปุ่มปิด Modal ขนาดใหญ่ขึ้น กดง่ายทั้งมือถือและคอม -->
          <button
            type="button"
            @click="isQrModalOpen = false"
            aria-label="ปิดหน้าต่าง"
            class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 active:bg-white/30 flex items-center justify-center text-white text-2xl leading-none transition cursor-pointer"
          >
            &times;
          </button>
          <p class="text-[11px] uppercase tracking-widest opacity-85">
            {{ canUsePoints ? 'สแกนเพื่อจองคิว & สะสมแต้ม' : 'สแกนเพื่อจองคิวออนไลน์' }}
          </p>
          <h3 class="text-lg font-extrabold mt-1 truncate">{{ shop?.name }}</h3>
        </div>

        <div class="p-6 flex flex-col items-center text-center space-y-4">
          <div class="p-3.5 rounded-2xl bg-white border-2 border-slate-100 shadow-sm">
            <img :src="qrImageUrl" alt="Shop QR Code" class="w-52 h-52 object-contain block" />
          </div>

          <p class="text-xs text-slate-500">
            สามารถบันทึกรูปภาพ QR Code นี้ไปตั้งหน้าร้านหรือส่งให้ลูกค้าสแกนเข้าหน้าจองคิวได้ทันที
          </p>

          <div class="w-full flex flex-col gap-2 pt-1">
            <button
              type="button"
              @click="downloadQrImage"
              :disabled="downloadingQr"
              :style="{ backgroundColor: shop?.theme_color || '#059669' }"
              class="w-full py-3 rounded-xl text-white text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-50"
            >
              {{ downloadingQr ? 'กำลังสร้างไฟล์รูปภาพ...' : 'บันทึกรูป QR Code (.png)' }}
            </button>

            <button
              type="button"
              @click="copyShopLink"
              class="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              คัดลอกลิงก์หน้าร้าน
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL ปรับตำแหน่งและซูมรูปภาพ -->
    <div v-if="cropper.isOpen" class="fixed inset-0 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-3xl max-w-xl w-full shadow-2xl overflow-hidden border border-slate-200">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 class="font-bold text-slate-800 text-base">
              {{ cropper.type === 'banner' ? 'ลากเพื่อจัดตำแหน่งรูปปกแบนเนอร์' : 'ลากเพื่อจัดตำแหน่งโลโก้ร้าน' }}
            </h3>
            <p class="text-xs text-slate-500">คลิกค้างหรือใช้นิ้วลากรูปภาพขึ้น-ลง / ซ้าย-ขวา เพื่อจัดองค์ประกอบ</p>
          </div>
          <button type="button" @click="closeCropper" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <div class="p-5 bg-slate-900 flex flex-col items-center justify-center select-none">
          <div
            ref="cropViewportRef"
            @mousedown="startDrag"
            @touchstart.prevent="startDrag"
            :style="{
              width: cropper.viewportWidth + 'px',
              height: cropper.viewportHeight + 'px',
            }"
            class="relative overflow-hidden border-2 border-white/80 shadow-xl cursor-grab active:cursor-grabbing bg-slate-800"
            :class="cropper.type === 'logo' ? 'rounded-3xl' : 'rounded-xl'"
          >
            <img
              v-if="cropper.imageUrl"
              :src="cropper.imageUrl"
              crossorigin="anonymous"
              draggable="false"
              @load="onCropImageLoad"
              :style="{
                width: renderedImgWidth + 'px',
                height: renderedImgHeight + 'px',
                transform: `translate(${cropper.offsetX}px, ${cropper.offsetY}px)`,
              }"
              class="max-w-none pointer-events-none select-none"
            />

            <div class="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/60 text-white text-[11px] font-medium pointer-events-none whitespace-nowrap">
              ลากรูปเพื่อปรับตำแหน่ง
            </div>
          </div>
        </div>

        <div class="p-5 bg-white space-y-4">
          <div class="flex items-center gap-3">
            <span class="text-xs font-semibold text-slate-600 shrink-0">ซูมภาพ</span>
            <input
              v-model.number="cropper.zoom"
              @input="clampOffsets"
              type="range"
              min="1"
              max="2.5"
              step="0.02"
              class="flex-1 accent-emerald-600 cursor-pointer"
            />
            <span class="text-xs font-mono text-slate-500 w-10 text-right">{{ Math.round(cropper.zoom * 100) }}%</span>
          </div>

          <div class="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              @click="resetCropPosition"
              class="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              รีเซ็ตตำแหน่งกึ่งกลาง
            </button>

            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="closeCropper"
                class="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs sm:text-sm font-medium cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                @click="confirmCropAndUpload"
                :disabled="uploadingBanner || uploadingLogo"
                class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-50"
              >
                {{ uploadingBanner || uploadingLogo ? 'กำลังอัปโหลด...' : 'ใช้ตำแหน่งนี้' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2'
import { driver } from 'driver.js'
import 'driver.js/dist/driver.css'

definePageMeta({
  layout: 'admin',
  middleware: 'shop-admin-auth',
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const centralLiffId = (config.public.centralLiffId as string) || '2013191714-TQdkJayP'
const token = useCookie('shop_admin_token')
const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }))

const shop = ref<any>(null)
const promotions = ref<any[]>([])
const coupons = ref<any[]>([])
const saving = ref(false)
const uploadingLogo = ref(false)
const uploadingBanner = ref(false)

const bannerInputRef = ref<HTMLInputElement | null>(null)
const logoInputRef = ref<HTMLInputElement | null>(null)

const presetColors = ['#059669', '#2563eb', '#7c3aed', '#db2777', '#d97706', '#0f172a']

const todayStr = () => new Date().toISOString().split('T')[0]

// =========================================================
// เปลี่ยนรหัสผ่านเข้าสู่ระบบ (Popup Modal + ไอคอนลูกตา)
// =========================================================
const isPasswordModalOpen = ref(false)
const changingPassword = ref(false)

const pwdForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const showPwd = reactive({
  current: false,
  new: false,
  confirm: false,
})

const openPasswordModal = () => {
  pwdForm.currentPassword = ''
  pwdForm.newPassword = ''
  pwdForm.confirmPassword = ''
  showPwd.current = false
  showPwd.new = false
  showPwd.confirm = false
  isPasswordModalOpen.value = true
}

const handleChangePassword = async () => {
  if (!pwdForm.currentPassword || !pwdForm.newPassword) {
    Swal.fire({
      icon: 'warning',
      title: 'กรอกข้อมูลให้ครบ',
      text: 'กรุณากรอกรหัสผ่านเดิมและรหัสผ่านใหม่',
      confirmButtonColor: '#059669',
    })
    return
  }
  if (pwdForm.newPassword.length < 6) {
    Swal.fire({
      icon: 'warning',
      title: 'รหัสผ่านสั้นเกินไป',
      text: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร',
      confirmButtonColor: '#059669',
    })
    return
  }
  if (pwdForm.newPassword !== pwdForm.confirmPassword) {
    Swal.fire({
      icon: 'error',
      title: 'รหัสผ่านไม่ตรงกัน',
      text: 'กรุณากรอกยืนยันรหัสผ่านใหม่ให้ตรงกัน',
      confirmButtonColor: '#059669',
    })
    return
  }

  changingPassword.value = true
  try {
    await $fetch(`${apiBase}/super-admin/user-admins/change-password`, {
      method: 'PATCH',
      headers: headers.value,
      body: {
        current_password: pwdForm.currentPassword,
        new_password: pwdForm.newPassword,
      },
    })

    isPasswordModalOpen.value = false

    Swal.fire({
      icon: 'success',
      title: 'เปลี่ยนรหัสผ่านเรียบร้อย!',
      timer: 1800,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'เปลี่ยนรหัสผ่านไม่สำเร็จ',
      text: err?.data?.message || 'รหัสผ่านเดิมไม่ถูกต้อง หรือเกิดข้อผิดพลาด',
      confirmButtonColor: '#059669',
    })
  } finally {
    changingPassword.value = false
  }
}

// =========================================================
// Product Tour สอนใช้งานหน้าตกแต่ง & ตั้งค่าร้านค้า (ธีม MeQ Booking)
// =========================================================
const startSettingsTour = (force = false) => {
  if (typeof window === 'undefined') return
  const storageKey = 'meq_settings_tour_done'
  if (localStorage.getItem(storageKey) === '1' && !force) return

  const driverObj = driver({
    showProgress: true,
    animate: true,
    overlayColor: '#0f172a',
    overlayOpacity: 0.55,
    stagePadding: 6,
    stageRadius: 12,
    popoverClass: 'meq-tour-popover',
    nextBtnText: 'ถัดไป →',
    prevBtnText: '← ย้อนกลับ',
    doneBtnText: 'เข้าใจแล้ว!',
    progressText: 'ขั้นที่ {{current}} / {{total}}',
    onDestroyStarted: () => {
      localStorage.setItem(storageKey, '1')
      driverObj.destroy()
    },
    steps: [
      {
        element: '#tour-settings-copy-link-btn',
        popover: {
          title: '1. คัดลอกลิงก์หน้าร้านไปแชร์',
          description:
            'กดปุ่มนี้เพื่อคัดลอกลิงก์จองคิวของร้าน นำไปแปะหน้า Bio ใน <strong>IG / Facebook</strong> หรือส่งให้ลูกค้ากดจองได้ทันทีครับ',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '#tour-settings-qr-btn',
        popover: {
          title: '2. สร้างรูป QR Code ตั้งหน้าร้าน',
          description:
            'กดเพื่อดาวน์โหลดไฟล์รูป <strong>QR Code (.png)</strong> ของร้าน นำไปปริ้นตั้งหน้าร้านให้ลูกค้าสแกนจองคิวได้เลย',
          side: 'bottom',
          align: 'end',
        },
      },
      {
        element: '#tour-settings-branding',
        popover: {
          title: '3. อัปโหลดโลโก้ & เลือกสีธีม',
          description:
            'คลิกที่รูปเพื่ออัปโหลด <strong>แบนเนอร์ / โลโก้ร้าน</strong> (ลากจัดตำแหน่งได้) และเลือกสีธีมหลักให้ตรงกับแบรนด์ของคุณ',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '#tour-settings-info',
        popover: {
          title: '4. ตั้งค่าเวลาเปิด-ปิด & วันหยุด',
          description:
            'กรอกชื่อร้าน เบอร์โทร และกำหนด <strong>เวลาทำการ / วันหยุดประจำสัปดาห์</strong> เมื่อแก้ไขเสร็จอย่าลืมกดปุ่ม <strong>"บันทึกการตกแต่งร้านค้า"</strong> ด้านล่างนะครับ',
          side: 'top',
          align: 'start',
        },
      },
    ],
  })

  driverObj.drive()
}

// =========================================================
// ตั้งค่าวันหยุดประจำสัปดาห์ (1=จันทร์ ... 6=เสาร์, 0=อาทิตย์)
// =========================================================
const DAYS_OF_WEEK = [
  { value: 1, label: 'วันจันทร์' },
  { value: 2, label: 'วันอังคาร' },
  { value: 3, label: 'วันพุธ' },
  { value: 4, label: 'วันพฤหัสบดี' },
  { value: 5, label: 'วันศุกร์' },
  { value: 6, label: 'วันเสาร์' },
  { value: 0, label: 'วันอาทิตย์' },
]

const parseClosedDays = (raw: any): number[] => {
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
}

const isOpenEveryDay = computed(() => {
  return !Array.isArray(shop.value?.closed_days) || shop.value.closed_days.length === 0
})

const isDayClosed = (dayValue: number) => {
  return Array.isArray(shop.value?.closed_days) && shop.value.closed_days.includes(dayValue)
}

const setOpenEveryDay = () => {
  if (!shop.value) return
  shop.value.closed_days = []
}

const toggleClosedDay = (dayValue: number) => {
  if (!shop.value) return
  if (!Array.isArray(shop.value.closed_days)) {
    shop.value.closed_days = []
  }
  const idx = shop.value.closed_days.indexOf(dayValue)
  if (idx >= 0) {
    shop.value.closed_days.splice(idx, 1)
  } else {
    shop.value.closed_days.push(dayValue)
  }
}

const closedDaysText = computed(() => {
  if (!Array.isArray(shop.value?.closed_days) || !shop.value.closed_days.length) return ''
  return DAYS_OF_WEEK
    .filter((d) => shop.value.closed_days.includes(d.value))
    .map((d) => d.label)
    .join(', ')
})

// =========================================================
// เช็กสิทธิ์แพ็คเกจ (LIFF & สะสมแต้ม)
// =========================================================
const isPackageExpired = computed(() => {
  if (!shop.value?.package_expired_at) return false
  const exp = new Date(shop.value.package_expired_at)
  const now = new Date()
  exp.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return exp.getTime() < now.getTime()
})

const canUseLiff = computed(() => {
  if (!shop.value?.url) return false
  if (isPackageExpired.value) return false
  if (!shop.value.package_id && !shop.value.package) return true

  let allowed = shop.value.package?.allowed_menus
  if (typeof allowed === 'string') {
    try { allowed = JSON.parse(allowed) } catch { allowed = [] }
  }
  return Array.isArray(allowed) && allowed.includes('line_liff')
})

const canUsePoints = computed(() => {
  if (!shop.value) return false
  if (isPackageExpired.value) return false
  if (!shop.value.package_id && !shop.value.package) return true

  let allowed = shop.value.package?.allowed_menus
  if (typeof allowed === 'string') {
    try { allowed = JSON.parse(allowed) } catch { allowed = [] }
  }
  if (!Array.isArray(allowed)) return false

  return allowed.includes('promotions') || allowed.includes('points') || allowed.includes('loyalty')
})

const shopLiffUrl = computed(() => {
  if (!shop.value?.url) return ''
  const liffId = shop.value.liff_id?.trim() || centralLiffId
  return `https://liff.line.me/${liffId}?shop=${encodeURIComponent(shop.value.url.trim())}`
})

const copyLiffLink = async () => {
  if (!shopLiffUrl.value) return
  await navigator.clipboard.writeText(shopLiffUrl.value)
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'success',
    title: 'คัดลอกลิงก์ LIFF เรียบร้อยแล้ว!',
    showConfirmButton: false,
    timer: 2000,
  })
}

// =========================================================
// ตัวเลือกเวลาแบบ 2 คอลัมน์ (ชั่วโมง 00-23 & นาที 00-59)
// =========================================================
const hours24 = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'))
const minutes60 = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))

const activeTimeField = ref<'open' | 'close' | null>(null)
const timePickerContainerRef = ref<HTMLElement | null>(null)
const openHourListRef = ref<HTMLElement | null>(null)
const openMinuteListRef = ref<HTMLElement | null>(null)
const closeHourListRef = ref<HTMLElement | null>(null)
const closeMinuteListRef = ref<HTMLElement | null>(null)

const getHourPart = (timeStr?: string) => (timeStr || '10:00').slice(0, 2)
const getMinutePart = (timeStr?: string) => (timeStr || '10:00').slice(3, 5)

const scrollToSelectedTime = (field: 'open' | 'close') => {
  nextTick(() => {
    const val = field === 'open' ? shop.value?.open_time || '10:00' : shop.value?.close_time || '20:00'
    const hh = getHourPart(val)
    const mm = getMinutePart(val)
    const hBox = field === 'open' ? openHourListRef.value : closeHourListRef.value
    const mBox = field === 'open' ? openMinuteListRef.value : closeMinuteListRef.value

    const hBtn = hBox?.querySelector(`[data-val="${hh}"]`) as HTMLElement | null
    const mBtn = mBox?.querySelector(`[data-val="${mm}"]`) as HTMLElement | null
    if (hBox && hBtn) hBox.scrollTop = Math.max(0, hBtn.offsetTop - 60)
    if (mBox && mBtn) mBox.scrollTop = Math.max(0, mBtn.offsetTop - 60)
  })
}

const toggleTimePicker = (field: 'open' | 'close') => {
  if (activeTimeField.value === field) {
    activeTimeField.value = null
  } else {
    activeTimeField.value = field
    scrollToSelectedTime(field)
  }
}

const selectTimePart = (field: 'open' | 'close', part: 'hour' | 'minute', value: string) => {
  if (!shop.value) return
  const current = field === 'open' ? shop.value.open_time || '10:00' : shop.value.close_time || '20:00'
  const hh = part === 'hour' ? value : getHourPart(current)
  const mm = part === 'minute' ? value : getMinutePart(current)
  const nextVal = `${hh}:${mm}`

  if (field === 'open') shop.value.open_time = nextVal
  else shop.value.close_time = nextVal
}

const handleClickOutsideTimePicker = (e: MouseEvent) => {
  if (!activeTimeField.value) return
  if (timePickerContainerRef.value && !timePickerContainerRef.value.contains(e.target as Node)) {
    activeTimeField.value = null
  }
}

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
  if (shop.value.open_time) shop.value.open_time = shop.value.open_time.slice(0, 5)
  if (shop.value.close_time) shop.value.close_time = shop.value.close_time.slice(0, 5)
  if (!shop.value.theme_color) shop.value.theme_color = '#059669'
  shop.value.closed_days = parseClosedDays(shop.value.closed_days)
  promotions.value = promoRes
  coupons.value = couponRes
}

onMounted(async () => {
  await fetchMyShop()
  window.addEventListener('click', handleClickOutsideTimePicker)
  setTimeout(() => {
    startSettingsTour(false)
  }, 600)
})

// =========================================================
// คัดลอกลิงก์หน้าร้าน & สร้าง/ดาวน์โหลดรูป QR Code
// =========================================================
const isQrModalOpen = ref(false)
const downloadingQr = ref(false)

const getPublicShopFullUrl = () => {
  if (!shop.value?.url) return ''
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
  return `${origin}/${shop.value.url}`
}

const qrImageUrl = computed(() => {
  const targetUrl = getPublicShopFullUrl()
  if (!targetUrl) return ''
  return `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=12&data=${encodeURIComponent(targetUrl)}`
})

const copyShopLink = async () => {
  const fullUrl = getPublicShopFullUrl()
  if (!fullUrl) return
  await navigator.clipboard.writeText(fullUrl)
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'success',
    title: 'คัดลอกลิงก์หน้าร้านเรียบร้อยแล้ว!',
    showConfirmButton: false,
    timer: 2000,
  })
}

const openQrModal = () => {
  if (!shop.value?.url) return
  isQrModalOpen.value = true
}

const downloadQrImage = async () => {
  if (!qrImageUrl.value) return
  downloadingQr.value = true
  try {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error('โหลดรูป QR Code ไม่สำเร็จ'))
      img.src = qrImageUrl.value
    })

    const canvas = document.createElement('canvas')
    canvas.width = 720
    canvas.height = 880
    const ctx = canvas.getContext('2d')!

    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.fillStyle = shop.value?.theme_color || '#059669'
    ctx.fillRect(0, 0, canvas.width, 150)

    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    ctx.font = 'bold 34px sans-serif'
    ctx.fillText(shop.value?.name || 'ร้านค้าของเรา', canvas.width / 2, 72)

    ctx.font = '20px sans-serif'
    ctx.fillText(
      canUsePoints.value ? 'สแกน QR Code เพื่อจองคิว & สะสมแต้ม' : 'สแกน QR Code เพื่อจองคิวออนไลน์',
      canvas.width / 2,
      114
    )

    ctx.drawImage(img, 110, 200, 500, 500)

    ctx.fillStyle = '#334155'
    ctx.font = 'bold 22px sans-serif'
    ctx.fillText('เปิดกล้องมือถือสแกนได้เลย', canvas.width / 2, 765)

    ctx.fillStyle = '#64748b'
    ctx.font = '18px sans-serif'
    ctx.fillText(
      canUsePoints.value
        ? 'จองคิวออนไลน์ • เช็กสถานะคิว • แลกแต้มสะสม'
        : 'จองคิวออนไลน์ • เช็กสถานะคิว',
      canvas.width / 2,
      805
    )

    const link = document.createElement('a')
    link.download = `qr-${shop.value?.url || 'shop'}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  } catch {
    Swal.fire({
      icon: 'error',
      title: 'บันทึกรูปภาพไม่สำเร็จ',
      text: 'กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่อีกครั้ง',
      confirmButtonColor: '#059669',
    })
  } finally {
    downloadingQr.value = false
  }
}

// =========================================================
// ระบบลากปรับตำแหน่งและซูมรูปภาพ (Drag & Zoom Cropper)
// =========================================================
const cropper = reactive({
  isOpen: false,
  type: 'banner' as 'banner' | 'logo',
  imageUrl: '',
  naturalWidth: 0,
  naturalHeight: 0,
  viewportWidth: 480,
  viewportHeight: 160,
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0,
  startOffsetX: 0,
  startOffsetY: 0,
  loadedImgEl: null as HTMLImageElement | null,
})

const setupViewportSize = (type: 'banner' | 'logo') => {
  const maxWidth = Math.min(480, window.innerWidth - 64)
  if (type === 'banner') {
    cropper.viewportWidth = maxWidth
    cropper.viewportHeight = Math.round(maxWidth / 3)
  } else {
    const size = Math.min(260, maxWidth)
    cropper.viewportWidth = size
    cropper.viewportHeight = size
  }
}

const baseScale = computed(() => {
  if (!cropper.naturalWidth || !cropper.naturalHeight) return 1
  return Math.max(
    cropper.viewportWidth / cropper.naturalWidth,
    cropper.viewportHeight / cropper.naturalHeight
  )
})

const renderedImgWidth = computed(() => cropper.naturalWidth * baseScale.value * cropper.zoom)
const renderedImgHeight = computed(() => cropper.naturalHeight * baseScale.value * cropper.zoom)

const clampOffsets = () => {
  const minX = Math.min(0, cropper.viewportWidth - renderedImgWidth.value)
  const minY = Math.min(0, cropper.viewportHeight - renderedImgHeight.value)
  cropper.offsetX = Math.max(minX, Math.min(0, cropper.offsetX))
  cropper.offsetY = Math.max(minY, Math.min(0, cropper.offsetY))
}

const resetCropPosition = () => {
  cropper.zoom = 1
  cropper.offsetX = (cropper.viewportWidth - renderedImgWidth.value) / 2
  cropper.offsetY = (cropper.viewportHeight - renderedImgHeight.value) / 2
  clampOffsets()
}

const onCropImageLoad = (e: Event) => {
  const img = e.target as HTMLImageElement
  cropper.loadedImgEl = img
  cropper.naturalWidth = img.naturalWidth
  cropper.naturalHeight = img.naturalHeight
  resetCropPosition()
}

const onSelectImage = (event: Event, type: 'logo' | 'banner') => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return

  setupViewportSize(type)
  cropper.type = type
  cropper.zoom = 1
  cropper.offsetX = 0
  cropper.offsetY = 0
  cropper.imageUrl = URL.createObjectURL(file)
  cropper.isOpen = true

  if (bannerInputRef.value) bannerInputRef.value.value = ''
  if (logoInputRef.value) logoInputRef.value.value = ''
}

const openExistingCropper = (url: string, type: 'logo' | 'banner') => {
  setupViewportSize(type)
  cropper.type = type
  cropper.zoom = 1
  cropper.offsetX = 0
  cropper.offsetY = 0
  cropper.imageUrl = url + (url.includes('?') ? '&' : '?') + 't=' + Date.now()
  cropper.isOpen = true
}

const getPointerCoords = (e: MouseEvent | TouchEvent) => {
  if ('touches' in e && e.touches.length > 0) {
    return { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const me = e as MouseEvent
  return { x: me.clientX, y: me.clientY }
}

const startDrag = (e: MouseEvent | TouchEvent) => {
  const { x, y } = getPointerCoords(e)
  cropper.isDragging = true
  cropper.dragStartX = x
  cropper.dragStartY = y
  cropper.startOffsetX = cropper.offsetX
  cropper.startOffsetY = cropper.offsetY

  window.addEventListener('mousemove', onDragMove)
  window.addEventListener('mouseup', stopDrag)
  window.addEventListener('touchmove', onDragMove, { passive: false })
  window.addEventListener('touchend', stopDrag)
}

const onDragMove = (e: MouseEvent | TouchEvent) => {
  if (!cropper.isDragging) return
  if ('touches' in e) e.preventDefault()
  const { x, y } = getPointerCoords(e)
  cropper.offsetX = cropper.startOffsetX + (x - cropper.dragStartX)
  cropper.offsetY = cropper.startOffsetY + (y - cropper.dragStartY)
  clampOffsets()
}

const stopDrag = () => {
  cropper.isDragging = false
  window.removeEventListener('mousemove', onDragMove)
  window.removeEventListener('mouseup', stopDrag)
  window.removeEventListener('touchmove', onDragMove)
  window.removeEventListener('touchend', stopDrag)
}

const closeCropper = () => {
  stopDrag()
  if (cropper.imageUrl.startsWith('blob:')) {
    URL.revokeObjectURL(cropper.imageUrl)
  }
  cropper.isOpen = false
  cropper.imageUrl = ''
}

const confirmCropAndUpload = async () => {
  if (!cropper.loadedImgEl) return

  const type = cropper.type
  if (type === 'logo') uploadingLogo.value = true
  else uploadingBanner.value = true

  try {
    const outWidth = type === 'banner' ? 1200 : 400
    const outHeight = type === 'banner' ? 400 : 400

    const canvas = document.createElement('canvas')
    canvas.width = outWidth
    canvas.height = outHeight
    const ctx = canvas.getContext('2d')!

    const totalScale = baseScale.value * cropper.zoom
    const sx = Math.max(0, -cropper.offsetX / totalScale)
    const sy = Math.max(0, -cropper.offsetY / totalScale)
    const sWidth = Math.min(cropper.naturalWidth - sx, cropper.viewportWidth / totalScale)
    const sHeight = Math.min(cropper.naturalHeight - sy, cropper.viewportHeight / totalScale)

    ctx.drawImage(cropper.loadedImgEl, sx, sy, sWidth, sHeight, 0, 0, outWidth, outHeight)

    const blob: Blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('ไม่สามารถสร้างไฟล์รูปภาพได้'))),
        'image/jpeg',
        0.92
      )
    })

    const formData = new FormData()
    formData.append('file', blob, `${type}-${Date.now()}.jpg`)
    formData.append('type', type)

    const res: any = await $fetch(`${apiBase}/admin/my-shop/upload`, {
      method: 'POST',
      headers: headers.value,
      body: formData,
    })

    if (type === 'logo') shop.value.logo_url = res.url
    else shop.value.banner_url = res.url

    closeCropper()

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: 'จัดตำแหน่งและอัปโหลดรูปเรียบร้อย (อย่าลืมกดบันทึก)',
      showConfirmButton: false,
      timer: 2500,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'อัปโหลดรูปภาพไม่สำเร็จ',
      text: err?.data?.message || 'กรุณาลองเลือกรูปภาพจากเครื่องใหม่อีกครั้ง',
      confirmButtonColor: '#059669',
    })
  } finally {
    uploadingLogo.value = false
    uploadingBanner.value = false
  }
}

onUnmounted(() => {
  stopDrag()
  window.removeEventListener('click', handleClickOutsideTimePicker)
})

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
        closed_days: shop.value.closed_days || [],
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

<style scoped>
.custom-time-scroll::-webkit-scrollbar {
  width: 4px;
}
.custom-time-scroll::-webkit-scrollbar-thumb {
  background-color: #cbd5e1;
  border-radius: 9999px;
}
</style>