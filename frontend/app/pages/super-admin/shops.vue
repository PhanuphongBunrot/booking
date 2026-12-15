<template>
  <div class="pb-12">
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
      <!-- หัวข้อหน้าและปุ่มเพิ่มร้านค้า -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-lg sm:text-xl font-bold text-slate-800">จัดการร้านค้าทั้งหมด</h1>
          <p class="text-xs text-slate-500 mt-0.5">เปิดร้านค้า กำหนดแพ็คเกจ ตั้งค่า LINE OA / LIFF และออกบัญชี Admin ประจำร้าน</p>
        </div>

        <button
          @click="openModal()"
          class="self-start sm:self-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-md shadow-blue-600/20 transition flex items-center gap-1.5 cursor-pointer"
        >
          <svg width="16" height="16" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          <span>เพิ่มร้านค้าใหม่</span>
        </button>
      </div>

      <!-- แถบสรุปสถิติภาพรวม -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between">
          <div>
            <p class="text-xs font-medium text-slate-500">ร้านค้าทั้งหมดในระบบ</p>
            <p class="text-2xl font-bold text-slate-800 mt-1">{{ shops?.length || 0 }} <span class="text-xs font-normal text-slate-400">ร้าน</span></p>
          </div>
          <div class="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <svg width="22" height="22" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between">
          <div>
            <p class="text-xs font-medium text-slate-500">เชื่อมต่อ LINE OA แล้ว</p>
            <p class="text-2xl font-bold text-emerald-600 mt-1">
              {{ shops?.filter((s: any) => s.line_channel_access_token && s.line_channel_secret).length || 0 }}
              <span class="text-xs font-normal text-slate-400">ร้าน</span>
            </p>
          </div>
          <div class="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <svg width="22" height="22" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-sm flex items-center justify-between">
          <div>
            <p class="text-xs font-medium text-slate-500">ยังไม่ตั้งค่า LINE API</p>
            <p class="text-2xl font-bold text-amber-600 mt-1">
              {{ shops?.filter((s: any) => !s.line_channel_access_token || !s.line_channel_secret).length || 0 }}
              <span class="text-xs font-normal text-slate-400">ร้าน</span>
            </p>
          </div>
          <div class="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <svg width="22" height="22" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Desktop Table View -->
      <div class="hidden md:block bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 text-xs uppercase tracking-wider">
                <th class="py-3.5 px-4 font-semibold">ID</th>
                <th class="py-3.5 px-4 font-semibold">ร้านค้า</th>
                <th class="py-3.5 px-4 font-semibold">แพ็คเกจสิทธิ์</th>
                <th class="py-3.5 px-4 font-semibold">ประเภทบริการ</th>
                <th class="py-3.5 px-4 font-semibold">ลิงก์หน้าร้าน & LIFF</th>
                <th class="py-3.5 px-4 font-semibold">เวลาเปิด - ปิด</th>
                <th class="py-3.5 px-4 font-semibold">สถานะ LINE / LIFF</th>
                <th class="py-3.5 px-4 font-semibold text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-sm">
              <tr v-for="shop in shops" :key="shop.id" class="hover:bg-slate-50/70 transition">
                <td class="py-4 px-4 font-mono text-xs text-slate-400">#{{ shop.id }}</td>
                <td class="py-4 px-4">
                  <div class="flex items-center gap-3">
                    <img
                      :src="shop.logo_url || 'https://ui-avatars.com/api/?background=eff6ff&color=2563eb&name=' + encodeURIComponent(shop.name || 'S')"
                      class="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div>
                      <div class="font-semibold text-slate-800">{{ shop.name }}</div>
                      <div class="text-xs text-slate-400">LINE: {{ shop.line_id || '-' }}</div>
                    </div>
                  </div>
                </td>
                <td class="py-4 px-4">
                  <span
                    v-if="shop.package || getPackageName(shop.package_id)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 bg-violet-50 text-violet-700 rounded-lg text-xs font-bold border border-violet-200/80"
                  >
                    {{ shop.package?.name || getPackageName(shop.package_id) }}
                  </span>
                  <span v-else class="px-2.5 py-1 bg-slate-100 text-slate-500 rounded-lg text-xs font-medium">
                    เปิดทั้งหมด (ไม่จำกัด)
                  </span>
                </td>
                <td class="py-4 px-4">
                  <span class="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-medium border border-indigo-100">
                    {{ shop.service_type }}
                  </span>
                </td>
                <td class="py-4 px-4">
                  <div class="flex flex-col items-start gap-1.5">
                    <a
                      :href="`/${shop.url}`"
                      target="_blank"
                      class="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium text-xs bg-blue-50/70 px-2.5 py-1 rounded-lg hover:underline"
                    >
                      <span>/{{ shop.url }}</span>
                      <svg width="12" height="12" class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>

                    <button
                      type="button"
                      @click="copyShopLiffUrl(shop)"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/70 px-2 py-0.5 rounded-md transition cursor-pointer"
                      title="คัดลอกลิงก์ LIFF สำหรับใส่ใน LINE Rich Menu"
                    >
                      <span>คัดลอกลิงก์ LIFF</span>
                    </button>
                  </div>
                </td>
                <td class="py-4 px-4 text-slate-600 text-xs font-medium">{{ shop.open_time }} - {{ shop.close_time }}</td>
                <td class="py-4 px-4">
                  <div class="flex flex-col items-start gap-1">
                    <span
                      v-if="shop.line_channel_access_token && shop.line_channel_secret"
                      class="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-medium border border-emerald-200/60"
                    >
                      <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Messaging API พร้อมใช้
                    </span>
                    <span v-else class="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-amber-50 text-amber-700 rounded-full text-xs font-medium border border-amber-200/60">
                      <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                      ยังไม่ตั้งค่า API
                    </span>

                    <span
                      class="text-[11px] font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded"
                    >
                      {{ shop.liff_id ? `LIFF: ${shop.liff_id}` : `LIFF กลาง: ${centralLiffId}` }}
                    </span>
                  </div>
                </td>
                <td class="py-4 px-4 text-right">
                  <div class="inline-flex items-center gap-1.5">
                    <button
                      @click="openAdminModal(shop)"
                      class="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg text-xs font-semibold transition cursor-pointer"
                    >
                      บัญชี Admin
                    </button>
                    <button
                      @click="openModal(shop)"
                      class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-medium transition cursor-pointer"
                    >
                      แก้ไข
                    </button>
                    <button
                      @click="deleteShop(shop.id)"
                      class="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-medium transition cursor-pointer"
                    >
                      ลบ
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="!shops?.length">
                <td colspan="8" class="py-12 text-center text-slate-400 text-sm">
                  ยังไม่มีข้อมูลร้านค้าในระบบ กดปุ่ม "+ เพิ่มร้านค้าใหม่" เพื่อเริ่มต้น
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Mobile Card View -->
      <div class="grid grid-cols-1 gap-4 md:hidden">
        <div
          v-for="shop in shops"
          :key="shop.id"
          class="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3">
              <img
                :src="shop.logo_url || 'https://ui-avatars.com/api/?background=eff6ff&color=2563eb&name=' + encodeURIComponent(shop.name || 'S')"
                class="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
              />
              <div>
                <div class="flex items-center gap-1.5">
                  <span class="font-bold text-slate-800 text-sm">{{ shop.name }}</span>
                  <span class="text-[11px] font-mono text-slate-400">#{{ shop.id }}</span>
                </div>
                <div class="flex flex-wrap items-center gap-1.5 mt-0.5">
                  <span class="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-[11px] font-medium">
                    {{ shop.service_type }}
                  </span>
                  <span
                    v-if="shop.package || getPackageName(shop.package_id)"
                    class="px-2 py-0.5 bg-violet-50 text-violet-700 rounded text-[11px] font-bold border border-violet-200/70"
                  >
                    {{ shop.package?.name || getPackageName(shop.package_id) }}
                  </span>
                </div>
              </div>
            </div>
            <span
              v-if="shop.line_channel_access_token && shop.line_channel_secret"
              class="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-[11px] font-medium border border-emerald-200/60 shrink-0"
            >
              LINE พร้อมใช้
            </span>
            <span v-else class="px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full text-[11px] font-medium border border-amber-200/60 shrink-0">
              ยังไม่ตั้ง LINE
            </span>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
            <div>
              <span class="text-slate-400 block">URL หน้าร้าน</span>
              <a :href="`/${shop.url}`" target="_blank" class="text-blue-600 font-medium underline">/{{ shop.url }}</a>
            </div>
            <div>
              <span class="text-slate-400 block">เวลาทำการ</span>
              <span class="text-slate-700 font-medium">{{ shop.open_time }} - {{ shop.close_time }}</span>
            </div>
            <div class="col-span-2 flex items-center justify-between bg-slate-50 p-2 rounded-lg">
              <div class="min-w-0 pr-2">
                <span class="text-slate-400 block text-[10px]">LIFF ID ที่ใช้งาน</span>
                <span class="font-mono text-slate-700 text-[11px] truncate block">{{ shop.liff_id || `${centralLiffId} (LIFF กลาง)` }}</span>
              </div>
              <button
                type="button"
                @click="copyShopLiffUrl(shop)"
                class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold shrink-0 cursor-pointer"
              >
                คัดลอกลิงก์ LIFF
              </button>
            </div>
          </div>

          <div class="flex items-center gap-2 pt-2 border-t border-slate-100">
            <button
              @click="openAdminModal(shop)"
              class="flex-1 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-xs font-semibold text-center cursor-pointer"
            >
              บัญชี Admin
            </button>
            <button
              @click="openModal(shop)"
              class="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium cursor-pointer"
            >
              แก้ไข
            </button>
            <button
              @click="deleteShop(shop.id)"
              class="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-medium cursor-pointer"
            >
              ลบ
            </button>
          </div>
        </div>

        <div v-if="!shops?.length" class="bg-white rounded-2xl p-8 text-center text-slate-400 text-sm border border-slate-200/70">
          ยังไม่มีข้อมูลร้านค้าในระบบ
        </div>
      </div>
    </main>

    <!-- Modal 1: เพิ่ม/แก้ไขร้านค้า -->
    <div v-if="isModalOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 class="text-lg font-bold text-slate-800">{{ isEditing ? 'แก้ไขข้อมูลร้านค้า' : 'เพิ่มร้านค้าใหม่' }}</h2>
          <button @click="isModalOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="saveShop" class="p-6 space-y-4 text-sm overflow-y-auto">
          <div>
            <label class="block font-medium text-slate-700 mb-1">ชื่อร้านค้า *</label>
            <input v-model="form.name" required class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10" placeholder="เช่น สบายใจ นวดแผนไทย" />
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label class="block font-medium text-slate-700 mb-1">ประเภทบริการ *</label>
              <select v-model="form.service_type" required class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10">
                <option value="" disabled>-- กรุณาเลือกประเภทบริการ --</option>
                <option value="นวด / สปา">นวด / สปา</option>
                <option value="ตัดผม / บาร์เบอร์">ตัดผม / บาร์เบอร์</option>
                <option value="เสริมสวย / ทำเล็บ / ต่อขนตา">เสริมสวย / ทำเล็บ / ต่อขนตา</option>
                <option value="คลินิกความงาม / ทันตกรรม">คลินิกความงาม / ทันตกรรม</option>
                <option value="คาร์แคร์ / ล้างรถ">คาร์แคร์ / ล้างรถ</option>
                <option value="ฟิตเนส / โยคะ / สนามกีฬา">ฟิตเนส / โยคะ / สนามกีฬา</option>
                <option value="อื่นๆ">อื่นๆ</option>
              </select>
            </div>

            <!-- เลือกแพ็คเกจสิทธิ์การใช้งาน -->
            <div>
              <label class="block font-medium text-slate-700 mb-1">แพ็คเกจสิทธิ์เมนู</label>
              <select v-model="form.package_id" class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10">
                <option :value="null">-- ไม่ระบุ (เปิดสิทธิ์ทุกเมนู) --</option>
                <option v-for="pkg in packages || []" :key="pkg.id" :value="pkg.id">
                  {{ pkg.name }} ({{ Number(pkg.price_monthly) === 0 ? 'ฟรี' : `฿${Number(pkg.price_monthly).toLocaleString()}/ด.` }})
                </option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label class="block font-medium text-slate-700 mb-1">เวลาเปิดร้าน *</label>
              <input v-model="form.open_time" type="time" required class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-500" />
            </div>
            <div>
              <label class="block font-medium text-slate-700 mb-1">เวลาปิดร้าน *</label>
              <input v-model="form.close_time" type="time" required class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-500" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label class="block font-medium text-slate-700 mb-1">URL / Slug ร้านค้า *</label>
              <input v-model="form.url" required class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-500" placeholder="sabaijai-spa" />
            </div>
            <div>
              <label class="block font-medium text-slate-700 mb-1">LINE ID</label>
              <input v-model="form.line_id" class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-blue-500" placeholder="@sabaijai" />
            </div>
          </div>

          <div class="pt-2 border-t border-slate-100">
            <div class="flex items-center justify-between mb-3">
              <p class="font-semibold text-slate-700">ตั้งค่าการเชื่อมต่อ LINE OA & LIFF</p>
              <button
                type="button"
                @click="form.liff_id = centralLiffId"
                class="text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                ใช้ LIFF กลางของระบบ
              </button>
            </div>

            <div class="space-y-3">
              <div>
                <label class="block font-medium text-slate-600 text-xs mb-1">
                  LINE LIFF ID (ค่าเริ่มต้นใช้ LIFF กลาง: <span class="font-mono text-indigo-600">{{ centralLiffId }}</span>)
                </label>
                <input v-model="form.liff_id" class="w-full border border-slate-200 rounded-xl p-2.5 font-mono text-xs outline-none focus:border-blue-500" :placeholder="centralLiffId" />
              </div>

              <!-- พรีวิว Endpoint URL และลิงก์ LIFF ประจำร้าน -->
              <div v-if="form.url" class="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3 space-y-1.5 text-xs">
                <p class="font-bold text-emerald-900">ลิงก์ LIFF ประจำร้านนี้ (สำหรับใส่ใน LINE Rich Menu):</p>
                <div class="flex items-center gap-2">
                  <input
                    type="text"
                    readonly
                    :value="previewShopLiffUrl"
                    class="flex-1 bg-white border border-emerald-200 rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-slate-700 outline-none"
                  />
                  <button
                    type="button"
                    @click="copyText(previewShopLiffUrl)"
                    class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                  >
                    คัดลอก
                  </button>
                </div>
                <p class="text-[11px] text-emerald-700">
                  Endpoint URL กลางใน LINE Developers: <span class="font-mono font-semibold">{{ centralEndpointUrl }}</span>
                </p>
              </div>

              <div>
                <label class="block font-medium text-slate-600 text-xs mb-1">LINE Channel Access Token</label>
                <textarea v-model="form.line_channel_access_token" rows="2" class="w-full border border-slate-200 rounded-xl p-2.5 font-mono text-xs outline-none focus:border-blue-500"></textarea>
              </div>
              <div>
                <label class="block font-medium text-slate-600 text-xs mb-1">LINE Channel Secret</label>
                <input v-model="form.line_channel_secret" class="w-full border border-slate-200 rounded-xl p-2.5 font-mono text-xs outline-none focus:border-blue-500" />
              </div>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" @click="isModalOpen = false" class="px-4 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-medium cursor-pointer">
              ยกเลิก
            </button>
            <button type="submit" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-sm cursor-pointer">
              บันทึกข้อมูล
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal 2: จัดการบัญชี User Admin ประจำร้าน -->
    <div v-if="isAdminModalOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h2 class="text-base font-bold text-slate-800">บัญชี Admin ประจำร้าน</h2>
            <p class="text-xs text-slate-500">ร้าน: {{ selectedShop?.name }}</p>
          </div>
          <button @click="isAdminModalOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <div class="p-6 space-y-4">
          <!-- ฟอร์มเพิ่มบัญชีใหม่ -->
          <form @submit.prevent="createShopAdmin" class="bg-slate-50 p-4 rounded-xl space-y-3 text-sm border border-slate-200/70">
            <p class="font-semibold text-slate-700 text-xs">+ สร้างบัญชีเข้าใช้งานให้ร้าน</p>
            <div v-if="adminError" class="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">{{ adminError }}</div>
            <div>
              <input v-model="adminForm.username" required placeholder="Username (เช่น admin_sabaijai)" class="w-full border border-slate-200 rounded-xl p-2.5 bg-white text-sm outline-none focus:border-emerald-500" />
            </div>
            <div>
              <input v-model="adminForm.password" type="password" required minlength="6" placeholder="Password (อย่างน้อย 6 ตัวอักษร)" class="w-full border border-slate-200 rounded-xl p-2.5 bg-white text-sm outline-none focus:border-emerald-500" />
            </div>
            <button type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl font-semibold shadow-sm transition cursor-pointer">
              สร้างบัญชี Admin
            </button>
          </form>

          <!-- รายชื่อบัญชีที่มีอยู่ -->
          <div>
            <p class="text-xs font-semibold text-slate-500 mb-2">บัญชีที่ใช้งานได้ ({{ shopAdmins?.length || 0 }})</p>
            <div class="space-y-2 max-h-48 overflow-y-auto text-sm">
              <div v-for="admin in shopAdmins" :key="admin.id" class="flex justify-between items-center p-3 border border-slate-200/80 rounded-xl bg-white">
                <div class="flex items-center gap-2">
                  <div class="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">
                    {{ admin.username?.charAt(0)?.toUpperCase() }}
                  </div>
                  <span class="font-medium text-slate-800">{{ admin.username }}</span>
                  <span class="text-xs text-slate-400">#{{ admin.id }}</span>
                </div>
                <button @click="deleteShopAdmin(admin.id)" class="text-xs text-red-600 hover:bg-red-50 px-2.5 py-1 rounded-lg font-medium transition cursor-pointer">
                  ลบ
                </button>
              </div>
              <p v-if="!shopAdmins.length" class="text-center text-slate-400 text-xs py-6 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                ยังไม่มีบัญชี Admin สำหรับร้านนี้
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2'

definePageMeta({
  layout: 'super-admin',
  middleware: 'super-admin-auth'
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const centralLiffId = (config.public.centralLiffId as string) || '200xxxxxxx-xxxxxxxx'
const token = useCookie('super_admin_token')
const router = useRouter()

const authHeaders = computed(() => ({
  Authorization: `Bearer ${token.value}`
}))

const [{ data: shops, refresh, error }, { data: packages }] = await Promise.all([
  useFetch<any[]>(`${apiBase}/super-admin/shops`, { headers: authHeaders }),
  useFetch<any[]>(`${apiBase}/super-admin/packages`, { headers: authHeaders, default: () => [] })
])

const getPackageName = (packageId?: number | null) => {
  if (!packageId || !packages.value?.length) return ''
  return packages.value.find((p: any) => p.id === packageId)?.name || ''
}

// Endpoint URL กลางสำหรับนำไปใส่ใน LINE Developers
const centralEndpointUrl = computed(() => {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/liff`
  }
  return 'https://yourdomain.com/liff'
})

// สร้างลิงก์ LIFF ประจำร้าน (ใช้ LIFF ID ของร้าน ถ้าไม่มีใช้ LIFF กลาง)
const buildShopLiffUrl = (shopSlug: string, customLiffId?: string) => {
  const liffId = customLiffId?.trim() || centralLiffId
  return `https://liff.line.me/${liffId}?shop=${encodeURIComponent(shopSlug.trim())}`
}

const copyText = async (text: string) => {
  await navigator.clipboard.writeText(text)
  Swal.fire({
    icon: 'success',
    title: 'คัดลอกลิงก์เรียบร้อย!',
    text,
    timer: 1600,
    showConfirmButton: false,
  })
}

const copyShopLiffUrl = (shop: any) => {
  const link = buildShopLiffUrl(shop.url, shop.liff_id)
  copyText(link)
}

watchEffect(() => {
  if (error.value?.statusCode === 401) {
    token.value = null
    router.push('/super-admin/login')
  }
})

// จัดการร้านค้า
const isModalOpen = ref(false)
const isEditing = ref(false)
const editingId = ref<number | null>(null)

const form = reactive({
  name: '',
  service_type: '',
  package_id: null as number | null,
  line_id: '',
  liff_id: '',
  url: '',
  line_channel_access_token: '',
  line_channel_secret: '',
  open_time: '09:00',
  close_time: '20:00'
})

const previewShopLiffUrl = computed(() => buildShopLiffUrl(form.url, form.liff_id))

const openModal = (shop: any = null) => {
  if (shop) {
    isEditing.value = true
    editingId.value = shop.id
    Object.assign(form, {
      name: shop.name || '',
      service_type: shop.service_type || '',
      package_id: shop.package_id ?? shop.package?.id ?? null,
      line_id: shop.line_id || '',
      liff_id: shop.liff_id || centralLiffId,
      url: shop.url || '',
      line_channel_access_token: shop.line_channel_access_token || '',
      line_channel_secret: shop.line_channel_secret || '',
      open_time: shop.open_time || '09:00',
      close_time: shop.close_time || '20:00'
    })
  } else {
    isEditing.value = false
    editingId.value = null
    Object.assign(form, {
      name: '',
      service_type: '',
      package_id: null,
      line_id: '',
      liff_id: centralLiffId, // กำหนดค่าเริ่มต้นเป็น LIFF กลางให้ร้านใหม่อัตโนมัติ
      url: '',
      line_channel_access_token: '',
      line_channel_secret: '',
      open_time: '09:00',
      close_time: '20:00'
    })
  }
  isModalOpen.value = true
}

const saveShop = async () => {
  const url = isEditing.value
    ? `${apiBase}/super-admin/shops/${editingId.value}`
    : `${apiBase}/super-admin/shops`
  const method = isEditing.value ? 'PATCH' : 'POST'

  const payload = {
    ...form,
    package_id: form.package_id ? Number(form.package_id) : null,
    liff_id: form.liff_id?.trim() || centralLiffId,
    line_channel_access_token: form.line_channel_access_token?.trim() || '',
    line_channel_secret: form.line_channel_secret?.trim() || ''
  }

  await $fetch(url, { method, body: payload, headers: authHeaders.value })
  isModalOpen.value = false
  await refresh()
}

const deleteShop = async (id: number) => {
  if (!confirm('ยืนยันการลบร้านค้านี้?')) return
  await $fetch(`${apiBase}/super-admin/shops/${id}`, { method: 'DELETE', headers: authHeaders.value })
  await refresh()
}

// จัดการบัญชี User Admin ของร้าน
const isAdminModalOpen = ref(false)
const selectedShop = ref<any>(null)
const shopAdmins = ref<any[]>([])
const adminError = ref('')
const adminForm = reactive({ username: '', password: '' })

const openAdminModal = async (shop: any) => {
  selectedShop.value = shop
  adminError.value = ''
  adminForm.username = ''
  adminForm.password = ''
  isAdminModalOpen.value = true
  await fetchShopAdmins(shop.id)
}

const fetchShopAdmins = async (shopId: number) => {
  shopAdmins.value = await $fetch<any[]>(`${apiBase}/super-admin/user-admins/shop/${shopId}`, {
    headers: authHeaders.value
  })
}

const createShopAdmin = async () => {
  adminError.value = ''
  try {
    await $fetch(`${apiBase}/super-admin/user-admins`, {
      method: 'POST',
      headers: authHeaders.value,
      body: {
        shop_id: selectedShop.value.id,
        username: adminForm.username,
        password: adminForm.password
      }
    })
    adminForm.username = ''
    adminForm.password = ''
    await fetchShopAdmins(selectedShop.value.id)
  } catch (err: any) {
    adminError.value = err?.data?.message || 'สร้างบัญชีไม่สำเร็จ'
  }
}

const deleteShopAdmin = async (adminId: number) => {
  if (!confirm('ลบบัญชี Admin นี้?')) return
  await $fetch(`${apiBase}/super-admin/user-admins/${adminId}`, {
    method: 'DELETE',
    headers: authHeaders.value
  })
  await fetchShopAdmins(selectedShop.value.id)
}
</script>