import { shopStore } from './store';
import { setupPageWithAuth, appUrl, type AuthGuardContext } from './layout';
import type { Order, OrderStatus } from '../types';

let searchQuery = '';
let statusFilter = 'Tất cả';
let selectedReceiptOrder: Order | null = null;
let currentAuthCtx: AuthGuardContext | null = null;
let viewMode: 'cards' | 'list' = (localStorage.getItem('msa_orders_view_mode') as 'cards' | 'list') || 'cards';

function renderOrdersPage(ctx?: AuthGuardContext) {
  if (ctx) currentAuthCtx = ctx;
  if (!currentAuthCtx) return;

  const appEl = document.getElementById('page-content');
  if (!appEl) return;

  const userShopId = currentAuthCtx.shopId;
  const userShopName = currentAuthCtx.shopName;

  // Filter orders strictly belonging to user's shop
  const userOrders = shopStore.orders.filter(order => order.shopId === userShopId);

  const filteredOrders = userOrders.filter(order => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || (
      order.customerName.toLowerCase().includes(q) ||
      order.phone.includes(q) ||
      order.id.toLowerCase().includes(q)
    );

    const matchesStatus = statusFilter === 'Tất cả' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  appEl.innerHTML = `
    <div class="pt-20 pb-28 px-6 max-w-xl mx-auto">
      
      <!-- Top Shop Banner -->
      <div class="mb-5 p-4 bg-white rounded-2xl border border-black/5 shadow-xs flex items-center justify-between">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-xl">receipt_long</span>
          </div>
          <div class="min-w-0">
            <span class="text-[10px] font-bold text-secondary uppercase tracking-wider block">Đơn hàng trực thuộc</span>
            <h2 class="text-sm font-bold text-primary truncate">${userShopName}</h2>
          </div>
        </div>
        <span class="px-3 py-1 bg-black/5 text-primary text-xs font-bold rounded-full border border-black/5">
          ${userOrders.length} đơn
        </span>
      </div>

      <!-- Controls -->
      <div class="space-y-3 mb-6">
        <!-- Search Input -->
        <div class="relative">
          <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary">search</span>
          <input 
            id="orders-search-input"
            type="text"
            value="${searchQuery}"
            placeholder="Tìm theo tên khách, SĐT, mã đơn..."
            class="w-full h-12 pl-12 pr-10 bg-white border border-black/5 rounded-full text-sm font-medium text-primary shadow-xs focus:ring-2 focus:ring-primary focus:bg-white outline-none"
          />
          ${searchQuery ? `
            <button id="clear-search-btn" class="absolute right-4 top-1/2 -translate-y-1/2 text-secondary hover:text-primary cursor-pointer">
              <span class="material-symbols-outlined text-sm">close</span>
            </button>
          ` : ''}
        </div>

        <!-- Filter Tabs by Status -->
        <div class="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          ${['Tất cả', 'Nhận đơn', 'Chuẩn bị', 'Hoàn thành', 'Đã hủy'].map(st => {
            const count = st === 'Tất cả' 
              ? userOrders.length 
              : userOrders.filter(o => o.status === st).length;
            return `
              <button 
                data-status="${st}"
                class="filter-tab-btn px-4 py-1.5 text-xs font-bold rounded-full shrink-0 transition-all cursor-pointer border flex items-center gap-1.5 ${statusFilter === st ? 'bg-primary text-white border-primary shadow-xs' : 'bg-white text-secondary border-black/5 hover:text-primary'}"
              >
                <span>${st}</span>
                <span class="text-[10px] px-1.5 py-0.2 rounded-full ${statusFilter === st ? 'bg-white/20 text-white' : 'bg-black/5 text-secondary'}">${count}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- View Mode Toggle Bar -->
      <div class="flex items-center justify-between mb-3 px-1">
        <span class="text-xs font-bold text-secondary uppercase tracking-wider">
          ${filteredOrders.length} đơn hàng ${statusFilter !== 'Tất cả' ? `(${statusFilter})` : ''}
        </span>

        <div class="inline-flex p-0.5 bg-black/5 rounded-full border border-black/5 shadow-2xs">
          <button 
            id="view-mode-cards-btn" 
            class="flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${viewMode === 'cards' ? 'bg-white text-primary shadow-xs' : 'text-secondary hover:text-primary'}"
            title="Hiển thị dạng thẻ chi tiết"
          >
            <span class="material-symbols-outlined text-[15px]">view_agenda</span>
            <span>Chi tiết</span>
          </button>
          <button 
            id="view-mode-list-btn" 
            class="flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-full transition-all cursor-pointer ${viewMode === 'list' ? 'bg-white text-primary shadow-xs' : 'text-secondary hover:text-primary'}"
            title="Hiển thị dạng danh sách thu gọn"
          >
            <span class="material-symbols-outlined text-[15px]">format_list_bulleted</span>
            <span>Thu gọn</span>
          </button>
        </div>
      </div>

      <!-- Orders Display -->
      ${filteredOrders.length > 0 ? (
        viewMode === 'cards' ? `
          <!-- Detailed Cards Mode -->
          <div class="space-y-4">
            ${filteredOrders.map(order => renderOrderCard(order, userShopName)).join('')}
          </div>
        ` : `
          <!-- Compact List Mode -->
          <div class="bg-white rounded-2xl border border-black/5 shadow-[0_8px_32px_rgba(0,0,0,0.04)] divide-y divide-black/5 overflow-hidden">
            ${filteredOrders.map(order => renderOrderCompactRow(order)).join('')}
          </div>
        `
      ) : ''}

      ${filteredOrders.length === 0 && userOrders.length > 0 ? `
        <div class="text-center py-16 bg-white rounded-2xl border border-black/5 p-6">
          <span class="material-symbols-outlined text-4xl text-secondary mb-2 block">search_off</span>
          <p class="text-sm font-bold text-primary">Không tìm thấy đơn hàng</p>
          <p class="text-xs text-secondary mt-1">Không có đơn hàng nào khớp với điều kiện lọc</p>
        </div>
      ` : ''}

      ${userOrders.length === 0 ? `
        <div class="text-center py-16 bg-white rounded-3xl border border-black/5 p-8 space-y-4">
          <div class="w-16 h-16 rounded-2xl bg-primary/5 text-primary mx-auto flex items-center justify-center">
            <span class="material-symbols-outlined text-3xl">receipt_long</span>
          </div>
          <div>
            <h3 class="text-base font-bold text-primary">Chưa có đơn hàng nào</h3>
            <p class="text-xs text-secondary mt-1">Cửa hàng ${userShopName} của bạn chưa phát sinh đơn hàng nào.</p>
          </div>
          <a 
            href="${appUrl('index.html')}" 
            class="inline-flex items-center justify-center gap-1.5 h-11 px-5 bg-primary text-white text-xs font-bold rounded-full active:scale-95 transition-all shadow-xs"
          >
            <span class="material-symbols-outlined text-sm">add</span>
            Tạo đơn ngay
          </a>
        </div>
      ` : ''}

      <!-- Receipt Modal Container -->
      <div id="receipt-modal-container"></div>
    </div>
  `;

  attachEvents();
}

function renderOrderCard(order: Order, userShopName: string) {
  return `
    <div class="bg-white rounded-2xl p-5 border border-black/5 shadow-[0_8px_32px_rgba(0,0,0,0.04)] transition-all hover:border-black/10">
      <!-- Card Header -->
      <div class="flex justify-between items-start pb-3 border-b border-black/5">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="text-xs font-bold text-secondary uppercase">${order.id}</span>
            <span class="text-[10px] font-bold bg-primary/10 text-primary px-2 py-0.5 rounded-md flex items-center gap-1 border border-primary/20">
              <span class="material-symbols-outlined text-[12px]">store</span>
              ${order.shopName || userShopName}
            </span>
          </div>
          <h3 class="font-bold text-base text-primary">${order.customerName}</h3>
          <p class="text-xs text-secondary">${order.phone}</p>
        </div>

        <div class="text-right">
          <span class="inline-block text-[11px] font-bold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(order.status)}">
            ${order.status}
          </span>
          <p class="text-[11px] text-secondary mt-1">${formatTime(order.createdAt)}</p>
        </div>
      </div>

      <!-- Ordered Items Preview -->
      <div class="py-3 space-y-1.5 border-b border-black/5">
        ${order.items.map(it => `
          <div class="flex justify-between text-xs">
            <span class="text-secondary"><strong class="text-primary font-bold">${it.quantity}x</strong> ${it.name}</span>
            <span class="font-medium text-primary">${shopStore.formatCurrency(it.price * it.quantity)}</span>
          </div>
        `).join('')}
      </div>

      <!-- Card Footer & Actions -->
      <div class="pt-3 flex justify-between items-center">
        <div>
          <span class="text-[10px] font-bold text-secondary uppercase block">Tổng tiền</span>
          <span class="text-base font-bold text-primary">${shopStore.formatCurrency(order.totalAmount)}</span>
        </div>

        <div class="flex gap-2">
          <button 
            data-order-id="${order.id}" 
            class="view-receipt-btn p-2 text-secondary hover:text-primary bg-black/5 hover:bg-black/10 rounded-full cursor-pointer transition-colors"
            title="Xem hóa đơn"
          >
            <span class="material-symbols-outlined text-[18px]">receipt</span>
          </button>

          <!-- Next Status Action Button -->
          ${getNextStatusAction(order)}
        </div>
      </div>
    </div>
  `;
}

function renderOrderCompactRow(order: Order) {
  const totalItemsCount = order.items.reduce((sum, it) => sum + it.quantity, 0);
  const itemsPreview = order.items.map(it => `${it.quantity}x ${it.name}`).join(', ');

  return `
    <div class="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-black/[0.015] transition-colors">
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2 mb-1 flex-wrap">
          <span class="text-[11px] font-mono font-bold text-secondary uppercase">${order.id}</span>
          <span class="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getStatusBadgeClass(order.status)}">
            ${order.status}
          </span>
          <span class="text-[11px] text-secondary/70">${formatTime(order.createdAt)}</span>
        </div>

        <div class="flex items-baseline gap-2">
          <h4 class="font-bold text-sm text-primary truncate">${order.customerName}</h4>
          <span class="text-xs text-secondary shrink-0">${order.phone}</span>
        </div>

        <p class="text-[11px] text-secondary truncate mt-0.5" title="${itemsPreview}">
          <span class="font-bold text-primary/80">${totalItemsCount} món:</span> ${itemsPreview}
        </p>
      </div>

      <div class="text-right shrink-0 flex flex-col items-end justify-between gap-2 pl-2">
        <div>
          <span class="text-[10px] font-bold text-secondary uppercase block">Tổng tiền</span>
          <span class="text-sm font-bold text-primary">${shopStore.formatCurrency(order.totalAmount)}</span>
        </div>

        <div class="flex items-center gap-1.5">
          <button 
            data-order-id="${order.id}" 
            class="view-receipt-btn p-1.5 text-secondary hover:text-primary bg-black/5 hover:bg-black/10 rounded-full cursor-pointer transition-colors"
            title="Xem hóa đơn"
          >
            <span class="material-symbols-outlined text-[16px]">receipt</span>
          </button>
          ${getNextStatusActionCompact(order)}
        </div>
      </div>
    </div>
  `;
}

function getNextStatusAction(order: Order) {
  if (order.status === 'Nhận đơn') {
    return `
      <button 
        data-order-id="${order.id}" 
        data-next-status="Chuẩn bị" 
        data-next-step="2" 
        class="update-status-btn px-4 py-1.5 bg-primary text-white text-xs font-bold rounded-full hover:bg-black/90 cursor-pointer shadow-xs"
      >
        Chuẩn bị món
      </button>
    `;
  }
  if (order.status === 'Chuẩn bị') {
    return `
      <button 
        data-order-id="${order.id}" 
        data-next-status="Hoàn thành" 
        data-next-step="3" 
        class="update-status-btn px-4 py-1.5 bg-green-700 text-white text-xs font-bold rounded-full hover:bg-green-800 cursor-pointer shadow-xs"
      >
        Hoàn tất
      </button>
    `;
  }
  return '';
}

function getNextStatusActionCompact(order: Order) {
  if (order.status === 'Nhận đơn') {
    return `
      <button 
        data-order-id="${order.id}" 
        data-next-status="Chuẩn bị" 
        data-next-step="2" 
        class="update-status-btn px-3 py-1 bg-primary text-white text-[11px] font-bold rounded-full hover:bg-black/90 cursor-pointer shadow-2xs whitespace-nowrap"
      >
        Chuẩn bị
      </button>
    `;
  }
  if (order.status === 'Chuẩn bị') {
    return `
      <button 
        data-order-id="${order.id}" 
        data-next-status="Hoàn thành" 
        data-next-step="3" 
        class="update-status-btn px-3 py-1 bg-green-700 text-white text-[11px] font-bold rounded-full hover:bg-green-800 cursor-pointer shadow-2xs whitespace-nowrap"
      >
        Hoàn tất
      </button>
    `;
  }
  return '';
}

function attachEvents() {
  // View mode toggle buttons
  document.getElementById('view-mode-cards-btn')?.addEventListener('click', () => {
    if (viewMode !== 'cards') {
      viewMode = 'cards';
      localStorage.setItem('msa_orders_view_mode', 'cards');
      renderOrdersPage();
    }
  });

  document.getElementById('view-mode-list-btn')?.addEventListener('click', () => {
    if (viewMode !== 'list') {
      viewMode = 'list';
      localStorage.setItem('msa_orders_view_mode', 'list');
      renderOrdersPage();
    }
  });

  const searchInput = document.getElementById('orders-search-input') as HTMLInputElement;
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = (e.target as HTMLInputElement).value;
      renderOrdersPage();
    });
  }

  document.getElementById('clear-search-btn')?.addEventListener('click', () => {
    searchQuery = '';
    renderOrdersPage();
  });

  document.querySelectorAll('.filter-tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget as HTMLElement;
      statusFilter = target.getAttribute('data-status') || 'Tất cả';
      renderOrdersPage();
    });
  });

  document.querySelectorAll('.update-status-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget as HTMLElement;
      const orderId = target.getAttribute('data-order-id') || '';
      const nextStatus = target.getAttribute('data-next-status') as OrderStatus;
      const nextStep = Number(target.getAttribute('data-next-step')) || 1;

      shopStore.updateOrderStatus(orderId, nextStatus, nextStep);
    });
  });

  document.querySelectorAll('.view-receipt-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const orderId = (e.currentTarget as HTMLElement).getAttribute('data-order-id');
      selectedReceiptOrder = shopStore.orders.find(o => o.id === orderId) || null;
      renderReceiptModal();
    });
  });
}

function renderReceiptModal() {
  const container = document.getElementById('receipt-modal-container');
  if (!container) return;

  if (!selectedReceiptOrder) {
    container.innerHTML = '';
    return;
  }

  const order = selectedReceiptOrder;
  container.innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div class="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
        <div class="text-center border-b border-black/5 pb-4">
          <span class="material-symbols-outlined text-4xl text-primary mb-1">receipt_long</span>
          <h2 class="font-bold text-lg text-primary uppercase">${order.shopName || shopStore.settings.shopName}</h2>
          <p class="text-xs text-secondary">HÓA ĐƠN BÁN HÀNG</p>
          <p class="text-[10px] text-secondary font-mono mt-1">#${order.id}</p>
        </div>

        <div class="text-xs space-y-1">
          <p><strong>Khách hàng:</strong> ${order.customerName}</p>
          <p><strong>Số điện thoại:</strong> ${order.phone}</p>
          <p><strong>Thời gian:</strong> ${formatTime(order.createdAt)}</p>
        </div>

        <div class="border-y border-dashed border-black/20 py-3 space-y-2">
          ${order.items.map(it => `
            <div class="flex justify-between text-xs font-medium">
              <span>${it.quantity}x ${it.name}</span>
              <span>${shopStore.formatCurrency(it.price * it.quantity)}</span>
            </div>
          `).join('')}
        </div>

        <div class="flex justify-between items-center pt-2 text-base font-bold text-primary">
          <span>TỔNG CỘNG</span>
          <span>${shopStore.formatCurrency(order.totalAmount)}</span>
        </div>

        <div class="pt-4 flex gap-2">
          <button id="close-receipt-btn" class="flex-1 py-3 bg-black/5 text-primary text-xs font-bold rounded-full cursor-pointer">
            Đóng
          </button>
          <button id="print-receipt-btn" class="flex-1 py-3 bg-primary text-white text-xs font-bold rounded-full flex items-center justify-center gap-1 cursor-pointer">
            <span class="material-symbols-outlined text-sm">print</span>
            In hóa đơn
          </button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('close-receipt-btn')?.addEventListener('click', () => {
    selectedReceiptOrder = null;
    renderReceiptModal();
  });

  document.getElementById('print-receipt-btn')?.addEventListener('click', () => {
    window.print();
  });
}

function formatTime(timestamp: number) {
  const date = new Date(timestamp);
  return date.toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });
}

function getStatusBadgeClass(status: OrderStatus) {
  switch (status) {
    case 'Nhận đơn': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'Chuẩn bị': return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'Hoàn thành': return 'bg-green-100 text-green-800 border-green-200';
    case 'Đã hủy': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  setupPageWithAuth({
    activeTab: 'orders',
    pageTitle: 'Quản Lý Đơn Hàng',
    render: (ctx) => {
      renderOrdersPage(ctx);
    }
  });

  shopStore.subscribe(() => {
    if (currentAuthCtx) renderOrdersPage();
  });
});
