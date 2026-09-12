<script setup lang="ts">
import { ref } from 'vue';
import { useShopStore } from '@/stores/shopStore';
import { useAuthStore } from '@/stores/authStore';

const shopStore = useShopStore();
const authStore = useAuthStore();

const shopNameInput = ref(shopStore.settings.shopName);
const isSaving = ref(false);
const saveSuccess = ref(false);

const activeModal = ref<'profile' | 'notifications' | 'payment' | 'security' | 'auth' | null>(null);

async function handleSaveChanges() {
  if (isSaving.value) return;
  isSaving.value = true;

  try {
    shopStore.settings.shopName = shopNameInput.value;
    await authStore.updateUserProfileData({ shopName: shopNameInput.value });

    saveSuccess.value = true;
    setTimeout(() => {
      isSaving.value = false;
      saveSuccess.value = false;
    }, 1500);
  } catch (err) {
    isSaving.value = false;
  }
}

function handleLogout() {
  authStore.logout();
}

function handleOpenModal(type: 'profile' | 'notifications' | 'payment' | 'security' | 'auth') {
  activeModal.value = type;
}
</script>

<template>
  <div class="pb-36 pt-20 max-w-xl mx-auto">
    <!-- Brand Identity Section -->
    <section class="px-6 py-6 flex flex-col items-center">
      <div class="relative group">
        <div class="w-24 h-24 rounded-full overflow-hidden border border-black/10 shadow-[0_8px_32px_rgba(0,0,0,0.06)] bg-white flex items-center justify-center">
          <img 
            class="w-full h-full object-cover" 
            :src="shopStore.settings.logoUrl" 
            alt="Shop Logo"
          />
        </div>
        <button 
          @click="handleOpenModal('profile')"
          class="absolute bottom-0 right-0 bg-primary text-on-primary p-2 rounded-full shadow-lg active:scale-90 transition-transform cursor-pointer"
          title="Đổi ảnh đại diện"
        >
          <span class="material-symbols-outlined text-[18px]">photo_camera</span>
        </button>
      </div>

      <div class="mt-6 w-full max-w-sm">
        <label class="text-[11px] font-bold text-secondary block mb-2 px-1 uppercase tracking-wider">
          TÊN CỬA HÀNG
        </label>
        <input 
          v-model="shopNameInput"
          type="text"
          placeholder="Nhập tên shop..."
          class="w-full bg-black/5 border-none rounded-full px-6 py-3 font-medium text-base text-primary focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none"
        />
      </div>
    </section>

    <!-- Menu Settings List -->
    <section class="px-6 space-y-4">
      <div class="bg-surface-container-lowest rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-black/5 overflow-hidden">
        <!-- Profile -->
        <button 
          @click="handleOpenModal('profile')"
          class="w-full flex items-center justify-between p-4 hover:bg-black/5 active:bg-black/5 transition-colors border-b border-black/5 group text-left cursor-pointer"
        >
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center">
              <span class="material-symbols-outlined text-primary">person</span>
            </div>
            <div>
              <p class="text-base font-bold text-primary">Hồ sơ</p>
              <p class="text-xs text-secondary">Thông tin cá nhân & Liên hệ</p>
            </div>
          </div>
          <span class="material-symbols-outlined text-secondary group-hover:translate-x-1 transition-transform">chevron_right</span>
        </button>

        <!-- Notifications -->
        <button 
          @click="handleOpenModal('notifications')"
          class="w-full flex items-center justify-between p-4 hover:bg-black/5 active:bg-black/5 transition-colors border-b border-black/5 group text-left cursor-pointer"
        >
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center">
              <span class="material-symbols-outlined text-primary">notifications_active</span>
            </div>
            <div>
              <p class="text-base font-bold text-primary">Thông báo</p>
              <p class="text-xs text-secondary">Quản lý các loại cảnh báo</p>
            </div>
          </div>
          <span class="material-symbols-outlined text-secondary group-hover:translate-x-1 transition-transform">chevron_right</span>
        </button>

        <!-- Payment -->
        <button 
          @click="handleOpenModal('payment')"
          class="w-full flex items-center justify-between p-4 hover:bg-black/5 active:bg-black/5 transition-colors border-b border-black/5 group text-left cursor-pointer"
        >
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center">
              <span class="material-symbols-outlined text-primary">payments</span>
            </div>
            <div>
              <p class="text-base font-bold text-primary">Thanh toán</p>
              <p class="text-xs text-secondary">Phương thức & Lịch sử rút tiền</p>
            </div>
          </div>
          <span class="material-symbols-outlined text-secondary group-hover:translate-x-1 transition-transform">chevron_right</span>
        </button>

        <!-- Security -->
        <button 
          @click="handleOpenModal('security')"
          class="w-full flex items-center justify-between p-4 hover:bg-black/5 active:bg-black/5 transition-colors group text-left cursor-pointer"
        >
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center">
              <span class="material-symbols-outlined text-primary">security</span>
            </div>
            <div>
              <p class="text-base font-bold text-primary">Bảo mật</p>
              <p class="text-xs text-secondary">Mật khẩu & Xác thực 2 lớp</p>
            </div>
          </div>
          <span class="material-symbols-outlined text-secondary group-hover:translate-x-1 transition-transform">chevron_right</span>
        </button>
      </div>

      <!-- Realtime Database & Offline Cache Info -->
      <div class="bg-surface-container-lowest rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-black/5 p-4 space-y-3">
        <h3 class="text-xs font-bold text-secondary uppercase tracking-wider">Hệ thống & Dữ liệu</h3>
        
        <div class="flex justify-between items-center text-xs">
          <div class="flex items-center gap-2 text-primary font-medium">
            <span class="material-symbols-outlined text-sm text-green-600">cloud_sync</span>
            Firebase Firestore Real-time
          </div>
          <span class="px-2 py-0.5 bg-green-100 text-green-800 rounded-full font-bold">Hoạt động</span>
        </div>

        <div class="flex justify-between items-center text-xs">
          <div class="flex items-center gap-2 text-primary font-medium">
            <span class="material-symbols-outlined text-sm text-blue-600">offline_pin</span>
            Lưu trữ offline (PWA Cache)
          </div>
          <span class="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full font-bold">Đã bật</span>
        </div>

        <div class="flex justify-between items-center text-xs pt-2 border-t border-black/5">
          <span class="text-secondary">Tài khoản hiện tại:</span>
          <span class="font-bold text-primary">{{ authStore.userDisplayName }}</span>
        </div>
      </div>

      <!-- Logout / Auth Button -->
      <div class="bg-surface-container-lowest rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-black/5 overflow-hidden">
        <button 
          v-if="authStore.isAuthenticated"
          @click="handleLogout"
          class="w-full flex items-center justify-between p-4 hover:bg-red-50 active:bg-red-100 transition-colors group text-red-600 cursor-pointer"
        >
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center">
              <span class="material-symbols-outlined text-red-600">logout</span>
            </div>
            <div class="text-left">
              <p class="text-base font-bold">Đăng xuất</p>
            </div>
          </div>
          <span class="material-symbols-outlined text-red-300">chevron_right</span>
        </button>

        <button 
          v-else
          @click="handleOpenModal('auth')"
          class="w-full flex items-center justify-between p-4 hover:bg-black/5 transition-colors group text-primary cursor-pointer"
        >
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center">
              <span class="material-symbols-outlined">login</span>
            </div>
            <div class="text-left">
              <p class="text-base font-bold">Đăng nhập tài khoản</p>
            </div>
          </div>
          <span class="material-symbols-outlined text-secondary">chevron_right</span>
        </button>
      </div>
    </section>

    <!-- Bottom Save Action -->
    <div class="fixed bottom-16 left-0 right-0 p-6 glass-header border-t border-black/5 max-w-xl mx-auto z-40">
      <button 
        @click="handleSaveChanges"
        :disabled="isSaving"
        class="w-full rounded-full py-4 font-bold text-lg shadow-[0_12px_24px_rgba(0,0,0,0.15)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
        :class="saveSuccess ? 'bg-emerald-600 text-white' : 'bg-primary text-on-primary hover:bg-black/90'"
      >
        <template v-if="isSaving && !saveSuccess">
          <span class="material-symbols-outlined animate-spin">refresh</span>
          Đang lưu...
        </template>
        <template v-else-if="saveSuccess">
          <span class="material-symbols-outlined">check_circle</span>
          Đã lưu thay đổi
        </template>
        <template v-else>
          Lưu thay đổi
        </template>
      </button>
    </div>

    <!-- Generic Modal Dialog -->
    <Teleport to="body">
      <div 
        v-if="activeModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        @click.self="activeModal = null"
      >
        <div class="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
          <div class="flex justify-between items-center border-b border-black/5 pb-3">
            <h3 class="font-bold text-lg text-primary capitalize">
              {{ activeModal === 'profile' ? 'Thông tin Hồ sơ' : activeModal === 'notifications' ? 'Cài đặt Thông báo' : activeModal === 'payment' ? 'Phương thức Thanh toán' : activeModal === 'security' ? 'Bảo mật Tài khoản' : 'Đăng nhập' }}
            </h3>
            <button @click="activeModal = null" class="p-1 hover:bg-black/5 rounded-full">
              <span class="material-symbols-outlined text-secondary">close</span>
            </button>
          </div>

          <div class="py-2 text-sm text-secondary space-y-3">
            <p>Hệ thống tự động đồng bộ thời gian thực với Firebase Firestore cho tất cả cấu hình cửa hàng.</p>
            <div class="p-3 bg-surface-container-low rounded-xl text-primary font-medium">
              Chế độ hoạt động: <strong>{{ shopStore.isOffline ? 'Offline Cache Local' : 'Online Sync Active' }}</strong>
            </div>
          </div>

          <button 
            @click="activeModal = null"
            class="w-full py-3 bg-primary text-white font-bold rounded-full text-center"
          >
            Đóng
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
