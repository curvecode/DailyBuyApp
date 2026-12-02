import { shopStore } from './store';
import { setupPageWithAuth, appUrl, type AuthGuardContext } from './layout';

let selectedDayIndex = 6; // Default CN
let currentAuthCtx: AuthGuardContext | null = null;

function renderStatsPage(ctx?: AuthGuardContext) {
  if (ctx) currentAuthCtx = ctx;
  if (!currentAuthCtx) return;

  const appEl = document.getElementById('page-content');
  if (!appEl) return;

  const userShopId = currentAuthCtx.shopId;
  const userShopName = currentAuthCtx.shopName;

  // Scoped data to user's shop
  const userProducts = shopStore.products.filter(p => p.shopId === userShopId);
  const userOrders = shopStore.orders.filter(o => o.shopId === userShopId);

  // Compute shop-level metrics
  const totalRevenue = userOrders.reduce((sum, o) => sum + o.totalAmount, 0) + 
    userProducts.reduce((sum, p) => sum + (p.revenue || 0), 0);
  const totalStock = userProducts.reduce((sum, p) => sum + p.stock, 0);
  const totalSoldCount = userProducts.reduce((sum, p) => sum + p.soldCount, 0);
  const completedOrdersCount = userOrders.filter(o => o.status === 'Hoàn thành').length;

  const activeStat = shopStore.dailyStats[selectedDayIndex] || shopStore.dailyStats[0];

  // Best sellers sorted by soldCount within user's shop
  const sortedBestSellers = [...userProducts].sort((a, b) => b.soldCount - a.soldCount);

  appEl.innerHTML = `
    <div class="pt-20 pb-28 px-6 max-w-xl mx-auto space-y-6">
      <!-- Currency & Period Controls -->
      <div class="flex items-center justify-between">
        <!-- Currency Toggle -->
        <div class="flex p-1 bg-surface-container-low rounded-full border border-black/5">
          <button 
            id="currency-vnd-btn"
            class="px-4 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${shopStore.settings.currency === 'VND' ? 'bg-primary text-white shadow-xs' : 'text-secondary hover:text-primary'}"
          >
            VND
          </button>
          <button 
            id="currency-usd-btn"
            class="px-4 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${shopStore.settings.currency === 'USD' ? 'bg-primary text-white shadow-xs' : 'text-secondary hover:text-primary'}"
          >
            USD
          </button>
        </div>

        <!-- Shop Name Indicator -->
        <div class="flex items-center gap-1.5 px-3.5 py-1.5 bg-white rounded-full border border-black/5 text-xs font-bold text-primary shadow-xs">
          <span class="material-symbols-outlined text-[15px] text-primary">storefront</span>
          <span class="truncate max-w-[160px]">${userShopName}</span>
        </div>
      </div>

      <!-- Vertical Metric Cards -->
      <div class="flex flex-col gap-4">
        <!-- Revenue Card (Scoped to this Shop) -->
        <div class="p-6 bg-surface-container-lowest rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-black/5">
          <div class="flex justify-between items-start mb-2">
            <div>
              <span class="text-xs font-bold text-secondary uppercase tracking-wider block">DOANH THU CỬA HÀNG</span>
              <span class="text-[11px] font-bold text-primary">${userShopName}</span>
            </div>
            <span class="text-green-600 font-bold text-xs bg-green-50 px-2.5 py-0.5 rounded-full border border-green-200">+18.5%</span>
          </div>
          <div class="flex items-baseline gap-2 mt-1">
            <span class="text-2xl font-bold text-primary tracking-tight">
              ${shopStore.formatCurrency(totalRevenue)}
            </span>
          </div>

          <!-- Quick sub-stats -->
          <div class="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-black/5 text-xs text-center">
            <div>
              <span class="text-secondary block text-[10px] font-bold uppercase">Đơn hoàn tất</span>
              <span class="text-sm font-bold text-primary">${completedOrdersCount} / ${userOrders.length}</span>
            </div>
            <div class="border-x border-black/5">
              <span class="text-secondary block text-[10px] font-bold uppercase">Mặt hàng bán</span>
              <span class="text-sm font-bold text-primary">${totalSoldCount} món</span>
            </div>
            <div>
              <span class="text-secondary block text-[10px] font-bold uppercase">Tồn kho</span>
              <span class="text-sm font-bold text-primary">${totalStock} SP</span>
            </div>
          </div>
        </div>

        <!-- Monthly Target Card -->
        <div class="p-6 bg-primary text-white rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
          <div class="flex justify-between items-start mb-2">
            <span class="text-xs font-bold text-white/60 uppercase tracking-wider">MỤC TIÊU THÁNG</span>
            <span class="text-white/80 font-bold text-xs bg-white/10 px-2.5 py-0.5 rounded-full">Tiến độ 85%</span>
          </div>
          <div class="flex items-baseline gap-2">
            <span class="text-2xl font-bold text-white tracking-tight">
              ${shopStore.formatCurrency(Math.max(totalRevenue, 28500000))}
            </span>
          </div>
          <div class="mt-4 w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <div class="h-full bg-white w-[85%] rounded-full transition-all duration-1000"></div>
          </div>
        </div>
      </div>

      <!-- Trend Chart -->
      <div class="p-6 bg-white rounded-2xl border border-black/5 shadow-[0_8px_32px_rgba(0,0,0,0.04)]">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-base font-bold text-primary">Biểu đồ xu hướng tuần</h2>
            <p class="text-xs text-secondary">Hoạt động kinh doanh theo ngày</p>
          </div>
          <span class="text-xs bg-black text-white px-2.5 py-1 rounded-full font-bold">
            ${activeStat.ordersCount} đơn (${activeStat.day})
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
            <circle cx="10" cy="110" r="6" fill="${selectedDayIndex === 0 ? 'black' : 'white'}" stroke="black" stroke-width="2.5" class="chart-node cursor-pointer" data-day-idx="0"/>
            <circle cx="73" cy="70" r="6" fill="${selectedDayIndex === 1 ? 'black' : 'white'}" stroke="black" stroke-width="2.5" class="chart-node cursor-pointer" data-day-idx="1"/>
            <circle cx="136" cy="100" r="6" fill="${selectedDayIndex === 2 ? 'black' : 'white'}" stroke="black" stroke-width="2.5" class="chart-node cursor-pointer" data-day-idx="2"/>
            <circle cx="199" cy="50" r="6" fill="${selectedDayIndex === 3 ? 'black' : 'white'}" stroke="black" stroke-width="2.5" class="chart-node cursor-pointer" data-day-idx="3"/>
            <circle cx="262" cy="85" r="6" fill="${selectedDayIndex === 4 ? 'black' : 'white'}" stroke="black" stroke-width="2.5" class="chart-node cursor-pointer" data-day-idx="4"/>
            <circle cx="325" cy="20" r="6" fill="${selectedDayIndex === 5 ? 'black' : 'white'}" stroke="black" stroke-width="2.5" class="chart-node cursor-pointer" data-day-idx="5"/>
            <circle cx="388" cy="30" r="6" fill="${selectedDayIndex === 6 ? 'black' : 'white'}" stroke="black" stroke-width="2.5" class="chart-node cursor-pointer" data-day-idx="6"/>
          </svg>
        </div>

        <div class="flex justify-between px-2 pt-3 border-t border-black/5">
          ${shopStore.dailyStats.map((st, idx) => `
            <button 
              data-day-idx="${idx}"
              class="day-tab-btn text-xs font-bold transition-all px-2 py-1 rounded-full cursor-pointer ${selectedDayIndex === idx ? 'bg-primary text-white' : 'text-secondary hover:text-primary'}"
            >
              ${st.day}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Section Title: Best Sellers of User's Shop -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-base font-bold text-primary">Sản phẩm bán chạy nhất</h2>
            <p class="text-xs text-secondary">Xếp hạng theo danh mục của ${userShopName}</p>
          </div>
          <a 
            href="${appUrl('inventory.html')}"
            class="text-xs font-bold text-secondary hover:text-primary uppercase border-b border-black/20 pb-0.5"
          >
            Vào kho shop
          </a>
        </div>

        <!-- Product List Cards -->
        <div class="flex flex-col gap-3">
          ${sortedBestSellers.slice(0, 5).map((prod, rank) => `
            <div class="flex items-center p-3.5 bg-white rounded-2xl border border-black/5 active:bg-black/5 transition-all shadow-xs gap-3">
              <div class="w-6 text-center font-bold text-sm ${rank === 0 ? 'text-amber-500' : 'text-secondary'}">
                #${rank + 1}
              </div>

              <div class="w-14 h-14 rounded-xl overflow-hidden bg-surface-container-high shrink-0 border border-black/5">
                <img class="w-full h-full object-cover" src="${prod.image}" alt="${prod.name}" />
              </div>

              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-1.5 mb-0.5">
                  <span class="text-[9px] font-bold text-primary bg-primary/10 px-1.5 py-0.2 rounded border border-primary/20 flex items-center gap-0.5">
                    <span class="material-symbols-outlined text-[10px]">store</span>
                    ${userShopName}
                  </span>
                  ${prod.sku ? `<span class="text-[9px] font-mono text-secondary font-semibold">#${prod.sku}</span>` : ''}
                </div>
                <h3 class="text-sm font-bold text-primary truncate">${prod.name}</h3>
                <p class="text-xs text-secondary">
                  Đã bán: <strong class="text-primary font-bold">${prod.soldCount}</strong> • Tồn: ${prod.stock}
                </p>
              </div>

              <div class="text-right shrink-0">
                <p class="text-xs font-bold text-primary">${shopStore.formatCurrency(prod.price)}</p>
                <p class="text-[10px] font-bold uppercase mt-0.5 ${prod.growth >= 0 ? 'text-green-600' : 'text-red-600'}">
                  ${prod.growth >= 0 ? '+' + prod.growth + '%' : prod.growth + '%'}
                </p>
              </div>
            </div>
          `).join('')}

          ${sortedBestSellers.length === 0 ? `
            <div class="text-center py-8 bg-white rounded-2xl border border-black/5 p-4">
              <p class="text-xs text-secondary">Chưa có sản phẩm nào trong kho để xếp hạng</p>
              <a href="${appUrl('inventory.html')}" class="inline-block mt-2 text-xs font-bold text-primary underline">Thêm sản phẩm ngay</a>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;

  attachEvents();
}

function attachEvents() {
  document.getElementById('currency-vnd-btn')?.addEventListener('click', () => {
    shopStore.setCurrency('VND');
    renderStatsPage();
  });

  document.getElementById('currency-usd-btn')?.addEventListener('click', () => {
    shopStore.setCurrency('USD');
    renderStatsPage();
  });

  document.querySelectorAll('.chart-node, .day-tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      selectedDayIndex = parseInt((e.currentTarget as HTMLElement).getAttribute('data-day-idx') || '0', 10);
      renderStatsPage();
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupPageWithAuth({
    activeTab: 'stats',
    pageTitle: 'Thống Kê',
    render: (ctx) => {
      renderStatsPage(ctx);
    }
  });

  shopStore.subscribe(() => {
    if (currentAuthCtx) renderStatsPage();
  });
});
