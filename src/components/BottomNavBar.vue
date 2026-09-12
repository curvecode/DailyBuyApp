<script setup lang="ts">
import { useShopStore } from '@/stores/shopStore';

const shopStore = useShopStore();

function setTab(tab: 'create-order' | 'stats' | 'orders' | 'inventory' | 'settings') {
  shopStore.activeTab = tab;
}
</script>

<template>
  <nav class="fixed bottom-0 left-0 right-0 h-16 z-50 glass-header bg-white/90 backdrop-blur-xl flex items-center justify-around px-4 border-t border-black/5 shadow-[0_-8px_32px_rgba(0,0,0,0.04)]">
    <!-- Orders Tab -->
    <button 
      @click="setTab('orders')"
      class="flex flex-col items-center gap-1 transition-all active:scale-95"
      :class="shopStore.activeTab === 'orders' ? 'text-primary' : 'text-secondary opacity-60 hover:opacity-100'"
    >
      <div class="relative">
        <span class="material-symbols-outlined text-[24px]" :style="shopStore.activeTab === 'orders' ? 'font-variation-settings: \'FILL\' 1;' : ''">receipt_long</span>
        <div v-if="shopStore.activeTab === 'orders'" class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"></div>
      </div>
      <span class="text-[10px] font-bold uppercase tracking-tighter">Đơn hàng</span>
    </button>

    <!-- Stats Tab -->
    <button 
      @click="setTab('stats')"
      class="flex flex-col items-center gap-1 transition-all active:scale-95"
      :class="shopStore.activeTab === 'stats' ? 'text-primary' : 'text-secondary opacity-60 hover:opacity-100'"
    >
      <div class="relative">
        <span class="material-symbols-outlined text-[24px]" :style="shopStore.activeTab === 'stats' ? 'font-variation-settings: \'FILL\' 1;' : ''">insert_chart</span>
        <div v-if="shopStore.activeTab === 'stats'" class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"></div>
      </div>
      <span class="text-[10px] font-bold uppercase tracking-tighter">Thống kê</span>
    </button>

    <!-- Floating Center Add Button -->
    <div class="relative -top-3">
      <button 
        @click="setTab('create-order')"
        class="w-12 h-12 bg-primary text-on-primary rounded-full flex items-center justify-center shadow-lg active:scale-90 transition-transform"
        :class="shopStore.activeTab === 'create-order' ? 'ring-2 ring-primary ring-offset-2' : ''"
        title="Tạo đơn hàng mới"
      >
        <span class="material-symbols-outlined text-[26px]">add</span>
      </button>
    </div>

    <!-- Items / Inventory Tab -->
    <button 
      @click="setTab('inventory')"
      class="flex flex-col items-center gap-1 transition-all active:scale-95"
      :class="shopStore.activeTab === 'inventory' ? 'text-primary' : 'text-secondary opacity-60 hover:opacity-100'"
    >
      <div class="relative">
        <span class="material-symbols-outlined text-[24px]" :style="shopStore.activeTab === 'inventory' ? 'font-variation-settings: \'FILL\' 1;' : ''">inventory_2</span>
        <div v-if="shopStore.activeTab === 'inventory'" class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"></div>
      </div>
      <span class="text-[10px] font-bold uppercase tracking-tighter">Kho</span>
    </button>

    <!-- Settings Tab -->
    <button 
      @click="setTab('settings')"
      class="flex flex-col items-center gap-1 transition-all active:scale-95"
      :class="shopStore.activeTab === 'settings' ? 'text-primary' : 'text-secondary opacity-60 hover:opacity-100'"
    >
      <div class="relative">
        <span class="material-symbols-outlined text-[24px]" :style="shopStore.activeTab === 'settings' ? 'font-variation-settings: \'FILL\' 1;' : ''">settings</span>
        <div v-if="shopStore.activeTab === 'settings'" class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"></div>
      </div>
      <span class="text-[10px] font-bold uppercase tracking-tighter">Cài đặt</span>
    </button>
  </nav>
</template>
