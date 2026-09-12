export type OrderStatus = 'Nhận đơn' | 'Chuẩn bị' | 'Hoàn thành' | 'Đã hủy';

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  step: number; // 1: Nhận đơn, 2: Chuẩn bị, 3: Hoàn thành
  createdAt: number;
  updatedAt: number;
  notes?: string;
  userId?: string;
  shopId?: string;
  shopName?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  soldCount: number;
  revenue: number;
  growth: number; // e.g. 5.2 or -2.4
  image: string;
  category: string;
  stock: number;
  shopId?: string;       // ID of shop owning the product
  shopName?: string;     // Name of shop owning the product
  sku?: string;          // SKU code (e.g. SKU-101)
  createdAt?: number;
  updatedAt?: number;
}

export interface ShopSettings {
  shopName: string;
  logoUrl: string;
  phone: string;
  address: string;
  currency: 'VND' | 'USD';
  notificationsEnabled: boolean;
  twoFactorEnabled: boolean;
  autoSyncOffline: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  type: 'order' | 'system' | 'inventory';
}

export interface DailyStat {
  day: string; // T2, T3, T4, T5, T6, T7, CN
  revenue: number;
  ordersCount: number;
}

export type UserRole = 'owner' | 'manager' | 'staff';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  provider: string;
  shopId: string;
  role: UserRole;
  createdAt: number;
  updatedAt: number;
}

export interface Shop {
  id: string;
  name: string;
  ownerId: string;
  ownerEmail: string;
  createdAt: number;
  memberUids: string[];
  phone?: string;
  currency?: 'VND' | 'USD';
  category?: string;
  address?: string;
  note?: string;
  updatedAt?: number;
}

export interface ShopMember {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  provider?: string;
  joinedAt: number;
}
