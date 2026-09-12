import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  onSnapshot,
  updateDoc,
  arrayUnion
} from 'firebase/firestore';
import { auth, db, googleProvider, appleProvider } from './firebase';
import type { UserProfile, Shop, ShopMember, UserRole } from '../types';
import { shopStore } from './store';

const AUTH_SESSION_CACHE_KEY = 'msa_auth_session_cache_v2';

export interface CachedAuthData {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  provider: string;
  userProfile: UserProfile;
  currentShop: Shop;
}

class AuthService {
  currentUser: User | null = null;
  userProfile: UserProfile | null = null;
  currentShop: Shop | null = null;
  shopMembers: ShopMember[] = [];
  isLoading: boolean = true;
  authError: string | null = null;
  pendingShopConfig: Partial<Shop> | null = null;
  listeners: Array<() => void> = [];
  unsubscribeMembers: (() => void) | null = null;

  constructor() {
    this.restoreCachedSession();
    this.init();
  }

  private restoreCachedSession() {
    try {
      const raw = localStorage.getItem(AUTH_SESSION_CACHE_KEY);
      if (raw) {
        const data: CachedAuthData = JSON.parse(raw);
        if (data && data.uid && data.userProfile && data.currentShop) {
          this.userProfile = data.userProfile;
          this.currentShop = data.currentShop;
          // Synthesize minimal user object so synchronous checks succeed before Firebase finishes
          if (!this.currentUser) {
            this.currentUser = {
              uid: data.uid,
              email: data.email,
              displayName: data.displayName,
              photoURL: data.photoURL,
              providerData: [{ providerId: data.provider }]
            } as unknown as User;
          }
          shopStore.setCurrentShop(data.currentShop.id, data.currentShop.name);
        }
      }
    } catch (e) {
      console.warn('Failed to parse cached auth session:', e);
    }
  }

  private persistSessionCache(user: User) {
    if (!this.userProfile || !this.currentShop) return;
    try {
      const data: CachedAuthData = {
        uid: user.uid,
        email: user.email || this.userProfile.email || '',
        displayName: user.displayName || this.userProfile.displayName || '',
        photoURL: user.photoURL || this.userProfile.photoURL || '',
        provider: user.providerData?.[0]?.providerId || this.userProfile.provider || 'google.com',
        userProfile: this.userProfile,
        currentShop: this.currentShop
      };
      localStorage.setItem(AUTH_SESSION_CACHE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Failed to cache auth session:', e);
    }
  }

  private clearSessionCache() {
    try {
      localStorage.removeItem(AUTH_SESSION_CACHE_KEY);
    } catch (e) {}
  }

  get isLoggedIn(): boolean {
    return !!(this.currentUser && this.userProfile && this.currentShop);
  }

  get isAuthLoading(): boolean {
    // If we have cached/active auth credentials, we are NOT blocked waiting
    if (this.isLoggedIn) return false;
    return this.isLoading;
  }

  getActiveShopContext() {
    const shopId = this.currentShop?.id || this.userProfile?.shopId || shopStore.currentActiveShopId;
    const shopName = this.currentShop?.name || (this.userProfile?.displayName ? `${this.userProfile.displayName}'s Shop` : 'Cửa Hàng Của Tôi');
    return {
      shopId,
      shopName,
      shop: this.currentShop!,
      profile: this.userProfile!,
      user: this.currentUser!
    };
  }

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    this.listeners.forEach(l => l());
  }

  async init() {
    onAuthStateChanged(auth, async (user) => {
      if (user) {
        this.currentUser = user;
        await this.syncUserToFirestore(user);
        this.persistSessionCache(user);
      } else {
        this.clearSessionCache();
        this.currentUser = null;
        this.userProfile = null;
        this.currentShop = null;
        this.shopMembers = [];
        if (this.unsubscribeMembers) {
          this.unsubscribeMembers();
          this.unsubscribeMembers = null;
        }
      }
      this.isLoading = false;
      this.notify();
    });
  }

  async syncUserToFirestore(user: User) {
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userDocRef);

      const detectedProvider = user.providerData?.[0]?.providerId || 'google.com';
      const fallbackPhoto = detectedProvider.includes('apple')
        ? 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWF-JYfOd_Kjui0lCg9NYAQDd7mamKfCUpFEUboajd6q2BEfsL63O_eCF3dDKVsbNvSYaauIJ-gJPngc34Br8sxr0z-vcwFRyHx65NnwYe9jyECaDRT--5v6OQKqGpFKuvC12tAgsWdDYRQpJtw0zM4tPFz3F4pufYDKG0lOX4vPra9Nmqr1xwGGoE6M7zmIRfue7zz-EyJwBLd0xi95oYh0YXgbWl1lDyuUEUx4zos1TOBseO-Yu3vCHwrf8rMab46U7U4VefBSw'
        : 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzQFI4tFa79PfOo7_xXxbsOC7g1GLXLDsLDFunN9vsVUuftwlTA1sCGafmClNCoW9J4hawNG2zcm6-_PcxNRuBApjrdshM8WIxpwXH7yNQEEh1gCL-CsnW-vsA6A700UB8aT5zGOAwLmMx3qHhM203ZOhp3iHQH2X45mfN96NhF3oWxlITeSn8Y-ReQ6qfxFnuw0ecLjCNURb4XwbWwxx4l5NK_Mwa6agzQXNnUC-41gHJWX9d3oZ_GvR9bJmBHC3AS6giQcAxw5g';

      if (!userSnap.exists()) {
        // New user signup!
        const shopId = 'shop_' + user.uid;
        const displayName = user.displayName || (user.email ? user.email.split('@')[0] : 'Chủ Cửa Hàng');
        const email = user.email || '';
        const photoURL = user.photoURL || fallbackPhoto;

        const newProfile: UserProfile = {
          uid: user.uid,
          email,
          displayName,
          photoURL,
          provider: detectedProvider,
          shopId,
          role: 'owner',
          createdAt: Date.now(),
          updatedAt: Date.now()
        };

        const shopName = this.pendingShopConfig?.name?.trim() || `${displayName}'s Shop`;
        const newShop: Shop = {
          id: shopId,
          name: shopName,
          ownerId: user.uid,
          ownerEmail: email,
          createdAt: Date.now(),
          memberUids: [user.uid],
          phone: this.pendingShopConfig?.phone || '',
          currency: this.pendingShopConfig?.currency || 'VND',
          category: this.pendingShopConfig?.category || 'Thời trang & Bán lẻ',
          address: this.pendingShopConfig?.address || '',
          note: this.pendingShopConfig?.note || 'Cảm ơn quý khách đã mua sắm!',
          updatedAt: Date.now()
        };

        // Create user document
        await setDoc(userDocRef, newProfile);
        // Create shop document
        await setDoc(doc(db, 'shops', shopId), newShop);

        // Also add seed team members so the shop immediately has sample co-workers
        await this.seedDemoShopMembers(shopId, user.uid);

        this.userProfile = newProfile;
        this.currentShop = newShop;
        shopStore.settings.shopName = newShop.name;
        if (newShop.currency) shopStore.settings.currency = newShop.currency;
        if (newShop.phone) shopStore.settings.phone = newShop.phone;
        shopStore.saveToLocalStorage();
        this.pendingShopConfig = null;
      } else {
        // Existing user login
        const data = userSnap.data() as UserProfile;
        // Update photo and last login if changed
        const updatedProfile: UserProfile = {
          ...data,
          displayName: user.displayName || data.displayName,
          email: user.email || data.email,
          photoURL: user.photoURL || data.photoURL || fallbackPhoto,
          updatedAt: Date.now()
        };

        await setDoc(userDocRef, updatedProfile, { merge: true });
        this.userProfile = updatedProfile;

        // Fetch Shop info
        const shopSnap = await getDoc(doc(db, 'shops', data.shopId));
        if (shopSnap.exists()) {
          this.currentShop = shopSnap.data() as Shop;
          if (this.pendingShopConfig) {
            await updateDoc(doc(db, 'shops', data.shopId), {
              ...this.pendingShopConfig,
              updatedAt: Date.now()
            });
            this.currentShop = { ...this.currentShop, ...this.pendingShopConfig };
            this.pendingShopConfig = null;
          }
          shopStore.setCurrentShop(this.currentShop.id, this.currentShop.name);
          if (this.currentShop.currency) shopStore.settings.currency = this.currentShop.currency;
          if (this.currentShop.phone) shopStore.settings.phone = this.currentShop.phone;
          shopStore.saveToLocalStorage();
        } else {
          // Fallback create shop if missing
          const fallbackShopName = this.pendingShopConfig?.name || `${data.displayName}'s Shop`;
          const newShop: Shop = {
            id: data.shopId,
            name: fallbackShopName,
            ownerId: user.uid,
            ownerEmail: data.email,
            createdAt: Date.now(),
            memberUids: [user.uid],
            phone: this.pendingShopConfig?.phone || '',
            currency: this.pendingShopConfig?.currency || 'VND',
            category: this.pendingShopConfig?.category || 'Thời trang & Bán lẻ',
            address: this.pendingShopConfig?.address || '',
            note: this.pendingShopConfig?.note || 'Cảm ơn quý khách đã mua sắm!',
            updatedAt: Date.now()
          };
          await setDoc(doc(db, 'shops', data.shopId), newShop);
          this.currentShop = newShop;
          this.pendingShopConfig = null;
          shopStore.setCurrentShop(newShop.id, newShop.name);
        }

        // Make sure user shop has starter catalog if empty
        await shopStore.ensureShopStarterProducts(this.currentShop.id, this.currentShop.name, this.currentShop.category);
      }

      // Listen to members in this shop
      this.listenToShopMembers(this.userProfile.shopId);
    } catch (e: any) {
      console.warn('Sync user error:', e);
      this.authError = e.message || 'Lỗi đồng bộ dữ liệu người dùng';
    }
  }

  async seedDemoShopMembers(shopId: string, currentUid: string) {
    const demoMembers = [
      {
        uid: 'demo_staff_1_' + shopId.substring(0, 10),
        email: 'staff.trung@minimalist.shop',
        displayName: 'Nguyễn Văn Trung',
        photoURL: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBnum5rUOkR9XBukx7H0jF3Qv2qq8VYnSUTlBwj80SuRo2216OmZdpD_Z6sGB9x_kbWOtJkzFB-Ql9fco6Nc3dQMhd0x5VlHIiS9HjmyKdBlJPfUDnFNff3uosXeh0NCdzbDBuJj78-U0LeBXFcqA-ShnW1WwEfg3zsdzq9kurIKzk8pY43rgRKw-GtuqDs_1aogE0h5_7naUPwh7W9kNZijPEwLbNC1vu5aGLJgNJ_cbC-Y9XxNHTGgQ8d-WAqn3BF_ZoSftiElJQ',
        role: 'manager' as UserRole,
        provider: 'google.com',
        shopId: shopId,
        createdAt: Date.now() - 86400000 * 14,
        updatedAt: Date.now()
      },
      {
        uid: 'demo_staff_2_' + shopId.substring(0, 10),
        email: 'thu.ngan.ha@minimalist.shop',
        displayName: 'Trần Thị Hà',
        photoURL: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAdcEtoup1PAOD4SNE4JpR1hUMnTuXhYkxanGIBE4KthgoMxN_44VanK2aEZJFdRg6RcXlaxWczaLKDBAgaV1fR2NJJ3djSptpm3N_Bl0hQWphFr3knuroylJSIr8kBoeaVd8oxYo-ROwU4ExlPeU7Vjl5TmBbCzxkR41DsoLgRpxenIJr0O8Dx3zrVhzjKydlzhDDlW-y2qkYpmHFRBa-QsFwOdkEKwDK7NcqN5ZSCpoXXD66SEhXehbwFmRy7WxJOH9bpWEJ5FNs',
        role: 'staff' as UserRole,
        provider: 'apple.com',
        shopId: shopId,
        createdAt: Date.now() - 86400000 * 5,
        updatedAt: Date.now()
      }
    ];

    for (const m of demoMembers) {
      try {
        await setDoc(doc(db, 'users', m.uid), m);
        await updateDoc(doc(db, 'shops', shopId), {
          memberUids: arrayUnion(m.uid)
        });
      } catch (err) {
        console.warn('Demo staff seed error:', err);
      }
    }
  }

  listenToShopMembers(shopId: string) {
    if (this.unsubscribeMembers) {
      this.unsubscribeMembers();
    }

    const usersCol = collection(db, 'users');
    const q = query(usersCol, where('shopId', '==', shopId));

    this.unsubscribeMembers = onSnapshot(q, (snapshot) => {
      const list: ShopMember[] = [];
      snapshot.forEach(docSnap => {
        const d = docSnap.data() as UserProfile;
        list.push({
          uid: d.uid,
          email: d.email,
          displayName: d.displayName,
          photoURL: d.photoURL,
          role: d.role || 'staff',
          provider: d.provider,
          joinedAt: d.createdAt
        });
      });

      // Sort: owner first, then managers, then staff
      list.sort((a, b) => {
        if (a.role === 'owner') return -1;
        if (b.role === 'owner') return 1;
        if (a.role === 'manager' && b.role === 'staff') return -1;
        if (a.role === 'staff' && b.role === 'manager') return 1;
        return a.joinedAt - b.joinedAt;
      });

      this.shopMembers = list;
      this.notify();
    }, (err) => {
      console.warn('Members snapshot error:', err);
    });
  }

  async loginWithGoogle(): Promise<{ success: boolean; error?: string }> {
    this.authError = null;
    try {
      const res = await signInWithPopup(auth, googleProvider);
      await this.syncUserToFirestore(res.user);
      return { success: true };
    } catch (err: any) {
      console.error('Google Sign-in Error:', err);
      const msg = err.code === 'auth/popup-closed-by-user'
        ? 'Đã đóng cửa sổ đăng nhập Google'
        : (err.message || 'Đăng nhập bằng Google không thành công');
      this.authError = msg;
      return { success: false, error: msg };
    }
  }

  async loginWithApple(): Promise<{ success: boolean; error?: string }> {
    this.authError = null;
    try {
      const res = await signInWithPopup(auth, appleProvider);
      await this.syncUserToFirestore(res.user);
      return { success: true };
    } catch (err: any) {
      console.error('Apple Sign-in Error:', err);
      const msg = err.code === 'auth/popup-closed-by-user'
        ? 'Đã đóng cửa sổ đăng nhập Apple'
        : (err.message || 'Đăng nhập bằng Apple không thành công. Hãy đảm bảo tài khoản Apple ID hợp lệ.');
      this.authError = msg;
      return { success: false, error: msg };
    }
  }

  async logout(): Promise<void> {
    try {
      this.clearSessionCache();
      await signOut(auth);
      this.currentUser = null;
      this.userProfile = null;
      this.currentShop = null;
      this.shopMembers = [];
      shopStore.setCurrentShop('', '');
      this.notify();
    } catch (e) {
      console.error('Logout error:', e);
    }
  }

  async addMemberToShop(email: string, displayName: string, role: UserRole): Promise<boolean> {
    if (!this.userProfile || !this.currentShop) return false;
    const memberId = 'member_' + Date.now();
    const newMemberProfile: UserProfile = {
      uid: memberId,
      email,
      displayName,
      photoURL: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWF-JYfOd_Kjui0lCg9NYAQDd7mamKfCUpFEUboajd6q2BEfsL63O_eCF3dDKVsbNvSYaauIJ-gJPngc34Br8sxr0z-vcwFRyHx65NnwYe9jyECaDRT--5v6OQKqGpFKuvC12tAgsWdDYRQpJtw0zM4tPFz3F4pufYDKG0lOX4vPra9Nmqr1xwGGoE6M7zmIRfue7zz-EyJwBLd0xi95oYh0YXgbWl1lDyuUEUx4zos1TOBseO-Yu3vCHwrf8rMab46U7U4VefBSw',
      provider: 'google.com',
      shopId: this.currentShop.id,
      role: role,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    try {
      await setDoc(doc(db, 'users', memberId), newMemberProfile);
      await updateDoc(doc(db, 'shops', this.currentShop.id), {
        memberUids: arrayUnion(memberId)
      });
      return true;
    } catch (e) {
      console.error('Add member error:', e);
      return false;
    }
  }

  setPendingShopConfig(config: Partial<Shop>) {
    this.pendingShopConfig = {
      ...(this.pendingShopConfig || {}),
      ...config
    };
    if (config.name) shopStore.settings.shopName = config.name;
    if (config.currency) shopStore.settings.currency = config.currency;
    if (config.phone) shopStore.settings.phone = config.phone;
    shopStore.saveToLocalStorage();
    this.notify();
  }

  async updateShopInfo(shopData: Partial<Shop>): Promise<boolean> {
    if (!this.currentShop) {
      this.setPendingShopConfig(shopData);
      return true;
    }
    try {
      const shopRef = doc(db, 'shops', this.currentShop.id);
      const updatePayload: any = {
        ...shopData,
        updatedAt: Date.now()
      };
      await updateDoc(shopRef, updatePayload);
      this.currentShop = {
        ...this.currentShop,
        ...shopData,
        updatedAt: Date.now()
      };
      if (shopData.name) {
        shopStore.setCurrentShop(this.currentShop.id, shopData.name);
      }
      if (shopData.currency) shopStore.settings.currency = shopData.currency;
      if (shopData.phone) shopStore.settings.phone = shopData.phone;
      shopStore.saveToLocalStorage();
      this.notify();
      return true;
    } catch (e) {
      console.error('Update shop info error:', e);
      return false;
    }
  }
}

export const authService = new AuthService();
