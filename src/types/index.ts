export interface Address {
  _id?: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  apartment?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  avatar?: string;
  addresses: Address[];
  isActive: boolean;
  createdAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
}

export interface ProductImage {
  url: string;
  publicId?: string;
  alt?: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductVariant {
  _id?: string;
  sku: string;
  color: string;
  colorHex?: string;
  storage: string;
  price: number;
  originalPrice: number;
  stock: number;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  brand: string;
  category: Category | string;
  shortDescription: string;
  description: string;
  price: number;
  originalPrice: number;
  discount: number;
  images: ProductImage[];
  colors: ProductColor[];
  storageOptions: string[];
  variants: ProductVariant[];
  specifications: ProductSpecification[];
  rating: number;
  reviewCount: number;
  stock: number;
  sku: string;
  isFeatured: boolean;
  isHotDeal: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartItemVariant {
  sku?: string;
  color?: string;
  colorHex?: string;
  storage?: string;
}

export interface CartItem {
  _id: string;
  productId: Product;
  variant?: CartItemVariant;
  quantity: number;
  unitPrice: number;
}

export interface CartSummary {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  couponCode: string;
  shippingCost: number;
  freeShippingThreshold?: number;
  total: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  image: string;
  sku: string;
  variant?: CartItemVariant;
  quantity: number;
  price: number;
  originalPrice: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  userId: string | { _id: string; name: string; email: string; phone?: string };
  items: OrderItem[];
  shippingAddress: Omit<Address, '_id' | 'label' | 'isDefault'>;
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingCost: number;
  total: number;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  notes?: string;
  statusHistory: Array<{
    status: string;
    note?: string;
    updatedAt: string;
  }>;
  createdAt: string;
}

export interface Review {
  _id: string;
  userId: { _id: string; name: string; avatar?: string };
  productId: string;
  rating: number;
  title?: string;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface Coupon {
  _id: string;
  code: string;
  description?: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  maxDiscountAmount?: number;
  minimumOrderAmount: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: 'order' | 'promo' | 'account' | 'system';
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DashboardStats {
  stats: {
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalUsers: number;
    totalCategories: number;
    lowStockCount: number;
  };
  lowStockProducts: Array<{
    _id: string;
    name: string;
    sku: string;
    stock: number;
    price: number;
    brand: string;
    images: ProductImage[];
  }>;
  recentOrders: Order[];
  statusBreakdown: Array<{ _id: string; count: number }>;
  monthlySales: Array<{ _id: { year: number; month: number }; revenue: number; orders: number }>;
}
