import { shopStore } from './store';
import { setupLayout, openSplashScreen } from './layout';
import { authService } from './auth';
import type { UserRole, ShopMember } from '../types';

let isSaving = false;
let isAddingMember = false;
let showAddMemberModal = false;
let authActionLoading: string | null = null;
let authErrorMessage: string | null = null;

function renderPage() {
  setupLayout('settings', 'Cài Đặt');

  const appEl = document.getElementById('page-content');
  if (!appEl) return;

  const isLoggedIn = authService.isLoggedIn;
  const user = authService.currentUser || (isLoggedIn ? { uid: authService.userProfile?.uid } as any : null);
  const profile = authService.userProfile;
  const currentShop = authService.currentShop;
  const members = authService.shopMembers;

  appEl.innerHTML = `
    <div class="pb-36 pt-20 max-w-xl mx-auto space-y-6">
      
      <!-- Account & Auth Section -->
      <section class="px-6">
        ${renderAuthCard(user, profile)}
      </section>

      ${isLoggedIn ? `
        <!-- Shop Information & Members Section -->
        <section class="px-6 space-y-4">
          ${renderShopAndMembersSection(currentShop, members, profile)}
        </section>

        <!-- Shop Configuration Section -->
        <section class="px-6">
          <div class="bg-white rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-black/5 p-6 space-y-5">
            <h3 class="text-xs font-bold text-secondary uppercase tracking-wider flex items-center justify-between">
              <span>Cấu hình Cửa Hàng</span>
              <span class="text-[11px] font-normal lowercase text-neutral-400">cài đặt cơ bản</span>
            </h3>

            <div class="space-y-4">
              <div>
              <label class="text-[11px] font-bold text-secondary block mb-1.5 px-1 uppercase tracking-wider">
                TÊN CỬA HÀNG HIỂN THỊ
              </label>
              <input 
                id="shop-name-input"
                type="text"
                value="${currentShop ? currentShop.name : shopStore.settings.shopName}"
                placeholder="Nhập tên shop..."
                class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-3 font-semibold text-sm text-primary focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-[11px] font-bold text-secondary block mb-1.5 px-1 uppercase tracking-wider">
                  NGÀNH HÀNG
                </label>
                <select id="shop-category-select" class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-3 font-semibold text-sm text-primary focus:ring-2 focus:ring-primary outline-none cursor-pointer">
                  <option value="Thời trang & Bán lẻ" ${(currentShop?.category || '').includes('Thời trang') ? 'selected' : ''}>Thời trang & Bán lẻ</option>
                  <option value="Ăn uống & F&B" ${(currentShop?.category || '').includes('Ăn uống') || (currentShop?.category || '').includes('F&B') ? 'selected' : ''}>Ăn uống & F&B</option>
                  <option value="Mỹ phẩm & Chăm sóc" ${(currentShop?.category || '').includes('Mỹ phẩm') ? 'selected' : ''}>Mỹ phẩm & Chăm sóc</option>
                  <option value="Tạp hóa & Tiện lợi" ${(currentShop?.category || '').includes('Tạp hóa') ? 'selected' : ''}>Tạp hóa & Tiện lợi</option>
                  <option value="Dịch vụ & Khác" ${(currentShop?.category || '').includes('Dịch vụ') ? 'selected' : ''}>Dịch vụ & Khác</option>
                </select>
              </div>

              <div>
                <label class="text-[11px] font-bold text-secondary block mb-1.5 px-1 uppercase tracking-wider">
                  TIỀN TỆ
                </label>
                <select id="currency-select" class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-3 font-semibold text-sm text-primary focus:ring-2 focus:ring-primary outline-none cursor-pointer">
                  <option value="VND" ${(currentShop?.currency || shopStore.settings.currency) === 'VND' ? 'selected' : ''}>VND (₫)</option>
                  <option value="USD" ${(currentShop?.currency || shopStore.settings.currency) === 'USD' ? 'selected' : ''}>USD ($)</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="text-[11px] font-bold text-secondary block mb-1.5 px-1 uppercase tracking-wider">
                  SỐ ĐIỆN THOẠI SHOP
                </label>
                <input 
                  id="shop-phone-input"
                  type="text"
                  value="${currentShop?.phone || shopStore.settings.phone || '0988 123 456'}"
                  placeholder="09xx..."
                  class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-3 font-semibold text-sm text-primary focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none"
                />
              </div>

              <div>
                <label class="text-[11px] font-bold text-secondary block mb-1.5 px-1 uppercase tracking-wider">
                  ĐỊA CHỈ SHOP
                </label>
                <input 
                  id="shop-address-input"
                  type="text"
                  value="${currentShop?.address || 'Hà Nội, Việt Nam'}"
                  placeholder="Địa chỉ cửa hàng..."
                  class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-3 font-semibold text-sm text-primary focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <label class="text-[11px] font-bold text-secondary block mb-1.5 px-1 uppercase tracking-wider">
                LỜI CẢM ƠN HÓA ĐƠN
              </label>
              <input 
                id="shop-note-input"
                type="text"
                value="${currentShop?.note || 'Cảm ơn quý khách đã mua sắm!'}"
                placeholder="Lời cảm ơn in trên hóa đơn..."
                class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-3 font-medium text-sm text-primary focus:ring-2 focus:ring-primary focus:bg-white transition-all outline-none"
              />
            </div>
          </div>

          <div class="pt-2 flex flex-col gap-2.5">
            <button 
              id="save-shop-config-btn"
              class="w-full rounded-2xl py-3 font-bold text-sm shadow-xs active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer bg-primary text-white hover:bg-black/90"
            >
              <span class="material-symbols-outlined text-base">save</span>
              <span>Lưu Cấu Hình Cửa Hàng</span>
            </button>

            <button 
              id="open-flash-screen-btn"
              type="button"
              class="w-full rounded-2xl py-3 font-bold text-xs shadow-xs active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer bg-black/5 text-primary hover:bg-black/10 border border-black/5"
            >
              <span class="material-symbols-outlined text-base">web_asset</span>
              <span>Mở Màn Hình Chào Mừng & Onboarding (Flash Screen)</span>
            </button>
          </div>
        </div>
      </section>
      ` : `
        <section class="px-6">
          <div class="bg-white rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-black/5 p-8 text-center space-y-3">
            <div class="w-14 h-14 bg-black/5 text-secondary rounded-2xl mx-auto flex items-center justify-center">
              <span class="material-symbols-outlined text-3xl">lock</span>
            </div>
            <h4 class="text-sm font-bold text-primary">Cấu hình Cửa Hàng & Nhân viên đang khóa</h4>
            <p class="text-xs text-secondary max-w-xs mx-auto">
              Vui lòng đăng nhập bằng Google hoặc Apple để mở khóa các tính năng và quản lý cửa hàng của bạn.
            </p>
          </div>
        </section>
      `}

      <!-- Realtime Firebase Sync & System Info -->
      <section class="px-6 space-y-4">
        <div class="bg-white rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-black/5 p-5 space-y-3">
          <h3 class="text-xs font-bold text-secondary uppercase tracking-wider">Hạ Tầng Cloud & Đồng Bộ</h3>
          
          <div class="flex justify-between items-center text-xs py-1 border-b border-black/5">
            <div class="flex items-center gap-2 text-primary font-medium">
              <span class="material-symbols-outlined text-sm text-emerald-600">cloud_done</span>
              <span>Firebase Firestore Database</span>
            </div>
            <span class="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-bold text-[10px]">Thời gian thực</span>
          </div>

          <div class="flex justify-between items-center text-xs py-1 border-b border-black/5">
            <div class="flex items-center gap-2 text-primary font-medium">
              <span class="material-symbols-outlined text-sm text-blue-600">verified_user</span>
              <span>Xác thực Google & Apple</span>
            </div>
            <span class="px-2.5 py-0.5 bg-blue-100 text-blue-800 rounded-full font-bold text-[10px]">Firebase Auth</span>
          </div>

          <div class="flex justify-between items-center text-xs py-1">
            <div class="flex items-center gap-2 text-primary font-medium">
              <span class="material-symbols-outlined text-sm text-purple-600">cached</span>
              <span>Offline First Cache (PWA)</span>
            </div>
            <span class="px-2.5 py-0.5 bg-purple-100 text-purple-800 rounded-full font-bold text-[10px]">Đã kích hoạt</span>
          </div>
        </div>
      </section>

      <!-- Add Member Modal -->
      ${renderAddMemberModal()}
    </div>
  `;

  attachEvents();
}

function renderAuthCard(user: any, profile: any): string {
  if (user && profile) {
    const isApple = profile.provider?.includes('apple');
    return `
      <div class="bg-white rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-black/5 p-6 space-y-5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span class="text-xs font-bold text-secondary uppercase tracking-wider">Tài khoản liên kết</span>
          </div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
            isApple ? 'bg-black text-white' : 'bg-blue-50 text-blue-700 border border-blue-200'
          }">
            ${isApple ? `
              <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.76 1.05-1.82.93-2.87-.91.04-2.01.61-2.65 1.37-.57.66-.99 1.74-.86 2.76 1.02.08 2.02-.55 2.58-1.26z"/>
              </svg>
              <span>Apple Account</span>
            ` : `
              <svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12s.45 3.84 1.25 5.42l4.03-3.15z"/>
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
              </svg>
              <span>Google Account</span>
            `}
          </span>
        </div>

        <div class="flex items-center gap-4">
          <div class="relative w-16 h-16 rounded-2xl overflow-hidden bg-neutral-100 border border-black/10 shadow-xs shrink-0">
            <img 
              src="${profile.photoURL || 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzQFI4tFa79PfOo7_xXxbsOC7g1GLXLDsLDFunN9vsVUuftwlTA1sCGafmClNCoW9J4hawNG2zcm6-_PcxNRuBApjrdshM8WIxpwXH7yNQEEh1gCL-CsnW-vsA6A700UB8aT5zGOAwLmMx3qHhM203ZOhp3iHQH2X45mfN96NhF3oWxlITeSn8Y-ReQ6qfxFnuw0ecLjCNURb4XwbWwxx4l5NK_Mwa6agzQXNnUC-41gHJWX9d3oZ_GvR9bJmBHC3AS6giQcAxw5g'}" 
              alt="${profile.displayName}" 
              class="w-full h-full object-cover"
            />
          </div>
          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <h4 class="text-base font-bold text-primary truncate">${profile.displayName}</h4>
              <span class="px-2 py-0.5 bg-amber-100 text-amber-900 rounded-full text-[10px] font-bold shrink-0">
                ${profile.role === 'owner' ? 'Chủ Shop' : (profile.role === 'manager' ? 'Quản lý' : 'Nhân viên')}
              </span>
            </div>
            <p class="text-xs text-secondary truncate mt-0.5">${profile.email}</p>
            <p class="text-[11px] text-neutral-400 font-mono mt-1 truncate">UID: ${profile.uid}</p>
          </div>
        </div>

        <div class="flex items-center gap-2 pt-2 border-t border-black/5">
          <button 
            id="logout-btn"
            class="flex-1 py-2.5 px-4 bg-black/5 hover:bg-black/10 text-primary rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span class="material-symbols-outlined text-[16px]">logout</span>
            <span>Đăng xuất</span>
          </button>

          <button 
            id="switch-account-btn"
            class="flex-1 py-2.5 px-4 bg-black/5 hover:bg-black/10 text-primary rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span class="material-symbols-outlined text-[16px]">switch_account</span>
            <span>Đổi tài khoản</span>
          </button>
        </div>
      </div>
    `;
  }

  // Not signed in
  return `
    <div class="bg-white rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-black/5 p-6 space-y-4">
      <div class="flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-amber-500"></span>
        <h3 class="text-xs font-bold text-secondary uppercase tracking-wider">Đăng Nhập / Đăng Ký Hệ Thống</h3>
      </div>

      <p class="text-xs text-secondary leading-relaxed">
        Đăng nhập bằng tài khoản <strong>Google</strong> hoặc <strong>Apple</strong> để tự động khởi tạo Shop của bạn và đồng bộ dữ liệu đơn hàng an toàn trên Firestore.
      </p>

      ${authErrorMessage ? `
        <div class="p-3 bg-red-50 text-red-700 border border-red-200 rounded-xl text-xs flex items-center gap-2">
          <span class="material-symbols-outlined text-sm">error</span>
          <span>${authErrorMessage}</span>
        </div>
      ` : ''}

      <div class="space-y-2.5 pt-1">
        <!-- Google Button -->
        <button 
          id="btn-login-google"
          class="w-full h-12 px-4 bg-white border border-black/15 hover:border-black/30 hover:bg-black/[0.02] text-primary rounded-2xl font-bold text-xs flex items-center justify-center gap-3 shadow-xs active:scale-[0.98] transition-all cursor-pointer ${
            authActionLoading === 'google' ? 'opacity-50 pointer-events-none' : ''
          }"
        >
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"/>
            <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12s.45 3.84 1.25 5.42l4.03-3.15z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
          </svg>
          <span>${authActionLoading === 'google' ? 'Đang kết nối Google...' : 'Đăng nhập / Đăng ký bằng Google'}</span>
        </button>

        <!-- Apple Button -->
        <button 
          id="btn-login-apple"
          class="w-full h-12 px-4 bg-black text-white hover:bg-black/90 rounded-2xl font-bold text-xs flex items-center justify-center gap-3 shadow-xs active:scale-[0.98] transition-all cursor-pointer ${
            authActionLoading === 'apple' ? 'opacity-50 pointer-events-none' : ''
          }"
        >
          <svg class="w-4 h-4 fill-white shrink-0" viewBox="0 0 24 24">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.76 1.05-1.82.93-2.87-.91.04-2.01.61-2.65 1.37-.57.66-.99 1.74-.86 2.76 1.02.08 2.02-.55 2.58-1.26z"/>
          </svg>
          <span>${authActionLoading === 'apple' ? 'Đang kết nối Apple...' : 'Đăng nhập / Đăng ký bằng Apple'}</span>
        </button>
      </div>

      <div class="text-[11px] text-neutral-400 text-center pt-1">
        Nếu chưa có tài khoản, hệ thống sẽ tự động đăng ký mới và tạo không gian Shop cho bạn.
      </div>
    </div>
  `;
}

function renderShopAndMembersSection(currentShop: any, members: ShopMember[], profile: any): string {
  const shopName = currentShop ? currentShop.name : shopStore.settings.shopName;
  const shopId = currentShop ? currentShop.id : 'shop_default';
  const memberCount = members && members.length > 0 ? members.length : 1;

  return `
    <div class="bg-white rounded-3xl shadow-[0_8px_32px_rgba(0,0,0,0.04)] border border-black/5 p-6 space-y-5">
      <!-- Shop Header -->
      <div class="flex items-center justify-between pb-3 border-b border-black/5">
        <div>
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-primary text-[20px]">store</span>
            <h3 class="font-bold text-base text-primary">${shopName}</h3>
          </div>
          <p class="text-xs text-secondary mt-0.5 flex items-center gap-1 font-mono">
            <span>Mã Shop:</span>
            <span class="font-bold text-primary bg-black/5 px-2 py-0.5 rounded-md">${shopId}</span>
          </p>
        </div>

        <div class="text-right">
          <span class="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold">
            ${memberCount} Thành viên
          </span>
        </div>
      </div>

      <!-- Members belonging to this shop -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <div>
            <h4 class="text-xs font-bold text-secondary uppercase tracking-wider">
              Thành viên thuộc Cửa Hàng
            </h4>
            <p class="text-[11px] text-neutral-400">
              Danh sách các người dùng được phân quyền trong shop này
            </p>
          </div>

          <button 
            id="open-add-member-btn"
            class="px-3 py-1.5 bg-primary hover:bg-black/90 text-white rounded-full text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer active:scale-95 transition-all"
          >
            <span class="material-symbols-outlined text-[15px]">person_add</span>
            <span>Thêm thành viên</span>
          </button>
        </div>

        <div class="space-y-2 max-h-72 overflow-y-auto pr-1">
          ${renderMembersList(members, profile)}
        </div>
      </div>

      <!-- Info note -->
      <div class="p-3 rounded-2xl bg-black/[0.02] border border-black/5 text-[11px] text-secondary flex items-start gap-2">
        <span class="material-symbols-outlined text-base text-primary shrink-0 mt-0.5">info</span>
        <div>
          Mỗi tài khoản người dùng gắn liền với một Shop trên Firestore. Nhiều người dùng có thể cùng thuộc về một Shop để cộng tác bán hàng và quản trị đơn hàng.
        </div>
      </div>
    </div>
  `;
}

function renderMembersList(members: ShopMember[], profile: any): string {
  // If we have loaded members, display them
  if (members && members.length > 0) {
    return members.map(m => {
      const isCurrentUser = profile && profile.uid === m.uid;
      const isOwner = m.role === 'owner';
      const isManager = m.role === 'manager';
      const isApple = m.provider?.includes('apple');

      const roleLabel = isOwner ? 'Chủ Shop' : (isManager ? 'Quản lý' : 'Nhân viên');
      const roleColor = isOwner
        ? 'bg-amber-100 text-amber-900 border-amber-200'
        : (isManager ? 'bg-blue-100 text-blue-900 border-blue-200' : 'bg-neutral-100 text-neutral-700 border-neutral-200');

      return `
        <div class="flex items-center justify-between p-3 rounded-2xl ${isCurrentUser ? 'bg-black/[0.03] border border-black/10' : 'bg-neutral-50/70 border border-black/5'} transition-all">
          <div class="flex items-center gap-3 min-w-0">
            <div class="relative w-10 h-10 rounded-full overflow-hidden bg-neutral-200 border border-black/10 shrink-0">
              <img 
                src="${m.photoURL || 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzQFI4tFa79PfOo7_xXxbsOC7g1GLXLDsLDFunN9vsVUuftwlTA1sCGafmClNCoW9J4hawNG2zcm6-_PcxNRuBApjrdshM8WIxpwXH7yNQEEh1gCL-CsnW-vsA6A700UB8aT5zGOAwLmMx3qHhM203ZOhp3iHQH2X45mfN96NhF3oWxlITeSn8Y-ReQ6qfxFnuw0ecLjCNURb4XwbWwxx4l5NK_Mwa6agzQXNnUC-41gHJWX9d3oZ_GvR9bJmBHC3AS6giQcAxw5g'}" 
                alt="${m.displayName}" 
                class="w-full h-full object-cover"
              />
              <span class="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ${isApple ? 'bg-black' : 'bg-blue-600'} border border-white"></span>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <p class="text-xs font-bold text-primary truncate">${m.displayName}</p>
                ${isCurrentUser ? '<span class="text-[9px] font-bold px-1.5 py-0.2 bg-black text-white rounded-md">Bạn</span>' : ''}
              </div>
              <p class="text-[11px] text-secondary truncate">${m.email || 'Thành viên liên kết'}</p>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${roleColor}">
              ${roleLabel}
            </span>
          </div>
        </div>
      `;
    }).join('');
  }

  // Fallback demo member if offline or before sync
  const currentName = profile?.displayName || 'Admin Shop (Chủ shop)';
  const currentEmail = profile?.email || 'admin@minimalist.shop';
  return `
    <div class="flex items-center justify-between p-3 rounded-2xl bg-black/[0.03] border border-black/10">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm">
          ${currentName.charAt(0)}
        </div>
        <div>
          <p class="text-xs font-bold text-primary">${currentName} <span class="text-[9px] font-bold px-1.5 py-0.2 bg-black text-white rounded-md">Bạn</span></p>
          <p class="text-[11px] text-secondary">${currentEmail}</p>
        </div>
      </div>
      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
        Chủ Shop
      </span>
    </div>
  `;
}

function renderAddMemberModal(): string {
  if (!showAddMemberModal) return '';

  return `
    <div id="add-member-modal-backdrop" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div class="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-black/5 space-y-4 animate-in zoom-in-95 duration-200">
        <div class="flex justify-between items-center pb-2 border-b border-black/5">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-primary text-[20px]">group_add</span>
            <h3 class="font-bold text-base text-primary">Thêm thành viên vào Shop</h3>
          </div>
          <button id="close-add-member-btn" class="p-1 hover:bg-black/5 rounded-full cursor-pointer text-secondary">
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <p class="text-xs text-secondary leading-relaxed">
          Nhập thông tin người dùng để liên kết vào Shop của bạn. Dữ liệu sẽ được lưu trên Firebase Firestore collection <strong>users</strong>.
        </p>

        <form id="add-member-form" class="space-y-3">
          <div>
            <label class="text-[11px] font-bold text-secondary block mb-1 uppercase tracking-wider">
              HỌ VÀ TÊN
            </label>
            <input 
              id="new-member-name" 
              type="text" 
              required 
              placeholder="VD: Trần Đình Khang"
              class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-2.5 text-xs font-semibold text-primary focus:bg-white focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label class="text-[11px] font-bold text-secondary block mb-1 uppercase tracking-wider">
              EMAIL TÀI KHOẢN (GOOGLE / APPLE)
            </label>
            <input 
              id="new-member-email" 
              type="email" 
              required 
              placeholder="VD: khang.tran@gmail.com"
              class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-2.5 text-xs font-semibold text-primary focus:bg-white focus:ring-2 focus:ring-primary outline-none"
            />
          </div>

          <div>
            <label class="text-[11px] font-bold text-secondary block mb-1 uppercase tracking-wider">
              VAI TRÒ TRONG SHOP
            </label>
            <select id="new-member-role" class="w-full bg-black/5 border border-black/5 rounded-2xl px-4 py-2.5 text-xs font-semibold text-primary focus:bg-white focus:ring-2 focus:ring-primary outline-none cursor-pointer">
              <option value="manager">Quản lý (Manager)</option>
              <option value="staff" selected>Nhân viên bán hàng (Staff)</option>
            </select>
          </div>

          <div class="pt-3 flex gap-2">
            <button 
              type="button" 
              id="cancel-add-member-btn"
              class="flex-1 py-3 bg-black/5 hover:bg-black/10 text-primary rounded-full font-bold text-xs cursor-pointer transition-colors"
            >
              Hủy
            </button>
            <button 
              type="submit" 
              id="submit-add-member-btn"
              class="flex-1 py-3 bg-primary hover:bg-black/90 text-white rounded-full font-bold text-xs cursor-pointer transition-all shadow-xs flex items-center justify-center gap-1"
            >
              <span>Thêm vào Shop</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function attachEvents() {
  // Login with Google
  document.getElementById('btn-login-google')?.addEventListener('click', async () => {
    authActionLoading = 'google';
    authErrorMessage = null;
    renderPage();

    const res = await authService.loginWithGoogle();
    authActionLoading = null;
    if (!res.success) {
      authErrorMessage = res.error || 'Đăng nhập Google thất bại';
    }
    renderPage();
  });

  // Login with Apple
  document.getElementById('btn-login-apple')?.addEventListener('click', async () => {
    authActionLoading = 'apple';
    authErrorMessage = null;
    renderPage();

    const res = await authService.loginWithApple();
    authActionLoading = null;
    if (!res.success) {
      authErrorMessage = res.error || 'Đăng nhập Apple thất bại';
    }
    renderPage();
  });

  // Logout
  document.getElementById('logout-btn')?.addEventListener('click', async () => {
    await authService.logout();
    renderPage();
  });

  // Switch Account
  document.getElementById('switch-account-btn')?.addEventListener('click', async () => {
    await authService.logout();
    authActionLoading = 'google';
    renderPage();
    await authService.loginWithGoogle();
    authActionLoading = null;
    renderPage();
  });

  // Open Flash Screen
  document.getElementById('open-flash-screen-btn')?.addEventListener('click', () => {
    openSplashScreen();
  });

  // Save Shop Config
  document.getElementById('save-shop-config-btn')?.addEventListener('click', async () => {
    if (isSaving) return;
    const inputEl = document.getElementById('shop-name-input') as HTMLInputElement;
    const categorySelect = document.getElementById('shop-category-select') as HTMLSelectElement;
    const currencySelect = document.getElementById('currency-select') as HTMLSelectElement;
    const phoneInput = document.getElementById('shop-phone-input') as HTMLInputElement;
    const addressInput = document.getElementById('shop-address-input') as HTMLInputElement;
    const noteInput = document.getElementById('shop-note-input') as HTMLInputElement;

    const newName = inputEl?.value.trim();
    const newCategory = categorySelect?.value;
    const newCurrency = currencySelect?.value as any;
    const newPhone = phoneInput?.value.trim();
    const newAddress = addressInput?.value.trim();
    const newNote = noteInput?.value.trim();

    if (newName) {
      shopStore.settings.shopName = newName;
    }
    if (newCurrency) {
      shopStore.settings.currency = newCurrency;
    }
    if (newPhone) {
      shopStore.settings.phone = newPhone;
    }

    const btn = document.getElementById('save-shop-config-btn');
    if (btn) {
      btn.innerHTML = `<span class="material-symbols-outlined text-base animate-spin">progress_activity</span> <span>Đang lưu vào Cloud...</span>`;
    }

    isSaving = true;
    await authService.updateShopInfo({
      name: newName || 'Cửa Hàng Của Tôi',
      category: newCategory,
      currency: newCurrency,
      phone: newPhone,
      address: newAddress,
      note: newNote
    });

    if (btn) {
      btn.innerHTML = `<span class="material-symbols-outlined text-base">check_circle</span> <span>Đã lưu thành công!</span>`;
      btn.classList.remove('bg-primary');
      btn.classList.add('bg-emerald-600');
    }

    setTimeout(() => {
      isSaving = false;
      renderPage();
    }, 1200);
  });

  // Add Member Modal Triggers
  document.getElementById('open-add-member-btn')?.addEventListener('click', () => {
    showAddMemberModal = true;
    renderPage();
  });

  document.getElementById('close-add-member-btn')?.addEventListener('click', () => {
    showAddMemberModal = false;
    renderPage();
  });

  document.getElementById('cancel-add-member-btn')?.addEventListener('click', () => {
    showAddMemberModal = false;
    renderPage();
  });

  document.getElementById('add-member-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isAddingMember) return;

    const nameInput = document.getElementById('new-member-name') as HTMLInputElement;
    const emailInput = document.getElementById('new-member-email') as HTMLInputElement;
    const roleSelect = document.getElementById('new-member-role') as HTMLSelectElement;

    const name = nameInput?.value.trim();
    const email = emailInput?.value.trim();
    const role = (roleSelect?.value || 'staff') as UserRole;

    if (!name || !email) return;

    const submitBtn = document.getElementById('submit-add-member-btn');
    if (submitBtn) {
      submitBtn.innerHTML = `<span class="material-symbols-outlined text-sm animate-spin">progress_activity</span><span>Đang lưu...</span>`;
    }

    isAddingMember = true;
    const ok = await authService.addMemberToShop(email, name, role);
    isAddingMember = false;

    if (ok) {
      showAddMemberModal = false;
      shopStore.addNotification({
        title: 'Thêm thành viên mới',
        message: `Đã thêm ${name} (${role === 'manager' ? 'Quản lý' : 'Nhân viên'}) vào Shop`,
        type: 'system'
      });
      renderPage();
    } else {
      alert('Không thể thêm thành viên. Vui lòng đăng nhập trước khi thêm thành viên.');
      showAddMemberModal = false;
      renderPage();
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderPage();

  shopStore.subscribe(() => {
    renderPage();
  });

  authService.subscribe(() => {
    renderPage();
  });
});
