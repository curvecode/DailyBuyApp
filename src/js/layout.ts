import { shopStore } from './store';
import { authService } from './auth';
import { checkAndShowSplashScreen, openSplashScreen } from './splash';

export { openSplashScreen };

export function appUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = path.replace(/^\/+/, '');
  return `${normalizedBase}${cleanPath}`;
}

export function setupLayout(activeTab: 'create-order' | 'orders' | 'stats' | 'inventory' | 'settings', pageTitle: string) {
  // Check and display flash screen if no logged user
  checkAndShowSplashScreen();

  // Render Top Header
  const headerContainer = document.getElementById('app-header');
  if (headerContainer) {
    headerContainer.innerHTML = `
      <header class="fixed top-0 left-0 right-0 h-16 glass-header border-b border-black/5 z-40 px-6 max-w-xl mx-auto flex items-center justify-between">
        <div class="flex items-center gap-3">
          <a href="${appUrl('index.html')}" class="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-black text-sm shadow-xs hover:opacity-90 transition-opacity">
            M
          </a>
          <div>
            <h1 class="text-base font-bold text-primary tracking-tight leading-none">${pageTitle}</h1>
            <p class="text-[10px] text-secondary font-medium mt-0.5" id="header-shop-name">${shopStore.settings.shopName}</p>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <!-- Offline Indicator -->
          <div id="offline-badge" class="${shopStore.isOffline ? 'flex' : 'hidden'} items-center gap-1 px-2.5 py-1 bg-amber-100 text-amber-900 rounded-full text-[10px] font-bold">
            <span class="material-symbols-outlined text-[14px]">wifi_off</span>
            <span>Offline</span>
          </div>

          <!-- Notification Bell -->
          <div class="relative">
            <button id="notif-btn" class="w-9 h-9 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center transition-colors cursor-pointer" title="Thông báo">
              <span class="material-symbols-outlined text-primary text-[19px]">notifications</span>
              <span id="notif-count" class="${shopStore.unreadNotificationsCount > 0 ? 'flex' : 'hidden'} absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full items-center justify-center border-2 border-white">
                ${shopStore.unreadNotificationsCount}
              </span>
            </button>

            <!-- Notifications Dropdown -->
            <div id="notif-dropdown" class="hidden absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-black/10 p-4 z-50 animate-in fade-in zoom-in-95 duration-150">
              <div class="flex justify-between items-center mb-3 pb-2 border-b border-black/5">
                <h3 class="text-xs font-bold text-primary uppercase tracking-wider">Thông báo</h3>
                <button id="mark-read-btn" class="text-[11px] text-secondary hover:text-primary font-bold cursor-pointer">Đánh dấu đã đọc</button>
              </div>
              <div id="notif-list" class="space-y-2 max-h-60 overflow-y-auto no-scrollbar">
                ${shopStore.notifications.map(n => `
                  <div class="p-2.5 rounded-xl ${n.read ? 'bg-transparent' : 'bg-black/5'} transition-colors">
                    <p class="text-xs font-bold text-primary">${n.title}</p>
                    <p class="text-[11px] text-secondary mt-0.5">${n.message}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- User Profile / Sign In Button -->
          <div id="header-user-container">
            ${renderHeaderUserSnippet()}
          </div>
        </div>
      </header>

      <!-- Global Auth Modal -->
      <div id="global-auth-modal-container"></div>
    `;

    attachHeaderEvents();
  }

  // Render Bottom Navigation Bar according to auth state
  renderBottomNav(activeTab);

  // Subscribe to store updates
  shopStore.subscribe(() => {
    const shopNameEl = document.getElementById('header-shop-name');
    if (shopNameEl) shopNameEl.innerText = shopStore.settings.shopName;

    const offlineBadge = document.getElementById('offline-badge');
    if (offlineBadge) {
      if (shopStore.isOffline) {
        offlineBadge.classList.remove('hidden');
        offlineBadge.classList.add('flex');
      } else {
        offlineBadge.classList.add('hidden');
        offlineBadge.classList.remove('flex');
      }
    }
  });

  // Subscribe to auth service updates to re-render nav bar and user status
  authService.subscribe(() => {
    renderBottomNav(activeTab);

    const userContainer = document.getElementById('header-user-container');
    if (userContainer) {
      userContainer.innerHTML = renderHeaderUserSnippet();
      attachUserSnippetEvents();
    }
    const shopNameEl = document.getElementById('header-shop-name');
    if (shopNameEl && authService.currentShop) {
      shopNameEl.innerText = authService.currentShop.name;
    }
  });
}

export function renderBottomNav(activeTab: 'create-order' | 'orders' | 'stats' | 'inventory' | 'settings') {
  const navContainer = document.getElementById('app-nav');
  if (!navContainer) return;

  const isLoggedIn = authService.isLoggedIn;

  const tabs = [
    { id: 'create-order', href: appUrl('index.html'), icon: 'post_add', label: 'Tạo đơn' },
    { id: 'orders', href: appUrl('orders.html'), icon: 'receipt_long', label: 'Đơn hàng' },
    { id: 'stats', href: appUrl('stats.html'), icon: 'insights', label: 'Thống kê' },
    { id: 'inventory', href: appUrl('inventory.html'), icon: 'inventory_2', label: 'Kho' },
    { id: 'settings', href: appUrl('settings.html'), icon: 'settings', label: 'Cài đặt' },
  ];

  if (!isLoggedIn) {
    // All tabs dimmed and disabled when not logged in
    navContainer.innerHTML = `
      <nav class="fixed bottom-0 left-0 right-0 h-16 glass-header border-t border-black/5 z-40 px-4 max-w-xl mx-auto flex items-center justify-around select-none">
        ${tabs.map(tab => `
          <div 
            class="flex flex-col items-center gap-1 opacity-30 text-secondary pointer-events-none select-none cursor-not-allowed py-1 px-2"
            aria-disabled="true"
          >
            <span class="material-symbols-outlined text-[22px]">${tab.icon}</span>
            <span class="text-[10px] tracking-tight">${tab.label}</span>
          </div>
        `).join('')}
      </nav>
    `;
    return;
  }

  // Normal active tabs when logged in
  navContainer.innerHTML = `
    <nav class="fixed bottom-0 left-0 right-0 h-16 glass-header border-t border-black/5 z-40 px-4 max-w-xl mx-auto flex items-center justify-around">
      ${tabs.map(tab => {
        const isActive = activeTab === tab.id;
        return `
          <a href="${tab.href}" class="flex flex-col items-center gap-1 transition-all ${isActive ? 'text-primary scale-105 font-bold' : 'text-secondary hover:text-primary'}">
            <span class="material-symbols-outlined text-[22px]" ${isActive ? 'style="font-variation-settings: \'FILL\' 1;"' : ''}>${tab.icon}</span>
            <span class="text-[10px] tracking-tight">${tab.label}</span>
          </a>
        `;
      }).join('')}
    </nav>
  `;
}

export interface AuthGuardContext {
  shopId: string;
  shopName: string;
  user: any;
  profile: any;
  shop: any;
}

/**
 * Centralized Authentication Guard for All Pages
 * Guarantees that if the user is already logged in (even across tab switches),
 * the page renders immediately without flashing any locked screen.
 */
export function setupPageWithAuth(options: {
  activeTab: 'create-order' | 'orders' | 'stats' | 'inventory' | 'settings';
  pageTitle: string;
  render: (ctx: AuthGuardContext) => void;
}) {
  setupLayout(options.activeTab, options.pageTitle);

  const runCheck = () => {
    const contentEl = document.getElementById('page-content');
    if (!contentEl) return;

    // 1. If user is logged in (resolved via active auth or synchronous session cache)
    if (authService.isLoggedIn) {
      const ctx = authService.getActiveShopContext();
      options.render(ctx as AuthGuardContext);
      return;
    }

    // 2. If auth is still loading (cold first-time boot before Firebase resolves)
    if (authService.isAuthLoading) {
      contentEl.innerHTML = `
        <div class="pt-32 pb-28 px-6 max-w-md mx-auto text-center animate-in fade-in duration-150">
          <div class="bg-white/95 rounded-3xl p-8 border border-black/5 shadow-[0_12px_40px_rgba(0,0,0,0.04)] space-y-3">
            <div class="w-8 h-8 rounded-full border-2 border-primary/20 border-t-primary animate-spin mx-auto"></div>
            <p class="text-xs text-secondary font-medium">Đang kiểm tra thông tin cửa hàng...</p>
          </div>
        </div>
      `;
      return;
    }

    // 3. User is definitely not logged in
    contentEl.innerHTML = renderAuthLockedScreen(options.pageTitle);
    document.getElementById('auth-gate-login-btn')?.addEventListener('click', () => {
      openSplashScreen();
    });
  };

  runCheck();

  const unsubAuth = authService.subscribe(() => {
    runCheck();
  });

  return unsubAuth;
}

export function renderAuthLockedScreen(pageTitle: string): string {
  return `
    <div class="pt-24 pb-28 px-6 max-w-md mx-auto text-center animate-in fade-in zoom-in-95 duration-200">
      <div class="bg-white/95 rounded-3xl p-8 border border-black/5 shadow-[0_12px_40px_rgba(0,0,0,0.06)] backdrop-blur-md space-y-4">
        <div class="w-16 h-16 rounded-2xl bg-neutral-900 text-white mx-auto flex items-center justify-center shadow-lg">
          <span class="material-symbols-outlined text-3xl">lock</span>
        </div>
        
        <div>
          <span class="text-[10px] font-extrabold uppercase tracking-widest text-secondary block">TÍNH NĂNG TẠM KHÓA</span>
          <h2 class="text-xl font-bold text-primary mt-1">${pageTitle}</h2>
          <p class="text-xs text-secondary mt-2 leading-relaxed">
            Bạn chưa đăng nhập. Tất cả các tab và dữ liệu đã được khóa. Vui lòng đăng nhập tài khoản Google hoặc Apple để truy cập cửa hàng của bạn.
          </p>
        </div>

        <button 
          id="auth-gate-login-btn" 
          type="button"
          class="w-full h-12 bg-primary text-white text-xs font-bold rounded-full flex items-center justify-center gap-2 hover:bg-black/90 active:scale-95 transition-all shadow-xs cursor-pointer mt-2"
        >
          <span class="material-symbols-outlined text-base">login</span>
          <span>Đăng nhập ngay</span>
        </button>
      </div>
    </div>
  `;
}

function renderHeaderUserSnippet(): string {
  if (authService.isLoggedIn && (authService.userProfile || authService.currentUser)) {
    const profile = authService.userProfile;
    const displayName = profile?.displayName || authService.currentUser?.displayName || 'Tài khoản';
    const email = profile?.email || authService.currentUser?.email || '';
    const photoURL = profile?.photoURL || authService.currentUser?.photoURL || 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzQFI4tFa79PfOo7_xXxbsOC7g1GLXLDsLDFunN9vsVUuftwlTA1sCGafmClNCoW9J4hawNG2zcm6-_PcxNRuBApjrdshM8WIxpwXH7yNQEEh1gCL-CsnW-vsA6A700UB8aT5zGOAwLmMx3qHhM203ZOhp3iHQH2X45mfN96NhF3oWxlITeSn8Y-ReQ6qfxFnuw0ecLjCNURb4XwbWwxx4l5NK_Mwa6agzQXNnUC-41gHJWX9d3oZ_GvR9bJmBHC3AS6giQcAxw5g';
    const isApple = profile?.provider?.includes('apple');
    return `
      <a href="${appUrl('settings.html')}" class="flex items-center gap-1.5 p-1 pr-2 bg-black/5 hover:bg-black/10 rounded-full transition-colors cursor-pointer group" title="${displayName} (${email})">
        <div class="relative w-7 h-7 rounded-full overflow-hidden bg-white border border-black/10">
          <img src="${photoURL}" class="w-full h-full object-cover" alt="${displayName}" />
        </div>
        <span class="text-[11px] font-bold text-primary max-w-[80px] truncate hidden sm:inline">
          ${displayName}
        </span>
        <span class="w-2 h-2 rounded-full ${isApple ? 'bg-black' : 'bg-blue-600'}"></span>
      </a>
    `;
  }

  return `
    <button id="open-auth-modal-btn" class="h-8 px-3 bg-primary text-white text-[11px] font-bold rounded-full flex items-center gap-1 hover:bg-black/80 active:scale-95 transition-all shadow-xs cursor-pointer">
      <span class="material-symbols-outlined text-[15px]">login</span>
      <span>Đăng nhập</span>
    </button>
  `;
}

function attachHeaderEvents() {
  const notifBtn = document.getElementById('notif-btn');
  const notifDropdown = document.getElementById('notif-dropdown');
  const markReadBtn = document.getElementById('mark-read-btn');

  if (notifBtn && notifDropdown) {
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!notifDropdown.contains(e.target as Node) && !notifBtn.contains(e.target as Node)) {
        notifDropdown.classList.add('hidden');
      }
    });
  }

  if (markReadBtn) {
    markReadBtn.addEventListener('click', () => {
      shopStore.markNotificationsAsRead();
      const countBadge = document.getElementById('notif-count');
      if (countBadge) countBadge.classList.add('hidden');
      const notifList = document.getElementById('notif-list');
      if (notifList) {
        notifList.querySelectorAll('div').forEach(el => el.classList.remove('bg-black/5'));
      }
    });
  }

  attachUserSnippetEvents();
}

function attachUserSnippetEvents() {
  const openAuthBtn = document.getElementById('open-auth-modal-btn');
  if (openAuthBtn) {
    openAuthBtn.addEventListener('click', () => {
      openSplashScreen();
    });
  }
}

export function openGlobalAuthModal() {
  const container = document.getElementById('global-auth-modal-container');
  if (!container) return;

  container.innerHTML = `
    <div id="auth-modal-backdrop" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div class="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-black/5 space-y-5 animate-in zoom-in-95 duration-200">
        <!-- Header -->
        <div class="flex justify-between items-start">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-primary text-white flex items-center justify-center font-black text-base shadow-xs">
              M
            </div>
            <div>
              <h2 class="font-bold text-lg text-primary leading-tight">Đăng Nhập / Đăng Ký</h2>
              <p class="text-xs text-secondary mt-0.5">Minimalist Shop Admin</p>
            </div>
          </div>
          <button id="close-auth-modal-btn" class="p-1 hover:bg-black/5 rounded-full cursor-pointer text-secondary">
            <span class="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <!-- Description -->
        <p class="text-xs text-secondary leading-relaxed">
          Đăng nhập hoặc đăng ký bằng tài khoản Google hoặc Apple. Tài khoản của bạn sẽ được liên kết và quản lý đồng bộ trực tiếp trên <strong>Firebase Firestore</strong>.
        </p>

        <!-- Provider Sign In Buttons -->
        <div class="space-y-3 pt-1">
          <!-- Google Button -->
          <button 
            id="google-signin-btn"
            class="w-full h-12 px-4 bg-white border border-black/15 hover:border-black/30 hover:bg-black/[0.02] text-primary rounded-full font-bold text-xs flex items-center justify-center gap-3 shadow-xs active:scale-[0.98] transition-all cursor-pointer"
          >
            <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
              <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12s.45 3.84 1.25 5.42l4.03-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
            </svg>
            <span>Tiếp tục với Google</span>
          </button>

          <!-- Apple Button -->
          <button 
            id="apple-signin-btn"
            class="w-full h-12 px-4 bg-black text-white hover:bg-black/90 rounded-full font-bold text-xs flex items-center justify-center gap-3 shadow-xs active:scale-[0.98] transition-all cursor-pointer"
          >
            <svg class="w-4 h-4 fill-white shrink-0" viewBox="0 0 24 24">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.76 1.05-1.82.93-2.87-.91.04-2.01.61-2.65 1.37-.57.66-.99 1.74-.86 2.76 1.02.08 2.02-.55 2.58-1.26z"/>
            </svg>
            <span>Tiếp tục với Apple</span>
          </button>
        </div>

        <div id="auth-status-msg" class="hidden text-xs p-3 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
        </div>

        <div class="pt-2 border-t border-black/5 text-[11px] text-secondary text-center">
          Mỗi người dùng sẽ sở hữu một Shop và có thể quản lý nhiều thành viên thuộc Shop trong mục <strong>Cài đặt</strong>.
        </div>
      </div>
    </div>
  `;

  document.getElementById('close-auth-modal-btn')?.addEventListener('click', closeGlobalAuthModal);

  document.getElementById('google-signin-btn')?.addEventListener('click', async () => {
    const statusMsg = document.getElementById('auth-status-msg');
    const googleBtn = document.getElementById('google-signin-btn');
    if (googleBtn) {
      googleBtn.innerHTML = `
        <span class="material-symbols-outlined text-sm animate-spin">progress_activity</span>
        <span>Đang kết nối Google...</span>
      `;
    }
    const result = await authService.loginWithGoogle();
    if (result.success) {
      closeGlobalAuthModal();
    } else {
      if (statusMsg) {
        statusMsg.innerText = result.error || 'Đăng nhập Google không thành công';
        statusMsg.classList.remove('hidden');
      }
      if (googleBtn) {
        googleBtn.innerHTML = `
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12s.45 3.84 1.25 5.42l4.03-3.15z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
          </svg>
          <span>Thử lại với Google</span>
        `;
      }
    }
  });

  document.getElementById('apple-signin-btn')?.addEventListener('click', async () => {
    const statusMsg = document.getElementById('auth-status-msg');
    const appleBtn = document.getElementById('apple-signin-btn');
    if (appleBtn) {
      appleBtn.innerHTML = `
        <span class="material-symbols-outlined text-sm animate-spin">progress_activity</span>
        <span>Đang kết nối Apple...</span>
      `;
    }
    const result = await authService.loginWithApple();
    if (result.success) {
      closeGlobalAuthModal();
    } else {
      if (statusMsg) {
        statusMsg.innerText = result.error || 'Đăng nhập Apple không thành công';
        statusMsg.classList.remove('hidden');
      }
      if (appleBtn) {
        appleBtn.innerHTML = `
          <svg class="w-4 h-4 fill-white shrink-0" viewBox="0 0 24 24">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.76 1.05-1.82.93-2.87-.91.04-2.01.61-2.65 1.37-.57.66-.99 1.74-.86 2.76 1.02.08 2.02-.55 2.58-1.26z"/>
          </svg>
          <span>Thử lại với Apple</span>
        `;
      }
    }
  });
}

export function closeGlobalAuthModal() {
  const container = document.getElementById('global-auth-modal-container');
  if (container) {
    container.innerHTML = '';
  }
}
