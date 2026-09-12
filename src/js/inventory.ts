import { shopStore } from './store';
import { setupPageWithAuth, type AuthGuardContext } from './layout';
import type { Product } from '../types';

let searchQuery = '';
let showAddModal = false;
let isSeedingDemo = false;
let currentAuthCtx: AuthGuardContext | null = null;

function renderInventoryPage(ctx?: AuthGuardContext) {
  if (ctx) currentAuthCtx = ctx;
  if (!currentAuthCtx) return;

  const appEl = document.getElementById('page-content');
  if (!appEl) return;

  // Resolve the logged-in user's shop from centralized context
  const userShopId = currentAuthCtx.shopId;
  const userShopName = currentAuthCtx.shopName;

  // STRICT SCOPE: Only products belonging to THIS user's shop (no "all products by shop" in Kho tab)
  const shopProducts = shopStore.products.filter(p => p.shopId === userShopId);

  // 4. Search filtering within the user's shop catalog
  const filteredProducts = shopProducts.filter(p => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.sku && p.sku.toLowerCase().includes(q))
    );
  });

  // 5. Calculate inventory metrics strictly for the user's shop
  const totalItemsCount = filteredProducts.reduce((sum, p) => sum + p.stock, 0);
  const totalStockValue = filteredProducts.reduce((sum, p) => sum + (p.stock * p.price), 0);
  const totalSkus = filteredProducts.length;

  appEl.innerHTML = `
    <div class="pt-20 pb-28 px-6 max-w-xl mx-auto space-y-6">
      
      <!-- Top Shop Identifier Banner (Scoped strictly to current shop) -->
      <div class="p-4 bg-white rounded-2xl border border-black/5 shadow-xs flex items-center justify-between">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center shrink-0 shadow-xs">
            <span class="material-symbols-outlined text-[22px]">warehouse</span>
          </div>
          <div class="min-w-0">
            <span class="text-[10px] font-bold text-secondary uppercase tracking-wider block">Kho hàng độc quyền</span>
            <h2 class="text-base font-bold text-primary truncate">${userShopName}</h2>
          </div>
        </div>
        <div class="shrink-0 flex items-center gap-1.5">
          <span class="px-3 py-1 bg-black/5 text-primary text-xs font-bold rounded-full border border-black/5">
            ${shopProducts.length} mặt hàng
          </span>
        </div>
      </div>

      <!-- Search & Add Bar -->
      <div class="flex items-center gap-3">
        <div class="relative flex-1">
          <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary">search</span>
          <input 
            id="inventory-search-input"
            type="text"
            value="${searchQuery}"
            placeholder="Tìm theo tên sản phẩm, SKU, danh mục..."
            class="w-full h-12 pl-12 pr-4 bg-white border border-black/5 rounded-full text-sm font-medium text-primary shadow-xs outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <button 
          id="open-add-product-btn"
          class="h-12 px-5 bg-primary text-white text-xs font-bold rounded-full flex items-center gap-1.5 shrink-0 active:scale-95 transition-transform cursor-pointer shadow-xs"
        >
          <span class="material-symbols-outlined text-sm">add</span>
          Thêm món
        </button>
      </div>

      <!-- Inventory Summary KPI (Scoped strictly to this shop) -->
      <div class="grid grid-cols-3 gap-3 p-4 bg-white rounded-2xl border border-black/5 shadow-xs text-center">
        <div>
          <span class="text-[10px] font-bold text-secondary uppercase block">Mã mặt hàng</span>
          <span class="text-base font-bold text-primary">${totalSkus} SKU</span>
        </div>
        <div class="border-x border-black/5">
          <span class="text-[10px] font-bold text-secondary uppercase block">Tổng tồn kho</span>
          <span class="text-base font-bold text-primary">${totalItemsCount} món</span>
        </div>
        <div>
          <span class="text-[10px] font-bold text-secondary uppercase block">Giá trị kho</span>
          <span class="text-xs font-bold text-primary truncate block mt-0.5">${shopStore.formatCurrency(totalStockValue)}</span>
        </div>
      </div>

      <!-- Inventory Products List -->
      <div class="space-y-3">
        ${filteredProducts.map(prod => `
          <div class="bg-white p-4 rounded-2xl border border-black/5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex items-start gap-4 transition-all hover:border-black/15">
            <div class="w-20 h-20 rounded-xl overflow-hidden bg-surface-container-high shrink-0 border border-black/5 relative">
              <img src="${prod.image}" alt="${prod.name}" class="w-full h-full object-cover" />
              ${prod.stock < 15 ? `
                <div class="absolute bottom-0 inset-x-0 bg-red-600/90 text-white text-[9px] font-bold text-center py-0.5">
                  Sắp hết
                </div>
              ` : ''}
            </div>

            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap mb-1">
                <span class="text-[10px] font-medium text-secondary bg-black/5 px-2 py-0.5 rounded-md">
                  ${prod.category}
                </span>
                ${prod.sku ? `
                  <span class="text-[10px] font-mono font-semibold text-secondary bg-black/5 px-1.5 py-0.5 rounded-md">
                    #${prod.sku}
                  </span>
                ` : ''}
              </div>

              <h3 class="font-bold text-primary text-base truncate mt-0.5">${prod.name}</h3>
              <p class="text-sm font-bold text-primary mt-0.5">${shopStore.formatCurrency(prod.price)}</p>

              <div class="flex items-center gap-3 mt-2 text-xs">
                <span class="text-secondary">
                  Tồn kho: <strong class="font-bold ${prod.stock < 15 ? 'text-red-600' : 'text-primary'}">${prod.stock}</strong>
                </span>
                <span class="text-secondary">
                  Đã bán: <strong class="text-primary font-bold">${prod.soldCount || 0}</strong>
                </span>
              </div>
            </div>

            <div class="flex flex-col gap-1 items-end shrink-0">
              <button 
                data-delete-id="${prod.id}"
                class="delete-product-btn p-2 text-secondary hover:text-red-600 rounded-full hover:bg-red-50 cursor-pointer transition-colors"
                title="Xóa mặt hàng"
              >
                <span class="material-symbols-outlined text-sm">delete</span>
              </button>
            </div>
          </div>
        `).join('')}

        ${filteredProducts.length === 0 && shopProducts.length > 0 ? `
          <div class="text-center py-12 bg-white rounded-2xl border border-black/5 p-6">
            <span class="material-symbols-outlined text-3xl text-secondary mb-2 block">search_off</span>
            <p class="text-sm font-bold text-primary">Không tìm thấy sản phẩm</p>
            <p class="text-xs text-secondary mt-1">Không có mặt hàng nào khớp với từ khóa "${searchQuery}"</p>
          </div>
        ` : ''}

        ${shopProducts.length === 0 ? `
          <div class="text-center py-12 bg-white rounded-3xl border border-black/5 p-8 space-y-4 shadow-xs">
            <div class="w-16 h-16 rounded-2xl bg-primary/5 text-primary mx-auto flex items-center justify-center">
              <span class="material-symbols-outlined text-3xl">inventory_2</span>
            </div>
            <div>
              <h3 class="text-base font-bold text-primary">Kho hàng chưa có sản phẩm</h3>
              <p class="text-xs text-secondary mt-1 max-w-xs mx-auto">
                Cửa hàng <strong>${userShopName}</strong> của bạn chưa có mặt hàng nào. Bạn có thể thêm sản phẩm mới hoặc khởi tạo danh mục mẫu.
              </p>
            </div>
            <div class="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
              <button 
                id="empty-add-btn" 
                class="w-full sm:w-auto h-11 px-5 bg-primary text-white text-xs font-bold rounded-full flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-xs cursor-pointer"
              >
                <span class="material-symbols-outlined text-sm">add</span>
                Thêm sản phẩm mới
              </button>
              <button 
                id="seed-demo-btn" 
                ${isSeedingDemo ? 'disabled' : ''}
                class="w-full sm:w-auto h-11 px-5 bg-black/5 hover:bg-black/10 text-primary text-xs font-bold rounded-full flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <span class="material-symbols-outlined text-sm">${isSeedingDemo ? 'sync' : 'auto_awesome'}</span>
                ${isSeedingDemo ? 'Đang tạo...' : 'Tạo 3 mặt hàng mẫu'}
              </button>
            </div>
          </div>
        ` : ''}
      </div>

      <!-- Add Product Modal Container -->
      <div id="add-modal-container"></div>
    </div>
  `;

  attachEvents(userShopId, userShopName);
}

function attachEvents(userShopId: string, userShopName: string) {
  const searchInput = document.getElementById('inventory-search-input') as HTMLInputElement;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = (e.target as HTMLInputElement).value;
      renderInventoryPage();
    });
  }

  document.getElementById('open-add-product-btn')?.addEventListener('click', () => {
    showAddModal = true;
    renderAddModal(userShopId, userShopName);
  });

  document.getElementById('empty-add-btn')?.addEventListener('click', () => {
    showAddModal = true;
    renderAddModal(userShopId, userShopName);
  });

  document.getElementById('seed-demo-btn')?.addEventListener('click', async () => {
    isSeedingDemo = true;
    renderInventoryPage();
    try {
      await shopStore.ensureShopStarterProducts(userShopId, userShopName, currentAuthCtx?.shop?.category);
    } catch (err) {
      console.warn('Seed products error:', err);
    } finally {
      isSeedingDemo = false;
      renderInventoryPage();
    }
  });

  document.querySelectorAll('.delete-product-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = (e.currentTarget as HTMLElement).getAttribute('data-delete-id') || '';
      if (confirm('Bạn có chắc muốn xóa sản phẩm này khỏi kho hàng của bạn?')) {
        shopStore.deleteProduct(id);
        renderInventoryPage();
      }
    });
  });
}

function renderAddModal(userShopId: string, userShopName: string) {
  const container = document.getElementById('add-modal-container');
  if (!container) return;

  if (!showAddModal) {
    container.innerHTML = '';
    return;
  }

  const defaultSku = `SKU-${Date.now().toString().slice(-4).toUpperCase()}`;

  container.innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div class="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
        <div class="flex justify-between items-center border-b border-black/5 pb-3">
          <div>
            <h3 class="font-bold text-base text-primary">Thêm món vào kho</h3>
            <p class="text-[11px] text-secondary">Thuộc shop: <strong>${userShopName}</strong></p>
          </div>
          <button id="close-add-modal-btn" class="p-1 hover:bg-black/5 rounded-full cursor-pointer">
            <span class="material-symbols-outlined text-secondary">close</span>
          </button>
        </div>

        <div class="space-y-3 text-xs">
          <!-- Bound Shop Display (No other shops available) -->
          <div class="p-3 bg-black/5 rounded-2xl flex items-center gap-2.5">
            <span class="material-symbols-outlined text-primary text-base">storefront</span>
            <div>
              <span class="text-[9px] font-bold text-secondary uppercase block">Cửa hàng tiếp nhận</span>
              <span class="text-xs font-bold text-primary">${userShopName}</span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="font-bold text-primary block mb-1">Tên sản phẩm *</label>
              <input 
                id="new-product-name"
                type="text" 
                placeholder="Tên mặt hàng..."
                class="w-full h-11 px-4 bg-black/5 border-none rounded-full focus:ring-2 focus:ring-primary text-sm font-medium outline-none"
              />
            </div>
            <div>
              <label class="font-bold text-primary block mb-1">Mã SKU</label>
              <input 
                id="new-product-sku"
                type="text" 
                value="${defaultSku}"
                placeholder="SKU..."
                class="w-full h-11 px-4 bg-black/5 border-none rounded-full focus:ring-2 focus:ring-primary text-sm font-medium outline-none uppercase font-mono"
              />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2.5">
            <div>
              <label class="font-bold text-primary block mb-1">Giá bán (VND)</label>
              <input 
                id="new-product-price"
                type="number" 
                step="5000"
                value="150000"
                class="w-full h-11 px-4 bg-black/5 border-none rounded-full focus:ring-2 focus:ring-primary text-sm font-medium outline-none"
              />
            </div>
            <div>
              <label class="font-bold text-primary block mb-1">Số lượng kho</label>
              <input 
                id="new-product-stock"
                type="number" 
                value="50"
                class="w-full h-11 px-4 bg-black/5 border-none rounded-full focus:ring-2 focus:ring-primary text-sm font-medium outline-none"
              />
            </div>
          </div>

          <div>
            <label class="font-bold text-primary block mb-1">Danh mục sản phẩm</label>
            <input 
              id="new-product-category"
              type="text" 
              placeholder="VD: Cà phê, Quần áo, Đồ trang trí..."
              value="${currentAuthCtx?.shop?.category || 'Bán lẻ'}"
              class="w-full h-11 px-4 bg-black/5 border-none rounded-full focus:ring-2 focus:ring-primary text-sm font-medium outline-none"
            />
          </div>

          <div>
            <label class="font-bold text-primary block mb-1">Ảnh sản phẩm</label>
            <input 
              id="new-product-image"
              type="text" 
              value="https://lh3.googleusercontent.com/aida-public/AB6AXuDzQFI4tFa79PfOo7_xXxbsOC7g1GLXLDsLDFunN9vsVUuftwlTA1sCGafmClNCoW9J4hawNG2zcm6-_PcxNRuBApjrdshM8WIxpwXH7yNQEEh1gCL-CsnW-vsA6A700UB8aT5zGOAwLmMx3qHhM203ZOhp3iHQH2X45mfN96NhF3oWxlITeSn8Y-ReQ6qfxFnuw0ecLjCNURb4XwbWwxx4l5NK_Mwa6agzQXNnUC-41gHJWX9d3oZ_GvR9bJmBHC3AS6giQcAxw5g"
              class="w-full h-11 px-4 bg-black/5 border-none rounded-full focus:ring-2 focus:ring-primary text-xs font-medium outline-none truncate"
            />
          </div>
        </div>

        <div class="flex gap-2 pt-2">
          <button 
            id="cancel-add-modal-btn"
            type="button"
            class="flex-1 h-11 bg-black/5 text-secondary hover:text-primary font-bold rounded-full transition-colors cursor-pointer"
          >
            Hủy
          </button>
          <button 
            id="save-new-product-btn"
            type="button"
            class="flex-1 h-11 bg-primary text-white font-bold rounded-full active:scale-95 transition-transform shadow-xs cursor-pointer"
          >
            Lưu vào kho
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('close-add-modal-btn')?.addEventListener('click', () => {
    showAddModal = false;
    renderAddModal(userShopId, userShopName);
  });

  document.getElementById('cancel-add-modal-btn')?.addEventListener('click', () => {
    showAddModal = false;
    renderAddModal(userShopId, userShopName);
  });

  document.getElementById('save-new-product-btn')?.addEventListener('click', async () => {
    const nameInput = document.getElementById('new-product-name') as HTMLInputElement;
    const skuInput = document.getElementById('new-product-sku') as HTMLInputElement;
    const priceInput = document.getElementById('new-product-price') as HTMLInputElement;
    const stockInput = document.getElementById('new-product-stock') as HTMLInputElement;
    const catInput = document.getElementById('new-product-category') as HTMLInputElement;
    const imgInput = document.getElementById('new-product-image') as HTMLInputElement;

    const name = nameInput?.value.trim();
    if (!name) {
      alert('Vui lòng nhập tên sản phẩm');
      return;
    }

    const price = Number(priceInput?.value) || 0;
    const stock = Number(stockInput?.value) || 0;
    const sku = skuInput?.value.trim() || `SKU-${Date.now().toString().slice(-4).toUpperCase()}`;
    const category = catInput?.value.trim() || 'Khác';
    const image = imgInput?.value.trim() || 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzQFI4tFa79PfOo7_xXxbsOC7g1GLXLDsLDFunN9vsVUuftwlTA1sCGafmClNCoW9J4hawNG2zcm6-_PcxNRuBApjrdshM8WIxpwXH7yNQEEh1gCL-CsnW-vsA6A700UB8aT5zGOAwLmMx3qHhM203ZOhp3iHQH2X45mfN96NhF3oWxlITeSn8Y-ReQ6qfxFnuw0ecLjCNURb4XwbWwxx4l5NK_Mwa6agzQXNnUC-41gHJWX9d3oZ_GvR9bJmBHC3AS6giQcAxw5g';

    await shopStore.addProduct({
      name,
      price,
      stock,
      category,
      image,
      sku,
      shopId: userShopId,
      shopName: userShopName,
      soldCount: 0,
      revenue: 0,
      growth: 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }, userShopId, userShopName);

    showAddModal = false;
    renderInventoryPage();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupPageWithAuth({
    activeTab: 'inventory',
    pageTitle: 'Quản Lý Kho',
    render: (ctx) => {
      renderInventoryPage(ctx);
    }
  });

  shopStore.subscribe(() => {
    if (currentAuthCtx) renderInventoryPage();
  });
});
