<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useShopStore } from '@/stores/shopStore';
import { useAuthStore } from '@/stores/authStore';

import NavigationHeader from '@/components/NavigationHeader.vue';
import BottomNavBar from '@/components/BottomNavBar.vue';
import NotificationModal from '@/components/NotificationModal.vue';

import CreateOrderView from '@/views/CreateOrderView.vue';
import StatsView from '@/views/StatsView.vue';
import SettingsView from '@/views/SettingsView.vue';
import OrdersView from '@/views/OrdersView.vue';
import InventoryView from '@/views/InventoryView.vue';

const shopStore = useShopStore();
const authStore = useAuthStore();

const isNotificationOpen = ref(false);

onMounted(async () => {
  // Initialize Auth & Real-time Stores
  await authStore.initAuth();
  if (!authStore.isAuthenticated) {
    // Auto initiate anonymous session for seamless UX if needed
    await authStore.loginAnonymous();
  }
  await shopStore.initRealtimeStores();
});
</script>

<template>
  <div class="min-h-screen bg-background text-on-surface font-sans selection:bg-black selection:text-white">
    <!-- Header Navigation -->
    <NavigationHeader @open-notifications="isNotificationOpen = true" />

    <!-- Views Switcher -->
    <main class="min-h-[calc(100vh-8rem)]">
      <Transition name="fade" mode="out-in">
        <KeepAlive>
          <component 
            :is="
              shopStore.activeTab === 'create-order' ? CreateOrderView :
              shopStore.activeTab === 'stats' ? StatsView :
              shopStore.activeTab === 'settings' ? SettingsView :
              shopStore.activeTab === 'inventory' ? InventoryView :
              OrdersView
            " 
          />
        </KeepAlive>
      </Transition>
    </main>

    <!-- Bottom Navigation Bar -->
    <BottomNavBar />

    <!-- Notification Drawer -->
    <NotificationModal 
      :isOpen="isNotificationOpen" 
      @close="isNotificationOpen = false" 
    />
  </div>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
