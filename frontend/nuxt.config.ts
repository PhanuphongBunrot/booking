export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:5000'
      //apiBase: 'https://61b5-2407-b1c0-dc0-3585-ec0f-c2fa-98b-d5ba.ngrok-free.app'
    }
  },
  vite: {
    server: {
      allowedHosts: true, // อนุญาตให้เปิดผ่านลิงก์ ngrok ได้ทุกโดเมน
    },
  },
})