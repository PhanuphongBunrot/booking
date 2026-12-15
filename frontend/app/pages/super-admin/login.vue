<template>
  <div class="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 px-4 py-8 sm:px-6 relative overflow-hidden">
    <!-- แสงฟุ้งตกแต่งพื้นหลังโทนน้ำเงิน-คราม -->
    <div class="absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>
    <div class="absolute -bottom-24 -right-24 w-72 h-72 sm:w-96 sm:h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>

    <!-- กล่อง Card รองรับทุกหน้าจอ -->
    <div class="w-full max-w-sm sm:max-w-md bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-6 sm:p-8 relative z-10">
      <!-- โลโก้รูปโล่ (Shield) สำหรับผู้ดูแลระบบสูงสุด -->
      <div class="text-center mb-6 sm:mb-8">
        <div class="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-600/30 mb-3 sm:mb-4">
          <svg width="26" height="26" xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 sm:w-7 sm:h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        </div>
        <div class="inline-block px-2.5 py-0.5 mb-2 text-[11px] font-semibold tracking-wider uppercase text-blue-700 bg-blue-50 rounded-full border border-blue-200/60">
          System Control Panel
        </div>
        <h1 class="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">Super Admin Login</h1>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">ศูนย์ควบคุมร้านค้า บัญชีแอดมิน และระบบจองคิว</p>
      </div>

      <!-- ฟอร์มเข้าสู่ระบบ -->
      <form @submit.prevent="handleLogin" class="space-y-4 sm:space-y-5">
        <!-- แจ้งเตือน Error -->
        <div
          v-if="errorMsg"
          class="flex items-center gap-2.5 p-3 bg-red-50 text-red-600 text-xs sm:text-sm rounded-xl border border-red-200/80"
        >
          <svg width="20" height="20" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
          </svg>
          <span>{{ errorMsg }}</span>
        </div>

        <!-- ช่อง Username -->
        <div>
          <label class="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5">ชื่อผู้ใช้ (Username)</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <svg width="20" height="20" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <input
              v-model="form.username"
              type="text"
              required
              autocomplete="username"
              class="w-full pl-11 pr-4 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              placeholder="superadmin"
            />
          </div>
        </div>

        <!-- ช่อง Password -->
        <div>
          <label class="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5">รหัสผ่าน (Password)</label>
          <div class="relative">
            <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <svg width="20" height="20" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              required
              autocomplete="current-password"
              class="w-full pl-11 pr-11 py-2.5 sm:py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              placeholder="••••••••"
            />
            <!-- ปุ่มเปิด/ปิดการมองเห็นรหัสผ่าน -->
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition cursor-pointer"
              tabindex="-1"
            >
              <svg v-if="!showPassword" width="20" height="20" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <svg v-else width="20" height="20" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
                <path stroke-linecap="round" stroke-linejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            </button>
          </div>
        </div>

        <!-- ปุ่ม Submit -->
        <button
          type="submit"
          :disabled="loading"
          class="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-2.5 sm:py-3 rounded-xl shadow-lg shadow-blue-600/25 transition duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer text-sm sm:text-base"
        >
          <svg v-if="loading" width="20" height="20" class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>{{ loading ? 'กำลังตรวจสอบสิทธิ์...' : 'เข้าสู่ระบบ Super Admin' }}</span>
        </button>
      </form>

      <!-- ลิงก์สลับไปหน้าแอดมินร้านค้า -->
      <div class="mt-6 pt-5 border-t border-slate-100 text-center">
        <NuxtLink
          to="/admin/login"
          class="text-xs text-slate-500 hover:text-blue-600 font-medium transition inline-flex items-center gap-1"
        >
          <span>เป็นเจ้าของร้านค้าใช่ไหม?</span>
          <span class="underline">เข้าสู่ระบบจัดการร้านค้าที่นี่</span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const router = useRouter()

// เก็บ Token ไว้ใน Cookie (อยู่ได้ 1 วัน)
const tokenCookie = useCookie('super_admin_token', { maxAge: 60 * 60 * 24 })

const form = reactive({
  username: '',
  password: '',
})
const loading = ref(false)
const errorMsg = ref('')
const showPassword = ref(false)

const handleLogin = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res: any = await $fetch(`${apiBase}/auth/super-admin/login`, {
      method: 'POST',
      body: form,
    })
    tokenCookie.value = res.access_token
    router.push('/super-admin/dashboard')
  } catch (err: any) {
    errorMsg.value = err?.data?.message || 'เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่'
  } finally {
    loading.value = false
  }
}
</script>