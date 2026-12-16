<template>
  <div class="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
    <!-- ส่วนหัวหน้า -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-slate-800">ตรวจสอบ & ยืนยันรับของแถมหน้าร้าน</h1>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">
          แสดงเฉพาะรายการแลกของแถม / ของรางวัลที่ลูกค้าต้องยื่นบัตร E-Voucher รับที่หน้าร้าน (ส่วนบริการฟรีและส่วนลดระบบตัดสิทธิ์อัตโนมัติตอนจองคิว)
        </p>
      </div>

      <button
        @click="fetchRedemptions(true)"
        class="self-start sm:self-auto px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold shadow-2xs cursor-pointer flex items-center gap-2"
      >
        <span>รีเฟรชรายการล่าสุด</span>
      </button>
    </div>

    <!-- ช่องค้นหาด่วน + ตัวกรองสถานะ -->
    <div class="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row gap-3 justify-between">
      <div class="relative flex-1">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="ค้นหาด้วยรหัส #RED-0042, ชื่อลูกค้า, เบอร์โทร หรือชื่อของแถม..."
          class="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-emerald-500"
        />
      </div>

      <div class="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl shrink-0">
        <button
          @click="filterStatus = 'pending'"
          :class="filterStatus === 'pending' ? 'bg-white text-amber-700 shadow-2xs' : 'text-slate-600 hover:text-slate-800'"
          class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
        >
          รอรับของหน้าร้าน ({{ pendingCount }})
        </button>
        <button
          @click="filterStatus = 'used'"
          :class="filterStatus === 'used' ? 'bg-white text-emerald-700 shadow-2xs' : 'text-slate-600 hover:text-slate-800'"
          class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
        >
          รับของแล้ว ({{ usedCount }})
        </button>
        <button
          @click="filterStatus = 'all'"
          :class="filterStatus === 'all' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-600 hover:text-slate-800'"
          class="px-3.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
        >
          ทั้งหมด ({{ giftRedemptions.length }})
        </button>
      </div>
    </div>

    <!-- Loading (แสดงเฉพาะตอนโหลดครั้งแรกเท่านั้น) -->
    <div v-if="loading && !redemptions.length" class="text-center py-12 text-slate-400 text-sm">
      กำลังโหลดรายการแลกของแถมหน้าร้าน...
    </div>

    <!-- รายการคูปอง E-Voucher เฉพาะของแถมหน้าร้าน -->
    <div v-else-if="filteredList.length" class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div
        v-for="item in filteredList"
        :key="item.id"
        :class="item.is_used ? 'bg-slate-50/70 border-slate-200/80' : 'bg-white border-amber-300 shadow-sm'"
        class="rounded-2xl p-5 border flex flex-col justify-between gap-4 transition"
      >
        <div class="space-y-3">
          <!-- แถวบน: รหัสอ้างอิง + ป้ายสถานะ -->
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="font-mono text-sm font-extrabold px-3 py-1 rounded-lg bg-slate-900 text-white">
                #RED-{{ String(item.id).padStart(4, '0') }}
              </span>
              <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                ของแถมหน้าร้าน
              </span>
            </div>

            <span
              v-if="!item.is_used"
              class="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200"
            >
              รอพนักงานมอบของ
            </span>
            <span
              v-else
              class="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800"
            >
              รับของเรียบร้อยแล้ว
            </span>
          </div>

          <!-- ชื่อของแถม / โปรโมชั่น -->
          <div>
            <h3 class="text-base font-bold text-slate-800">
              {{ item.promotion?.name || item.note?.replace('แลกโปรโมชั่น: ', '') }}
            </h3>
            <p class="text-xs text-amber-700 font-semibold mt-0.5">
              ใช้แต้มแลก: {{ Number(item.points).toLocaleString() }} แต้ม
            </p>
          </div>

          <!-- ข้อมูลลูกค้าและเวลา -->
          <div class="bg-slate-50 rounded-xl p-3 border border-slate-200/60 space-y-1.5 text-xs">
            <div class="flex justify-between">
              <span class="text-slate-500">ลูกค้า:</span>
              <span class="font-bold text-slate-800">
                {{ item.customer?.first_name }} ({{ item.customer?.phone }})
              </span>
            </div>
            <div class="flex justify-between">
              <span class="text-slate-500">เวลาที่ลูกค้ากดแลก:</span>
              <span class="font-medium text-slate-700">{{ formatDateTime(item.created_at) }}</span>
            </div>
            <div v-if="item.is_used && item.used_at" class="flex justify-between text-emerald-700 font-semibold">
              <span>เวลาที่มอบของหน้าร้าน:</span>
              <span>{{ formatDateTime(item.used_at) }}</span>
            </div>
          </div>
        </div>

        <!-- ปุ่มกดยืนยันรับสิทธิ์ -->
        <div>
          <button
            v-if="!item.is_used"
            @click="confirmMarkUsed(item)"
            class="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xs transition cursor-pointer"
          >
            ยืนยันมอบของแถมให้ลูกค้าแล้ว
          </button>
          <div
            v-else
            class="w-full py-2.5 rounded-xl bg-slate-200/70 text-slate-500 text-center text-xs font-semibold"
          >
            ตัดสิทธิ์ออกจากระบบแล้ว (ไม่สามารถรับซ้ำได้)
          </div>
        </div>
      </div>
    </div>

    <!-- กรณีไม่พบรายการ -->
    <div v-else class="bg-white rounded-2xl p-12 text-center border border-slate-200/80 text-slate-400 text-sm">
      ไม่พบรายการแลกของแถมหน้าร้านในหมวดหมู่นี้
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2'

definePageMeta({
  layout: 'admin',
  middleware: 'shop-admin-auth',
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const token = useCookie('shop_admin_token')

const pendingRedemptionBadge = useState<number>('pending_redemption_count', () => 0)
const loading = ref(true)
const redemptions = ref<any[]>([])
const searchQuery = ref('')
const filterStatus = ref<'pending' | 'used' | 'all'>('pending')
let pagePollTimer: ReturnType<typeof setInterval> | null = null

const authHeaders = computed(() => ({
  Authorization: `Bearer ${token.value}`,
}))

// คัดกรองเฉพาะรายการประเภท "ของแถมหน้าร้าน" (ตัดบริการฟรี free_service และส่วนลด discount ออก)
const isFrontDeskGift = (item: any) => {
  const promoType = item?.promotion?.type
  if (promoType === 'free_service' || promoType === 'discount') {
    return false
  }
  return true
}

const giftRedemptions = computed(() => {
  return redemptions.value.filter(isFrontDeskGift)
})

const fetchRedemptions = async (showLoader = false) => {
  if (!token.value) return
  if (showLoader) loading.value = true
  try {
    const data = await $fetch<any[]>(`${apiBase}/admin/redemptions`, {
      headers: authHeaders.value,
    })
    redemptions.value = Array.isArray(data) ? data : []
    // อัปเดตตัวเลขแจ้งเตือนบนเมนูให้แสดงเฉพาะของแถมหน้าร้านที่รอมอบ
    pendingRedemptionBadge.value = giftRedemptions.value.filter((r) => !r.is_used).length
  } catch (err) {
    console.error('Fetch redemptions error:', err)
  } finally {
    loading.value = false
  }
}

const handlePageVisibility = () => {
  if (document.visibilityState === 'visible') {
    fetchRedemptions(false)
  }
}

onMounted(() => {
  fetchRedemptions(true)

  pagePollTimer = setInterval(() => {
    if (document.visibilityState === 'visible') {
      fetchRedemptions(false)
    }
  }, 5000)

  document.addEventListener('visibilitychange', handlePageVisibility)
})

onUnmounted(() => {
  if (pagePollTimer) clearInterval(pagePollTimer)
  document.removeEventListener('visibilitychange', handlePageVisibility)
})

const pendingCount = computed(() => giftRedemptions.value.filter((r) => !r.is_used).length)
const usedCount = computed(() => giftRedemptions.value.filter((r) => r.is_used).length)

const filteredList = computed(() => {
  return giftRedemptions.value
    .filter((item) => {
      if (filterStatus.value === 'pending' && item.is_used) return false
      if (filterStatus.value === 'used' && !item.is_used) return false

      const q = searchQuery.value.trim().toLowerCase()
      if (!q) return true

      const code = `#red-${String(item.id).padStart(4, '0')}`
      const rawId = String(item.id)
      const name = (item.customer?.first_name || '').toLowerCase()
      const phone = (item.customer?.phone || '').toLowerCase()
      const promoName = (item.promotion?.name || item.note || '').toLowerCase()

      return (
        code.includes(q) ||
        rawId === q ||
        name.includes(q) ||
        phone.includes(q) ||
        promoName.includes(q)
      )
    })
    .sort((a, b) => {
      if (filterStatus.value === 'used') {
        const timeA = a.used_at ? new Date(a.used_at).getTime() : 0
        const timeB = b.used_at ? new Date(b.used_at).getTime() : 0
        if (timeB !== timeA) return timeB - timeA
      }
      return Number(b.id) - Number(a.id)
    })
})

const confirmMarkUsed = async (item: any) => {
  const code = `#RED-${String(item.id).padStart(4, '0')}`
  const promoTitle = item.promotion?.name || item.note?.replace('แลกโปรโมชั่น: ', '')

  const confirm = await Swal.fire({
    title: `ยืนยันมอบของแถม ${code}?`,
    html: `
      <div style="font-size: 14px; color: #334155; line-height: 1.6;">
        <p><strong>รายการของแถม:</strong> ${promoTitle}</p>
        <p><strong>ลูกค้า:</strong> ${item.customer?.first_name} (${item.customer?.phone})</p>
        <p style="color: #d97706; font-size: 12px; margin-top: 6px;">เมื่อกดยืนยันแล้ว คูปองใบนี้จะถูกปิดใช้งานทันที</p>
      </div>
    `,
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#059669',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'ยืนยันมอบของแล้ว',
    cancelButtonText: 'ยกเลิก',
  })

  if (!confirm.isConfirmed) return

  try {
    await $fetch(`${apiBase}/admin/redemptions/${item.id}/use`, {
      method: 'PATCH',
      headers: authHeaders.value,
    })

    await fetchRedemptions(false)

    Swal.fire({
      icon: 'success',
      title: 'ยืนยันรับของแถมสำเร็จ!',
      text: `บันทึกการรับสิทธิ์ ${code} เรียบร้อยแล้ว`,
      timer: 1800,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'ทำรายการไม่สำเร็จ',
      text: err?.data?.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล',
    })
  }
}

const formatDateTime = (dateStr: any) => {
  if (!dateStr) return '-'

  const parsed = new Date(dateStr)
  if (Number.isNaN(parsed.getTime())) return String(dateStr)

  // ชดเชย Timezone ให้ตรงกับเวลาไทยจริง (+14 ชั่วโมงจาก UTC string ที่บันทึกไว้)
  const thaiTime = new Date(parsed.getTime() + 14 * 60 * 60 * 1000)

  const thMonths = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
  const day = thaiTime.getUTCDate()
  const month = thMonths[thaiTime.getUTCMonth()]
  const year = thaiTime.getUTCFullYear() + 543
  const hour = String(thaiTime.getUTCHours()).padStart(2, '0')
  const minute = String(thaiTime.getUTCMinutes()).padStart(2, '0')

  return `${day} ${month} ${year} ${hour}:${minute} น.`
}
</script>