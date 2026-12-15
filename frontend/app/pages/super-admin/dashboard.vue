<template>
  <div class="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
    <!-- 1. Hero Header Banner -->
    <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-6 sm:p-8 text-white shadow-lg">
      <!-- วงกลมตกแต่งพื้นหลัง -->
      <div class="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl"></div>
      <div class="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-emerald-500/15 blur-3xl"></div>

      <div class="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div class="space-y-1.5">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold text-indigo-200 backdrop-blur-xs">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Real-time Net Revenue Analytics</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            ภาพรวมระบบ & รายรับสุทธิ
          </h1>
          <p class="text-xs sm:text-sm text-slate-300 max-w-2xl">
            สรุปยอดเงินเข้าบัญชีจริงหลังหักค่าธรรมเนียม Payment Gateway และ VAT 7% แยกตามช่องทางชำระเงินและแพ็คเกจร้านค้า
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          <button
            @click="showFeeConfig = !showFeeConfig"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs font-semibold backdrop-blur-xs transition cursor-pointer"
          >
            <svg class="w-4 h-4 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{{ showFeeConfig ? 'ปิดตั้งค่าค่าธรรมเนียม' : 'ตั้งค่าเรทค่าธรรมเนียม' }}</span>
          </button>

          <button
            @click="fetchDashboard"
            :disabled="loading"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold shadow-md shadow-emerald-500/20 transition cursor-pointer disabled:opacity-50"
          >
            <svg class="w-4 h-4" :class="{ 'animate-spin': loading }" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>{{ loading ? 'กำลังซิงก์...' : 'รีเฟรชข้อมูล' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- กล่องปรับเรทค่าธรรมเนียมแต่ละระบบ -->
    <div v-if="showFeeConfig" class="bg-white rounded-2xl p-5 sm:p-6 border border-indigo-200 shadow-sm space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 class="text-sm font-bold text-slate-800">ตั้งค่าอัตราค่าธรรมเนียมสำรอง (สำหรับบิลเก่าที่ยังไม่มียอดจริงจาก Omise)</h2>
          <p class="text-[11px] text-slate-500">บิลใหม่ที่ชำระผ่าน Omise จะใช้ยอดสุทธิจริง (`net_amount`) จาก Omise โดยอัตโนมัติ</p>
        </div>
        <button
          @click="resetDefaultFees"
          class="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer self-start"
        >
          คืนค่ามาตรฐาน Omise
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
          <label class="block font-bold text-slate-700 mb-1">Omise PromptPay QR (%)</label>
          <input
            v-model.number="feeRates.promptpay"
            type="number"
            step="0.01"
            min="0"
            class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
          />
          <p class="text-[10px] text-slate-400 mt-1">มาตรฐาน: 1.65% (+VAT 7% = 1.7655%)</p>
        </div>

        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
          <label class="block font-bold text-slate-700 mb-1">Omise บัตรเครดิต/เดบิต (%)</label>
          <input
            v-model.number="feeRates.card"
            type="number"
            step="0.01"
            min="0"
            class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
          />
          <p class="text-[10px] text-slate-400 mt-1">มาตรฐาน: 3.65% (+VAT 7% = 3.9055%)</p>
        </div>

        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
          <label class="block font-bold text-slate-700 mb-1">Omise (บิลเก่าไม่ระบุประเภท %)</label>
          <input
            v-model.number="feeRates.omiseFallback"
            type="number"
            step="0.01"
            min="0"
            class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
          />
          <p class="text-[10px] text-slate-400 mt-1">ใช้คำนวณบิลเก่าก่อนอัปเดตระบบ</p>
        </div>

        <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/70">
          <label class="block font-bold text-slate-700 mb-1">โอนแนบสลิป / บัญชีธนาคาร (%)</label>
          <input
            v-model.number="feeRates.transfer"
            type="number"
            step="0.01"
            min="0"
            class="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-indigo-500"
          />
          <p class="text-[10px] text-slate-400 mt-1">ปกติ 0% (รับเงินโอนเต็มจำนวน)</p>
        </div>
      </div>

      <label class="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
        <input v-model="feeRates.includeVat" type="checkbox" class="rounded text-indigo-600" />
        <span>รวมภาษีมูลค่าเพิ่ม (VAT 7%) บนค่าธรรมเนียมด้วย</span>
      </label>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div v-for="i in 4" :key="i" class="h-32 rounded-2xl bg-white border border-slate-200/60 p-5 animate-pulse space-y-3">
        <div class="h-3 w-28 bg-slate-200 rounded"></div>
        <div class="h-7 w-36 bg-slate-200 rounded"></div>
        <div class="h-2.5 w-40 bg-slate-100 rounded"></div>
      </div>
    </div>

    <template v-else>
      <!-- 2. การ์ด KPI หลัก 4 ใบ -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- KPI 1: รายรับสุทธิเข้าบัญชีจริง -->
        <div class="group relative overflow-hidden bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-emerald-300 transition">
          <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-400"></div>
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold text-slate-500">รายรับสุทธิเข้าจริง (ทั้งหมด)</p>
              <p class="text-2xl font-extrabold text-slate-900 mt-2 tracking-tight">
                ฿{{ formatMoney(totalNetRevenue) }}
              </p>
            </div>
            <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span class="text-slate-400">ยอดเต็ม: ฿{{ formatMoney(totalGrossRevenue) }}</span>
            <span class="font-bold text-emerald-600">{{ approvedOrdersCount }} บิลสำเร็จ</span>
          </div>
        </div>

        <!-- KPI 2: รายรับสุทธิเดือนนี้ -->
        <div class="group relative overflow-hidden bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-indigo-300 transition">
          <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-indigo-600 to-blue-500"></div>
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold text-slate-500">รายรับสุทธิ ({{ currentMonthLabel }})</p>
              <p class="text-2xl font-extrabold text-indigo-600 mt-2 tracking-tight">
                ฿{{ formatMoney(thisMonthNetRevenue) }}
              </p>
            </div>
            <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span class="text-slate-400">ยอดเต็ม: ฿{{ formatMoney(thisMonthGrossRevenue) }}</span>
            <span class="font-semibold text-rose-500">หัก ฿{{ formatMoney(thisMonthFee) }}</span>
          </div>
        </div>

        <!-- KPI 3: ค่าธรรมเนียม Gateway + VAT -->
        <div class="group relative overflow-hidden bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-rose-300 transition">
          <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 to-orange-400"></div>
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold text-slate-500">ค่าธรรมเนียม Gateway + VAT</p>
              <p class="text-2xl font-extrabold text-rose-600 mt-2 tracking-tight">
                -฿{{ formatMoney(totalGatewayFee) }}
              </p>
            </div>
            <div class="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
              </svg>
            </div>
          </div>
          <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span class="text-slate-400">สัดส่วนค่าธรรมเนียมเฉลี่ย</span>
            <span class="font-bold text-rose-600">
              {{ totalGrossRevenue > 0 ? ((totalGatewayFee / totalGrossRevenue) * 100).toFixed(2) : '0.00' }}%
            </span>
          </div>
        </div>

        <!-- KPI 4: จำนวนร้านค้าในระบบ -->
        <div class="group relative overflow-hidden bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-amber-300 transition">
          <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-500 to-yellow-400"></div>
          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="text-xs font-semibold text-slate-500">ร้านค้าทั้งหมดในระบบ</p>
              <p class="text-2xl font-extrabold text-slate-900 mt-2 tracking-tight">
                {{ shops.length.toLocaleString() }} <span class="text-sm font-semibold text-slate-400">ร้าน</span>
              </p>
            </div>
            <div class="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
          </div>
          <div class="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span class="text-emerald-600 font-semibold">เปิดใช้งาน {{ activeShopsCount }} ร้าน</span>
            <span v-if="pendingOrdersCount > 0" class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
              รอตรวจ {{ pendingOrdersCount }} บิล
            </span>
            <span v-else class="text-slate-400">ไม่มีบิลค้างตรวจ</span>
          </div>
        </div>
      </div>

      <!-- 3. กราฟแท่งเปรียบเทียบรายรับสุทธิ 6 เดือนย้อนหลัง + สัดส่วนช่องทางชำระเงิน -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- กราฟรายรับสุทธิ 6 เดือนล่าสุด (7 คอลัมน์) -->
        <div class="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 class="font-bold text-slate-800 text-base">แนวโน้มรายรับสุทธิ 6 เดือนล่าสุด</h2>
              <p class="text-xs text-slate-400 mt-0.5">เปรียบเทียบยอดเงินเข้าจริงในแต่ละเดือน</p>
            </div>
            <div class="flex items-center gap-3 text-[11px]">
              <span class="inline-flex items-center gap-1.5 text-slate-600 font-medium">
                <span class="w-2.5 h-2.5 rounded-xs bg-indigo-600"></span> ยอดเข้าสุทธิ
              </span>
              <span class="inline-flex items-center gap-1.5 text-slate-400">
                <span class="w-2.5 h-2.5 rounded-xs bg-slate-200"></span> ยอดก่อนหัก
              </span>
            </div>
          </div>

          <div class="grid grid-cols-6 gap-3 items-end h-52 pt-6 px-1 border-b border-slate-100">
            <div
              v-for="m in monthlyTrend"
              :key="m.key"
              class="group flex flex-col items-center h-full justify-end"
            >
              <!-- ตัวเลขยอดเงินด้านบนแท่ง -->
              <span class="text-[10px] font-bold text-slate-600 mb-1.5 opacity-80 group-hover:opacity-100 group-hover:text-indigo-600 transition">
                {{ m.net > 0 ? `฿${compactMoney(m.net)}` : '฿0' }}
              </span>

              <!-- แท่งกราฟคู่ (Gross พื้นหลัง + Net ด้านหน้า) -->
              <div class="relative w-full max-w-[38px] h-36 bg-slate-100/80 rounded-t-xl flex items-end justify-center overflow-hidden p-0.5">
                <!-- แท่ง Gross -->
                <div
                  class="absolute inset-x-0 bottom-0 bg-slate-200/80 rounded-t-xl transition-all duration-500"
                  :style="{ height: `${m.grossHeight}%` }"
                ></div>
                <!-- แท่ง Net -->
                <div
                  class="relative w-full rounded-t-lg transition-all duration-500 group-hover:brightness-110"
                  :class="m.isCurrent ? 'bg-gradient-to-t from-emerald-600 to-emerald-400' : 'bg-gradient-to-t from-indigo-600 to-indigo-400'"
                  :style="{ height: `${m.netHeight}%` }"
                ></div>
              </div>
            </div>
          </div>

          <!-- ชื่อเดือนใต้แกน X -->
          <div class="grid grid-cols-6 gap-3 pt-2.5 px-1 text-center">
            <div v-for="m in monthlyTrend" :key="`lbl-${m.key}`">
              <p
                class="text-[11px] font-semibold"
                :class="m.isCurrent ? 'text-emerald-600 font-bold' : 'text-slate-500'"
              >
                {{ m.label }}
              </p>
              <p class="text-[10px] text-slate-400">{{ m.count }} บิล</p>
            </div>
          </div>
        </div>

        <!-- สรุปยอดจริงแยกตามช่องทางชำระเงิน (5 คอลัมน์) -->
        <div class="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="font-bold text-slate-800 text-base">ยอดจริงแยกตามช่องทาง</h2>
              <p class="text-xs text-slate-400 mt-0.5">หักค่าธรรมเนียม + VAT ตามจริง</p>
            </div>
            <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-semibold">
              {{ approvedOrdersCount }} รายการ
            </span>
          </div>

          <div class="space-y-3">
            <div
              v-for="ch in channelBreakdown"
              :key="ch.key"
              class="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/70 hover:border-slate-300 transition space-y-2.5"
            >
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div
                    class="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0"
                    :class="ch.iconBg"
                  >
                    {{ ch.shortTag }}
                  </div>
                  <div class="min-w-0">
                    <p class="font-bold text-slate-800 text-xs sm:text-sm truncate">{{ ch.label }}</p>
                    <p class="text-[11px] text-slate-500">
                      {{ ch.count }} บิล • หักเฉลี่ย {{ ch.actualAvgRate.toFixed(2) }}%
                    </p>
                  </div>
                </div>

                <div class="text-right shrink-0">
                  <p class="font-extrabold text-emerald-600 text-sm sm:text-base">
                    ฿{{ formatMoney(ch.net) }}
                  </p>
                  <p class="text-[10px] text-rose-500 font-semibold">
                    -{{ formatMoney(ch.fee) }}
                  </p>
                </div>
              </div>

              <!-- แถบสัดส่วนรายได้ -->
              <div class="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :class="ch.barColor"
                  :style="{ width: `${ch.sharePercent}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 4. จำนวนร้านค้าและรายรับสุทธิแยกตามแพ็คเกจ -->
      <div class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 class="font-bold text-slate-800 text-base">สัดส่วนร้านค้า & รายรับสุทธิแยกตามแพ็คเกจ</h2>
            <p class="text-xs text-slate-400 mt-0.5">ดูความนิยมของแต่ละแพ็คเกจและยอดเงินสุทธิที่ทำรายได้เข้าแพลตฟอร์ม</p>
          </div>
          <NuxtLink to="/super-admin/packages" class="text-xs font-semibold text-indigo-600 hover:underline self-start sm:self-auto">
            จัดการแพ็คเกจ &rarr;
          </NuxtLink>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="pkg in packageStats"
            :key="pkg.id"
            class="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:shadow-xs transition space-y-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="font-extrabold text-slate-800 text-sm">{{ pkg.name }}</span>
                <p class="text-[11px] text-slate-500 mt-0.5">
                  ค่าบริการ: {{ Number(pkg.price_monthly) === 0 ? 'ฟรี (ทดลองใช้)' : `฿${Number(pkg.price_monthly).toLocaleString()} / ${pkg.duration_days || 30} วัน` }}
                </p>
              </div>
              <span class="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-extrabold text-xs">
                {{ pkg.shopCount }} ร้าน ({{ pkg.percent }}%)
              </span>
            </div>

            <div class="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="Number(pkg.price_monthly) === 0 ? 'bg-slate-400' : 'bg-indigo-600'"
                :style="{ width: `${pkg.percent}%` }"
              ></div>
            </div>

            <div class="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
              <span class="text-slate-500">ชำระสำเร็จ {{ pkg.paidCount }} ครั้ง</span>
              <span class="font-extrabold text-emerald-600">
                รับจริง ฿{{ formatMoney(pkg.netRevenue) }}
              </span>
            </div>
          </div>
        </div>

        <div v-if="unassignedShopsCount > 0" class="pt-2 flex items-center justify-between text-xs text-slate-500 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200/60">
          <span>ร้านค้าที่ไม่ได้ผูกแพ็คเกจ (เปิดสิทธิ์ไม่จำกัด)</span>
          <span class="font-bold text-slate-800">{{ unassignedShopsCount }} ร้าน</span>
        </div>
      </div>

      <!-- 5. ตารางรายการชำระค่าแพ็คเกจล่าสุด -->
      <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 class="font-bold text-slate-800 text-sm sm:text-base">รายการชำระค่าแพ็คเกจล่าสุด</h3>
            <p class="text-[11px] text-slate-400 mt-0.5">แสดงรายละเอียดยอดเรียกเก็บ ค่าธรรมเนียมที่ถูกหัก และยอดสุทธิเข้าบัญชี</p>
          </div>
          <NuxtLink to="/super-admin/orders" class="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition">
            ดูทั้งหมด &rarr;
          </NuxtLink>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50/90 text-slate-500 border-b border-slate-100">
              <tr>
                <th class="py-3.5 px-4 font-semibold">วัน-เวลา</th>
                <th class="py-3.5 px-4 font-semibold">ร้านค้า</th>
                <th class="py-3.5 px-4 font-semibold">แพ็คเกจ</th>
                <th class="py-3.5 px-4 font-semibold">ช่องทางชำระเงิน</th>
                <th class="py-3.5 px-4 font-semibold text-right">ยอดชำระเต็ม</th>
                <th class="py-3.5 px-4 font-semibold text-right">ค่าธรรมเนียม</th>
                <th class="py-3.5 px-4 font-semibold text-right">ยอดเข้าจริง</th>
                <th class="py-3.5 px-4 font-semibold text-center">สถานะ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="ord in recentOrdersWithCalc" :key="ord.id" class="hover:bg-slate-50/70 transition">
                <td class="py-3.5 px-4 text-slate-500 whitespace-nowrap">{{ formatThaiDateTime(ord.created_at) }}</td>
                <td class="py-3.5 px-4">
                  <div class="flex items-center gap-2.5">
                    <div class="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                      {{ (ord.shop?.name || 'S').charAt(0).toUpperCase() }}
                    </div>
                    <span class="font-bold text-slate-800">{{ ord.shop?.name || `Shop #${ord.shop_id}` }}</span>
                  </div>
                </td>
                <td class="py-3.5 px-4">
                  <span class="px-2.5 py-1 rounded-lg bg-indigo-50/80 text-indigo-700 font-semibold">
                    {{ ord.package?.name || '-' }}
                  </span>
                </td>
                <td class="py-3.5 px-4 whitespace-nowrap">
                  <span
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold"
                    :class="ord.calc.badgeClass"
                  >
                    {{ ord.calc.channelLabel }}
                  </span>
                </td>
                <td class="py-3.5 px-4 text-right text-slate-600 font-medium">
                  ฿{{ formatMoney(ord.calc.gross) }}
                </td>
                <td class="py-3.5 px-4 text-right text-rose-600 font-medium">
                  {{ ord.calc.fee > 0 ? `-฿${formatMoney(ord.calc.fee)}` : '฿0.00' }}
                </td>
                <td class="py-3.5 px-4 text-right font-extrabold text-emerald-600 text-sm">
                  ฿{{ formatMoney(ord.calc.net) }}
                </td>
                <td class="py-3.5 px-4 text-center whitespace-nowrap">
                  <span
                    v-if="ord.status === 'approved'"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-bold"
                  >
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    สำเร็จ
                  </span>
                  <span
                    v-else-if="ord.status === 'rejected'"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/70 font-bold"
                  >
                    ยกเลิก
                  </span>
                  <span
                    v-else
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/70 font-bold"
                  >
                    รอตรวจสอบ
                  </span>
                </td>
              </tr>
              <tr v-if="!recentOrdersWithCalc.length">
                <td colspan="8" class="py-10 text-center text-slate-400">ยังไม่มีรายการชำระเงินในระบบ</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'super-admin',
  middleware: 'super-admin-auth',
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const token = useCookie('super_admin_token')
const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }))

const loading = ref(true)
const showFeeConfig = ref(false)
const packages = ref<any[]>([])
const orders = ref<any[]>([])
const shops = ref<any[]>([])

const DEFAULT_FEES = {
  promptpay: 1.65,
  card: 3.65,
  omiseFallback: 1.65,
  transfer: 0,
  includeVat: true,
}

const feeRates = reactive({ ...DEFAULT_FEES })

onMounted(() => {
  try {
    const saved = localStorage.getItem('super_admin_fee_rates')
    if (saved) {
      Object.assign(feeRates, JSON.parse(saved))
    }
  } catch {}
  fetchDashboard()
})

watch(
  feeRates,
  (val) => {
    try {
      localStorage.setItem('super_admin_fee_rates', JSON.stringify(val))
    } catch {}
  },
  { deep: true }
)

const resetDefaultFees = () => {
  Object.assign(feeRates, DEFAULT_FEES)
}

const fetchDashboard = async () => {
  loading.value = true
  try {
    const [pkgRes, ordRes, shopRes] = await Promise.all([
      $fetch<any[]>(`${apiBase}/super-admin/packages`, { headers: headers.value }).catch(() => []),
      $fetch<any[]>(`${apiBase}/super-admin/package-orders`, { headers: headers.value }).catch(() => []),
      $fetch<any[]>(`${apiBase}/super-admin/shops`, { headers: headers.value }).catch(() => []),
    ])
    packages.value = pkgRes
    orders.value = ordRes
    shops.value = shopRes
  } finally {
    loading.value = false
  }
}

const calcOrderNet = (ord: any) => {
  const gross = Number(ord.amount || 0)
  const ch = String(ord.payment_channel || ord.payment_method || '').toLowerCase()

  // หากมียอดสุทธิจริงจาก Omise บันทึกไว้ในฐานข้อมูลแล้ว ให้ใช้ค่านั้นเป็นหลัก
  if (ord.net_amount !== undefined && ord.net_amount !== null) {
    const net = Number(ord.net_amount)
    const fee =
      ord.fee_amount !== undefined && ord.fee_amount !== null
        ? Number(ord.fee_amount)
        : Math.max(0, Number((gross - net).toFixed(2)))

    const channelKey =
      ch === 'promptpay'
        ? 'promptpay'
        : ch === 'card'
          ? 'card'
          : ch === 'transfer'
            ? 'transfer'
            : 'omiseFallback'

    const channelLabel =
      ch === 'promptpay'
        ? 'Omise PromptPay'
        : ch === 'card'
          ? 'Omise บัตรเครดิต'
          : ch === 'transfer'
            ? 'โอนแนบสลิป'
            : 'Omise (ยอดจริง)'

    const badgeClass =
      ch === 'promptpay'
        ? 'bg-sky-50 text-sky-700 border border-sky-200/70'
        : ch === 'card'
          ? 'bg-purple-50 text-purple-700 border border-purple-200/70'
          : ch === 'transfer'
            ? 'bg-slate-100 text-slate-600'
            : 'bg-blue-50 text-blue-700 border border-blue-200/70'

    return {
      channelKey,
      channelLabel,
      badgeClass,
      gross,
      fee,
      net,
    }
  }

  // Fallback สำหรับบิลเก่าที่ยังไม่มียอด net_amount ในฐานข้อมูล
  let channelKey: 'promptpay' | 'card' | 'omiseFallback' | 'transfer' = 'transfer'
  let channelLabel = 'โอนแนบสลิป'
  let badgeClass = 'bg-slate-100 text-slate-600'
  let baseRate = Number(feeRates.transfer || 0)

  if (ord.slip_url && !ch.includes('omise')) {
    channelKey = 'transfer'
    channelLabel = 'โอนแนบสลิป'
    badgeClass = 'bg-slate-100 text-slate-600'
    baseRate = Number(feeRates.transfer || 0)
  } else if (ch.includes('card') || ch.includes('credit') || ch.includes('debit')) {
    channelKey = 'card'
    channelLabel = 'Omise บัตรเครดิต'
    badgeClass = 'bg-purple-50 text-purple-700 border border-purple-200/70'
    baseRate = Number(feeRates.card || 0)
  } else if (ch.includes('promptpay') || ch.includes('qr')) {
    channelKey = 'promptpay'
    channelLabel = 'Omise PromptPay'
    badgeClass = 'bg-sky-50 text-sky-700 border border-sky-200/70'
    baseRate = Number(feeRates.promptpay || 0)
  } else if (!ord.slip_url || ch.includes('omise')) {
    channelKey = 'omiseFallback'
    channelLabel = 'Omise Auto'
    badgeClass = 'bg-blue-50 text-blue-700 border border-blue-200/70'
    baseRate = Number(feeRates.omiseFallback || 0)
  }

  const vatMultiplier = feeRates.includeVat ? 1.07 : 1
  const effectiveRate = baseRate * vatMultiplier
  const fee = Number(((gross * effectiveRate) / 100).toFixed(2))
  const net = Number(Math.max(0, gross - fee).toFixed(2))

  return {
    channelKey,
    channelLabel,
    badgeClass,
    gross,
    fee,
    net,
  }
}

const approvedOrders = computed(() => orders.value.filter((o) => o.status === 'approved'))
const approvedOrdersCount = computed(() => approvedOrders.value.length)

const totalGrossRevenue = computed(() =>
  approvedOrders.value.reduce((sum, o) => sum + calcOrderNet(o).gross, 0)
)

const totalGatewayFee = computed(() =>
  approvedOrders.value.reduce((sum, o) => sum + calcOrderNet(o).fee, 0)
)

const totalNetRevenue = computed(() =>
  approvedOrders.value.reduce((sum, o) => sum + calcOrderNet(o).net, 0)
)

const thisMonthApproved = computed(() => {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  return approvedOrders.value.filter((o) => {
    if (!o.created_at) return false
    const d = new Date(o.created_at)
    return d.getFullYear() === y && d.getMonth() === m
  })
})

const thisMonthGrossRevenue = computed(() =>
  thisMonthApproved.value.reduce((sum, o) => sum + calcOrderNet(o).gross, 0)
)

const thisMonthFee = computed(() =>
  thisMonthApproved.value.reduce((sum, o) => sum + calcOrderNet(o).fee, 0)
)

const thisMonthNetRevenue = computed(() =>
  thisMonthApproved.value.reduce((sum, o) => sum + calcOrderNet(o).net, 0)
)

const currentMonthLabel = computed(() =>
  new Date().toLocaleDateString('th-TH', { month: 'short', year: 'numeric' })
)

const pendingOrdersCount = computed(() => orders.value.filter((o) => o.status === 'pending').length)
const activeShopsCount = computed(() => shops.value.filter((s) => s.is_active !== false).length)
const unassignedShopsCount = computed(() => shops.value.filter((s) => !s.package_id).length)

// แนวโน้มรายรับสุทธิ 6 เดือนล่าสุดสำหรับกราฟแท่ง
const monthlyTrend = computed(() => {
  const now = new Date()
  const months: any[] = []

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const y = d.getFullYear()
    const m = d.getMonth()
    const label = d.toLocaleDateString('th-TH', { month: 'short' })

    const matched = approvedOrders.value.filter((o) => {
      if (!o.created_at) return false
      const od = new Date(o.created_at)
      return od.getFullYear() === y && od.getMonth() === m
    })

    const gross = matched.reduce((sum, o) => sum + calcOrderNet(o).gross, 0)
    const net = matched.reduce((sum, o) => sum + calcOrderNet(o).net, 0)

    months.push({
      key: `${y}-${m}`,
      label,
      count: matched.length,
      gross,
      net,
      isCurrent: i === 0,
    })
  }

  const maxVal = Math.max(1, ...months.map((m) => m.gross))
  return months.map((m) => ({
    ...m,
    grossHeight: m.gross > 0 ? Math.max(8, Math.round((m.gross / maxVal) * 100)) : 0,
    netHeight: m.net > 0 ? Math.max(8, Math.round((m.net / maxVal) * 100)) : 0,
  }))
})

// สรุปยอดแยกตามช่องทางชำระเงิน
const channelBreakdown = computed(() => {
  const groups = [
    {
      key: 'promptpay',
      label: 'Omise PromptPay QR',
      shortTag: 'QR',
      iconBg: 'bg-sky-100 text-sky-700',
      barColor: 'bg-sky-500',
      count: 0,
      gross: 0,
      fee: 0,
      net: 0,
    },
    {
      key: 'card',
      label: 'Omise บัตรเครดิต / เดบิต',
      shortTag: 'CARD',
      iconBg: 'bg-purple-100 text-purple-700',
      barColor: 'bg-purple-500',
      count: 0,
      gross: 0,
      fee: 0,
      net: 0,
    },
    {
      key: 'omiseFallback',
      label: 'Omise Auto (บิลไม่ระบุประเภท)',
      shortTag: 'AUTO',
      iconBg: 'bg-blue-100 text-blue-700',
      barColor: 'bg-blue-500',
      count: 0,
      gross: 0,
      fee: 0,
      net: 0,
    },
    {
      key: 'transfer',
      label: 'โอนเงินแนบสลิป',
      shortTag: 'BANK',
      iconBg: 'bg-emerald-100 text-emerald-700',
      barColor: 'bg-emerald-500',
      count: 0,
      gross: 0,
      fee: 0,
      net: 0,
    },
  ]

  for (const ord of approvedOrders.value) {
    const c = calcOrderNet(ord)
    const target = groups.find((g) => g.key === c.channelKey) || groups[2]
    target.count += 1
    target.gross += c.gross
    target.fee += c.fee
    target.net += c.net
  }

  const totalNet = Math.max(1, totalNetRevenue.value)
  return groups
    .filter((g) => g.count > 0 || g.key !== 'omiseFallback')
    .map((g) => ({
      ...g,
      actualAvgRate: g.gross > 0 ? (g.fee / g.gross) * 100 : 0,
      sharePercent: g.net > 0 ? Math.max(4, Math.round((g.net / totalNet) * 100)) : 0,
    }))
})

const packageStats = computed(() => {
  const totalShops = Math.max(1, shops.value.length)
  return packages.value.map((pkg) => {
    const shopCount = shops.value.filter((s) => Number(s.package_id) === Number(pkg.id)).length
    const pkgOrders = approvedOrders.value.filter((o) => Number(o.package_id) === Number(pkg.id))
    const netRevenue = pkgOrders.reduce((sum, o) => sum + calcOrderNet(o).net, 0)
    return {
      ...pkg,
      shopCount,
      percent: Math.round((shopCount / totalShops) * 100),
      paidCount: pkgOrders.length,
      netRevenue,
    }
  })
})

const recentOrdersWithCalc = computed(() =>
  orders.value.slice(0, 10).map((ord) => ({
    ...ord,
    calc: calcOrderNet(ord),
  }))
)

const formatMoney = (val: number) =>
  Number(val || 0).toLocaleString('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

const compactMoney = (val: number) => {
  if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`
  if (val >= 1000) return `${(val / 1000).toFixed(1)}k`
  return Number(val || 0).toLocaleString('th-TH', { maximumFractionDigits: 0 })
}

const formatThaiDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('th-TH', {
    year: '2-digit',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>