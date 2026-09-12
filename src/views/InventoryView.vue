<script setup lang="ts">
import { ref, computed } from 'vue';
import { useShopStore } from '@/stores/shopStore';
import type { Product } from '@/types';

const shopStore = useShopStore();

const searchQuery = ref('');
const showAddModal = ref(false);

const newName = ref('');
const newPrice = ref(250000);
const newCategory = ref('Gia dụng');
const newStock = ref(100);

const filteredProducts = computed(() => {
  return shopStore.products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

async function handleAddProduct() {
  if (!newName.value.trim()) return;

  await shopStore.addProduct({
    name: newName.value,
    price: newPrice.value,
    soldCount: 0,
    revenue: 0,
    growth: 0,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBnum5rUOkR9XBukx7H0jF3Qv2qq8VYnSUTlBwj80SuRo2216OmZdpD_Z6sGB9x_kbWOtJkzFB-Ql9fco6Nc3dQMhd0x5VlHIiS9HjmyKdBlJPfUDnFNff3uosXeh0NCdzbDBuJj78-U0LeBXFcqA-ShnW1WwEfg3zsdzq9kurIKzk8pY43rgRKw-GtuqDs_1aogE0h5_7naUPwh7W9kNZijPEwLbNC1vu5aGLJgNJ_cbC-Y9XxNHTGgQ8d-WAqn3BF_ZoSftiElJQ',
    category: newCategory.value,
    stock: newStock.value
  });

  newName.value = '';
  newPrice.value = 250000;
  showAddModal.value = false;
}

function handleDeleteProduct(id: string) {
  if (confirm('Bạn có chắc muốn xóa sản phẩm này khỏi kho?')) {
    shopStore.deleteProduct(id);
  }
}
</script>

<template>
  <div class="pt-20 pb-28 px-6 max-w-xl mx-auto">
    <!-- Search & Add Bar -->
    <div class="flex items-center gap-3 mb-6">
      <div class="relative flex-1">
        <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary">search</span>
        <input 
          v-model="searchQuery"
          type="text"
          placeholder="Tìm sản phẩm trong kho..."
          class="w-full h-12 pl-12 pr-4 bg-white border border-black/5 rounded-full text-sm font-medium text-primary shadow-xs outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <button 
        @click="showAddModal = true"
        class="h-12 px-5 bg-primary text-white text-xs font-bold rounded-full flex items-center gap-1 shrink-0 active:scale-95 transition-transform cursor-pointer shadow-xs"
      >
        <span class="material-symbols-outlined text-sm">add</span>
        Thêm món
      </button>
    </div>

    <!-- Inventory Cards -->
    <div class="grid grid-cols-1 gap-4">
      <div 
        v-for="prod in filteredProducts" 
        :key="prod.id"
        class="bg-white p-4 rounded-2xl border border-black/5 shadow-[0_8px_32px_rgba(0,0,0,0.04)] flex items-center gap-4"
      >
        <div class="w-20 h-20 rounded-xl overflow-hidden bg-surface-container-high shrink-0 border border-black/5">
          <img :src="prod.image" :alt="prod.name" class="w-full h-full object-cover" />
        </div>

        <div class="flex-1 min-w-0">
          <span class="text-[10px] font-bold text-secondary uppercase bg-black/5 px-2 py-0.5 rounded-full">
            {{ prod.category }}
          </span>
          <h3 class="font-bold text-primary text-base truncate mt-1">{{ prod.name }}</h3>
          <p class="text-sm font-bold text-primary mt-0.5">{{ shopStore.formatCurrency(prod.price) }}</p>

          <div class="flex items-center gap-3 mt-2 text-xs">
            <span class="text-secondary">Còn lại: <strong class="text-primary font-bold">{{ prod.stock }}</strong></span>
            <span class="text-secondary">Đã bán: <strong class="text-primary font-bold">{{ prod.soldCount }}</strong></span>
          </div>
        </div>

        <button 
          @click="handleDeleteProduct(prod.id)"
          class="p-2 text-secondary hover:text-red-600 rounded-full hover:bg-red-50"
          title="Xóa"
        >
          <span class="material-symbols-outlined text-sm">delete</span>
        </button>
      </div>
    </div>

    <!-- Add Product Modal -->
    <Teleport to="body">
      <div 
        v-if="showAddModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
        @click.self="showAddModal = false"
      >
        <div class="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
          <div class="flex justify-between items-center border-b border-black/5 pb-3">
            <h3 class="font-bold text-lg text-primary">Thêm sản phẩm vào kho</h3>
            <button @click="showAddModal = false" class="p-1 hover:bg-black/5 rounded-full">
              <span class="material-symbols-outlined text-secondary">close</span>
            </button>
          </div>

          <div class="space-y-3 text-xs">
            <div>
              <label class="font-bold text-primary block mb-1">Tên sản phẩm</label>
              <input 
                v-model="newName" 
                type="text" 
                placeholder="Nhập tên mặt hàng..."
                class="w-full h-11 px-4 bg-black/5 border-none rounded-full focus:ring-2 focus:ring-primary text-sm font-medium outline-none"
              />
            </div>

            <div>
              <label class="font-bold text-primary block mb-1">Giá thành (VND)</label>
              <input 
                v-model.number="newPrice" 
                type="number" 
                step="50000"
                class="w-full h-11 px-4 bg-black/5 border-none rounded-full focus:ring-2 focus:ring-primary text-sm font-medium outline-none"
              />
            </div>

            <div>
              <label class="font-bold text-primary block mb-1">Danh mục</label>
              <select 
                v-model="newCategory"
                class="w-full h-11 px-4 bg-black/5 border-none rounded-full focus:ring-2 focus:ring-primary text-sm font-medium outline-none"
              >
                <option value="Thực phẩm">Thực phẩm</option>
                <option value="Thiết bị">Thiết bị</option>
                <option value="Gia dụng">Gia dụng</option>
                <option value="Thời trang">Thời trang</option>
              </select>
            </div>

            <div>
              <label class="font-bold text-primary block mb-1">Số lượng trong kho</label>
              <input 
                v-model.number="newStock" 
                type="number" 
                class="w-full h-11 px-4 bg-black/5 border-none rounded-full focus:ring-2 focus:ring-primary text-sm font-medium outline-none"
              />
            </div>
          </div>

          <button 
            @click="handleAddProduct"
            class="w-full py-3 bg-primary text-white font-bold text-sm rounded-full cursor-pointer shadow-xs"
          >
            Lưu sản phẩm
          </button>
        </div>
      </div>
    </Teleport>
  </div>
</template>
