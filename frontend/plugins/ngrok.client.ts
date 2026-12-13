// สร้างไฟล์ frontend/plugins/ngrok.client.ts (หรือใส่ใน headers ของ $fetch)
export default defineNuxtPlugin(() => {
  globalThis.$fetch = $fetch.create({
    headers: {
      'ngrok-skip-browser-warning': 'true',
    },
  })
})