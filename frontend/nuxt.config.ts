export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  modules: ['@nuxtjs/tailwindcss'],
  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'MeQ Booking',
      link: [
        { rel: 'icon', type: 'image/png', href: '/logo_meq.jpeg' },
      ],
    },
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || 'http://localhost:5000',
      centralLiffId: process.env.NUXT_PUBLIC_CENTRAL_LIFF_ID || '2013191714-TQdkJayP',
      omisePublicKey: process.env.NUXT_PUBLIC_OMISE_PUBLIC_KEY || 'pkey_test_6a0gt24jxtg28h6en8a',
    },
  },
  vite: {
    server: {
      allowedHosts: true,
    },
  },
})