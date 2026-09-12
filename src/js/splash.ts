import { authService } from './auth';
import { shopStore } from './store';
import type { Shop } from '../types';

let currentTab: 'signup' | 'configure' = 'signup';
let isProcessing = false;
let statusMessage: string | null = null;
let statusType: 'info' | 'error' | 'success' = 'info';

export function checkAndShowSplashScreen(force: boolean = false) {
  // If already logged in and not forced, don't show
  if (!force && authService.isLoggedIn) {
    closeSplashScreen();
    return;
  }

  // Check if session dismissed (only if not forced)
  if (!force && sessionStorage.getItem('splash_dismissed') === 'true') {
    return;
  }

  // If auth is still loading, wait until it resolves and check again
  if (authService.isAuthLoading && !force) {
    const unsub = authService.subscribe(() => {
      unsub();
      if (!authService.isLoggedIn) {
        renderSplashScreen();
      }
    });
    return;
  }

  renderSplashScreen();
}

export function openSplashScreen() {
  currentTab = authService.currentUser ? 'configure' : 'signup';
  statusMessage = null;
  renderSplashScreen();
}

export function closeSplashScreen() {
  sessionStorage.setItem('splash_dismissed', 'true');
  const overlay = document.getElementById('flash-screen-overlay');
  if (overlay) {
    overlay.classList.add('opacity-0', 'scale-95');
    setTimeout(() => {
      overlay.remove();
    }, 250);
  }
}

export function renderSplashScreen() {
  let overlay = document.getElementById('flash-screen-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'flash-screen-overlay';
    overlay.className = 'fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-md flex items-center justify-center p-4 transition-all duration-200';
    document.body.appendChild(overlay);
  }

  const user = authService.currentUser;
  const profile = authService.userProfile;
  const shop = authService.currentShop;

  const defaultShopName = shop?.name || authService.pendingShopConfig?.name || shopStore.settings.shopName || 'Cửa Hàng Của Tôi';
  const defaultPhone = shop?.phone || authService.pendingShopConfig?.phone || shopStore.settings.phone || '0988 123 456';
  const defaultCurrency = shop?.currency || authService.pendingShopConfig?.currency || shopStore.settings.currency || 'VND';
  const defaultCategory = shop?.category || authService.pendingShopConfig?.category || 'Thời trang & Bán lẻ';
  const defaultAddress = shop?.address || authService.pendingShopConfig?.address || 'Hà Nội, Việt Nam';
  const defaultNote = shop?.note || authService.pendingShopConfig?.note || 'Cảm ơn quý khách đã mua sắm!';

  overlay.innerHTML = `
    <div class="bg-white text-primary w-full max-w-md rounded-3xl shadow-2xl border border-black/10 overflow-hidden animate-in zoom-in-95 duration-200 my-auto">
      
      <!-- Top Brand Header Banner -->
      <div class="bg-gradient-to-b from-neutral-900 to-black text-white p-6 relative">
        <button id="splash-close-btn" class="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors text-white/80 hover:text-white cursor-pointer" title="Đóng">
          <span class="material-symbols-outlined text-[18px]">close</span>
        </button>

        <div class="flex items-center gap-3.5">
          <div class="w-12 h-12 rounded-2xl bg-white text-black flex items-center justify-center font-black text-xl shadow-lg shrink-0">
            M
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <span class="text-[10px] tracking-widest uppercase font-bold text-neutral-400">Minimalist POS</span>
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            </div>
            <h2 class="text-xl font-bold tracking-tight text-white leading-tight">Minimalist Shop Admin</h2>
          </div>
        </div>

        <p class="text-xs text-neutral-300 mt-3 leading-relaxed">
          Hệ thống quản lý đơn hàng & cửa hàng tinh gọn. Đăng ký tài khoản để đồng bộ dữ liệu đám mây trên Firebase Firestore và cấu hình thông tin cửa hàng của bạn.
        </p>

        <!-- Feature Pills -->
        <div class="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-center">
          <div class="p-2 rounded-xl bg-white/5 border border-white/5">
            <span class="material-symbols-outlined text-amber-300 text-[18px] block mb-0.5">bolt</span>
            <span class="text-[10px] font-bold text-neutral-200">Tạo đơn 1 chạm</span>
          </div>
          <div class="p-2 rounded-xl bg-white/5 border border-white/5">
            <span class="material-symbols-outlined text-blue-300 text-[18px] block mb-0.5">inventory_2</span>
            <span class="text-[10px] font-bold text-neutral-200">Kho thời gian thực</span>
          </div>
          <div class="p-2 rounded-xl bg-white/5 border border-white/5">
            <span class="material-symbols-outlined text-emerald-300 text-[18px] block mb-0.5">group</span>
            <span class="text-[10px] font-bold text-neutral-200">Đa thành viên</span>
          </div>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="flex border-b border-black/5 bg-neutral-50 px-4 pt-3 gap-2">
        <button 
          id="tab-signup-btn"
          class="flex-1 pb-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            currentTab === 'signup'
              ? 'border-primary text-primary'
              : 'border-transparent text-secondary hover:text-primary'
          }"
        >
          <span class="material-symbols-outlined text-[16px]">account_circle</span>
          <span>${user ? 'Tài Khoản Liên Kết' : '1. Đăng Ký / Đăng Nhập'}</span>
        </button>

        <button 
          id="tab-configure-btn"
          class="flex-1 pb-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            currentTab === 'configure'
              ? 'border-primary text-primary'
              : 'border-transparent text-secondary hover:text-primary'
          }"
        >
          <span class="material-symbols-outlined text-[16px]">store</span>
          <span>2. Cấu Hình Cửa Hàng</span>
        </button>
      </div>

      <!-- Body Content -->
      <div class="p-6 space-y-4">
        ${statusMessage ? `
          <div class="p-3 rounded-2xl text-xs flex items-center gap-2 ${
            statusType === 'error'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : (statusType === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-blue-50 text-blue-800 border border-blue-200')
          }">
            <span class="material-symbols-outlined text-[18px]">
              ${statusType === 'error' ? 'error' : (statusType === 'success' ? 'check_circle' : 'info')}
            </span>
            <span>${statusMessage}</span>
          </div>
        ` : ''}

        ${currentTab === 'signup' ? renderSignupTab(user, profile) : renderConfigureTab({
          name: defaultShopName,
          phone: defaultPhone,
          currency: defaultCurrency,
          category: defaultCategory,
          address: defaultAddress,
          note: defaultNote
        }, user)}
      </div>

      <!-- Footer Help / Guest link -->
      <div class="bg-neutral-50 px-6 py-3 border-t border-black/5 flex items-center justify-between text-[11px] text-secondary">
        <span>Không mất phí & bảo mật cloud</span>
        <button id="explore-guest-btn" class="font-bold text-primary hover:underline cursor-pointer flex items-center gap-1">
          <span>Dùng thử dữ liệu mẫu</span>
          <span class="material-symbols-outlined text-[13px]">arrow_forward</span>
        </button>
      </div>
    </div>
  `;

  attachSplashEvents();
}

function renderSignupTab(user: any, profile: any): string {
  if (user && profile) {
    const isApple = profile.provider?.includes('apple');
    return `
      <div class="space-y-4">
        <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3">
          <div class="relative w-12 h-12 rounded-full overflow-hidden bg-white border border-black/10 shrink-0">
            <img src="${profile.photoURL || 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzQFI4tFa79PfOo7_xXxbsOC7g1GLXLDsLDFunN9vsVUuftwlTA1sCGafmClNCoW9J4hawNG2zcm6-_PcxNRuBApjrdshM8WIxpwXH7yNQEEh1gCL-CsnW-vsA6A700UB8aT5zGOAwLmMx3qHhM203ZOhp3iHQH2X45mfN96NhF3oWxlITeSn8Y-ReQ6qfxFnuw0ecLjCNURb4XwbWwxx4l5NK_Mwa6agzQXNnUC-41gHJWX9d3oZ_GvR9bJmBHC3AS6giQcAxw5g'}" class="w-full h-full object-cover" />
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <h4 class="font-bold text-sm text-primary truncate">${profile.displayName}</h4>
              <span class="text-[10px] font-bold px-2 py-0.2 rounded-full ${isApple ? 'bg-black text-white' : 'bg-blue-100 text-blue-800'}">
                ${isApple ? 'Apple' : 'Google'}
              </span>
            </div>
            <p class="text-[11px] text-secondary truncate mt-0.5">${profile.email}</p>
            <p class="text-[10px] text-emerald-700 font-bold mt-1">Đã kết nối Firestore Cloud</p>
          </div>
        </div>

        <p class="text-xs text-secondary leading-relaxed">
          Tài khoản của bạn đã được kết nối thành công. Hãy chuyển qua bước <strong>Cấu hình Cửa Hàng</strong> để cập nhật tên shop, tiền tệ và số điện thoại.
        </p>

        <div class="pt-2">
          <button 
            id="go-to-config-btn"
            class="w-full h-12 bg-primary hover:bg-black/90 text-white rounded-full font-bold text-xs flex items-center justify-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all"
          >
            <span>Tiếp tục Cấu hình Cửa Hàng</span>
            <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="space-y-4">
      <p class="text-xs text-secondary leading-relaxed">
        Chọn tài khoản để đăng ký hoặc đăng nhập. Hệ thống sẽ tự động khởi tạo không gian Shop trên Firestore:
      </p>

      <!-- Google Sign In Button -->
      <button 
        id="splash-google-signin"
        class="w-full h-12 px-4 bg-white border border-black/15 hover:border-black/30 hover:bg-black/[0.02] text-primary rounded-full font-bold text-xs flex items-center justify-center gap-3 shadow-xs active:scale-[0.98] transition-all cursor-pointer ${
          isProcessing ? 'opacity-50 pointer-events-none' : ''
        }"
      >
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
          <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12s.45 3.84 1.25 5.42l4.03-3.15z"/>
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
        </svg>
        <span>Đăng ký / Đăng nhập với Google</span>
      </button>

      <!-- Apple Sign In Button -->
      <button 
        id="splash-apple-signin"
        class="w-full h-12 px-4 bg-black text-white hover:bg-black/90 rounded-full font-bold text-xs flex items-center justify-center gap-3 shadow-xs active:scale-[0.98] transition-all cursor-pointer ${
          isProcessing ? 'opacity-50 pointer-events-none' : ''
        }"
      >
        <svg class="w-4 h-4 fill-white shrink-0" viewBox="0 0 24 24">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.76 1.05-1.82.93-2.87-.91.04-2.01.61-2.65 1.37-.57.66-.99 1.74-.86 2.76 1.02.08 2.02-.55 2.58-1.26z"/>
        </svg>
        <span>Đăng ký / Đăng nhập với Apple</span>
      </button>

      <div class="pt-2 text-center">
        <button id="switch-to-config-first-btn" class="text-xs font-bold text-primary hover:underline cursor-pointer inline-flex items-center gap-1">
          <span class="material-symbols-outlined text-[16px]">tune</span>
          <span>Thiết lập tên & thông tin Shop trước</span>
        </button>
      </div>
    </div>
  `;
}

function renderConfigureTab(shopConfig: {
  name: string;
  phone: string;
  currency: string;
  category: string;
  address: string;
  note: string;
}, user: any): string {
  return `
    <form id="splash-shop-form" class="space-y-3.5">
      <div>
        <label class="text-[11px] font-bold text-secondary block mb-1 uppercase tracking-wider">
          TÊN CỬA HÀNG CỦA BẠN *
        </label>
        <input 
          id="splash-input-shopname"
          type="text"
          required
          value="${shopConfig.name}"
          placeholder="VD: Tiệm Cà Phê Mộc, Levents Concept..."
          class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-2.5 font-bold text-xs text-primary focus:ring-2 focus:ring-primary focus:bg-white outline-none"
        />
      </div>

      <div class="grid grid-cols-2 gap-2.5">
        <div>
          <label class="text-[11px] font-bold text-secondary block mb-1 uppercase tracking-wider">
            NGÀNH HÀNG
          </label>
          <select id="splash-select-category" class="w-full bg-black/5 border border-black/5 rounded-2xl px-3 py-2.5 font-bold text-xs text-primary focus:ring-2 focus:ring-primary outline-none cursor-pointer">
            <option value="Thời trang & Bán lẻ" ${shopConfig.category.includes('Thời trang') ? 'selected' : ''}>Thời trang & Bán lẻ</option>
            <option value="Ăn uống & F&B" ${shopConfig.category.includes('F&B') || shopConfig.category.includes('Ăn uống') ? 'selected' : ''}>Ăn uống & F&B</option>
            <option value="Mỹ phẩm & Chăm sóc" ${shopConfig.category.includes('Mỹ phẩm') ? 'selected' : ''}>Mỹ phẩm & Chăm sóc</option>
            <option value="Tạp hóa & Đồ gia dụng" ${shopConfig.category.includes('Tạp hóa') ? 'selected' : ''}>Tạp hóa & Tiện lợi</option>
            <option value="Dịch vụ & Khác" ${shopConfig.category.includes('Dịch vụ') ? 'selected' : ''}>Dịch vụ & Khác</option>
          </select>
        </div>

        <div>
          <label class="text-[11px] font-bold text-secondary block mb-1 uppercase tracking-wider">
            ĐƠN VỊ TIỀN TỆ
          </label>
          <select id="splash-select-currency" class="w-full bg-black/5 border border-black/5 rounded-2xl px-3 py-2.5 font-bold text-xs text-primary focus:ring-2 focus:ring-primary outline-none cursor-pointer">
            <option value="VND" ${shopConfig.currency === 'VND' ? 'selected' : ''}>VND (₫)</option>
            <option value="USD" ${shopConfig.currency === 'USD' ? 'selected' : ''}>USD ($)</option>
          </select>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2.5">
        <div>
          <label class="text-[11px] font-bold text-secondary block mb-1 uppercase tracking-wider">
            HOTLINE / SĐT
          </label>
          <input 
            id="splash-input-phone"
            type="text"
            value="${shopConfig.phone}"
            placeholder="09xx..."
            class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-2.5 font-bold text-xs text-primary focus:ring-2 focus:ring-primary focus:bg-white outline-none"
          />
        </div>

        <div>
          <label class="text-[11px] font-bold text-secondary block mb-1 uppercase tracking-wider">
            ĐỊA CHỈ SHOP
          </label>
          <input 
            id="splash-input-address"
            type="text"
            value="${shopConfig.address}"
            placeholder="Số nhà, đường, quận..."
            class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-2.5 font-bold text-xs text-primary focus:ring-2 focus:ring-primary focus:bg-white outline-none"
          />
        </div>
      </div>

      <div>
        <label class="text-[11px] font-bold text-secondary block mb-1 uppercase tracking-wider">
          LỜI CẢM ƠN TRÊN HÓA ĐƠN
        </label>
        <input 
          id="splash-input-note"
          type="text"
          value="${shopConfig.note}"
          placeholder="Cảm ơn quý khách đã mua sắm!"
          class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-2.5 font-medium text-xs text-primary focus:ring-2 focus:ring-primary focus:bg-white outline-none"
        />
      </div>

      <div class="pt-2 space-y-2">
        <button 
          type="submit"
          id="splash-submit-config-btn"
          class="w-full h-12 bg-primary hover:bg-black/90 text-white rounded-full font-bold text-xs flex items-center justify-center gap-2 shadow-xs cursor-pointer active:scale-95 transition-all"
        >
          <span class="material-symbols-outlined text-[18px]">check</span>
          <span>${user ? 'Lưu Cấu Hình & Vào Ứng Dụng' : 'Lưu Cấu Hình & Tiếp Tục'}</span>
        </button>

        ${!user ? `
          <p class="text-[10px] text-secondary text-center">
            Sau khi lưu cấu hình, bạn có thể đăng nhập Google/Apple để bảo vệ dữ liệu hoặc bắt đầu dùng thử ngay.
          </p>
        ` : ''}
      </div>
    </form>
  `;
}

function attachSplashEvents() {
  document.getElementById('splash-close-btn')?.addEventListener('click', () => {
    closeSplashScreen();
  });

  document.getElementById('explore-guest-btn')?.addEventListener('click', () => {
    closeSplashScreen();
  });

  document.getElementById('tab-signup-btn')?.addEventListener('click', () => {
    currentTab = 'signup';
    renderSplashScreen();
  });

  document.getElementById('tab-configure-btn')?.addEventListener('click', () => {
    currentTab = 'configure';
    renderSplashScreen();
  });

  document.getElementById('go-to-config-btn')?.addEventListener('click', () => {
    currentTab = 'configure';
    renderSplashScreen();
  });

  document.getElementById('switch-to-config-first-btn')?.addEventListener('click', () => {
    currentTab = 'configure';
    renderSplashScreen();
  });

  // Google Sign In
  document.getElementById('splash-google-signin')?.addEventListener('click', async () => {
    isProcessing = true;
    statusMessage = 'Đang kết nối tài khoản Google...';
    statusType = 'info';
    renderSplashScreen();

    const result = await authService.loginWithGoogle();
    isProcessing = false;
    if (result.success) {
      statusMessage = `Đăng nhập thành công! Chào mừng ${authService.userProfile?.displayName || 'bạn'}.`;
      statusType = 'success';
      currentTab = 'configure';
      renderSplashScreen();
      setTimeout(() => {
        // Automatically smoothly close if they don't change config
        closeSplashScreen();
      }, 1500);
    } else {
      statusMessage = result.error || 'Đăng nhập Google không thành công.';
      statusType = 'error';
      renderSplashScreen();
    }
  });

  // Apple Sign In
  document.getElementById('splash-apple-signin')?.addEventListener('click', async () => {
    isProcessing = true;
    statusMessage = 'Đang kết nối tài khoản Apple...';
    statusType = 'info';
    renderSplashScreen();

    const result = await authService.loginWithApple();
    isProcessing = false;
    if (result.success) {
      statusMessage = `Đăng nhập thành công! Chào mừng ${authService.userProfile?.displayName || 'bạn'}.`;
      statusType = 'success';
      currentTab = 'configure';
      renderSplashScreen();
      setTimeout(() => {
        closeSplashScreen();
      }, 1500);
    } else {
      statusMessage = result.error || 'Đăng nhập Apple không thành công.';
      statusType = 'error';
      renderSplashScreen();
    }
  });

  // Submit Shop Config Form
  document.getElementById('splash-shop-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = (document.getElementById('splash-input-shopname') as HTMLInputElement)?.value.trim();
    const category = (document.getElementById('splash-select-category') as HTMLSelectElement)?.value;
    const currency = (document.getElementById('splash-select-currency') as HTMLSelectElement)?.value as 'VND' | 'USD';
    const phone = (document.getElementById('splash-input-phone') as HTMLInputElement)?.value.trim();
    const address = (document.getElementById('splash-input-address') as HTMLInputElement)?.value.trim();
    const note = (document.getElementById('splash-input-note') as HTMLInputElement)?.value.trim();

    if (!name) {
      statusMessage = 'Vui lòng nhập tên cửa hàng';
      statusType = 'error';
      renderSplashScreen();
      return;
    }

    const configData: Partial<Shop> = {
      name,
      category,
      currency,
      phone,
      address,
      note
    };

    const submitBtn = document.getElementById('splash-submit-config-btn');
    if (submitBtn) {
      submitBtn.innerHTML = `
        <span class="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
        <span>Đang lưu thông tin...</span>
      `;
    }

    // Save configuration
    await authService.updateShopInfo(configData);

    statusMessage = `Đã lưu cấu hình cửa hàng "${name}" thành công!`;
    statusType = 'success';
    renderSplashScreen();

    setTimeout(() => {
      closeSplashScreen();
      shopStore.addNotification({
        title: 'Cửa hàng đã sẵn sàng',
        message: `Đã cấu hình ${name} (${currency}) thành công.`,
        type: 'system'
      });
    }, 1000);
  });
}
