import { shopStore } from './store';
import { setupPageWithAuth, appUrl, type AuthGuardContext } from './layout';
import type { OrderItem } from '../types';

let currentStep = 1;
let items: OrderItem[] = [
  {
    id: 'item-1',
    name: 'Sản phẩm 01',
    quantity: 1,
    price: 150000
  }
];

let isSubmitting = false;
let currentAuthCtx: AuthGuardContext | null = null;

function renderOrderForm(ctx?: AuthGuardContext) {
  if (ctx) currentAuthCtx = ctx;
  if (!currentAuthCtx) return;

  const appEl = document.getElementById('page-content');
  if (!appEl) return;

  // 1. Scoped shop information from centralized Auth Context
  const userShopId = currentAuthCtx.shopId;
  const userShopName = currentAuthCtx.shopName;

  // 2. Products belonging to THIS user's shop for quick preset suggestions
  const shopProducts = shopStore.products.filter(p => p.shopId === userShopId);

  // If initial item is placeholder and we have products in catalog, use first product
  if (items.length === 1 && items[0].name === 'Sản phẩm 01' && shopProducts.length > 0) {
    items[0].name = shopProducts[0].name;
    items[0].price = shopProducts[0].price;
  }

  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  appEl.innerHTML = `
    <div class="pt-20 pb-40 px-6 max-w-xl mx-auto">
      <!-- Status Progress Bar -->
      <div class="mb-6 mt-2">
        <div class="flex justify-between relative z-10">
          <!-- Step 1 -->
          <div class="flex flex-col items-center gap-2 group cursor-pointer" id="step-btn-1">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold relative progress-dot transition-all ${currentStep >= 1 ? 'bg-primary text-on-primary' : 'bg-surface-container text-secondary'}">
              1
            </div>
            <span class="text-[11px] font-bold uppercase tracking-wider transition-colors ${currentStep >= 1 ? 'text-primary' : 'text-secondary'}">
              Nhận đơn
            </span>
          </div>

          <!-- Step 2 -->
          <div class="flex flex-col items-center gap-2 group cursor-pointer" id="step-btn-2">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold relative progress-dot transition-all ${currentStep >= 2 ? 'bg-primary text-on-primary' : 'bg-surface-container text-secondary'}">
              2
            </div>
            <span class="text-[11px] font-bold uppercase tracking-wider transition-colors ${currentStep >= 2 ? 'text-primary' : 'text-secondary'}">
              Chuẩn bị
            </span>
          </div>

          <!-- Step 3 -->
          <div class="flex flex-col items-center gap-2 group cursor-pointer" id="step-btn-3">
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold relative progress-dot transition-all ${currentStep >= 3 ? 'bg-primary text-on-primary' : 'bg-surface-container text-secondary'}">
              3
            </div>
            <span class="text-[11px] font-bold uppercase tracking-wider transition-colors ${currentStep >= 3 ? 'text-primary' : 'text-secondary'}">
              Hoàn thành
            </span>
          </div>
        </div>
      </div>

      <!-- Form Section -->
      <div class="space-y-5">
        <!-- Shop Context Card (Locked to user's shop) -->
        <div class="p-4 bg-white rounded-2xl shadow-xs border border-black/5 flex items-center justify-between">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
              <span class="material-symbols-outlined text-lg">storefront</span>
            </div>
            <div class="min-w-0">
              <span class="text-[10px] font-bold text-secondary uppercase block">Tạo đơn cho shop</span>
              <h3 class="text-sm font-bold text-primary truncate">${userShopName}</h3>
            </div>
          </div>
          <span class="text-[11px] font-bold text-primary bg-black/5 px-3 py-1 rounded-full border border-black/5">
            ${currentAuthCtx?.shop?.category || 'Cửa hàng'}
          </span>
        </div>

        <!-- Order Information Card -->
        <div class="glass-card p-6 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] bg-white/80 border border-black/5">
          <h2 class="text-xs font-bold text-secondary mb-4 uppercase tracking-widest">
            THÔNG TIN KHÁCH HÀNG
          </h2>
          <div class="space-y-4">
            <div class="space-y-1.5">
              <label class="text-xs font-bold text-primary/60 ml-2">Tên khách hàng</label>
              <input 
                id="input-customer-name"
                type="text"
                placeholder="Nhập tên khách hàng" 
                class="w-full h-12 px-5 bg-black/[0.04] border-none rounded-full focus:ring-2 focus:ring-primary focus:bg-white transition-all text-base text-primary font-medium outline-none"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-xs font-bold text-primary/60 ml-2">Số điện thoại</label>
              <input 
                id="input-phone"
                type="tel"
                placeholder="09xx xxx xxx" 
                class="w-full h-12 px-5 bg-black/[0.04] border-none rounded-full focus:ring-2 focus:ring-primary focus:bg-white transition-all text-base text-primary font-medium outline-none"
              />
            </div>
          </div>
        </div>

        <!-- Items List Card -->
        <div class="glass-card p-6 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] bg-white/80 border border-black/5">
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-xs font-bold text-secondary uppercase tracking-widest">
              DANH SÁCH MẶT HÀNG
            </h2>
            <button 
              id="add-item-btn"
              type="button"
              class="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center active:scale-90 transition-transform shadow-xs cursor-pointer"
              title="Thêm mặt hàng"
            >
              <span class="material-symbols-outlined text-[20px]">add</span>
            </button>
          </div>

          <!-- Product Suggestions Chips (Strictly from user's shop catalog) -->
          ${shopProducts.length > 0 ? `
            <div class="mb-4 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              <span class="text-[10px] text-secondary font-medium shrink-0 self-center mr-1">Kho shop:</span>
              ${shopProducts.map(p => `
                <button 
                  data-preset-name="${p.name}"
                  data-preset-price="${p.price}"
                  type="button"
                  class="preset-chip px-3 py-1 text-xs bg-black/5 hover:bg-black/10 text-primary font-medium rounded-full shrink-0 transition-colors cursor-pointer border border-black/5"
                >
                  + ${p.name} (${shopStore.formatCurrency(p.price)})
                </button>
              `).join('')}
            </div>
          ` : ''}

          <!-- Item Rows -->
          <div id="items-list-container">
            ${items.map((item, idx) => `
              <div class="pb-4 mb-4 border-b border-black/[0.08] last:border-0 last:pb-0 last:mb-0 relative group">
                <div class="space-y-3">
                  <div class="space-y-1">
                    <div class="flex justify-between items-center ml-2">
                      <label class="text-xs font-bold text-primary/60">Tên mặt hàng #${idx + 1}</label>
                      ${items.length > 1 ? `<button data-remove-idx="${idx}" class="remove-item-btn text-red-500 hover:text-red-700 text-xs font-medium cursor-pointer">Xóa</button>` : ''}
                    </div>
                    <input 
                      data-item-field="name" data-item-idx="${idx}"
                      type="text" 
                      value="${item.name}"
                      class="item-name-input w-full h-12 px-5 bg-black/[0.04] border-none rounded-full focus:ring-2 focus:ring-primary focus:bg-white transition-all text-base text-primary font-medium outline-none"
                    />
                  </div>

                  <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-1">
                      <label class="text-xs font-bold text-primary/60 ml-2">Số lượng</label>
                      <input 
                        data-item-field="quantity" data-item-idx="${idx}"
                        type="number" 
                        min="1"
                        value="${item.quantity}"
                        class="item-qty-input w-full h-12 px-5 bg-black/[0.04] border-none rounded-full focus:ring-2 focus:ring-primary focus:bg-white transition-all text-base text-primary font-medium outline-none"
                      />
                    </div>

                    <div class="space-y-1">
                      <label class="text-xs font-bold text-primary/60 ml-2">Đơn giá (VND)</label>
                      <input 
                        data-item-field="price" data-item-idx="${idx}"
                        type="number" 
                        step="10000"
                        value="${item.price}"
                        class="item-price-input w-full h-12 px-5 bg-black/[0.04] border-none rounded-full focus:ring-2 focus:ring-primary focus:bg-white transition-all text-base text-primary font-medium outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Sticky Total & Submit Bar -->
      <div class="fixed bottom-16 left-0 right-0 p-4 glass-header border-t border-black/5 z-30 max-w-xl mx-auto flex items-center justify-between gap-4">
        <div>
          <span class="text-[10px] font-bold text-secondary uppercase block">TỔNG CỘNG</span>
          <span id="total-amount-label" class="text-lg font-bold text-primary">
            ${shopStore.formatCurrency(totalAmount)}
          </span>
        </div>

        <button 
          id="confirm-order-btn"
          type="button"
          class="h-12 px-8 bg-primary text-white text-xs font-bold rounded-full flex items-center gap-2 shadow-lg active:scale-95 transition-all cursor-pointer"
        >
          <span class="material-symbols-outlined text-sm">check</span>
          <span>Xác nhận tạo đơn</span>
        </button>
      </div>
    </div>
  `;

  attachEvents(userShopId, userShopName);
}

function attachEvents(userShopId: string, userShopName: string) {
  // Step navigation buttons
  document.getElementById('step-btn-1')?.addEventListener('click', () => {
    currentStep = 1;
    renderOrderForm();
  });
  document.getElementById('step-btn-2')?.addEventListener('click', () => {
    currentStep = 2;
    renderOrderForm();
  });
  document.getElementById('step-btn-3')?.addEventListener('click', () => {
    currentStep = 3;
    renderOrderForm();
  });

  // Add Item Button
  document.getElementById('add-item-btn')?.addEventListener('click', () => {
    items.push({
      id: 'item-' + Date.now(),
      name: '',
      quantity: 1,
      price: 0
    });
    renderOrderForm();
  });

  // Preset chips click to populate or append items
  document.querySelectorAll('.preset-chip').forEach(chip => {
    chip.addEventListener('click', (e) => {
      const target = e.currentTarget as HTMLElement;
      const name = target.getAttribute('data-preset-name') || '';
      const price = Number(target.getAttribute('data-preset-price')) || 0;

      // If empty item exists, fill it, otherwise add new item
      const emptyIdx = items.findIndex(i => !i.name.trim());
      if (emptyIdx !== -1) {
        items[emptyIdx].name = name;
        items[emptyIdx].price = price;
      } else {
        items.push({
          id: 'item-' + Date.now(),
          name,
          quantity: 1,
          price
        });
      }
      renderOrderForm();
    });
  });

  // Remove Item buttons
  document.querySelectorAll('.remove-item-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = parseInt((e.currentTarget as HTMLElement).getAttribute('data-remove-idx') || '0', 10);
      if (items.length > 1) {
        items.splice(idx, 1);
        renderOrderForm();
      }
    });
  });

  // Input bindings
  document.querySelectorAll('.item-name-input').forEach(input => {
    input.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      const idx = parseInt(target.getAttribute('data-item-idx') || '0', 10);
      if (items[idx]) items[idx].name = target.value;
    });
  });

  document.querySelectorAll('.item-qty-input').forEach(input => {
    input.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      const idx = parseInt(target.getAttribute('data-item-idx') || '0', 10);
      if (items[idx]) {
        items[idx].quantity = Math.max(1, parseInt(target.value, 10) || 1);
        updateTotalLabel();
      }
    });
  });

  document.querySelectorAll('.item-price-input').forEach(input => {
    input.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      const idx = parseInt(target.getAttribute('data-item-idx') || '0', 10);
      if (items[idx]) {
        items[idx].price = Math.max(0, parseInt(target.value, 10) || 0);
        updateTotalLabel();
      }
    });
  });

  // Confirm order
  document.getElementById('confirm-order-btn')?.addEventListener('click', async () => {
    if (isSubmitting) return;

    const nameInput = (document.getElementById('input-customer-name') as HTMLInputElement)?.value.trim() || 'Khách Hàng Mới';
    const phoneInput = (document.getElementById('input-phone') as HTMLInputElement)?.value.trim() || '0901234567';

    // Validate at least one item has a name
    const validItems = items.filter(i => i.name.trim().length > 0);
    if (validItems.length === 0) {
      alert('Vui lòng nhập ít nhất một mặt hàng');
      return;
    }

    const confirmBtn = document.getElementById('confirm-order-btn');
    if (confirmBtn) {
      confirmBtn.innerHTML = `
        <span class="material-symbols-outlined animate-spin text-sm">progress_activity</span>
        <span>Đang tạo đơn...</span>
      `;
      confirmBtn.classList.remove('bg-primary');
      confirmBtn.classList.add('bg-neutral-800');
    }

    isSubmitting = true;

    const totalAmount = validItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    await shopStore.createOrder({
      customerName: nameInput,
      phone: phoneInput,
      items: validItems,
      totalAmount,
      status: 'Nhận đơn',
      step: currentStep,
      shopId: userShopId,
      shopName: userShopName
    });

    if (confirmBtn) {
      confirmBtn.innerHTML = `
        <span class="material-symbols-outlined text-sm">done_all</span>
        <span>Đã tạo đơn!</span>
      `;
      confirmBtn.classList.remove('bg-neutral-800');
      confirmBtn.classList.add('bg-emerald-600');
    }

    setTimeout(() => {
      window.location.href = appUrl('orders.html');
    }, 800);
  });
}

function updateTotalLabel() {
  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalEl = document.getElementById('total-amount-label');
  if (totalEl) totalEl.innerText = shopStore.formatCurrency(totalAmount);
}

document.addEventListener('DOMContentLoaded', () => {
  setupPageWithAuth({
    activeTab: 'create-order',
    pageTitle: 'Tạo Đơn Hàng',
    render: (ctx) => {
      renderOrderForm(ctx);
    }
  });

  shopStore.subscribe(() => {
    updateTotalLabel();
  });
});
