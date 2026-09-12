<script setup lang="ts">
import { ref, computed } from 'vue';
import { useShopStore } from '@/stores/shopStore';
import type { OrderItem } from '@/types';

const shopStore = useShopStore();

const customerName = ref('');
const phone = ref('');
const currentStep = ref(1);

const items = ref<OrderItem[]>([
  {
    id: 'item-1',
    name: 'Premium Coffee Beans',
    quantity: 2,
    price: 250000
  }
]);

const isSubmitting = ref(false);
const showSuccess = ref(false);

const totalAmount = computed(() => {
  return items.value.reduce((sum, item) => sum + (item.price * item.quantity), 0);
});

function addItem() {
  const nextId = 'item-' + (items.value.length + 1);
  // Default to second product in store if available
  const sampleProd = shopStore.products[1] || { name: 'Sản phẩm mới', price: 150000 };
  items.value.push({
    id: nextId,
    name: sampleProd.name,
    quantity: 1,
    price: sampleProd.price
  });
}

function removeItem(index: number) {
  if (items.value.length > 1) {
    items.value.splice(index, 1);
  }
}

function selectPresetProduct(index: number, productName: string) {
  const matched = shopStore.products.find(p => p.name === productName);
  if (matched) {
    items.value[index].name = matched.name;
    items.value[index].price = matched.price;
  } else {
    items.value[index].name = productName;
  }
}

async function handleConfirmOrder() {
  if (isSubmitting.value) return;

  if (!customerName.value.trim()) {
    customerName.value = 'Khách Hàng Mới';
  }
  if (!phone.value.trim()) {
    phone.value = '0901234567';
  }

  isSubmitting.value = true;

  try {
    await shopStore.createOrder({
      customerName: customerName.value,
      phone: phone.value,
      items: items.value,
      totalAmount: totalAmount.value,
      status: 'Nhận đơn',
      step: 1
    });

    showSuccess.value = true;
    setTimeout(() => {
      // Reset form
      customerName.value = '';
      phone.value = '';
      items.value = [{
        id: 'item-1',
        name: 'Premium Coffee Beans',
        quantity: 2,
        price: 250000
      }];
      isSubmitting.value = false;
      showSuccess.value = false;
      // Navigate to orders list
      shopStore.activeTab = 'orders';
    }, 1200);
  } catch (err) {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div class="pt-20 pb-40 px-6 max-w-xl mx-auto">
    <!-- Status Progress Bar -->
    <div class="mb-8 mt-2">
      <div class="flex justify-between relative z-10">
        <!-- Step 1 -->
        <div class="flex flex-col items-center gap-2 group cursor-pointer" @click="currentStep = 1">
          <div 
            class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold relative progress-dot transition-all"
            :class="currentStep >= 1 ? 'bg-primary text-on-primary' : 'bg-surface-container text-secondary'"
          >
            1
          </div>
          <span 
            class="text-[11px] font-bold uppercase tracking-wider transition-colors"
            :class="currentStep >= 1 ? 'text-primary' : 'text-secondary'"
          >
            Nhận đơn
          </span>
        </div>

        <!-- Step 2 -->
        <div class="flex flex-col items-center gap-2 group cursor-pointer" @click="currentStep = 2">
          <div 
            class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold relative progress-dot transition-all"
            :class="currentStep >= 2 ? 'bg-primary text-on-primary' : 'bg-surface-container text-secondary'"
          >
            2
          </div>
          <span 
            class="text-[11px] font-bold uppercase tracking-wider transition-colors"
            :class="currentStep >= 2 ? 'text-primary' : 'text-secondary'"
          >
            Chuẩn bị
          </span>
        </div>

        <!-- Step 3 -->
        <div class="flex flex-col items-center gap-2 group cursor-pointer" @click="currentStep = 3">
          <div 
            class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold relative progress-dot transition-all"
            :class="currentStep >= 3 ? 'bg-primary text-on-primary' : 'bg-surface-container text-secondary'"
          >
            3
          </div>
          <span 
            class="text-[11px] font-bold uppercase tracking-wider transition-colors"
            :class="currentStep >= 3 ? 'text-primary' : 'text-secondary'"
          >
            Hoàn thành
          </span>
        </div>
      </div>
    </div>

    <!-- Form Section -->
    <div class="space-y-6">
      <!-- Order Information Card -->
      <div class="glass-card p-6 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] bg-white/80">
        <h2 class="text-xs font-bold text-secondary mb-4 uppercase tracking-widest">
          THÔNG TIN CƠ BẢN
        </h2>
        <div class="space-y-4">
          <div class="space-y-1.5">
            <label class="text-xs font-bold text-primary/60 ml-2">Tên khách hàng</label>
            <input 
              v-model="customerName"
              type="text"
              placeholder="Nhập tên khách hàng" 
              class="w-full h-12 px-5 bg-black/[0.04] border-none rounded-full focus:ring-2 focus:ring-primary focus:bg-white transition-all text-base text-primary font-medium outline-none"
            />
          </div>

          <div class="space-y-1.5">
            <label class="text-xs font-bold text-primary/60 ml-2">Số điện thoại</label>
            <input 
              v-model="phone"
              type="tel"
              placeholder="09xx xxx xxx" 
              class="w-full h-12 px-5 bg-black/[0.04] border-none rounded-full focus:ring-2 focus:ring-primary focus:bg-white transition-all text-base text-primary font-medium outline-none"
            />
          </div>
        </div>
      </div>

      <!-- Items List Card -->
      <div class="glass-card p-6 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] bg-white/80">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xs font-bold text-secondary uppercase tracking-widest">
            DANH SÁCH MẶT HÀNG
          </h2>
          <button 
            @click="addItem"
            type="button"
            class="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center active:scale-90 transition-transform shadow-xs"
            title="Thêm mặt hàng"
          >
            <span class="material-symbols-outlined text-[20px]">add</span>
          </button>
        </div>

        <!-- Product Suggestions Chips -->
        <div class="mb-4 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <span class="text-[10px] text-secondary font-medium shrink-0 self-center mr-1">Gợi ý:</span>
          <button 
            v-for="p in shopStore.products"
            :key="p.id"
            @click="selectPresetProduct(0, p.name)"
            type="button"
            class="px-2.5 py-1 text-xs bg-black/5 hover:bg-black/10 text-primary rounded-full shrink-0 transition-colors"
          >
            {{ p.name }}
          </button>
        </div>

        <!-- Item Rows -->
        <div 
          v-for="(item, idx) in items" 
          :key="item.id"
          class="pb-4 mb-4 border-b border-black/[0.08] last:border-0 last:pb-0 last:mb-0 relative group"
        >
          <div class="space-y-3">
            <div class="space-y-1">
              <div class="flex justify-between items-center ml-2">
                <label class="text-xs font-bold text-primary/60">Tên mặt hàng #{{ idx + 1 }}</label>
                <button 
                  v-if="items.length > 1"
                  @click="removeItem(idx)"
                  class="text-red-500 hover:text-red-700 text-xs font-medium"
                >
                  Xóa
                </button>
              </div>
              <input 
                v-model="item.name"
                type="text" 
                class="w-full h-12 px-5 bg-black/[0.04] border-none rounded-full focus:ring-2 focus:ring-primary focus:bg-white transition-all text-base text-primary font-medium outline-none"
              />
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1">
                <label class="text-xs font-bold text-primary/60 ml-2">Số lượng</label>
                <input 
                  v-model.number="item.quantity"
                  type="number" 
                  min="1"
                  class="w-full h-12 px-5 bg-black/[0.04] border-none rounded-full focus:ring-2 focus:ring-primary focus:bg-white transition-all text-base text-primary font-medium outline-none"
                />
              </div>

              <div class="space-y-1">
                <label class="text-xs font-bold text-primary/60 ml-2">Giá thành</label>
                <input 
                  v-model.number="item.price"
                  type="number" 
                  step="50000"
                  class="w-full h-12 px-5 bg-black/[0.04] border-none rounded-full focus:ring-2 focus:ring-primary focus:bg-white transition-all text-base text-primary font-medium outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Summary -->
        <div class="mt-4 pt-4 border-t border-black/10">
          <div class="flex justify-between items-center">
            <span class="text-base text-secondary font-medium">Tổng cộng</span>
            <span class="text-xl font-bold text-primary tracking-tight">
              {{ shopStore.formatCurrency(totalAmount) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Sticky Bottom Confirmation Section -->
    <div class="fixed bottom-16 left-0 right-0 p-6 bg-gradient-to-t from-background via-background/95 to-transparent pt-6 z-40 max-w-xl mx-auto">
      <button 
        @click="handleConfirmOrder"
        :disabled="isSubmitting"
        class="w-full h-14 rounded-full font-bold text-lg shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
        :class="showSuccess ? 'bg-emerald-600 text-white' : 'bg-primary text-on-primary hover:bg-black/90'"
      >
        <template v-if="isSubmitting && !showSuccess">
          <span class="material-symbols-outlined animate-spin">progress_activity</span>
          Đang xử lý đơn hàng...
        </template>
        <template v-else-if="showSuccess">
          <span class="material-symbols-outlined">done_all</span>
          Tạo đơn hàng thành công!
        </template>
        <template v-else>
          <span class="material-symbols-outlined">check_circle</span>
          Xác nhận đơn hàng
        </template>
      </button>
    </div>
  </div>
</template>
