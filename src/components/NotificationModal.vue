<script setup lang="ts">
import { useShopStore } from '@/stores/shopStore';

const props = defineProps<{
  isOpen: boolean;
}>();

const emits = defineEmits<{
  (e: 'close'): void;
}>();

const shopStore = useShopStore();

function formatTime(timestamp: number) {
  const diff = Date.now() - timestamp;
  if (diff < 60000) return 'Vừa xong';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} phút trước`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} giờ trước`;
  return `${Math.floor(diff / 86400000)} ngày trước`;
}

function handleMarkAllRead() {
  shopStore.markNotificationsAsRead();
}
</script>

<template>
  <Teleport to="body">
    <div 
      v-if="isOpen" 
      class="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs transition-opacity"
      @click.self="emits('close')"
    >
      <div class="w-full max-w-sm bg-background h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <!-- Header -->
        <div class="p-6 border-b border-black/5 flex items-center justify-between bg-white">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-primary">notifications</span>
            <h2 class="font-bold text-lg text-primary">Thông báo</h2>
          </div>
          <button 
            @click="emits('close')"
            class="p-2 hover:bg-black/5 rounded-full text-secondary active:scale-95 transition-transform"
          >
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <!-- Actions -->
        <div class="px-6 py-3 bg-surface-container-low flex justify-between items-center text-xs">
          <span class="text-secondary font-medium">Tất cả thông báo</span>
          <button 
            @click="handleMarkAllRead"
            class="text-primary hover:underline font-bold cursor-pointer"
          >
            Đánh dấu đã đọc
          </button>
        </div>

        <!-- List -->
        <div class="flex-1 overflow-y-auto p-4 space-y-3">
          <div 
            v-for="item in shopStore.notifications" 
            :key="item.id"
            class="p-4 rounded-xl border border-black/5 transition-all bg-white shadow-xs flex gap-3"
            :class="!item.read ? 'border-l-4 border-l-primary bg-black/[0.01]' : 'opacity-80'"
          >
            <div class="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-sm text-primary">
                {{ item.type === 'order' ? 'shopping_bag' : item.type === 'inventory' ? 'warning' : 'info' }}
              </span>
            </div>
            <div class="flex-1">
              <div class="flex justify-between items-start">
                <h3 class="font-bold text-sm text-primary">{{ item.title }}</h3>
                <span class="text-[10px] text-secondary">{{ formatTime(item.timestamp) }}</span>
              </div>
              <p class="text-xs text-secondary mt-1 leading-relaxed">{{ item.message }}</p>
            </div>
          </div>

          <div v-if="shopStore.notifications.length === 0" class="text-center py-12 text-secondary text-sm">
            Chưa có thông báo nào
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
