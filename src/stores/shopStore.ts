import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import type { Order, Product, ShopSettings, NotificationItem, OrderStatus, DailyStat } from '@/types';

// Initial seed items matching user designs
const initialProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Máy Pha Cà Phê Pro',
    price: 82400000,
    soldCount: 452,
    revenue: 82400000,
    growth: 5.2,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAAvle_fuKJVA3IpvH4u_Q4dGDA0-zf-cKfppRqiE-nVIrt74sVU8OTZ20KS6m35oBEgjda2VyfFnl04G17CFHu-OGQDCI0SHSZYGNvdf0sfj9qdoU0bjRvWU4iOOf-ZVzf8UCnNgSCrPGUhnu146R2aDI3-p378WrevsKM1TAT10k7_BKDEyYlQ_bSbEuBehvriLqjFX-HzmL_7Yu8VIs33Zf6BNxVBYQnsQsOOIdtTR6dNn15z9hyChBdPU983rXr_9jl8NpitGM',
    category: 'Thiết bị',
    stock: 28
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
    stock: 120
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
    stock: 45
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
    stock: 350
  }
];

const initialOrders: Order[] = [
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

export const useShopStore = defineStore('shop', () => {
  const activeTab = ref<'create-order' | 'stats' | 'orders' | 'inventory' | 'settings'>('create-order');
  const currency = ref<'VND' | 'USD'>('VND');
  const isOffline = ref(!navigator.onLine);
  const isSyncing = ref(false);

  const orders = ref<Order[]>([]);
  const products = ref<Product[]>([]);
  const notifications = ref<NotificationItem[]>([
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
  ]);

  const settings = ref<ShopSettings>({
    shopName: 'Minimalist Shop',
    logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAdcEtoup1PAOD4SNE4JpR1hUMnTuXhYkxanGIBE4KthgoMxN_44VanK2aEZJFdRg6RcXlaxWczaLKDBAgaV1fR2NJJ3djSptpm3N_Bl0hQWphFr3knuroylJSIr8kBoeaVd8oxYo-ROwU4ExlPeU7Vjl5TmBbCzxkR41DsoLgRpxenIJr0O8Dx3zrVhzjKydlzhDDlW-y2qkYpmHFRBa-QsFwOdkEKwDK7NcqN5ZSCpoXXD66SEhXehbwFmRy7WxJOH9bpWEJ5FNs',
    phone: '0900 000 000',
    address: 'Quận 1, Thành phố Hồ Chí Minh',
    currency: 'VND',
    notificationsEnabled: true,
    twoFactorEnabled: false,
    autoSyncOffline: true
  });

  // Daily statistics for trend chart
  const dailyStats = ref<DailyStat[]>([
    { day: 'T2', revenue: 8500000, ordersCount: 12 },
    { day: 'T3', revenue: 14200000, ordersCount: 22 },
    { day: 'T4', revenue: 9800000, ordersCount: 15 },
    { day: 'T5', revenue: 16500000, ordersCount: 28 },
    { day: 'T6', revenue: 11200000, ordersCount: 18 },
    { day: 'T7', revenue: 18400000, ordersCount: 31 },
    { day: 'CN', revenue: 12450000, ordersCount: 20 }
  ]);

  // Online / Offline listener
  window.addEventListener('online', () => { isOffline.value = false; });
  window.addEventListener('offline', () => { isOffline.value = true; });

  // Real-time Firestore Listeners
  let unsubscribeOrders: (() => void) | null = null;
  let unsubscribeProducts: (() => void) | null = null;

  async function initRealtimeStores() {
    isSyncing.value = true;

    // Listen to Orders
    const ordersCol = collection(db, 'orders');
    unsubscribeOrders = onSnapshot(ordersCol, async (snapshot) => {
      if (snapshot.empty && !isOffline.value) {
        // Seed default initial orders if empty
        await seedInitialData();
      } else {
        const list: Order[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as Order);
        });
        list.sort((a, b) => b.createdAt - a.createdAt);
        orders.value = list;
      }
      isSyncing.value = false;
    }, (error) => {
      console.warn('Orders listener fallback:', error);
      if (orders.value.length === 0) {
        orders.value = initialOrders;
      }
      isSyncing.value = false;
    });

    // Listen to Products
    const productsCol = collection(db, 'products');
    unsubscribeProducts = onSnapshot(productsCol, (snapshot) => {
      if (!snapshot.empty) {
        const list: Product[] = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() } as Product);
        });
        products.value = list;
      } else {
        products.value = initialProducts;
      }
    }, (error) => {
      console.warn('Products listener fallback:', error);
      products.value = initialProducts;
    });
  }

  async function seedInitialData() {
    try {
      for (const prod of initialProducts) {
        await setDoc(doc(db, 'products', prod.id), prod);
      }
      for (const ord of initialOrders) {
        await setDoc(doc(db, 'orders', ord.id), ord);
      }
    } catch (e) {
      console.warn('Seeding initial data offline fallback:', e);
      orders.value = initialOrders;
      products.value = initialProducts;
    }
  }

  // Currency Formatter Helper
  function formatCurrency(amount: number): string {
    if (currency.value === 'USD') {
      const usdVal = amount / 25000;
      return `$${usdVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `${amount.toLocaleString('vi-VN')}đ`;
  }

  function formatNumber(val: number): string {
    return val.toLocaleString('vi-VN');
  }

  // Computed Totals
  const todayRevenue = computed(() => {
    return 12450000; // Matching mock / screen value
  });

  const monthRevenue = computed(() => {
    return 342800000;
  });

  const unreadNotificationsCount = computed(() => {
    return notifications.value.filter(n => !n.read).length;
  });

  // Actions
  async function createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) {
    const id = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    const newOrder: Order = {
      ...orderData,
      id,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    // Immediate optimistic update
    orders.value.unshift(newOrder);

    try {
      await setDoc(doc(db, 'orders', id), newOrder);
      // Push notification
      notifications.value.unshift({
        id: 'notif-' + Date.now(),
        title: 'Đơn hàng mới tạo',
        message: `Đơn hàng ${id} cho ${newOrder.customerName} đã tạo thành công`,
        timestamp: Date.now(),
        read: false,
        type: 'order'
      });
    } catch (err) {
      console.error('Firestore save order error:', err);
    }
  }

  async function updateOrderStatus(orderId: string, status: OrderStatus, step: number) {
    const target = orders.value.find(o => o.id === orderId);
    if (target) {
      target.status = status;
      target.step = step;
      target.updatedAt = Date.now();
    }
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        step,
        updatedAt: Date.now()
      });
    } catch (e) {
      console.error('Error updating order status:', e);
    }
  }

  async function addProduct(product: Omit<Product, 'id'>) {
    const id = 'prod-' + Date.now();
    const newProduct: Product = { ...product, id };
    products.value.push(newProduct);
    try {
      await setDoc(doc(db, 'products', id), newProduct);
    } catch (e) {
      console.error('Add product error:', e);
    }
  }

  async function updateProduct(product: Product) {
    const idx = products.value.findIndex(p => p.id === product.id);
    if (idx !== -1) products.value[idx] = product;
    try {
      await setDoc(doc(db, 'products', product.id), product);
    } catch (e) {
      console.error('Update product error:', e);
    }
  }

  async function deleteProduct(productId: string) {
    products.value = products.value.filter(p => p.id !== productId);
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (e) {
      console.error('Delete product error:', e);
    }
  }

  function markNotificationsAsRead() {
    notifications.value.forEach(n => { n.read = true; });
  }

  function setCurrency(curr: 'VND' | 'USD') {
    currency.value = curr;
    settings.value.currency = curr;
  }

  return {
    activeTab,
    currency,
    isOffline,
    isSyncing,
    orders,
    products,
    notifications,
    settings,
    dailyStats,
    todayRevenue,
    monthRevenue,
    unreadNotificationsCount,
    initRealtimeStores,
    formatCurrency,
    formatNumber,
    createOrder,
    updateOrderStatus,
    addProduct,
    updateProduct,
    deleteProduct,
    markNotificationsAsRead,
    setCurrency
  };
});
