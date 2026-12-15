export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:5000',
     centralLiffId: process.env.NUXT_PUBLIC_CENTRAL_LIFF_ID || '2013191714-TQdkJayP',
    }
  },
  vite: {
    server: {
      allowedHosts: true, // อนุญาตให้เปิดผ่านลิงก์ ngrok ได้ทุกโดเมน
    },
  },
})