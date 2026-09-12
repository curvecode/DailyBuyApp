<script setup lang="ts">
import { ref, computed } from 'vue';
import { useShopStore } from '@/stores/shopStore';
import type { Order, OrderStatus } from '@/types';

const shopStore = useShopStore();

const searchQuery = ref('');
const statusFilter = ref<string>('Tất cả');
const selectedReceiptOrder = ref<Order | null>(null);

const filteredOrders = computed(() => {
  return shopStore.orders.filter(order => {
    const matchesSearch = 
      order.customerName.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      order.phone.includes(searchQuery.value) ||
      order.id.toLowerCase().includes(searchQuery.value.toLowerCase());

    const matchesStatus = statusFilter.value === 'Tất cả' || order.status === statusFilter.value;

    return matchesSearch && matchesStatus;
  });
});

function formatTime(timestamp: number) {
  const date = new Date(timestamp);
  return date.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
}

function advanceOrderStep(order: Order) {
  if (order.step === 1) {
    shopStore.updateOrderStatus(order.id, 'Chuẩn bị', 2);
  } else if (order.step === 2) {
    shopStore.updateOrderStatus(order.id, 'Hoàn thành', 3);
  }
}

function cancelOrder(orderId: string) {
  shopStore.updateOrderStatus(orderId, 'Đã hủy', 0);
}

function openReceipt(order: Order) {
  selectedReceiptOrder.value = order;
}

function handlePrintReceipt() {
  if (typeof window !== 'undefined') {
    window.print();
  }
}

function getStatusBadgeClass(status: OrderStatus) {
  switch (status) {
    case 'Nhận đơn': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Chuẩn bị': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Hoàn thành': return 'bg-green-100 text-green-800 border-green-200';
    case 'Đã hủy': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}
</script>

<template>
  <div class="pt-20 pb-28 px-6 max-w-xl mx-auto">
    <!-- Header Controls -->
    <div class="space-y-3 mb-6">
      <!-- Search Input -->
      <div class="relative">
        <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary">search</span>
        <input 
          v-model="searchQuery"
          type="text"
          placeholder="Tìm theo tên, SĐT, Mã đơn..."
          class="w-full h-12 pl-12 pr-4 bg-white border border-black/5 rounded-full text-sm font-medium text-primary shadow-xs focus:ring-2 focus:ring-primary focus:bg-white outline-none"
        />
        <button 
          v-if="searchQuery" 
          @click="searchQuery = ''"
          class="absolute right-4 top-1/2 -translate-y-1/2 text-secondary hover:text-primary"
        >
          <span class="material-symbols-outlined text-sm">close</span>
        </button>
      </div>

      <!-- Filter Tabs -->
      <div class="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button 
          v-for="st in ['Tất cả', 'Nhận đơn', 'Chuẩn bị', 'Hoàn thành', 'Đã hủy']" 
          :key="st"
          @click="statusFilter = st"
          class="px-4 py-1.5 text-xs font-bold rounded-full shrink-0 transition-all cursor-pointer border"
          :class="statusFilter === st ? 'bg-primary text-white border-primary shadow-xs' : 'bg-white text-secondary border-black/5 hover:text-primary'"
        >
          {{ st }}
        </button>
      </div>
    </div>

    <!-- Orders List -->
    <div class="space-y-4">
      <div 
        v-for="order in filteredOrders" 
        :key="order.id"
        class="bg-white rounded-2xl p-5 border border-black/5 shadow-[0_8px_32px_rgba(0,0,0,0.04)] transition-all hover:border-black/10"
      >
        <!-- Card Header -->
        <div class="flex justify-between items-start pb-3 border-b border-black/5">
          <div>
            <span class="text-xs font-bold text-secondary uppercase">{{ order.id }}</span>
            <h3 class="text-base font-bold text-primary mt-0.5">{{ order.customerName }}</h3>
            <p class="text-xs text-secondary mt-0.5">{{ order.phone }} • {{ formatTime(order.createdAt) }}</p>
          </div>
          <span 
            class="px-3 py-1 text-xs font-bold rounded-full border"
            :class="getStatusBadgeClass(order.status)"
          >
            {{ order.status }}
          </span>
        </div>

        <!-- Items Summary -->
        <div class="py-3 space-y-1">
          <div 
            v-for="item in order.items" 
            :key="item.id"
            class="flex justify-between text-xs text-secondary font-medium"
          >
            <span>{{ item.quantity }}x {{ item.name }}</span>
            <span class="text-primary font-bold">{{ shopStore.formatCurrency(item.price * item.quantity) }}</span>
          </div>
        </div>

        <!-- Card Footer -->
        <div class="pt-3 border-t border-black/5 flex justify-between items-center">
          <div>
            <span class="text-[10px] text-secondary font-bold uppercase block">Tổng đơn</span>
            <span class="text-lg font-bold text-primary tracking-tight">
              {{ shopStore.formatCurrency(order.totalAmount) }}
            </span>
          </div>

          <!-- Actions -->
          <div class="flex items-center gap-2">
            <button 
              @click="openReceipt(order)"
              class="px-3 py-1.5 text-xs font-bold text-primary bg-black/5 hover:bg-black/10 rounded-full transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span class="material-symbols-outlined text-sm">receipt</span>
              Hóa đơn
            </button>

            <button 
              v-if="order.step < 3 && order.status !== 'Đã hủy'"
              @click="advanceOrderStep(order)"
              class="px-3 py-1.5 text-xs font-bold text-white bg-primary hover:bg-black/90 rounded-full transition-colors flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <span>{{ order.step === 1 ? 'Chuyển Chuẩn Bị' : 'Hoàn Thành' }}</span>
              <span class="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-if="filteredOrders.length === 0" class="text-center py-16 bg-white rounded-2xl border border-black/5 p-8">
        <span class="material-symbols-outlined text-4xl text-secondary/40 mb-2">receipt_long</span>
        <h3 class="font-bold text-primary text-base">Không tìm thấy đơn hàng</h3>
        <p class="text-xs text-secondary mt-1">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
        <button 
          @click="shopStore.activeTab = 'create-order'"
          class="mt-4 px-5 py-2.5 bg-primary text-white text-xs font-bold rounded-full shadow-xs"
        >
          + Tạo đơn hàng mới
        </button>
      </div>
    </div>

    <!-- Receipt Preview Modal -->
    <Teleport to="body">
      <div 
        v-if="selectedReceiptOrder"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        @click.self="selectedReceiptOrder = null"
      >
        <div class="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
          <div class="text-center border-b border-black/10 pb-4">
            <h2 class="font-bold text-xl text-primary">{{ shopStore.settings.shopName }}</h2>
            <p class="text-xs text-secondary mt-1">HÓA ĐƠN BÁN HÀNG</p>
            <p class="text-[10px] text-secondary">Mã: {{ selectedReceiptOrder.id }}</p>
          </div>

          <div class="text-xs space-y-1">
            <p><strong>Khách hàng:</strong> {{ selectedReceiptOrder.customerName }}</p>
            <p><strong>Số điện thoại:</strong> {{ selectedReceiptOrder.phone }}</p>
            <p><strong>Thời gian:</strong> {{ formatTime(selectedReceiptOrder.createdAt) }}</p>
          </div>

          <div class="border-y border-dashed border-black/20 py-3 space-y-2">
            <div 
              v-for="it in selectedReceiptOrder.items" 
              :key="it.id"
              class="flex justify-between text-xs font-medium"
            >
              <span>{{ it.quantity }}x {{ it.name }}</span>
              <span>{{ shopStore.formatCurrency(it.price * it.quantity) }}</span>
            </div>
          </div>

          <div class="flex justify-between items-center pt-2 text-base font-bold text-primary">
            <span>TỔNG CỘNG</span>
            <span>{{ shopStore.formatCurrency(selectedReceiptOrder.totalAmount) }}</span>
          </div>

          <div class="pt-4 flex gap-2">
            <button 
              @click="selectedReceiptOrder = null"
              class="flex-1 py-3 bg-black/5 text-primary text-xs font-bold rounded-full"
            >
              Đóng
            </button>
            <button 
              @click="handlePrintReceipt"
              class="flex-1 py-3 bg-primary text-white text-xs font-bold rounded-full flex items-center justify-center gap-1"
            >
              <span class="material-symbols-outlined text-sm">print</span>
              In hóa đơn
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
