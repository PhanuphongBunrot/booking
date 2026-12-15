<template>
  <div class="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
    <div class="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-md mb-4 animate-pulse">
      <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    </div>
    <p class="font-bold text-slate-800 text-sm">{{ statusText }}</p>
    <p class="text-xs text-slate-400 mt-1">กรุณารอสักครู่...</p>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()
const statusText = ref('กำลังเชื่อมต่อ LINE และเข้าสู่หน้าร้าน...')

onMounted(async () => {
  // อ่านชื่อร้านจาก ?shop=xxx หรือ liff.state (กรณีเปิดจาก Rich Menu / ลิงก์แชร์)
  let shopSlug = (route.query.shop as string) || ''

  if (!shopSlug && typeof route.query['liff.state'] === 'string') {
    const stateStr = decodeURIComponent(route.query['liff.state'])
    const params = new URLSearchParams(stateStr.startsWith('?') ? stateStr : `?${stateStr}`)
    shopSlug = params.get('shop') || stateStr.replace(/^\//, '')
  }

  // รัน LIFF SDK กลาง (ถ้าใส่ liffId ไว้ใน runtimeConfig.public.centralLiffId)
  const centralLiffId = config.public.centralLiffId as string
  if (centralLiffId && typeof window !== 'undefined' && (window as any).liff) {
    try {
      const liff = (window as any).liff
      await liff.init({ liffId: centralLiffId })
      if (!liff.isLoggedIn()) {
        liff.login({ redirectUri: window.location.href })
        return
      }
      const profile = await liff.getProfile()
      // เก็บโปรไฟล์ LINE ไว้ใน sessionStorage ให้หน้าร้านค้าเรียกใช้ได้ทันที
      sessionStorage.setItem('line_profile', JSON.stringify(profile))
    } catch (err) {
      console.warn('LIFF init warning:', err)
    }
  }

  if (shopSlug) {
    navigateTo(`/${shopSlug}`, { replace: true })
  } else {
    statusText.value = 'ไม่พบรหัสร้านค้าในลิงก์นี้'
  }
})
</script>