<template>
  <div class="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
    <!-- ส่วนหัว + ปุ่มรีเฟรช -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl sm:text-2xl font-bold text-slate-800">Dashboard</h1>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">
          สรุปรายรับค่าแพ็คเกจ จำนวนร้านค้าในแต่ละแพ็คเกจ และรายการชำระเงินล่าสุดของแพลตฟอร์ม
        </p>
      </div>

      <button
        @click="fetchDashboard"
        :disabled="loading"
        class="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs cursor-pointer self-start sm:self-auto disabled:opacity-50"
      >
        {{ loading ? 'กำลังโหลด...' : 'รีเฟรชข้อมูล' }}
      </button>
    </div>

    <div v-if="loading" class="text-center py-16 text-slate-400 text-sm">กำลังประมวลผลข้อมูลภาพรวมระบบ...</div>

    <template v-else>
      <!-- การ์ดสรุปตัวเลขหลัก 4 ใบ -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <p class="text-xs font-semibold text-slate-500">รายรับรวมทั้งหมด (อนุมัติแล้ว)</p>
          <p class="text-2xl font-extrabold text-emerald-600 mt-2">
            ฿{{ totalRevenue.toLocaleString() }}
          </p>
          <p class="text-[11px] text-slate-400 mt-1">จากบิลที่ชำระสำเร็จ {{ approvedOrdersCount }} รายการ</p>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <p class="text-xs font-semibold text-slate-500">รายรับเดือนนี้</p>
          <p class="text-2xl font-extrabold text-indigo-600 mt-2">
            ฿{{ thisMonthRevenue.toLocaleString() }}
          </p>
          <p class="text-[11px] text-slate-400 mt-1">ประจำเดือน {{ currentMonthLabel }}</p>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <p class="text-xs font-semibold text-slate-500">จำนวนร้านค้าทั้งหมด</p>
          <p class="text-2xl font-extrabold text-slate-800 mt-2">
            {{ shops.length.toLocaleString() }} <span class="text-sm font-semibold text-slate-500">ร้าน</span>
          </p>
          <p class="text-[11px] text-emerald-600 font-medium mt-1">
            เปิดใช้งานอยู่ {{ activeShopsCount }} ร้าน
          </p>
        </div>

        <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <p class="text-xs font-semibold text-slate-500">ยอดรอชำระ / รอตรวจสลิป</p>
          <p class="text-2xl font-extrabold text-amber-600 mt-2">
            ฿{{ pendingRevenue.toLocaleString() }}
          </p>
          <p class="text-[11px] text-slate-400 mt-1">ค้างดำเนินการ {{ pendingOrdersCount }} รายการ</p>
        </div>
      </div>

      <!-- แถวกลาง: จำนวนร้านค้าแยกตามแพ็คเกจ + รายรับแยกตามแพ็คเกจ -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- กล่องซ้าย: จำนวนร้านค้าแยกตามแพ็คเกจ -->
        <div class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="font-bold text-slate-800 text-base">จำนวนร้านค้าแยกตามแพ็คเกจ</h2>
            <span class="text-xs text-slate-400">ทั้งหมด {{ packages.length }} แพ็คเกจ</span>
          </div>

          <div class="space-y-4">
            <div v-for="pkg in packageStats" :key="pkg.id" class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-slate-800 text-sm">{{ pkg.name }}</span>
                  <span class="text-slate-400">
                    ({{ Number(pkg.price_monthly) === 0 ? 'ฟรี' : `฿${Number(pkg.price_monthly).toLocaleString()}` }})
                  </span>
                </div>
                <div class="text-right">
                  <span class="font-extrabold text-indigo-700">{{ pkg.shopCount }} ร้าน</span>
                  <span class="text-slate-400 ml-1">({{ pkg.percent }}%)</span>
                </div>
              </div>

              <!-- แถบแสดงสัดส่วน -->
              <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :class="Number(pkg.price_monthly) === 0 ? 'bg-slate-400' : 'bg-indigo-600'"
                  :style="{ width: `${pkg.percent}%` }"
                ></div>
              </div>
            </div>

            <div v-if="unassignedShopsCount > 0" class="pt-2 border-t border-slate-100 flex justify-between text-xs text-slate-500">
              <span>ร้านค้าที่ไม่ได้ผูกแพ็คเกจ (สิทธิ์ไม่จำกัด)</span>
              <span class="font-bold text-slate-700">{{ unassignedShopsCount }} ร้าน</span>
            </div>
          </div>
        </div>

        <!-- กล่องขวา: สรุปรายรับแยกตามแพ็คเกจ -->
        <div class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="font-bold text-slate-800 text-base">สรุปรายรับแยกตามแพ็คเกจ</h2>
            <span class="text-xs text-emerald-600 font-semibold">เฉพาะรายการที่อนุมัติแล้ว</span>
          </div>

          <div class="space-y-3">
            <div
              v-for="pkg in packageStats"
              :key="`rev-${pkg.id}`"
              class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between"
            >
              <div>
                <p class="font-bold text-slate-800 text-sm">{{ pkg.name }}</p>
                <p class="text-[11px] text-slate-500 mt-0.5">
                  ชำระสำเร็จแล้ว {{ pkg.paidCount }} ครั้ง • ร้านใช้งานปัจจุบัน {{ pkg.shopCount }} ร้าน
                </p>
              </div>
              <div class="text-right">
                <p class="font-extrabold text-emerald-600 text-base">
                  ฿{{ pkg.revenue.toLocaleString() }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ตารางรายการชำระค่าแพ็คเกจล่าสุด 10 รายการ -->
      <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 class="font-bold text-slate-800 text-sm">รายการชำระค่าแพ็คเกจล่าสุด</h3>
          <NuxtLink to="/super-admin/package-orders" class="text-xs font-semibold text-indigo-600 hover:underline">
            ดูรายการทั้งหมด &rarr;
          </NuxtLink>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 text-slate-500 border-b border-slate-100">
              <tr>
                <th class="py-3 px-4 font-semibold">วัน-เวลา</th>
                <th class="py-3 px-4 font-semibold">ร้านค้า</th>
                <th class="py-3 px-4 font-semibold">แพ็คเกจ</th>
                <th class="py-3 px-4 font-semibold">ช่องทางชำระเงิน</th>
                <th class="py-3 px-4 font-semibold">ยอดเงิน</th>
                <th class="py-3 px-4 font-semibold">สถานะ</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="ord in recentOrders" :key="ord.id">
                <td class="py-3 px-4 text-slate-600">{{ formatThaiDateTime(ord.created_at) }}</td>
                <td class="py-3 px-4 font-bold text-slate-800">{{ ord.shop?.name || `Shop #${ord.shop_id}` }}</td>
                <td class="py-3 px-4 font-semibold text-indigo-700">{{ ord.package?.name || '-' }}</td>
                <td class="py-3 px-4">
                  <span v-if="!ord.slip_url" class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">Omise Auto</span>
                  <span v-else class="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">โอนแนบสลิป</span>
                </td>
                <td class="py-3 px-4 font-bold text-slate-800">฿{{ Number(ord.amount).toLocaleString() }}</td>
                <td class="py-3 px-4">
                  <span
                    v-if="ord.status === 'approved'"
                    class="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold"
                  >
                    ชำระสำเร็จ
                  </span>
                  <span
                    v-else-if="ord.status === 'rejected'"
                    class="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold"
                  >
                    ยกเลิก / ปฏิเสธ
                  </span>
                  <span
                    v-else
                    class="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold"
                  >
                    รอตรวจสอบ
                  </span>
                </td>
              </tr>
              <tr v-if="!recentOrders.length">
                <td colspan="6" class="py-8 text-center text-slate-400">ยังไม่มีรายการชำระเงินในระบบ</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'super-admin',
  middleware: 'super-admin-auth',
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase || 'http://localhost:5000'
const token = useCookie('super_admin_token')
const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }))

const loading = ref(true)
const packages = ref<any[]>([])
const orders = ref<any[]>([])
const shops = ref<any[]>([])

const fetchDashboard = async () => {
  loading.value = true
  try {
    const [pkgRes, ordRes, shopRes] = await Promise.all([
      $fetch<any[]>(`${apiBase}/super-admin/packages`, { headers: headers.value }).catch(() => []),
      $fetch<any[]>(`${apiBase}/super-admin/package-orders`, { headers: headers.value }).catch(() => []),
      $fetch<any[]>(`${apiBase}/super-admin/shops`, { headers: headers.value }).catch(() => []),
    ])
    packages.value = pkgRes
    orders.value = ordRes
    shops.value = shopRes
  } finally {
    loading.value = false
  }
}

onMounted(fetchDashboard)

const approvedOrders = computed(() => orders.value.filter((o) => o.status === 'approved'))
const approvedOrdersCount = computed(() => approvedOrders.value.length)

const totalRevenue = computed(() =>
  approvedOrders.value.reduce((sum, o) => sum + Number(o.amount || 0), 0)
)

const thisMonthRevenue = computed(() => {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  return approvedOrders.value
    .filter((o) => {
      if (!o.created_at) return false
      const d = new Date(o.created_at)
      return d.getFullYear() === y && d.getMonth() === m
    })
    .reduce((sum, o) => sum + Number(o.amount || 0), 0)
})

const currentMonthLabel = computed(() =>
  new Date().toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })
)

const pendingOrders = computed(() => orders.value.filter((o) => o.status === 'pending'))
const pendingOrdersCount = computed(() => pendingOrders.value.length)
const pendingRevenue = computed(() =>
  pendingOrders.value.reduce((sum, o) => sum + Number(o.amount || 0), 0)
)

const activeShopsCount = computed(() => shops.value.filter((s) => s.is_active !== false).length)

const unassignedShopsCount = computed(() => shops.value.filter((s) => !s.package_id).length)

const packageStats = computed(() => {
  const totalShops = Math.max(1, shops.value.length)
  return packages.value.map((pkg) => {
    const shopCount = shops.value.filter((s) => Number(s.package_id) === Number(pkg.id)).length
    const pkgOrders = approvedOrders.value.filter((o) => Number(o.package_id) === Number(pkg.id))
    const revenue = pkgOrders.reduce((sum, o) => sum + Number(o.amount || 0), 0)
    return {
      ...pkg,
      shopCount,
      percent: Math.round((shopCount / totalShops) * 100),
      paidCount: pkgOrders.length,
      revenue,
    }
  })
})

const recentOrders = computed(() => orders.value.slice(0, 10))

const formatThaiDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('th-TH', {
    year: '2-digit',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>