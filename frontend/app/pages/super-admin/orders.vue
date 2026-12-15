<template>
  <div class="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
    <!-- ส่วนหัว + ตัวกรองสถานะ -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-slate-800">ประวัติการชำระเงิน & อนุมัติแพ็คเกจ</h1>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">
          ติดตามยอดชำระค่าแพ็คเกจอัตโนมัติผ่าน Omise (PromptPay QR / บัตรเครดิต) และตรวจสอบรายการแนบสลิป
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200/80 self-start">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          @click="statusFilter = tab.value; fetchOrders()"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
          :class="statusFilter === tab.value
            ? 'bg-indigo-600 text-white shadow-2xs'
            : 'text-slate-600 hover:bg-slate-100'"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- รายการคำขอ -->
    <div v-if="loading" class="text-center py-12 text-slate-400 text-sm">กำลังโหลดรายการชำระเงิน...</div>

    <div v-else-if="orders.length" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <div
        v-for="ord in orders"
        :key="ord.id"
        class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between"
      >
        <div>
          <!-- แถบสถานะด้านบนการ์ด -->
          <div class="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <span class="font-mono text-xs text-slate-400">Order #{{ ord.id }}</span>
            <span
              v-if="ord.status === 'approved'"
              class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700"
            >
              ชำระสำเร็จ / เปิดสิทธิ์แล้ว
            </span>
            <span
              v-else-if="ord.status === 'rejected'"
              class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700"
            >
              ยกเลิก / ปฏิเสธแล้ว
            </span>
            <span
              v-else
              class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-700"
            >
              {{ isOmiseOrder(ord) ? 'รอชำระผ่าน Omise' : 'รอตรวจสอบสลิป' }}
            </span>
          </div>

          <!-- รายละเอียดร้านค้าและแพ็คเกจ -->
          <div class="p-5 space-y-3 text-xs">
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="text-slate-400">ร้านค้า</p>
                <p class="font-bold text-slate-800 text-sm mt-0.5">{{ ord.shop?.name || `Shop #${ord.shop_id}` }}</p>
              </div>
              <span
                v-if="isOmiseOrder(ord)"
                class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/80 shrink-0"
              >
                Omise Auto
              </span>
              <span
                v-else
                class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 shrink-0"
              >
                โอนแนบสลิป
              </span>
            </div>

            <div class="flex items-center justify-between bg-indigo-50/70 border border-indigo-100 rounded-xl p-3">
              <div>
                <p class="text-slate-500">แพ็คเกจที่เลือก</p>
                <p class="font-extrabold text-indigo-700 text-sm">{{ ord.package?.name || '-' }}</p>
              </div>
              <div class="text-right">
                <p class="text-slate-500">ยอดชำระสุทธิ</p>
                <p class="font-extrabold text-slate-900 text-base">฿{{ Number(ord.amount).toLocaleString() }}</p>
              </div>
            </div>

            <p class="text-slate-400">
              เวลาทำรายการ: <span class="text-slate-600 font-medium">{{ formatThaiDateTime(ord.created_at) }}</span>
            </p>

            <!-- กรณีชำระผ่าน Omise -->
            <div v-if="isOmiseOrder(ord)" class="p-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1">
              <p class="text-slate-500 font-semibold">ช่องทางชำระเงิน:</p>
              <p class="text-slate-700 font-medium">ระบบชำระเงินอัตโนมัติ (PromptPay QR / บัตรเครดิต)</p>
              <p v-if="extractChargeId(ord)" class="font-mono text-[11px] text-slate-500 break-all">
                Ref: {{ extractChargeId(ord) }}
              </p>
            </div>

            <!-- กรณีโอนเงินแนบสลิป (คลิกขยายได้) -->
            <div v-else-if="ord.slip_url" class="pt-1">
              <p class="text-slate-500 font-semibold mb-1.5">หลักฐานสลิปการโอนเงิน:</p>
              <div
                @click="previewSlipUrl = ord.slip_url"
                class="relative h-48 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 cursor-zoom-in group"
              >
                <img :src="ord.slip_url" class="w-full h-full object-contain" />
                <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold">
                  คลิกเพื่อดูรูปใหญ่
                </div>
              </div>
            </div>

            <div v-if="ord.status === 'rejected' && ord.admin_note" class="p-2.5 rounded-lg bg-rose-50 text-rose-700">
              เหตุผล: {{ ord.admin_note }}
            </div>
          </div>
        </div>

        <!-- ปุ่มกดอนุมัติ / ปฏิเสธ (แสดงเฉพาะรายการที่ pending) -->
        <div v-if="ord.status === 'pending'" class="p-4 border-t border-slate-100 flex items-center gap-2 bg-slate-50/40">
          <button
            @click="approveOrder(ord)"
            :disabled="processingId === ord.id"
            class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50"
          >
            {{ processingId === ord.id ? 'กำลังดำเนินการ...' : 'อนุมัติ & เปิดสิทธิ์' }}
          </button>
          <button
            @click="rejectOrder(ord)"
            :disabled="processingId === ord.id"
            class="px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            ปฏิเสธ
          </button>
        </div>
      </div>
    </div>

    <div v-else class="bg-white rounded-2xl p-12 text-center border border-slate-200/80 text-slate-400 text-sm">
      ไม่มีรายการชำระเงินในหมวดนี้
    </div>

    <!-- Modal ดูรูปสลิปขนาดใหญ่ -->
    <div
      v-if="previewSlipUrl"
      @click="previewSlipUrl = ''"
      class="fixed inset-0 bg-slate-900/85 backdrop-blur-xs flex items-center justify-center p-4 z-50 cursor-zoom-out"
    >
      <img :src="previewSlipUrl" class="max-h-[90dvh] max-w-full rounded-2xl shadow-2xl object-contain" />
    </div>
  </div>
</template>

<script setup lang="ts">
import Swal from 'sweetalert2'

definePageMeta({
  layout: 'super-admin',
  middleware: 'super-admin-auth',
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const token = useCookie('super_admin_token')
const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }))

const tabs = [
  { label: 'ทั้งหมด', value: '' },
  { label: 'อนุมัติแล้ว', value: 'approved' },
  { label: 'รอตรวจสอบ / รอชำระ', value: 'pending' },
  { label: 'ยกเลิก / ปฏิเสธ', value: 'rejected' },
]

const statusFilter = ref('')
const loading = ref(true)
const orders = ref<any[]>([])
const processingId = ref<number | null>(null)
const previewSlipUrl = ref('')

const isOmiseOrder = (ord: any) => !ord.slip_url

const extractChargeId = (ord: any) => {
  if (typeof ord.admin_note === 'string' && ord.admin_note.startsWith('omise:')) {
    return ord.admin_note.replace('omise:', '')
  }
  return ''
}

const formatThaiDateTime = (dateStr: string) => {
  return new Date(dateStr).toLocaleString('th-TH', {
    year: '2-digit',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const fetchOrders = async () => {
  loading.value = true
  try {
    const query = statusFilter.value ? `?status=${statusFilter.value}` : ''
    orders.value = await $fetch<any[]>(`${apiBase}/super-admin/package-orders${query}`, {
      headers: headers.value,
    })
  } catch {
    orders.value = []
  } finally {
    loading.value = false
  }
}

onMounted(fetchOrders)

const approveOrder = async (ord: any) => {
  const confirm = await Swal.fire({
    title: `อนุมัติแพ็คเกจ "${ord.package?.name}"?`,
    text: `ร้านค้า "${ord.shop?.name}" จะได้รับสิทธิ์แพ็คเกจนี้และต่ออายุทันที`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#059669',
    confirmButtonText: 'ยืนยันอนุมัติ',
    cancelButtonText: 'ยกเลิก',
  })
  if (!confirm.isConfirmed) return

  processingId.value = ord.id
  try {
    await $fetch(`${apiBase}/super-admin/package-orders/${ord.id}/approve`, {
      method: 'PATCH',
      headers: headers.value,
    })
    await fetchOrders()
    Swal.fire({
      icon: 'success',
      title: 'อนุมัติเรียบร้อย!',
      text: 'อัปเดตแพ็คเกจและวันหมดอายุให้ร้านค้าแล้ว',
      timer: 1600,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({ icon: 'error', title: 'อนุมัติไม่สำเร็จ', text: err?.data?.message || 'เกิดข้อผิดพลาด' })
  } finally {
    processingId.value = null
  }
}

const rejectOrder = async (ord: any) => {
  const { value: note, isConfirmed } = await Swal.fire({
    title: 'ปฏิเสธรายการนี้?',
    input: 'text',
    inputLabel: 'ระบุเหตุผล (จะแสดงให้ร้านค้าเห็น)',
    inputPlaceholder: 'เช่น ยอดชำระไม่ถูกต้อง หรือ รายการซ้ำ',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    confirmButtonText: 'ยืนยันปฏิเสธ',
    cancelButtonText: 'ยกเลิก',
  })
  if (!isConfirmed) return

  processingId.value = ord.id
  try {
    await $fetch(`${apiBase}/super-admin/package-orders/${ord.id}/reject`, {
      method: 'PATCH',
      headers: headers.value,
      body: { admin_note: note || 'รายการชำระเงินไม่ถูกต้อง' },
    })
    await fetchOrders()
    Swal.fire({ icon: 'info', title: 'ปฏิเสธรายการแล้ว', timer: 1400, showConfirmButton: false })
  } catch (err: any) {
    Swal.fire({ icon: 'error', title: 'ดำเนินการไม่สำเร็จ', text: err?.data?.message || 'เกิดข้อผิดพลาด' })
  } finally {
    processingId.value = null
  }
}
</script>