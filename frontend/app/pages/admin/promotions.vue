<template>
  <div class="pb-12">
    <main class="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
      <!-- หัวข้อหน้าและปุ่มเพิ่มโปรโมชั่น -->
      <div class="flex items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-lg sm:text-xl font-bold text-slate-800">จัดการโปรโมชั่นแลกแต้ม</h1>
          <p class="text-xs text-slate-500 mt-0.5">กำหนดของรางวัลหรือสิทธิพิเศษที่ลูกค้าสามารถใช้แต้มสะสมแลกรับได้</p>
        </div>

        <button
          @click="openModal()"
          class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer shrink-0"
        >
          + เพิ่มโปรโมชั่น
        </button>
      </div>

      <!-- รายการโปรโมชั่น -->
      <div v-if="promotions.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="item in promotions"
          :key="item.id"
          class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between gap-4 transition hover:border-emerald-200"
          :class="(!item.is_active || isExpired(item.expired_at)) ? 'opacity-70' : ''"
        >
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-2">
              <h3 class="font-bold text-slate-800 text-base leading-snug">{{ item.name }}</h3>
              <button
                @click="toggleActive(item)"
                class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer shrink-0 transition"
                :class="item.is_active
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-slate-100 text-slate-500 border border-slate-200'"
              >
                {{ item.is_active ? 'เปิดใช้งาน' : 'ปิดใช้งาน' }}
              </button>
            </div>

            <!-- แต้มที่ต้องใช้ & วันหมดอายุ -->
            <div class="grid grid-cols-2 gap-2.5 pt-1">
              <div class="bg-amber-50/80 rounded-xl p-3 border border-amber-100">
                <p class="text-[11px] text-amber-700/80">ใช้แต้มแลก</p>
                <p class="font-bold text-amber-700 text-sm sm:text-base mt-0.5">
                  {{ Number(item.points_required).toLocaleString() }} แต้ม
                </p>
              </div>

              <div
                class="rounded-xl p-3 border"
                :class="isExpired(item.expired_at) ? 'bg-rose-50/80 border-rose-100' : 'bg-slate-50 border-slate-100'"
              >
                <p class="text-[11px]" :class="isExpired(item.expired_at) ? 'text-rose-600' : 'text-slate-400'">
                  {{ isExpired(item.expired_at) ? 'หมดอายุแล้ว' : 'วันหมดอายุ' }}
                </p>
                <p
                  class="font-bold text-xs sm:text-sm mt-1"
                  :class="isExpired(item.expired_at) ? 'text-rose-700' : 'text-slate-700'"
                >
                  {{ formatDate(item.expired_at) }}
                </p>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 text-xs">
            <button
              @click="openModal(item)"
              class="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
            >
              แก้ไข
            </button>
            <button
              @click="deletePromotion(item)"
              class="px-3.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-medium cursor-pointer"
            >
              ลบ
            </button>
          </div>
        </div>
      </div>

      <!-- กรณียังไม่มีโปรโมชั่น -->
      <div
        v-else
        class="bg-white rounded-2xl p-12 text-center text-slate-400 text-sm border border-dashed border-slate-200"
      >
        ยังไม่มีโปรโมชั่นแลกแต้ม กดปุ่ม "+ เพิ่มโปรโมชั่น" ด้านบนเพื่อสร้างสิทธิพิเศษให้ลูกค้า
      </div>
    </main>

    <!-- Modal เพิ่ม/แก้ไขโปรโมชั่น -->
    <div v-if="isModalOpen" class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div class="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <h2 class="text-base font-bold text-slate-800">{{ editingId ? 'แก้ไขโปรโมชั่น' : 'เพิ่มโปรโมชั่นใหม่' }}</h2>
          <button @click="isModalOpen = false" class="text-slate-400 hover:text-slate-600 text-2xl leading-none cursor-pointer">&times;</button>
        </div>

        <form @submit.prevent="savePromotion" class="p-6 space-y-4 text-sm">
          <div>
            <label class="block font-medium text-slate-700 mb-1">ชื่อโปรโมชั่น / ของรางวัล *</label>
            <input
              v-model="form.name"
              required
              placeholder="เช่น แลกฟรี นวดฝ่าเท้า 30 นาที, ส่วนลด 100 บาท"
              class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block font-medium text-slate-700 mb-1">จำนวนแต้มที่ใช้แลก *</label>
              <input
                v-model.number="form.points_required"
                type="number"
                min="1"
                required
                placeholder="100"
                class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label class="block font-medium text-slate-700 mb-1">วันหมดอายุ *</label>
              <input
                v-model="form.expired_at"
                type="date"
                required
                class="w-full border border-slate-200 rounded-xl p-2.5 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label class="block font-medium text-slate-700 mb-1">สถานะการใช้งาน</label>
            <select v-model="form.is_active" class="w-full border border-slate-200 rounded-xl p-2.5 bg-white outline-none focus:border-emerald-500">
              <option :value="true">เปิดใช้งาน (ลูกค้าแลกได้)</option>
              <option :value="false">ปิดใช้งานชั่วคราว</option>
            </select>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" @click="isModalOpen = false" class="px-4 py-2 border border-slate-200 rounded-xl text-slate-700 font-medium cursor-pointer">
              ยกเลิก
            </button>
            <button type="submit" :disabled="saving" class="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold cursor-pointer disabled:opacity-50">
              {{ saving ? 'กำลังบันทึก...' : 'บันทึกโปรโมชั่น' }}
            </button>
          </div>
        </form>
      </div>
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
const headers = computed(() => ({ Authorization: `Bearer ${token.value}` }))

const promotions = ref<any[]>([])
const isModalOpen = ref(false)
const editingId = ref<number | null>(null)
const saving = ref(false)

const form = reactive({
  name: '',
  points_required: 50,
  expired_at: '',
  is_active: true,
})

const loadPromotions = async () => {
  promotions.value = await $fetch<any[]>(`${apiBase}/admin/promotions`, {
    headers: headers.value,
  })
}

onMounted(loadPromotions)

const openModal = (item?: any) => {
  if (item) {
    editingId.value = item.id
    form.name = item.name
    form.points_required = item.points_required
    form.expired_at = item.expired_at
    form.is_active = item.is_active
  } else {
    editingId.value = null
    form.name = ''
    form.points_required = 50
    form.expired_at = ''
    form.is_active = true
  }
  isModalOpen.value = true
}

const savePromotion = async () => {
  saving.value = true
  try {
    if (editingId.value) {
      await $fetch(`${apiBase}/admin/promotions/${editingId.value}`, {
        method: 'PATCH',
        headers: headers.value,
        body: form,
      })
    } else {
      await $fetch(`${apiBase}/admin/promotions`, {
        method: 'POST',
        headers: headers.value,
        body: form,
      })
    }
    isModalOpen.value = false
    await loadPromotions()

    Swal.fire({
      icon: 'success',
      title: editingId.value ? 'แก้ไขโปรโมชั่นเรียบร้อย!' : 'เพิ่มโปรโมชั่นเรียบร้อย!',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'บันทึกไม่สำเร็จ',
      text: err?.data?.message || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล',
      confirmButtonColor: '#059669',
    })
  } finally {
    saving.value = false
  }
}

const toggleActive = async (item: any) => {
  try {
    await $fetch(`${apiBase}/admin/promotions/${item.id}`, {
      method: 'PATCH',
      headers: headers.value,
      body: { is_active: !item.is_active },
    })
    await loadPromotions()

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: !item.is_active ? 'เปิดใช้งานโปรโมชั่นแล้ว' : 'ปิดใช้งานชั่วคราวแล้ว',
      showConfirmButton: false,
      timer: 1800,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'เปลี่ยนสถานะไม่สำเร็จ',
      text: err?.data?.message || 'เกิดข้อผิดพลาด',
      confirmButtonColor: '#059669',
    })
  }
}

const deletePromotion = async (item: any) => {
  const res = await Swal.fire({
    title: 'ยืนยันการลบโปรโมชั่น?',
    text: `ต้องการลบ "${item.name}" ใช่หรือไม่?`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#64748b',
    confirmButtonText: 'ลบโปรโมชั่น',
    cancelButtonText: 'ยกเลิก',
  })

  if (!res.isConfirmed) return

  try {
    await $fetch(`${apiBase}/admin/promotions/${item.id}`, {
      method: 'DELETE',
      headers: headers.value,
    })
    await loadPromotions()

    Swal.fire({
      icon: 'success',
      title: 'ลบโปรโมชั่นเรียบร้อยแล้ว',
      timer: 1500,
      showConfirmButton: false,
    })
  } catch (err: any) {
    Swal.fire({
      icon: 'error',
      title: 'ลบไม่สำเร็จ',
      text: err?.data?.message || 'เกิดข้อผิดพลาด',
      confirmButtonColor: '#059669',
    })
  }
}

const isExpired = (dateStr: string) => {
  if (!dateStr) return false
  const today = new Date().toISOString().split('T')[0]
  return dateStr < today
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
</script>