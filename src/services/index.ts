import { api } from '../lib/api';
import {
  Address,
  CartSummary,
  Category,
  Coupon,
  DashboardStats,
  NotificationItem,
  Order,
  Pagination,
  Product,
  ProductImage,
  Review,
  User,
} from '../types';

export const authService = {
  register: async (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
  }) => (await api.post<{ data: { user: User } }>('/auth/register', payload)).data.data.user,

  login: async (payload: { identifier: string; password: string }) =>
    (await api.post<{ data: { user: User } }>('/auth/login', payload)).data.data.user,

  logout: async () => (await api.post('/auth/logout')).data,

  me: async () => (await api.get<{ data: { user: User } }>('/auth/me')).data.data.user,

  forgotPassword: async (email: string) =>
    (await api.post<{ message: string; data?: { previewResetUrl?: string } }>('/auth/forgot-password', { email })).data,

  resetPassword: async (payload: { token: string; password: string; confirmPassword: string }) =>
    (await api.post<{ message: string }>('/auth/reset-password', payload)).data,
};

export const userService = {
  updateProfile: async (payload: { name?: string; phone?: string; avatar?: string }) =>
    (await api.patch<{ data: { user: User } }>('/users/profile', payload)).data.data.user,

  getAddresses: async () =>
    (await api.get<{ data: { addresses: Address[] } }>('/users/addresses')).data.data.addresses,

  addAddress: async (payload: Omit<Address, '_id'>) =>
    (await api.post<{ data: { addresses: Address[] } }>('/users/addresses', payload)).data.data.addresses,

  updateAddress: async (id: string, payload: Partial<Address>) =>
    (await api.put<{ data: { addresses: Address[] } }>(`/users/addresses/${id}`, payload)).data.data.addresses,

  deleteAddress: async (id: string) =>
    (await api.delete<{ data: { addresses: Address[] } }>(`/users/addresses/${id}`)).data.data.addresses,

  getRecentlyViewed: async () =>
    (await api.get<{ data: { products: Product[] } }>('/users/recently-viewed')).data.data.products,

  trackRecentlyViewed: async (productId: string) =>
    (await api.post(`/users/recently-viewed/${productId}`)).data,
};

export interface ProductQueryParams {
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: string | number;
  maxPrice?: string | number;
  minRating?: string | number;
  inStock?: boolean;
  featured?: boolean;
  hotDeal?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export const productService = {
  list: async (params: ProductQueryParams = {}) => {
    const res = await api.get<{
      data: { products: Product[]; brands: string[]; pagination: Pagination };
    }>('/products', { params });
    return res.data.data;
  },

  getById: async (idOrSlug: string) => {
    const res = await api.get<{ data: { product: Product; related: Product[] } }>(
      `/products/${idOrSlug}`
    );
    return res.data.data;
  },

  create: async (payload: Record<string, unknown>) =>
    (await api.post<{ data: { product: Product } }>('/products', payload)).data.data.product,

  update: async (id: string, payload: Record<string, unknown>) =>
    (await api.put<{ data: { product: Product } }>(`/products/${id}`, payload)).data.data.product,

  remove: async (id: string) => (await api.delete(`/products/${id}`)).data,
};

export const categoryService = {
  list: async (all = false) =>
    (await api.get<{ data: { categories: Category[] } }>('/categories', { params: all ? { all: 'true' } : {} }))
      .data.data.categories,

  getBySlug: async (slug: string) =>
    (await api.get<{ data: { category: Category } }>(`/categories/${slug}`)).data.data.category,

  create: async (payload: Partial<Category>) =>
    (await api.post<{ data: { category: Category } }>('/categories', payload)).data.data.category,

  update: async (id: string, payload: Partial<Category>) =>
    (await api.put<{ data: { category: Category } }>(`/categories/${id}`, payload)).data.data.category,

  remove: async (id: string) => (await api.delete(`/categories/${id}`)).data,
};

export const cartService = {
  get: async () => (await api.get<{ data: CartSummary }>('/cart')).data.data,

  addItem: async (payload: {
    productId: string;
    quantity?: number;
    variant?: { sku?: string; color?: string; colorHex?: string; storage?: string };
  }) => (await api.post<{ message: string; data: CartSummary }>('/cart/items', payload)).data,

  updateItem: async (itemId: string, quantity: number) =>
    (await api.patch<{ data: CartSummary }>(`/cart/items/${itemId}`, { quantity })).data.data,

  removeItem: async (itemId: string) =>
    (await api.delete<{ data: CartSummary }>(`/cart/items/${itemId}`)).data.data,

  clear: async () => (await api.delete<{ data: CartSummary }>('/cart')).data.data,

  applyCoupon: async (code: string) =>
    (await api.post<{ message: string; data: CartSummary }>('/cart/coupon', { code })).data,

  removeCoupon: async () => (await api.delete<{ data: CartSummary }>('/cart/coupon')).data.data,
};

export const wishlistService = {
  get: async () =>
    (await api.get<{ data: { products: Product[]; productIds: string[] } }>('/wishlist')).data.data,

  toggle: async (productId: string) =>
    (await api.post<{ message: string; data: { added: boolean; productIds: string[] } }>(`/wishlist/toggle/${productId}`))
      .data,

  remove: async (productId: string) =>
    (await api.delete(`/wishlist/${productId}`)).data,
};

export const orderService = {
  create: async (payload: {
    shippingAddress: Omit<Address, '_id' | 'label' | 'isDefault'>;
    paymentMethod: 'razorpay' | 'cod';
    couponCode?: string;
    notes?: string;
  }) => (await api.post<{ message: string; data: { order: Order } }>('/orders', payload)).data.data.order,

  myOrders: async () => (await api.get<{ data: { orders: Order[] } }>('/orders/my')).data.data.orders,

  getById: async (id: string) =>
    (await api.get<{ data: { order: Order } }>(`/orders/${id}`)).data.data.order,

  cancel: async (id: string) =>
    (await api.post<{ data: { order: Order } }>(`/orders/${id}/cancel`)).data.data.order,

  adminList: async (params: { status?: string; search?: string; page?: number; limit?: number } = {}) =>
    (await api.get<{ data: { orders: Order[]; pagination: Pagination } }>('/orders/admin/all', { params }))
      .data.data,

  adminUpdateStatus: async (
    id: string,
    payload: { orderStatus?: string; paymentStatus?: string; trackingNumber?: string; note?: string }
  ) => (await api.patch<{ data: { order: Order } }>(`/orders/admin/${id}/status`, payload)).data.data.order,
};

export const paymentService = {
  getConfig: async () =>
    (
      await api.get<{
        data: { razorpayEnabled: boolean; razorpayKeyId: string; codEnabled: boolean };
      }>('/payments/config')
    ).data.data,

  createRazorpayOrder: async (orderId: string) =>
    (
      await api.post<{
        data: {
          razorpayOrderId: string;
          amount: number;
          currency: string;
          keyId: string;
          orderNumber: string;
        };
      }>('/payments/razorpay/order', { orderId })
    ).data.data,

  verifyRazorpayPayment: async (payload: {
    orderId: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => (await api.post<{ data: { order: Order } }>('/payments/razorpay/verify', payload)).data.data.order,
};

export const reviewService = {
  getByProduct: async (productId: string) =>
    (await api.get<{ data: { reviews: Review[] } }>(`/reviews/product/${productId}`)).data.data.reviews,

  submit: async (productId: string, payload: { rating: number; title?: string; comment: string }) =>
    (await api.post<{ data: { review: Review } }>(`/reviews/product/${productId}`, payload)).data.data.review,

  remove: async (reviewId: string) => (await api.delete(`/reviews/${reviewId}`)).data,
};

export const couponService = {
  active: async () =>
    (await api.get<{ data: { coupons: Coupon[] } }>('/coupons/active')).data.data.coupons,

  adminList: async () =>
    (await api.get<{ data: { coupons: Coupon[] } }>('/coupons/admin/all')).data.data.coupons,

  create: async (payload: Partial<Coupon>) =>
    (await api.post<{ data: { coupon: Coupon } }>('/coupons', payload)).data.data.coupon,

  update: async (id: string, payload: Partial<Coupon>) =>
    (await api.put<{ data: { coupon: Coupon } }>(`/coupons/${id}`, payload)).data.data.coupon,

  remove: async (id: string) => (await api.delete(`/coupons/${id}`)).data,
};

export const notificationService = {
  list: async () =>
    (await api.get<{ data: { notifications: NotificationItem[]; unreadCount: number } }>('/notifications'))
      .data.data,

  markRead: async (id: string) => (await api.patch(`/notifications/${id}/read`)).data,

  markAllRead: async () => (await api.patch('/notifications/read-all')).data,
};

export const uploadService = {
  uploadImages: async (files: File[], folder = 'products') => {
    const formData = new FormData();
    files.forEach((file) => formData.append('images', file));
    formData.append('folder', folder);
    const res = await api.post<{ data: { images: ProductImage[] } }>('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data.images;
  },
};

export const adminService = {
  dashboard: async () =>
    (await api.get<{ data: DashboardStats }>('/admin/dashboard')).data.data,

  users: async (search?: string) =>
    (await api.get<{ data: { users: User[] } }>('/admin/users', { params: search ? { search } : {} }))
      .data.data.users,

  updateUser: async (id: string, payload: { role?: 'customer' | 'admin'; isActive?: boolean }) =>
    (await api.patch<{ data: { user: User } }>(`/admin/users/${id}`, payload)).data.data.user,

  messages: async () =>
    (await api.get<{ data: { messages: Array<{ _id: string; name: string; email: string; phone?: string; subject: string; message: string; createdAt: string }> } }>('/admin/messages'))
      .data.data.messages,
};

export const contactService = {
  submit: async (payload: {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
  }) => (await api.post<{ message: string }>('/contact', payload)).data,
};
