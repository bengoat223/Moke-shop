export type Category = 'Flower' | 'Edibles' | 'Topicals' | 'Pre-Rolls' | 'Concentrates';

export type Strain = 'Sativa' | 'Indica' | 'Hybrid' | 'High-CBD';

export type OrderStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type PaymentMethod = 'KBZ_PAY' | 'CASH';

export type UserRole = 'admin' | 'customer';

export interface Product {
  id: string;
  name: string;
  type: Category;
  strain: Strain;
  price: number; // Base price in MMK (e.g., 35000)
  thcContent: number;
  cbdContent: number;
  effects: string[];
  weightOptions: string[];
  weightMultipliers?: Record<string, number>;
  description: string;
  image: string;
  inStock: boolean;
  stockQuantity: number;
  batchCode: string;
  terpenes?: string[];
  featured?: boolean;
}

export interface CartItem {
  id: string; // unique item id: `${productId}-${weight}`
  product: Product;
  selectedWeight: string;
  unitPrice: number; // in MMK
  quantity: number;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. "W-9824"
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  deliveryNotes?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number; // in MMK
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending_verification' | 'verified' | 'cash_on_delivery';
  orderStatus: OrderStatus;
  receiptUrl?: string;
  receiptUploadedAt?: string;
  createdAt: string;
  updatedAt: string;
  timeline: OrderTimelineEvent[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  joinedDate: string;
}

export interface DispensarySettings {
  kbzAccountName: string;
  kbzPhone: string;
  kbzQrCodeUrl: string;
  paymentInstructions: string;
  currency: 'MMK';
  dispensaryLicense: string;
  discreetPackaging: boolean;
  minOrderAmount: number;
}

export interface FilterState {
  category: string; // 'ALL' or Category
  strain: string; // 'ALL' or Strain
  searchQuery: string;
  onlyInStock: boolean;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'thc-desc' | 'name-asc';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'info' | 'error';
  title: string;
  message: string;
}