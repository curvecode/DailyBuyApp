<script setup lang="ts">
import { ref } from 'vue';
import { useShopStore } from '@/stores/shopStore';

const shopStore = useShopStore();

const datePeriod = ref('Tháng này');
const selectedDayIndex = ref(6); // Default CN

const periods = ['Hôm nay', 'Tuần này', 'Tháng này', 'Năm nay'];

function toggleCurrency(curr: 'VND' | 'USD') {
  shopStore.setCurrency(curr);
}

function selectDay(index: number) {
  selectedDayIndex.value = index;
}
</script>

<template>
  <div class="pt-20 pb-28 px-6 max-w-xl mx-auto">
    <!-- Currency & Period Controls -->
    <div class="flex items-center justify-between mb-4">
      <!-- Currency Toggle -->
      <div class="flex p-1 bg-surface-container-low rounded-full border border-black/5">
        <button 
          @click="toggleCurrency('VND')"
          class="px-4 py-1 text-xs font-bold rounded-full transition-all cursor-pointer"
          :class="shopStore.currency === 'VND' ? 'bg-primary text-white shadow-xs' : 'text-secondary hover:text-primary'"
        >
          VND
        </button>
        <button 
          @click="toggleCurrency('USD')"
          class="px-4 py-1 text-xs font-bold rounded-full transition-all cursor-pointer"
          :class="shopStore.currency === 'USD' ? 'bg-primary text-white shadow-xs' : 'text-secondary hover:text-primary'"
        >
          USD
        </button>
      </div>

      <!-- Date Filter Dropdown -->
      <div class="relative">
        <button 
          class="flex items-center gap-2 px-4 py-2 bg-surface-container rounded-full hover:bg-surface-container-high transition-colors active:scale-95 text-xs font-bold text-primary cursor-pointer border border-black/5"
        >
          <span class="material-symbols-outlined text-[18px]" data-icon="calendar_month">calendar_month</span>
          <span class="uppercase tracking-wider">{{ datePeriod }}</span>
        </button>
      </div>
    </div>

    <!-- Vertical Metric Cards -->
    <div class="flex flex-col gap-4">
      <!-- Revenue Today -->
      <div class="p-6 bg-surface-container-lowest rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-black/5">
        <div class="flex justify-between items-start mb-2">
          <span class="text-xs font-bold text-secondary uppercase tracking-wider">DOANH THU NGÀY</span>
          <span class="text-green-600 font-bold text-xs bg-green-50 px-2 py-0.5 rounded-full border border-green-200">+12.5%</span>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-bold text-primary tracking-tight">
            {{ shopStore.formatCurrency(shopStore.todayRevenue) }}
          </span>
        </div>

        <!-- Sparkline Bars -->
        <div class="mt-4 h-12 w-full flex items-end gap-1.5 opacity-80">
          <div class="flex-1 bg-primary/20 hover:bg-primary h-1/2 rounded-t-sm transition-all"></div>
          <div class="flex-1 bg-primary/20 hover:bg-primary h-3/4 rounded-t-sm transition-all"></div>
          <div class="flex-1 bg-primary/20 hover:bg-primary h-1/2 rounded-t-sm transition-all"></div>
          <div class="flex-1 bg-primary hover:bg-primary h-full rounded-t-sm transition-all"></div>
          <div class="flex-1 bg-primary/20 hover:bg-primary h-2/3 rounded-t-sm transition-all"></div>
          <div class="flex-1 bg-primary/20 hover:bg-primary h-3/4 rounded-t-sm transition-all"></div>
          <div class="flex-1 bg-primary/20 hover:bg-primary h-1/2 rounded-t-sm transition-all"></div>
        </div>
      </div>

      <!-- Revenue Month -->
      <div class="p-6 bg-primary text-white rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
        <div class="flex justify-between items-start mb-2">
          <span class="text-xs font-bold text-white/60 uppercase tracking-wider">DOANH THU THÁNG</span>
          <span class="text-white/80 font-bold text-xs bg-white/10 px-2.5 py-0.5 rounded-full">Mục tiêu 85%</span>
        </div>
        <div class="flex items-baseline gap-2">
          <span class="text-2xl font-bold text-white tracking-tight">
            {{ shopStore.formatCurrency(shopStore.monthRevenue) }}
          </span>
        </div>
        <div class="mt-4 w-full h-2 bg-white/10 rounded-full overflow-hidden">
          <div class="h-full bg-white w-[85%] rounded-full transition-all duration-1000"></div>
        </div>
      </div>

      <!-- Total Customers Stat Card -->
      <div class="p-6 bg-surface-container-lowest rounded-2xl border border-black/5 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
        <div class="flex justify-between items-center">
          <div>
            <span class="text-xs font-bold text-secondary uppercase block mb-1">KHÁCH HÀNG MỚI</span>
            <div class="flex items-baseline gap-1">
              <span class="text-xl font-bold text-primary">+1,240</span>
              <span class="text-xs text-green-600 font-bold ml-1.5">+18% tháng này</span>
            </div>
          </div>
          <div class="w-12 h-12 rounded-full bg-black/5 flex items-center justify-center">
            <span class="material-symbols-outlined text-primary text-2xl">group</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Section Title: Trend Chart -->
    <div class="mt-8 mb-4 flex items-center justify-between">
      <div>
        <h2 class="text-lg font-bold text-primary">Biểu đồ xu hướng</h2>
        <p class="text-xs text-secondary">Doanh thu tuần này theo từng ngày</p>
      </div>
      <button class="text-primary/40 hover:text-primary transition-opacity p-1">
        <span class="material-symbols-outlined">more_horiz</span>
      </button>
    </div>

    <!-- Main Chart Area -->
    <div class="p-6 bg-white rounded-2xl border border-black/5 shadow-[0_8px_32px_rgba(0,0,0,0.04)] mb-8">
      <!-- Active node detail preview -->
      <div class="mb-4 bg-surface-container-low p-3 rounded-xl flex justify-between items-center">
        <div>
          <span class="text-[10px] text-secondary font-bold uppercase">Ngày selected: {{ shopStore.dailyStats[selectedDayIndex]?.day }}</span>
          <p class="text-sm font-bold text-primary">
            {{ shopStore.formatCurrency(shopStore.dailyStats[selectedDayIndex]?.revenue || 0) }}
          </p>
        </div>
        <span class="text-xs bg-black text-white px-2.5 py-1 rounded-full font-bold">
          {{ shopStore.dailyStats[selectedDayIndex]?.ordersCount }} đơn
        </span>
      </div>

      <div class="h-44 w-full relative flex items-end pb-4">
        <svg class="absolute inset-0 w-full h-full overflow-visible" viewBox="0 0 400 140" preserveAspectRatio="none">
          <path 
            d="M 10 110 Q 60 90, 110 50 T 210 110 T 310 20 T 390 30" 
            fill="none" 
            stroke="black" 
            stroke-width="3" 
            stroke-linecap="round"
          />
          <!-- Clickable nodes -->
          <circle cx="10" cy="110" r="6" :fill="selectedDayIndex === 0 ? 'black' : 'white'" stroke="black" stroke-width="2.5" class="cursor-pointer" @click="selectDay(0)"/>
          <circle cx="73" cy="70" r="6" :fill="selectedDayIndex === 1 ? 'black' : 'white'" stroke="black" stroke-width="2.5" class="cursor-pointer" @click="selectDay(1)"/>
          <circle cx="136" cy="100" r="6" :fill="selectedDayIndex === 2 ? 'black' : 'white'" stroke="black" stroke-width="2.5" class="cursor-pointer" @click="selectDay(2)"/>
          <circle cx="199" cy="50" r="6" :fill="selectedDayIndex === 3 ? 'black' : 'white'" stroke="black" stroke-width="2.5" class="cursor-pointer" @click="selectDay(3)"/>
          <circle cx="262" cy="85" r="6" :fill="selectedDayIndex === 4 ? 'black' : 'white'" stroke="black" stroke-width="2.5" class="cursor-pointer" @click="selectDay(4)"/>
          <circle cx="325" cy="20" r="6" :fill="selectedDayIndex === 5 ? 'black' : 'white'" stroke="black" stroke-width="2.5" class="cursor-pointer" @click="selectDay(5)"/>
          <circle cx="388" cy="30" r="6" :fill="selectedDayIndex === 6 ? 'black' : 'white'" stroke="black" stroke-width="2.5" class="cursor-pointer" @click="selectDay(6)"/>
        </svg>
      </div>

      <div class="flex justify-between px-2 pt-3 border-t border-black/5">
        <button 
          v-for="(st, idx) in shopStore.dailyStats" 
          :key="st.day"
          @click="selectDay(idx)"
          class="text-xs font-bold transition-all px-2 py-1 rounded-full cursor-pointer"
          :class="selectedDayIndex === idx ? 'bg-primary text-white' : 'text-secondary hover:text-primary'"
        >
          {{ st.day }}
        </button>
      </div>
    </div>

    <!-- Section Title: Best Sellers -->
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-lg font-bold text-primary">Sản phẩm bán chạy</h2>
      <button 
        @click="shopStore.activeTab = 'inventory'"
        class="text-xs font-bold text-secondary hover:text-primary uppercase border-b border-black/20 pb-0.5 cursor-pointer"
      >
        Xem tất cả
      </button>
    </div>

    <!-- Product List Cards -->
    <div class="flex flex-col gap-3">
      <div 
        v-for="prod in shopStore.products.slice(0, 3)" 
        :key="prod.id"
        class="flex items-center p-3 bg-white rounded-2xl border border-black/5 active:bg-black/5 transition-all shadow-xs"
      >
        <div class="w-16 h-16 rounded-xl overflow-hidden bg-surface-container-high shrink-0 border border-black/5">
          <img class="w-full h-full object-cover" :src="prod.image" :alt="prod.name" />
        </div>
        <div class="ml-4 flex-1 min-w-0">
          <h3 class="text-base font-bold text-primary truncate">{{ prod.name }}</h3>
          <p class="text-xs text-secondary">Đã bán: {{ prod.soldCount }}</p>
        </div>
        <div class="text-right shrink-0">
          <p class="text-xs font-bold text-primary">{{ shopStore.formatCurrency(prod.price) }}</p>
          <p 
            class="text-[10px] font-bold uppercase mt-0.5"
            :class="prod.growth >= 0 ? 'text-green-600' : 'text-red-600'"
          >
            {{ prod.growth >= 0 ? '+' + prod.growth + '%' : prod.growth + '%' }}
          </p>
        </div>
      </div>
    </div>

    <!-- FAB Quick Add -->
    <button 
      @click="shopStore.activeTab = 'create-order'"
      class="fixed bottom-20 right-6 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-xl active:scale-90 transition-transform z-40 cursor-pointer"
      title="Tạo đơn hàng nhanh"
    >
      <span class="material-symbols-outlined text-[28px]">add</span>
    </button>
  </div>
</template>
