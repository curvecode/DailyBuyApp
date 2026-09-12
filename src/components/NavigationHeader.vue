<script setup lang="ts">
import { computed } from 'vue';
import { useShopStore } from '@/stores/shopStore';
import { useAuthStore } from '@/stores/authStore';

const shopStore = useShopStore();
const authStore = useAuthStore();

const emits = defineEmits<{
  (e: 'open-notifications'): void;
}>();

const title = computed(() => {
  switch (shopStore.activeTab) {
    case 'create-order': return 'Tạo Đơn Hàng';
    case 'stats': return 'Thống kê';
    case 'orders': return 'Quản Lý Đơn Hàng';
    case 'inventory': return 'Kho Hàng';
    case 'settings': return 'Cài Đặt';
    default: return 'Shop Admin';
  }
});

function handleBack() {
  shopStore.activeTab = 'orders';
}
</script>

<template>
  <header class="fixed top-0 left-0 right-0 h-16 z-50 glass-header border-b border-black/5 flex items-center justify-between px-6 transition-all duration-200">
    <div class="flex items-center gap-3">
      <button 
        v-if="shopStore.activeTab === 'create-order'"
        @click="handleBack"
        class="material-symbols-outlined text-primary cursor-pointer active:scale-95 transition-transform p-1 hover:bg-black/5 rounded-full"
        data-icon="arrow_back"
      >
        arrow_back
      </button>

      <div v-else-if="shopStore.activeTab === 'stats'" class="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shrink-0">
        <span class="material-symbols-outlined text-white text-sm" data-icon="insert_chart">insert_chart</span>
      </div>

      <h1 class="font-bold text-xl text-primary tracking-tight">{{ title }}</h1>
    </div>

    <div class="flex items-center gap-3">
      <!-- Network offline indicator -->
      <div v-if="shopStore.isOffline" class="px-2.5 py-1 bg-amber-100 text-amber-800 text-[10px] font-bold uppercase rounded-full flex items-center gap-1 border border-amber-300">
        <span class="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
        Offline
      </div>

      <!-- Syncing indicator -->
      <div v-else-if="shopStore.isSyncing" class="px-2 py-0.5 bg-black/5 text-primary text-[10px] font-medium rounded-full flex items-center gap-1">
        <span class="material-symbols-outlined text-[12px] animate-spin">sync</span>
        Đồng bộ
      </div>

      <!-- Notification button -->
      <button 
        @click="emits('open-notifications')"
        class="relative w-10 h-10 flex items-center justify-center rounded-full hover:bg-black/5 active:scale-95 transition-all"
        title="Thông báo"
      >
        <span class="material-symbols-outlined text-secondary" data-icon="notifications">notifications</span>
        <span 
          v-if="shopStore.unreadNotificationsCount > 0"
          class="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-600 animate-ping"
        ></span>
        <span 
          v-if="shopStore.unreadNotificationsCount > 0"
          class="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-600"
        ></span>
      </button>

      <!-- Profile Avatar -->
      <button 
        @click="shopStore.activeTab = 'settings'"
        class="w-8 h-8 rounded-full bg-surface-container overflow-hidden border border-black/10 shadow-sm active:scale-95 transition-transform"
      >
        <img 
          class="w-full h-full object-cover" 
          :src="authStore.userAvatar" 
          alt="Shop Admin Profile"
        />
      </button>
    </div>
  </header>
</template>
