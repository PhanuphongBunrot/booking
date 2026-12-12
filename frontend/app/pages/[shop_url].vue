<template>
  <div class="shop-page-bg">
    <!-- Loading State -->
    <div v-if="pending" style="min-height: 100dvh; display: flex; align-items: center; justify-content: center;">
      <div class="animate-spin w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full"></div>
    </div>

    <!-- ไม่พบร้านค้า -->
    <div v-else-if="error || !shop" style="min-height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; text-align: center;">
      <div style="width: 64px; height: 64px; border-radius: 16px; background-color: #e2e8f0; color: #64748b; display: flex; align-items: center; justify-content: center; margin-bottom: 16px; font-size: 24px; font-weight: 700;">
        ?
      </div>
      <h1 style="font-size: 20px; font-weight: 700; color: #1e293b; margin: 0;">ไม่พบร้านค้าที่คุณค้นหา</h1>
      <p style="font-size: 14px; color: #64748b; margin-top: 4px;">ลิงก์อาจไม่ถูกต้อง หรือร้านค้านี้ปิดให้บริการชั่วคราว</p>
    </div>

    <!-- Container หลัก (เต็มจอบนมือถือ/LINE LIFF และอยู่กึ่งกลางบนคอมพิวเตอร์) -->
    <div v-else class="shop-container">
      <div class="shop-card">
        
        <!-- 1. Banner ปกหน้าร้าน (ชิดขอบบนสุดของจอ) -->
        <div class="shop-banner">
          <img
            v-if="shop.banner_url"
            :src="shop.banner_url"
            alt="Shop Banner"
            style="width: 100%; height: 100%; object-fit: cover; object-position: center; display: block;"
          />
          <div
            v-else
            :style="{ backgroundColor: shop.theme_color || '#059669' }"
            style="width: 100%; height: 100%; opacity: 0.92;"
          ></div>
        </div>

        <!-- 2. ส่วนหัวข้อมูลร้าน -->
        <div style="padding: 0 20px 32px 20px; margin-top: -44px; position: relative; flex: 1; display: flex; flex-direction: column;">
          <!-- แถวโลโก้ + ป้ายประเภทบริการ -->
          <div style="display: flex; align-items: flex-end; justify-content: space-between; gap: 12px;">
            <div
              style="width: 88px; height: 88px; border-radius: 20px; overflow: hidden; border: 4px solid #ffffff; box-shadow: 0 4px 12px rgba(0,0,0,0.12); background-color: #ffffff; flex-shrink: 0;"
            >
              <img
                :src="shop.logo_url || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(shop.name)"
                alt="Shop Logo"
                style="width: 80px; height: 80px; object-fit: cover; display: block;"
              />
            </div>

            <span
              :style="{
                color: shop.theme_color || '#059669',
                borderColor: (shop.theme_color || '#059669') + '40',
              }"
              style="padding: 5px 12px; border-radius: 9999px; font-size: 12px; font-weight: 600; background-color: #f8fafc; border: 1px solid #cbd5e1; margin-bottom: 4px; white-space: nowrap;"
            >
              {{ shop.service_type }}
            </span>
          </div>

          <!-- ชื่อร้านและคำอธิบาย -->
          <div style="margin-top: 14px;">
            <h1 style="font-size: 22px; font-weight: 700; color: #1e293b; margin: 0; line-height: 1.3;">
              {{ shop.name }}
            </h1>
            <p v-if="shop.description" style="font-size: 14px; color: #64748b; margin-top: 6px; line-height: 1.5;">
              {{ shop.description }}
            </p>
          </div>

          <!-- เวลาเปิด-ปิด เบอร์โทร และ LINE -->
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 14px; font-size: 12px;">
            <div style="display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 9999px; background-color: #ecfdf5; color: #047857; font-weight: 600;">
              <span style="width: 7px; height: 7px; border-radius: 9999px; background-color: #10b981;"></span>
              <span>เปิด {{ shop.open_time }} - {{ shop.close_time }} น.</span>
            </div>

            <a
              v-if="shop.phone"
              :href="`tel:${shop.phone}`"
              style="display: inline-flex; align-items: center; padding: 5px 12px; border-radius: 9999px; background-color: #f1f5f9; color: #334155; font-weight: 500; text-decoration: none;"
            >
              โทร {{ shop.phone }}
            </a>

            <span
              v-if="shop.line_id"
              style="display: inline-flex; align-items: center; padding: 5px 12px; border-radius: 9999px; background-color: #f1f5f9; color: #334155; font-weight: 500;"
            >
              LINE: {{ shop.line_id }}
            </span>
          </div>

          <!-- แถบประกาศพิเศษ -->
          <div
            v-if="shop.announcement"
            style="margin-top: 16px; padding: 12px 14px; border-radius: 14px; background-color: #fffbeb; border: 1px solid #fde68a; color: #92400e; font-size: 13px; line-height: 1.5; display: flex; align-items: flex-start; gap: 8px;"
          >
            <span style="font-size: 15px; line-height: 1.3;">📢</span>
            <div><strong>ประกาศ:</strong> {{ shop.announcement }}</div>
          </div>
          
          <!-- ปุ่มเมนูหลักสำหรับลูกค้า -->
          <div style="margin-top: 24px; padding-top: 18px; border-top: 1px solid #f1f5f9; display: flex; flex-direction: column; gap: 10px;">
            <button
              @click="alertBooking"
              :style="{ backgroundColor: shop.theme_color || '#059669' }"
              style="width: 100%; padding: 14px 16px; border-radius: 14px; color: #ffffff; font-weight: 600; font-size: 15px; border: none; box-shadow: 0 4px 12px rgba(0,0,0,0.12); cursor: pointer;"
            >
              จองคิวใช้บริการ
            </button>

            <button
              @click="alertQueueStatus"
              style="width: 100%; padding: 13px 16px; border-radius: 14px; background-color: #ffffff; border: 1px solid #e2e8f0; color: #334155; font-weight: 600; font-size: 14px; cursor: pointer;"
            >
              ตรวจสอบสถานะคิวของฉัน / สะสมแต้ม
            </button>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const shopUrl = route.params.shop_url as string

const { data: shop, pending, error } = await useFetch<any>(`${apiBase}/public/shops/${shopUrl}`)

const alertBooking = () => {
  alert(`ระบบจองคิวของร้าน "${shop.value?.name}" กำลังเชื่อมต่อในขั้นตอนถัดไปครับ`)
}

const alertQueueStatus = () => {
  alert('ระบบเช็กสถานะคิวและบัตรสะสมแต้มกำลังเชื่อมต่อในขั้นตอนถัดไปครับ')
}
</script>

<style scoped>
/* ค่าเริ่มต้นสำหรับมือถือ & LINE LIFF: เต็มจอ 100% ชิดขอบทุกด้าน */
.shop-page-bg {
  background-color: #ffffff;
  min-height: 100dvh;
}

.shop-container {
  width: 100%;
  margin: 0 auto;
}

.shop-card {
  background-color: #ffffff;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
}

.shop-banner {
  width: 100%;
  height: 190px;
  background-color: #e2e8f0;
  overflow: hidden;
}

/* เมื่อเปิดบนแท็บเล็ตหรือคอมพิวเตอร์ (กว้าง >= 640px) ให้แสดงเป็นการ์ดกึ่งกลางจอ */
@media (min-width: 640px) {
  .shop-page-bg {
    background-color: #f1f5f9;
    padding: 32px 16px;
  }

  .shop-container {
    max-width: 520px;
  }

  .shop-card {
    min-height: auto;
    border-radius: 24px;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.08);
    border: 1px solid #e2e8f0;
    overflow: hidden;
  }

  .shop-banner {
    height: 200px;
  }
}
</style>