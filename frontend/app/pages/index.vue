<template>
  <div class="min-h-screen bg-[#060A17] text-slate-100 font-sans selection:bg-blue-500/30 selection:text-cyan-200 overflow-x-hidden">
    <!-- แสงฟุ้งตกแต่งพื้นหลัง (Cyan → Blue → Violet Ambient Glow) -->
    <div class="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <div class="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[520px] bg-blue-600/20 rounded-full blur-[140px]"></div>
      <div class="absolute top-[28%] -right-40 w-[520px] h-[520px] bg-violet-600/15 rounded-full blur-[130px]"></div>
      <div class="absolute bottom-0 -left-40 w-[600px] h-[600px] bg-cyan-500/12 rounded-full blur-[140px]"></div>
    </div>

    <!-- ========================================================= -->
    <!-- 1. NAVBAR -->
    <!-- ========================================================= -->
    <header class="sticky top-0 z-40 backdrop-blur-xl bg-[#060A17]/75 border-b border-white/[0.06]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        <!-- โลโก้จริง MeQ -->
        <NuxtLink to="/" class="flex items-center gap-3 group shrink-0">
          <div class="w-10 h-10 rounded-xl bg-white p-0.5 shadow-lg shadow-blue-500/25 ring-1 ring-white/20 overflow-hidden shrink-0">
            <img src="/logo_meq.jpeg" alt="MeQ Logo" class="w-full h-full object-cover rounded-[10px]" />
          </div>
          <div class="leading-tight">
            <span class="font-extrabold text-base sm:text-lg tracking-tight text-white">
              Me<span class="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Q</span>
            </span>
            <span class="hidden sm:block text-[10px] text-slate-400 tracking-wider uppercase">Smart Queue & Booking</span>
          </div>
        </NuxtLink>

        <!-- เมนูกลาง -->
        <nav class="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <a href="#features" class="hover:text-cyan-400 transition">ฟีเจอร์เด่น</a>
          <a href="#how-it-works" class="hover:text-cyan-400 transition">วิธีใช้งาน</a>
          <a href="#pricing" class="hover:text-cyan-400 transition">แพ็กเกจราคา</a>
        </nav>

        <!-- ปุ่มขวา -->
        <div class="flex items-center gap-2 sm:gap-3 shrink-0">
          <NuxtLink
            to="/admin/login"
            class="px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-200 hover:text-white border border-white/15 hover:border-white/30 bg-white/[0.03] hover:bg-white/[0.08] transition"
          >
            เข้าสู่ระบบ
          </NuxtLink>
          <a
            :href="lineOaUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="px-3.5 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:from-cyan-400 hover:via-blue-500 hover:to-violet-500 shadow-lg shadow-blue-600/30 transition"
          >
            ทดลองใช้ฟรี
          </a>
        </div>
      </div>
    </header>

    <!-- ========================================================= -->
    <!-- 2. HERO SECTION -->
    <!-- ========================================================= -->
    <section class="relative z-10 pt-14 pb-20 sm:pt-20 sm:pb-28">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          <!-- ข้อความฝั่งซ้าย -->
          <div class="lg:col-span-7 text-center lg:text-left space-y-6">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-semibold">
              <span class="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              <span>ทดลองใช้งานฟรี 30 วัน • ไม่ต้องผูกบัตรเครดิต</span>
            </div>

            <h1 class="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-white leading-[1.18]">
              ยกระดับร้านค้าของคุณด้วย
              <span class="block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400">
                ระบบจองคิวออนไลน์ระดับพรีเมียม
              </span>
            </h1>

            <p class="text-sm sm:text-base lg:text-lg text-slate-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              จัดการคิวออนไลน์และหน้าร้าน (Walk-in) ในที่เดียว ตกแต่งหน้าร้านตามแบรนด์ของคุณเอง
              สร้าง QR Code พร้อมระบบ <strong class="text-slate-200 font-semibold">คูปองส่วนลด, สะสมแต้ม และ LINE LIFF</strong>
              จบปัญหาคิวชนและแชทตกหล่น
            </p>

            <!-- ปุ่ม Call to Action -->
            <div class="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <a
                :href="lineOaUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:from-cyan-400 hover:via-blue-500 hover:to-violet-500 text-white font-bold text-sm sm:text-base shadow-xl shadow-blue-600/30 transition transform hover:-translate-y-0.5"
              >
                <span>เริ่มทดลองใช้ฟรี 30 วัน</span>
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </a>

              <NuxtLink
                to="/admin/login"
                class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-white font-semibold text-sm sm:text-base transition"
              >
                <span>เข้าสู่ระบบจัดการร้านค้า</span>
              </NuxtLink>
            </div>

            <!-- สถิติ/จุดเด่นสั้นๆ -->
            <div class="grid grid-cols-3 gap-4 pt-6 border-t border-white/[0.08] max-w-lg mx-auto lg:mx-0">
              <div>
                <p class="text-xl sm:text-2xl font-extrabold text-white">24 ชม.</p>
                <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">รับจองอัตโนมัติ</p>
              </div>
              <div>
                <p class="text-xl sm:text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">0%</p>
                <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">ไม่หักค่า GP ต่อคิว</p>
              </div>
              <div>
                <p class="text-xl sm:text-2xl font-extrabold text-white">5 นาที</p>
                <p class="text-[11px] sm:text-xs text-slate-400 mt-0.5">ตั้งค่าหน้าร้านเสร็จ</p>
              </div>
            </div>
          </div>

          <!-- Mockup มือถือสุดหรูฝั่งขวา -->
          <div class="lg:col-span-5 flex justify-center">
            <div class="relative w-full max-w-[330px]">
              <!-- แสงหลังมือถือโทน Cyan → Blue → Violet -->
              <div class="absolute -inset-4 bg-gradient-to-tr from-cyan-500/30 via-blue-600/25 to-violet-600/30 rounded-[3rem] blur-2xl opacity-80"></div>

              <!-- กรอบมือถือ -->
              <div class="relative bg-slate-900 rounded-[2.6rem] p-2.5 border border-white/15 shadow-2xl">
                <div class="bg-white rounded-[2.1rem] overflow-hidden text-slate-900">
                  <!-- Banner -->
                  <div class="h-28 bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 relative p-3 flex justify-end items-start">
                    <span class="px-2.5 py-1 rounded-full bg-slate-950/65 backdrop-blur-xs text-white text-[10px] font-bold flex items-center gap-1">
                      <svg class="w-3 h-3 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span>สิทธิพิเศษ</span>
                      <span class="bg-rose-500 text-white px-1.5 rounded-full text-[9px]">3</span>
                    </span>
                  </div>

                  <!-- เนื้อหาหน้าร้านตัวอย่าง -->
                  <div class="px-4 pb-4 -mt-8 relative">
                    <div class="flex items-end justify-between">
                      <div class="w-16 h-16 rounded-2xl bg-white border-[3px] border-white shadow-lg overflow-hidden shrink-0">
                        <img src="/logo_meq.jpeg" alt="MeQ Shop" class="w-full h-full object-cover" />
                      </div>
                      <span class="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200/70">
                        ● เปิด 10:00 - 20:00 น.
                      </span>
                    </div>

                    <div class="mt-2.5">
                      <h3 class="text-base font-extrabold text-slate-900">MeQ Spa & Wellness</h3>
                      <p class="text-[11px] text-slate-500">นวดแผนไทย สปาอโรม่า โดยผู้เชี่ยวชาญ</p>
                    </div>

                    <!-- คูปอง & แลกแต้ม -->
                    <div class="grid grid-cols-2 gap-2 mt-3">
                      <div class="p-2 rounded-xl bg-blue-50 border border-dashed border-blue-400">
                        <p class="text-[10px] font-extrabold text-blue-800">คูปองส่วนลด</p>
                        <p class="text-[9px] text-blue-700">ลดทันที ฿100</p>
                      </div>
                      <div class="p-2 rounded-xl bg-violet-50 border border-violet-300">
                        <p class="text-[10px] font-extrabold text-violet-900">แลกแต้มสะสม</p>
                        <p class="text-[9px] text-violet-700">รับบริการฟรี</p>
                      </div>
                    </div>

                    <!-- บริการ -->
                    <div class="mt-3 space-y-2">
                      <div class="p-2.5 rounded-xl bg-white border border-slate-200 border-l-4 border-l-blue-600 shadow-2xs flex items-center justify-between">
                        <div>
                          <p class="text-[11px] font-extrabold text-slate-800">นวดอโรม่าผ่อนคลาย</p>
                          <p class="text-[9px] text-slate-500">60 นาที • ยอดนิยม</p>
                        </div>
                        <div class="text-right">
                          <p class="text-xs font-black text-blue-600">฿690</p>
                          <span class="inline-block text-[9px] font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-2 py-0.5 rounded-full">จอง ›</span>
                        </div>
                      </div>
                      <div class="p-2.5 rounded-xl bg-white border border-slate-200 border-l-4 border-l-violet-600 shadow-2xs flex items-center justify-between">
                        <div>
                          <p class="text-[11px] font-extrabold text-slate-800">นวดแผนไทยประคบสมุนไพร</p>
                          <p class="text-[9px] text-slate-500">90 นาที</p>
                        </div>
                        <div class="text-right">
                          <p class="text-xs font-black text-violet-600">฿550</p>
                          <span class="inline-block text-[9px] font-bold bg-gradient-to-r from-blue-600 to-violet-600 text-white px-2 py-0.5 rounded-full">จอง ›</span>
                        </div>
                      </div>
                    </div>

                    <!-- ปุ่มจอง -->
                    <div class="mt-3.5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 text-white text-center text-xs font-bold shadow-md shadow-blue-600/25">
                      จองคิวใช้บริการทันที
                    </div>
                  </div>
                </div>
              </div>

              <!-- การ์ดลอยแจ้งเตือนคิวใหม่ -->
              <div class="hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-slate-900/90 backdrop-blur-xl border border-cyan-400/35 shadow-2xl absolute -left-10 bottom-16">
                <div class="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500/25 to-blue-500/25 text-cyan-300 flex items-center justify-center">
                  <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p class="text-[11px] font-bold text-white">คิวใหม่เข้ามาแล้ว!</p>
                  <p class="text-[10px] text-slate-400">คุณสมชาย • 14:30 น.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ========================================================= -->
    <!-- 3. FEATURES SECTION (ใช้ไอคอน SVG เส้นคมพรีเมียม) -->
    <!-- ========================================================= -->
    <section id="features" class="relative z-10 py-20 border-t border-white/[0.06] bg-white/[0.015]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">Features</p>
          <h2 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            ครบทุกเครื่องมือ ที่ร้านบริการยุคใหม่ต้องมี
          </h2>
          <p class="text-sm sm:text-base text-slate-400">
            ออกแบบมาเพื่อร้านนวด สปา คลินิกความงาม ร้านทำผม ร้านทำเล็บ และธุรกิจบริการทุกประเภท
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            v-for="feat in features"
            :key="feat.title"
            class="group p-6 rounded-3xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-blue-400/40 transition duration-300"
          >
            <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-blue-500/20 to-violet-500/20 border border-blue-400/30 flex items-center justify-center text-cyan-300 mb-4 group-hover:scale-110 group-hover:text-white group-hover:from-cyan-500 group-hover:via-blue-600 group-hover:to-violet-600 transition duration-300 shadow-lg shadow-blue-900/20">
              <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" v-html="feat.iconPath"></svg>
            </div>
            <h3 class="text-lg font-bold text-white mb-2">{{ feat.title }}</h3>
            <p class="text-sm text-slate-400 leading-relaxed">{{ feat.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ========================================================= -->
    <!-- 4. HOW IT WORKS -->
    <!-- ========================================================= -->
    <section id="how-it-works" class="relative z-10 py-20 border-t border-white/[0.06]">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">How It Works</p>
          <h2 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            เริ่มต้นใช้งานง่ายๆ ใน 3 ขั้นตอน
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="(step, idx) in steps"
            :key="step.title"
            class="relative p-6 rounded-3xl bg-gradient-to-b from-white/[0.05] to-transparent border border-white/[0.08]"
          >
            <span class="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400/50 via-blue-400/50 to-violet-400/50 block mb-3">
              0{{ idx + 1 }}
            </span>
            <h3 class="text-lg font-bold text-white mb-2">{{ step.title }}</h3>
            <p class="text-sm text-slate-400 leading-relaxed">{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ========================================================= -->
    <!-- 5. PRICING SECTION -->
    <!-- ========================================================= -->
    <section id="pricing" class="relative z-10 py-20 border-t border-white/[0.06] bg-white/[0.015]">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">Pricing</p>
          <h2 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            แพ็กเกจราคาที่คุ้มค่าสำหรับทุกร้าน
          </h2>
          <p class="text-sm sm:text-base text-slate-400">
            เริ่มต้นทดลองใช้ฟรี 30 วัน เลือกแพ็กเกจที่ตรงกับขนาดร้านของคุณได้ทันที
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          <!-- แพ็กเกจ Standard -->
          <div class="p-7 sm:p-8 rounded-3xl bg-white/[0.03] border border-white/10 flex flex-col">
            <h3 class="text-xl font-bold text-white">Standard</h3>
            <p class="text-xs text-slate-400 mt-1">เหมาะสำหรับร้านค้าเริ่มต้นที่ต้องการระบบจองคิวเป็นระเบียบ</p>
            <div class="mt-6 pb-6 border-b border-white/10">
              <span class="text-4xl font-black text-white">฿299</span>
              <span class="text-sm text-slate-400"> / เดือน</span>
            </div>

            <ul class="space-y-3 my-6 text-sm text-slate-300 flex-1">
              <li v-for="item in basicFeatures" :key="item" class="flex items-start gap-2.5">
                <span class="text-cyan-400 font-bold mt-0.5">✓</span>
                <span>{{ item }}</span>
              </li>
            </ul>

            <a
              :href="lineOaUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full py-3 rounded-xl border border-white/20 hover:bg-white/10 text-white text-center text-sm font-bold transition"
            >
              สมัครทดลองใช้ฟรี 30 วัน
            </a>
          </div>

          <!-- แพ็กเกจ Pro (แนะนำ) -->
          <div class="relative p-7 sm:p-8 rounded-3xl bg-gradient-to-b from-blue-600/20 via-slate-900/90 to-violet-900/30 border border-blue-400/50 shadow-2xl shadow-blue-600/15 flex flex-col">
            <span class="absolute -top-3.5 right-6 px-3.5 py-1 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 text-white text-[11px] font-extrabold tracking-wide shadow-lg">
              ยอดนิยม
            </span>

            <h3 class="text-xl font-bold text-white">Pro (ครบวงจร)</h3>
            <p class="text-xs text-cyan-200/80 mt-1">เพิ่มยอดขายและดึงลูกค้าเก่ากลับมาซ้ำด้วยระบบสมาชิก</p>
            <div class="mt-6 pb-6 border-b border-white/10">
              <span class="text-4xl font-black text-white">฿499</span>
              <span class="text-sm text-slate-300"> / เดือน</span>
            </div>

            <ul class="space-y-3 my-6 text-sm text-slate-200 flex-1">
              <li v-for="item in proFeatures" :key="item" class="flex items-start gap-2.5">
                <span class="text-cyan-400 font-bold mt-0.5">✓</span>
                <span>{{ item }}</span>
              </li>
            </ul>

            <a
              :href="lineOaUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:from-cyan-400 hover:via-blue-500 hover:to-violet-500 text-white text-center text-sm font-extrabold shadow-lg shadow-blue-600/30 transition"
            >
              สมัครแพ็กเกจ Pro  (ทดลองใช้ฟรี 30 วัน)
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- ========================================================= -->
    <!-- 6. FINAL CTA -->
    <!-- ========================================================= -->
    <section class="relative z-10 py-20 border-t border-white/[0.06]">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <div class="p-8 sm:p-12 rounded-[2.5rem] bg-gradient-to-br from-cyan-500/15 via-blue-600/20 to-violet-600/25 border border-blue-400/30 space-y-5">
          <h2 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            พร้อมเปลี่ยนระบบคิวร้านของคุณให้เป็นมืออาชีพหรือยัง?
          </h2>
          <p class="text-sm sm:text-base text-slate-300 max-w-xl mx-auto">
            ทัก LINE ทีมงานเพื่อเปิดร้านและทดลองใช้งานฟรี 30 วันได้ทันที ไม่มีข้อผูกมัด
          </p>
          <div class="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              :href="lineOaUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:from-cyan-400 hover:via-blue-500 hover:to-violet-500 text-white font-extrabold text-sm sm:text-base shadow-xl shadow-blue-600/30 transition"
            >
              ทัก LINE สมัครทดลองใช้ฟรี
            </a>
            <NuxtLink
              to="/admin/login"
              class="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm sm:text-base transition"
            >
              เข้าสู่ระบบร้านค้า
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- ========================================================= -->
    <!-- 7. FOOTER -->
    <!-- ========================================================= -->
    <footer class="relative z-10 border-t border-white/[0.06] py-8 text-center text-xs text-slate-500">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p>© {{ new Date().getFullYear() }} <strong class="text-slate-300">MeQ Booking</strong>. All rights reserved.</p>
        <div class="flex flex-wrap items-center justify-center gap-4">
          <button type="button" @click="activeModal = 'refund'" class="hover:text-cyan-400 transition cursor-pointer">
            นโยบายการคืนเงิน
          </button>
          <button type="button" @click="activeModal = 'terms'" class="hover:text-cyan-400 transition cursor-pointer">
            เงื่อนไขการใช้งาน
          </button>
          <a :href="lineOaUrl" target="_blank" rel="noopener noreferrer" class="hover:text-cyan-400 transition">
            ติดต่อเรา (LINE)
          </a>
        </div>
      </div>
    </footer>

    <!-- Modal: นโยบายการคืนเงิน & เงื่อนไขการใช้งาน -->
    <div
      v-if="activeModal"
      @click.self="activeModal = null"
      class="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50"
    >
      <div class="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden max-h-[90dvh] flex flex-col text-slate-700">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <h2 class="text-base font-bold text-slate-800">
            {{ activeModal === 'refund' ? 'นโยบายการยกเลิกและขอคืนเงิน' : 'เงื่อนไขการใช้งานระบบ' }}
          </h2>
          <button type="button" @click="activeModal = null" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">
            &times;
          </button>
        </div>

        <div v-if="activeModal === 'refund'" class="p-5 overflow-y-auto space-y-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <p><strong class="text-slate-800">1. การทดลองใช้ฟรี:</strong> ทดลองใช้งานได้ฟรี 30 วันโดยไม่มีค่าใช้จ่าย</p>
          <p><strong class="text-slate-800">2. การขอคืนเงิน:</strong> เนื่องจากเป็นซอฟต์แวร์ออนไลน์ (SaaS) ที่เปิดสิทธิ์ทันทีหลังชำระเงิน ขอสงวนสิทธิ์ไม่คืนเงินหลังเปิดใช้งานแพ็กเกจแล้ว</p>
          <p><strong class="text-slate-800">3. ข้อยกเว้น:</strong> คืนเงิน 100% เฉพาะกรณีความผิดพลาดทางเทคนิคจากระบบ เช่น ตัดเงินซ้ำซ้อน หรือเปิดใช้งานไม่ได้ภายใน 24 ชม.</p>
          <p><strong class="text-slate-800">4. ติดต่อเรา:</strong> ติดต่อผ่าน LINE OA พร้อมหลักฐานการโอนภายใน 7 วัน</p>
        </div>

        <div v-else class="p-5 overflow-y-auto space-y-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <p><strong class="text-slate-800">1. บัญชีร้านค้า:</strong> ผู้ใช้งานต้องเก็บรักษา Username และ Password เป็นความลับ</p>
          <p><strong class="text-slate-800">2. การให้บริการ:</strong> ห้ามนำระบบไปใช้ในทางที่ผิดกฎหมาย หรือเผยแพร่ข้อมูลที่ไม่เหมาะสม</p>
          <p><strong class="text-slate-800">3. การต่ออายุ:</strong> เมื่อแพ็กเกจหมดอายุ ข้อมูลร้านค้าและคิวลูกค้าจะยังคงถูกเก็บรักษาไว้อย่างปลอดภัย</p>
        </div>

        <div class="px-5 py-3.5 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            type="button"
            @click="activeModal = null"
            class="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-semibold cursor-pointer"
          >
            รับทราบ / ปิด
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({
  title: 'MeQ - Smart Queue & Booking System',
  meta: [
    {
      name: 'description',
      content: 'จัดการคิวออนไลน์และหน้าร้าน (Walk-in) ตกแต่งหน้าร้านเองได้ พร้อม QR Code คูปองส่วนลด สะสมแต้ม และ LINE LIFF ทดลองใช้ฟรี 30 วัน',
    },
  ],
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const lineOaUrl = 'https://lin.ee/5R1s6g2d'

const activeModal = ref<'refund' | 'terms' | null>(null)

// แอบปลุกหลังบ้าน (Render) ตั้งแต่หน้าแรกแบบไม่บล็อกการแสดงผล
onMounted(() => {
  $fetch(`${apiBase}/health`).catch(() => {})
})

const features = [
  {
    iconPath: '<path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />',
    title: 'ตารางคิวรวม Online & Walk-in',
    desc: 'ลูกค้าจองเองผ่านเว็บและร้านค้าเพิ่มคิวหน้าร้านได้ในตารางเดียว ระบบคำนวณเวลาว่างให้อัตโนมัติ ไม่ชนกันแน่นอน',
  },
  {
    iconPath: '<path stroke-linecap="round" stroke-linejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />',
    title: 'ตกแต่งหน้าร้านสไตล์คุณเอง',
    desc: 'อัปโหลดโลโก้ แบนเนอร์แบบลากจัดตำแหน่งได้ เลือกสีธีมร้าน พร้อมหน้าตัวอย่างมือถือแบบเรียลไทม์',
  },
  {
    iconPath: '<path stroke-linecap="round" stroke-linejoin="round" d="M3 3h7v7H3V3zm11 0h7v7h-7V3zM3 14h7v7H3v-7zm11 3h3v4h-3v-4zm4-3h3v3h-3v-3zm0 5h3v2h-3v-2z" />',
    title: 'สร้าง QR Code พร้อมปริ้น',
    desc: 'ดาวน์โหลดไฟล์รูป QR Code (.png) พร้อมชื่อร้านและสีธีม นำไปตั้งหน้าร้านให้ลูกค้าสแกนจองคิวได้ทันที',
  },
  {
    iconPath: '<path stroke-linecap="round" stroke-linejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />',
    title: 'คูปองส่วนลด & โปรโมชั่น',
    desc: 'สร้างโค้ดส่วนลดและโปรโมชั่นแลกแต้มสะสมได้เอง ช่วยดึงลูกค้าใหม่และเปลี่ยนลูกค้าขาจรให้เป็นลูกค้าประจำ',
  },
  {
    iconPath: '<path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />',
    title: 'รองรับ LINE LIFF',
    desc: 'เชื่อมลิงก์จองคิวเข้ากับ LINE OA ของร้าน ให้ลูกค้ากดจอง เช็กสถานะคิว และสะสมแต้มจบในแชทเดียว',
  },
  {
    iconPath: '<path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />',
    title: 'ใช้งานง่าย รองรับทุกหน้าจอ',
    desc: 'ทั้งเจ้าของร้านและลูกค้าใช้งานลื่นไหลบนมือถือ แท็บเล็ต และคอมพิวเตอร์ พร้อมคู่มือสอนใช้งานในหน้าเว็บ',
  },
]

const steps = [
  {
    title: 'สมัครเปิดร้านค้า',
    desc: 'ทัก LINE ทีมงานเพื่อรับบัญชีทดลองใช้งานฟรี 30 วัน พร้อมลิงก์หน้าร้านของคุณทันที',
  },
  {
    title: 'ตกแต่งร้านและเพิ่มบริการ',
    desc: 'อัปโหลดโลโก้ เลือกสีธีม กำหนดเวลาเปิด-ปิด วันหยุด และรายการบริการ/พนักงานของร้าน',
  },
  {
    title: 'แชร์ลิงก์และเริ่มรับคิว',
    desc: 'นำลิงก์ไปแปะหน้า Bio ใน IG / Facebook หรือปริ้น QR Code ตั้งหน้าร้านให้ลูกค้าสแกนจองได้เลย',
  },
]

const basicFeatures = [
  'ระบบจองคิวออนไลน์ & รับคิว Walk-in',
  'จัดการรายการบริการ พนักงาน และวันหยุดร้าน',
  'ตกแต่งหน้าร้าน (โลโก้ แบนเนอร์ สีธีม)',
  'สร้างและดาวน์โหลดรูป QR Code หน้าร้าน',
  'ไม่จำกัดจำนวนคิว และไม่หักค่า GP',
]

const proFeatures = [
  'ทุกฟีเจอร์ในแพ็กเกจ Standard',
  'ระบบสะสมแต้มสมาชิก (Loyalty Points)',
  'ระบบคูปองส่วนลด & โปรโมชั่นแลกของรางวัล',
  'รองรับการใช้งานผ่าน LINE LIFF',

]
</script>