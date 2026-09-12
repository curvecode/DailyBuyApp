import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { db } from './firebase';
import type { Order, Product, ShopSettings, NotificationItem, OrderStatus, DailyStat } from '../types';

// Initial seed products
export const initialProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Máy Pha Cà Phê Pro',
    price: 82400000,
    soldCount: 452,
    revenue: 82400000,
    growth: 5.2,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAAvle_fuKJVA3IpvH4u_Q4dGDA0-zf-cKfppRqiE-nVIrt74sVU8OTZ20KS6m35oBEgjda2VyfFnl04G17CFHu-OGQDCI0SHSZYGNvdf0sfj9qdoU0bjRvWU4iOOf-ZVzf8UCnNgSCrPGUhnu146R2aDI3-p378WrevsKM1TAT10k7_BKDEyYlQ_bSbEuBehvriLqjFX-HzmL_7Yu8VIs33Zf6BNxVBYQnsQsOOIdtTR6dNn15z9hyChBdPU983rXr_9jl8NpitGM',
    category: 'Thiết bị',
    stock: 28,
    shopId: 'shop-coffee',
    shopName: 'Tiệm Cà Phê Mộc',
    sku: 'SKU-CF-01',
    createdAt: Date.now() - 86400000 * 30,
    updatedAt: Date.now() - 86400000 * 2
  },
  {
    id: 'prod-2',
    name: 'Bộ Bát Đĩa Ceramic',
    price: 45200000,
    soldCount: 281,
    revenue: 45200000,
    growth: 1.8,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBnum5rUOkR9XBukx7H0jF3Qv2qq8VYnSUTlBwj80SuRo2216OmZdpD_Z6sGB9x_kbWOtJkzFB-Ql9fco6Nc3dQMhd0x5VlHIiS9HjmyKdBlJPfUDnFNff3uosXeh0NCdzbDBuJj78-U0LeBXFcqA-ShnW1WwEfg3zsdzq9kurIKzk8pY43rgRKw-GtuqDs_1aogE0h5_7naUPwh7W9kNZijPEwLbNC1vu5aGLJgNJ_cbC-Y9XxNHTGgQ8d-WAqn3BF_ZoSftiElJQ',
    category: 'Gia dụng',
    stock: 120,
    shopId: 'shop-ceramic',
    shopName: 'Gốm Sứ Ceramic',
    sku: 'SKU-CE-02',
    createdAt: Date.now() - 86400000 * 25,
    updatedAt: Date.now() - 86400000 * 5
  },
  {
    id: 'prod-3',
    name: 'Ví Da Cao Cấp v2',
    price: 22850000,
    soldCount: 195,
    revenue: 22850000,
    growth: -2.4,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWF-JYfOd_Kjui0lCg9NYAQDd7mamKfCUpFEUboajd6q2BEfsL63O_eCF3dDKVsbNvSYaauIJ-gJPngc34Br8sxr0z-vcwFRyHx65NnwYe9jyECaDRT--5v6OQKqGpFKuvC12tAgsWdDYRQpJtw0zM4tPFz3F4pufYDKG0lOX4vPra9Nmqr1xwGGoE6M7zmIRfue7zz-EyJwBLd0xi95oYh0YXgbWl1lDyuUEUx4zos1TOBseO-Yu3vCHwrf8rMab46U7U4VefBSw',
    category: 'Thời trang',
    stock: 45,
    shopId: 'shop-leather',
    shopName: 'Đồ Da Thủ Công',
    sku: 'SKU-LE-03',
    createdAt: Date.now() - 86400000 * 20,
    updatedAt: Date.now() - 86400000 * 1
  },
  {
    id: 'prod-4',
    name: 'Premium Coffee Beans',
    price: 250000,
    soldCount: 890,
    revenue: 222500000,
    growth: 8.5,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAAvle_fuKJVA3IpvH4u_Q4dGDA0-zf-cKfppRqiE-nVIrt74sVU8OTZ20KS6m35oBEgjda2VyfFnl04G17CFHu-OGQDCI0SHSZYGNvdf0sfj9qdoU0bjRvWU4iOOf-ZVzf8UCnNgSCrPGUhnu146R2aDI3-p378WrevsKM1TAT10k7_BKDEyYlQ_bSbEuBehvriLqjFX-HzmL_7Yu8VIs33Zf6BNxVBYQnsQsOOIdtTR6dNn15z9hyChBdPU983rXr_9jl8NpitGM',
    category: 'Thực phẩm',
    stock: 350,
    shopId: 'shop-coffee',
    shopName: 'Tiệm Cà Phê Mộc',
    sku: 'SKU-CF-04',
    createdAt: Date.now() - 86400000 * 15,
    updatedAt: Date.now()
  }
];

export const initialOrders: Order[] = [
  {
    id: 'ORD-1001',
    customerName: 'Nguyễn Văn Anh',
    phone: '0988 123 456',
    items: [
      { id: 'item-1', name: 'Premium Coffee Beans', quantity: 2, price: 250000 }
    ],
    totalAmount: 500000,
    status: 'Nhận đơn',
    step: 1,
    createdAt: Date.now() - 3600000,
    updatedAt: Date.now() - 3600000
  },
  {
    id: 'ORD-1002',
    customerName: 'Trần Thị Bích',
    phone: '0905 987 654',
    items: [
      { id: 'item-2', name: 'Máy Pha Cà Phê Pro', quantity: 1, price: 82400000 }
    ],
    totalAmount: 82400000,
    status: 'Chuẩn bị',
    step: 2,
    createdAt: Date.now() - 7200000,
    updatedAt: Date.now() - 3600000
  },
  {
    id: 'ORD-1003',
    customerName: 'Lê Hoàng Minh',
    phone: '0912 345 678',
    items: [
      { id: 'item-3', name: 'Bộ Bát Đĩa Ceramic', quantity: 1, price: 45200000 }
    ],
    totalAmount: 45200000,
    status: 'Hoàn thành',
    step: 3,
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 43200000
  }
];

export const initialDailyStats: DailyStat[] = [
  { day: 'T2', revenue: 8500000, ordersCount: 12 },
  { day: 'T3', revenue: 14200000, ordersCount: 22 },
  { day: 'T4', revenue: 9800000, ordersCount: 15 },
  { day: 'T5', revenue: 16500000, ordersCount: 28 },
  { day: 'T6', revenue: 11200000, ordersCount: 18 },
  { day: 'T7', revenue: 18400000, ordersCount: 31 },
  { day: 'CN', revenue: 12450000, ordersCount: 20 }
];

class ShopStore {
  orders: Order[] = [];
  products: Product[] = [];
  notifications: NotificationItem[] = [
    {
      id: 'notif-1',
      title: 'Đơn hàng mới',
      message: 'Khách hàng Nguyễn Văn Anh vừa đặt đơn hàng ORD-1001',
      timestamp: Date.now() - 1800000,
      read: false,
      type: 'order'
    },
    {
      id: 'notif-2',
      title: 'Cảnh báo tồn kho',
      message: 'Máy Pha Cà Phê Pro sắp hết hàng (còn 28 sản phẩm)',
      timestamp: Date.now() - 7200000,
      read: false,
      type: 'inventory'
    }
  ];

  settings: ShopSettings = {
    shopName: 'Minimalist Shop',
    logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAdcEtoup1PAOD4SNE4JpR1hUMnTuXhYkxanGIBE4KthgoMxN_44VanK2aEZJFdRg6RcXlaxWczaLKDBAgaV1fR2NJJ3djSptpm3N_Bl0hQWphFr3knuroylJSIr8kBoeaVd8oxYo-ROwU4ExlPeU7Vjl5TmBbCzxkR41DsoLgRpxenIJr0O8Dx3zrVhzjKydlzhDDlW-y2qkYpmHFRBa-QsFwOdkEKwDK7NcqN5ZSCpoXXD66SEhXehbwFmRy7WxJOH9bpWEJ5FNs',
    phone: '0900 000 000',
    address: 'Quận 1, Thành phố Hồ Chí Minh',
    currency: 'VND',
    notificationsEnabled: true,
    twoFactorEnabled: false,
    autoSyncOffline: true
  };

  dailyStats: DailyStat[] = initialDailyStats;
  isOffline: boolean = !navigator.onLine;
  listeners: Array<() => void> = [];

  currentActiveShopId: string = 'shop-coffee';
  currentActiveShopName: string = 'Tiệm Cà Phê Mộc';

  setCurrentShop(shopId: string, shopName: string) {
    this.currentActiveShopId = shopId;
    this.currentActiveShopName = shopName;
    this.settings.shopName = shopName;
    this.notifyListeners();
  }

  getAvailableShops(): { id: string; name: string; count: number }[] {
    const shopMap = new Map<string, { id: string; name: string; count: number }>();
    if (this.currentActiveShopId && this.currentActiveShopName) {
      shopMap.set(this.currentActiveShopId, {
        id: this.currentActiveShopId,
        name: this.currentActiveShopName,
        count: 0
      });
    }

    this.products.forEach(p => {
      const sId = p.shopId || 'shop-default';
      const sName = p.shopName || this.settings.shopName || 'Cửa Hàng Của Tôi';
      if (!shopMap.has(sId)) {
        shopMap.set(sId, { id: sId, name: sName, count: 0 });
      }
      const item = shopMap.get(sId)!;
      item.count++;
    });

    return Array.from(shopMap.values());
  }

  getProductsByShop(shopId?: string): Product[] {
    if (!shopId || shopId === 'all') {
      return this.products;
    }
    return this.products.filter(p => p.shopId === shopId);
  }

  getUserShopProducts(shopId?: string): Product[] {
    const targetShopId = shopId || this.currentActiveShopId;
    if (!targetShopId) return [];
    return this.products.filter(p => p.shopId === targetShopId);
  }

  getUserShopOrders(shopId?: string): Order[] {
    const targetShopId = shopId || this.currentActiveShopId;
    if (!targetShopId) return [];
    return this.orders.filter(o => o.shopId === targetShopId);
  }

  constructor() {
    this.loadFromLocalStorage();
    window.addEventListener('online', () => {
      this.isOffline = false;
      this.notifyListeners();
    });
    window.addEventListener('offline', () => {
      this.isOffline = true;
      this.notifyListeners();
    });

    this.initRealtimeFirebase();
  }

  subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notifyListeners() {
    this.saveToLocalStorage();
    this.listeners.forEach(l => l());
  }

  loadFromLocalStorage() {
    try {
      const storedCurrency = localStorage.getItem('shop_currency');
      if (storedCurrency === 'VND' || storedCurrency === 'USD') {
        this.settings.currency = storedCurrency;
      }
      const storedShopName = localStorage.getItem('shop_name');
      if (storedShopName) {
        this.settings.shopName = storedShopName;
      }
      const savedOrders = localStorage.getItem('shop_orders');
      if (savedOrders) {
        this.orders = JSON.parse(savedOrders);
      } else {
        this.orders = initialOrders;
      }
      const savedProducts = localStorage.getItem('shop_products');
      if (savedProducts) {
        this.products = JSON.parse(savedProducts);
      } else {
        this.products = initialProducts;
      }
    } catch {
      this.orders = initialOrders;
      this.products = initialProducts;
    }
  }

  saveToLocalStorage() {
    try {
      localStorage.setItem('shop_currency', this.settings.currency);
      localStorage.setItem('shop_name', this.settings.shopName);
      localStorage.setItem('shop_orders', JSON.stringify(this.orders));
      localStorage.setItem('shop_products', JSON.stringify(this.products));
    } catch {
      // Ignore storage errors
    }
  }

  async initRealtimeFirebase() {
    // Listen to Orders
    const ordersCol = collection(db, 'orders');
    onSnapshot(ordersCol, async (snapshot) => {
      if (snapshot.empty && !this.isOffline) {
        await this.seedInitialData();
      } else if (!snapshot.empty) {
        const list: Order[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as Order);
        });
        list.sort((a, b) => b.createdAt - a.createdAt);
        this.orders = list;
        this.notifyListeners();
      }
    }, () => {
      if (this.orders.length === 0) this.orders = initialOrders;
      this.notifyListeners();
    });

    // Listen to Products
    const productsCol = collection(db, 'products');
    onSnapshot(productsCol, (snapshot) => {
      if (!snapshot.empty) {
        const list: Product[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Product;
          list.push({
            id: docSnap.id,
            ...data,
            shopId: data.shopId || this.currentActiveShopId || 'shop-coffee',
            shopName: data.shopName || this.currentActiveShopName || this.settings.shopName || 'Tiệm Cà Phê Mộc',
            sku: data.sku || `SKU-${docSnap.id.slice(-4).toUpperCase()}`
          } as Product);
        });
        this.products = list;
        this.notifyListeners();
      }
    }, () => {
      if (this.products.length === 0) this.products = initialProducts;
      this.notifyListeners();
    });
  }

  async seedInitialData() {
    try {
      for (const prod of initialProducts) {
        await setDoc(doc(db, 'products', prod.id), prod);
      }
      for (const ord of initialOrders) {
        await setDoc(doc(db, 'orders', ord.id), ord);
      }
    } catch (e) {
      console.warn('Seed fallback', e);
    }
  }

  async ensureShopStarterProducts(shopId: string, shopName: string, category: string = 'Thời trang & Bán lẻ') {
    if (!shopId) return;
    const existing = this.products.filter(p => p.shopId === shopId);
    if (existing.length > 0) return;

    const starterSamples = [
      {
        name: 'Sản Phẩm Mẫu 01 - Tiêu Chuẩn',
        price: 185000,
        stock: 45,
        category: category || 'Bán lẻ',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDzQFI4tFa79PfOo7_xXxbsOC7g1GLXLDsLDFunN9vsVUuftwlTA1sCGafmClNCoW9J4hawNG2zcm6-_PcxNRuBApjrdshM8WIxpwXH7yNQEEh1gCL-CsnW-vsA6A700UB8aT5zGOAwLmMx3qHhM203ZOhp3iHQH2X45mfN96NhF3oWxlITeSn8Y-ReQ6qfxFnuw0ecLjCNURb4XwbWwxx4l5NK_Mwa6agzQXNnUC-41gHJWX9d3oZ_GvR9bJmBHC3AS6giQcAxw5g',
        sku: 'SKU-01',
        soldCount: 12,
        revenue: 2220000,
        growth: 8.5
      },
      {
        name: 'Sản Phẩm Mẫu 02 - Bán Chạy',
        price: 290000,
        stock: 30,
        category: category || 'Bán lẻ',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBWF-JYfOd_Kjui0lCg9NYAQDd7mamKfCUpFEUboajd6q2BEfsL63O_eCF3dDKVsbNvSYaauIJ-gJPngc34Br8sxr0z-vcwFRyHx65NnwYe9jyECaDRT--5v6OQKqGpFKuvC12tAgsWdDYRQpJtw0zM4tPFz3F4pufYDKG0lOX4vPra9Nmqr1xwGGoE6M7zmIRfue7zz-EyJwBLd0xi95oYh0YXgbWl1lDyuUEUx4zos1TOBseO-Yu3vCHwrf8rMab46U7U4VefBSw',
        sku: 'SKU-02',
        soldCount: 24,
        revenue: 6960000,
        growth: 14.2
      },
      {
        name: 'Sản Phẩm Mẫu 03 - Cao Cấp',
        price: 550000,
        stock: 18,
        category: category || 'Bán lẻ',
        image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAAvle_fuKJVA3IpvH4u_Q4dGDA0-zf-cKfppRqiE-nVIrt74sVU8OTZ20KS6m35oBEgjda2VyfFnl04G17CFHu-OGQDCI0SHSZYGNvdf0sfj9qdoU0bjRvWU4iOOf-ZVzf8UCnNgSCrPGUhnu146R2aDI3-p378WrevsKM1TAT10k7_BKDEyYlQ_bSbEuBehvriLqjFX-HzmL_7Yu8VIs33Zf6BNxVBYQnsQsOOIdtTR6dNn15z9hyChBdPU983rXr_9jl8NpitGM',
        sku: 'SKU-03',
        soldCount: 6,
        revenue: 3300000,
        growth: -2.0
      }
    ];

    for (const s of starterSamples) {
      await this.addProduct({
        name: s.name,
        price: s.price,
        stock: s.stock,
        category: s.category,
        image: s.image,
        soldCount: s.soldCount,
        revenue: s.revenue,
        growth: s.growth,
        shopId: shopId,
        shopName: shopName,
        sku: s.sku,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }, shopId, shopName);
    }
  }

  formatCurrency(amount: number): string {
    if (this.settings.currency === 'USD') {
      const usdVal = amount / 25000;
      return `$${usdVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `${amount.toLocaleString('vi-VN')}đ`;
  }

  formatNumber(val: number): string {
    return val.toLocaleString('vi-VN');
  }

  get todayRevenue(): number {
    return 12450000;
  }

  get monthRevenue(): number {
    return 342800000;
  }

  get unreadNotificationsCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  setCurrency(currency: 'VND' | 'USD') {
    this.settings.currency = currency;
    this.notifyListeners();
  }

  async createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    const id = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    const newOrder: Order = {
      ...orderData,
      id,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    this.orders.unshift(newOrder);
    this.notifications.unshift({
      id: 'notif-' + Date.now(),
      title: 'Đơn hàng mới tạo',
      message: `Đơn hàng ${id} cho ${newOrder.customerName} đã tạo thành công`,
      timestamp: Date.now(),
      read: false,
      type: 'order'
    });
    this.notifyListeners();

    try {
      await setDoc(doc(db, 'orders', id), newOrder);
    } catch (e) {
      console.warn('Firestore save order error:', e);
    }

    return newOrder;
  }

  async updateOrderStatus(orderId: string, status: OrderStatus, step: number) {
    const target = this.orders.find(o => o.id === orderId);
    if (target) {
      target.status = status;
      target.step = step;
      target.updatedAt = Date.now();
      this.notifyListeners();
    }
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        step,
        updatedAt: Date.now()
      });
    } catch (e) {
      console.warn('Update order status error:', e);
    }
  }

  async addProduct(product: Omit<Product, 'id'>, customShopId?: string, customShopName?: string) {
    const id = 'prod-' + Date.now();
    const shopId = customShopId || product.shopId || this.currentActiveShopId || 'shop-coffee';
    const shopName = customShopName || product.shopName || this.currentActiveShopName || this.settings.shopName || 'Tiệm Cà Phê Mộc';
    const sku = product.sku || `SKU-${Date.now().toString().slice(-4).toUpperCase()}`;

    const newProduct: Product = {
      ...product,
      id,
      shopId,
      shopName,
      sku,
      createdAt: product.createdAt || Date.now(),
      updatedAt: Date.now()
    };
    this.products.unshift(newProduct);
    this.notifyListeners();

    try {
      await setDoc(doc(db, 'products', id), newProduct);
    } catch (e) {
      console.warn('Add product error:', e);
    }
    return newProduct;
  }

  async updateProduct(productId: string, updates: Partial<Product>) {
    const target = this.products.find(p => p.id === productId);
    if (target) {
      Object.assign(target, updates, { updatedAt: Date.now() });
      this.notifyListeners();
    }
    try {
      await updateDoc(doc(db, 'products', productId), {
        ...updates,
        updatedAt: Date.now()
      });
    } catch (e) {
      console.warn('Update product error:', e);
    }
  }

  async deleteProduct(productId: string) {
    this.products = this.products.filter(p => p.id !== productId);
    this.notifyListeners();

    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (e) {
      console.warn('Delete product error:', e);
    }
  }

  addNotification(notif: { title: string; message: string; type?: 'order' | 'system' | 'inventory' }) {
    this.notifications.unshift({
      id: 'notif-' + Date.now(),
      title: notif.title,
      message: notif.message,
      timestamp: Date.now(),
      read: false,
      type: notif.type || 'system'
    });
    this.notifyListeners();
  }

  markNotificationsAsRead() {
    this.notifications.forEach(n => { n.read = true; });
    this.notifyListeners();
  }
}

export const shopStore = new ShopStore();
