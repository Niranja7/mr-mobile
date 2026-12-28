// Demo backend that runs inside the browser. Data is saved in this browser only (localStorage).
import { AxiosAdapter, AxiosError } from 'axios';
import seed from './data.json';
import { DEFAULT_HERO } from '../services/hero';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = any;

const KEY = 'mrm-demo-v1';
const FREE_SHIPPING = 999;
const SHIPPING = 99;
const now = () => new Date().toISOString();
const uid = () => Date.now().toString(16) + Math.random().toString(16).slice(2, 10);

const newUser = (u: Row) => ({
  _id: uid(), phone: '', role: 'customer', addresses: [], isActive: true, createdAt: now(),
  cart: [], couponCode: '', wishlist: [], recent: [], notifications: [], ...u,
});

const fresh = () => ({
  ...(structuredClone(seed) as Row),
  users: [
    newUser({ _id: 'admin', name: 'Admin', email: 'admin@mrmobiles.com', phone: '9000000000', role: 'admin', password: 'Admin@123' }),
    newUser({ _id: 'customer', name: 'Demo Customer', email: 'demo@example.com', phone: '9000000001', password: 'Customer@123' }),
  ],
  session: '',
  orders: [] as Row[],
  reviews: [] as Row[],
  messages: [] as Row[],
  hero: { ...DEFAULT_HERO },
});

const load = (): Row => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // storage unavailable: use sample data
  }
  return fresh();
};

let db: Row = load();

class Fail {
  constructor(public status: number, public message: string) {}
}
const fail = (status: number, message: string): never => {
  throw new Fail(status, message);
};
const find = (list: Row[], id: string, what = 'Item') =>
  list.find((x) => x._id === id) || fail(404, `${what} not found.`);

const publicUser = ({ password, cart, couponCode, wishlist, recent, notifications, ...u }: Row) => u;
const catOf = (id: any) => db.categories.find((c: Row) => c._id === (id?._id ?? id));
const view = (p: Row) => ({ ...p, category: catOf(p.category) || p.category });
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const paginate = (list: Row[], page = 1, limit = 12) => ({
  items: list.slice((page - 1) * limit, page * limit),
  pagination: { page: +page, limit: +limit, total: list.length, totalPages: Math.ceil(list.length / limit) || 1 },
});

const variantOf = (p: Row, v: Row) =>
  v && p.variants?.find((x: Row) => (v.sku && x.sku === v.sku) || (x.color === v.color && x.storage === v.storage));

const discountFor = (code: string, subtotal: number) => {
  const c = db.coupons.find((x: Row) => x.code === code && x.isActive);
  if (!c || new Date(c.expiryDate) <= new Date() || c.usedCount >= c.usageLimit || subtotal < c.minimumOrderAmount)
    return 0;
  if (c.discountType === 'fixed') return Math.min(c.discountValue, subtotal);
  const d = Math.round((subtotal * c.discountValue) / 100);
  return c.maxDiscountAmount > 0 ? Math.min(d, c.maxDiscountAmount) : d;
};

const cartSummary = (user: Row) => {
  const items = user.cart.flatMap((i: Row) => {
    const p = db.products.find((x: Row) => x._id === i.productId && x.isActive);
    if (!p) return [];
    return [{ ...i, productId: view(p), unitPrice: variantOf(p, i.variant)?.price ?? p.price }];
  });
  const subtotal = items.reduce((s: number, i: Row) => s + i.unitPrice * i.quantity, 0);
  const discount = discountFor(user.couponCode, subtotal);
  if (!discount) user.couponCode = '';
  const after = subtotal - discount;
  const shippingCost = after === 0 || after >= FREE_SHIPPING ? 0 : SHIPPING;
  return {
    items,
    itemCount: items.reduce((s: number, i: Row) => s + i.quantity, 0),
    subtotal, discount, couponCode: user.couponCode, shippingCost,
    freeShippingThreshold: FREE_SHIPPING,
    total: after + shippingCost,
  };
};

const notify = (user: Row, title: string, message: string) =>
  user.notifications.unshift({ _id: uid(), title, message, type: 'order', link: '/account/orders', read: false, createdAt: now() });

const orderView = (o: Row) => {
  const u = db.users.find((x: Row) => x._id === o.userId);
  return { ...o, userId: u ? { _id: u._id, name: u.name, email: u.email, phone: u.phone } : o.userId };
};

const changeStock = (order: Row, sign: 1 | -1) =>
  order.items.forEach((i: Row) => {
    const p = db.products.find((x: Row) => x._id === i.productId);
    if (!p) return;
    p.stock += sign * i.quantity;
    const v = p.variants?.find((x: Row) => x.sku === i.sku);
    if (v) v.stock += sign * i.quantity;
  });

const rate = (productId: string) => {
  const list = db.reviews.filter((r: Row) => r.productId === productId);
  const p = find(db.products, productId, 'Product');
  p.reviewCount = list.length;
  p.rating = list.length ? Math.round((list.reduce((s: number, r: Row) => s + r.rating, 0) / list.length) * 10) / 10 : 0;
};

const productData = (body: Row, old: Row = {}) => {
  const p = {
    images: [], colors: [], storageOptions: [], variants: [], specifications: [], rating: 0, reviewCount: 0,
    shortDescription: '', isFeatured: false, isHotDeal: false, isActive: true, createdAt: now(),
    ...old, ...body, updatedAt: now(),
  };
  p.slug = old.slug || `${slugify(p.name)}-${uid().slice(-4)}`;
  p.discount = p.originalPrice > p.price ? Math.round((1 - p.price / p.originalPrice) * 100) : 0;
  return p;
};

const shrink = async (file: File): Promise<string> => {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 900 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/webp', 0.8);
};

async function handle(method: string, path: string, q: Row, body: Row) {
  const [root, a, b, c] = path.split('/').filter(Boolean);
  const me = db.users.find((u: Row) => u._id === db.session && u.isActive);
  const user = () => me || fail(401, 'Please log in to continue.');
  const admin = () => (user().role === 'admin' ? me : fail(403, 'Admin only.'));
  const ok = (data: Row = {}, message = 'Done.') => ({ success: true, message, data });

  if (root === 'auth') {
    if (a === 'login') {
      const found = db.users.find(
        (u: Row) => (u.email === body.identifier?.toLowerCase() || u.phone === body.identifier) && u.password === body.password
      );
      if (!found || !found.isActive) fail(401, 'Invalid email/phone or password.');
      db.session = found._id;
      return ok({ user: publicUser(found) });
    }
    if (a === 'register') {
      const email = body.email.toLowerCase();
      if (db.users.some((u: Row) => u.email === email || u.phone === body.phone))
        fail(409, 'An account with this email or phone already exists.');
      const created = newUser({ name: body.name, email, phone: body.phone, password: body.password });
      db.users.push(created);
      db.session = created._id;
      return ok({ user: publicUser(created) });
    }
    if (a === 'logout') { db.session = ''; return ok(); }
    if (a === 'me') return ok({ user: publicUser(user()) });
    if (a === 'refresh') { user(); return ok(); }
    fail(400, 'Password reset is not available in the demo.');
  }

  if (root === 'categories') {
    if (method === 'get') {
      if (a) return ok({ category: db.categories.find((x: Row) => x.slug === a) || fail(404, 'Category not found.') });
      const list = db.categories.filter((x: Row) => q.all || x.isActive);
      return ok({ categories: [...list].sort((x: Row, y: Row) => x.displayOrder - y.displayOrder) });
    }
    admin();
    if (method === 'delete') {
      const linked = db.products.filter((p: Row) => (p.category?._id ?? p.category) === a);
      if (linked.length)
        fail(400, `Cannot delete category. ${linked.length} linked product(s): ${linked.slice(0, 5).map((p: Row) => p.name).join(', ')}`);
      db.categories = db.categories.filter((x: Row) => x._id !== a);
      return ok();
    }
    const old = a ? find(db.categories, a, 'Category') : null;
    const category = old
      ? Object.assign(old, body)
      : { _id: uid(), image: '', description: '', displayOrder: 0, isActive: true, slug: slugify(body.name), ...body };
    if (!old) db.categories.push(category);
    return ok({ category });
  }

  if (root === 'products') {
    if (method === 'get' && a) {
      const p = db.products.find((x: Row) => x._id === a || x.slug === a) || fail(404, 'Product not found.');
      const cat = p.category?._id ?? p.category;
      const related = db.products.filter((x: Row) => x._id !== p._id && x.isActive && (x.category?._id ?? x.category) === cat);
      return ok({ product: view(p), related: related.slice(0, 4).map(view) });
    }
    if (method === 'get') {
      let list: Row[] = db.products.filter((p: Row) => p.isActive || (q.includeInactive && me?.role === 'admin'));
      if (q.category) {
        const cat = db.categories.find((x: Row) => x.slug === q.category || x._id === q.category);
        if (q.category === 'smartphones') {
          const other = db.categories.filter((x: Row) => ['accessories', 'earbuds', 'smart-watches'].includes(x.slug)).map((x: Row) => x._id);
          list = list.filter((p) => !other.includes(p.category?._id ?? p.category));
        } else list = list.filter((p) => (p.category?._id ?? p.category) === cat?._id);
      }
      if (q.search) {
        const s = String(q.search).toLowerCase();
        list = list.filter((p) => `${p.name} ${p.brand} ${p.sku} ${p.shortDescription}`.toLowerCase().includes(s));
      }
      const brands = [...new Set(db.products.filter((p: Row) => p.isActive).map((p: Row) => p.brand))].sort();
      if (q.brand) list = list.filter((p) => String(q.brand).toLowerCase().split(',').includes(p.brand.toLowerCase()));
      if (q.minPrice) list = list.filter((p) => p.price >= +q.minPrice);
      if (q.maxPrice) list = list.filter((p) => p.price <= +q.maxPrice);
      if (q.minRating) list = list.filter((p) => p.rating >= +q.minRating);
      if (q.inStock) list = list.filter((p) => p.stock > 0);
      if (q.featured) list = list.filter((p) => p.isFeatured);
      if (q.hotDeal) list = list.filter((p) => p.isHotDeal);
      const sorters: Record<string, (x: Row, y: Row) => number> = {
        price_asc: (x, y) => x.price - y.price,
        price_desc: (x, y) => y.price - x.price,
        rating: (x, y) => y.rating - x.rating,
        discount: (x, y) => y.discount - x.discount,
      };
      list.sort(sorters[q.sort] || ((x, y) => y.createdAt.localeCompare(x.createdAt)));
      const { items, pagination } = paginate(list, q.page, q.limit);
      return ok({ products: items.map(view), brands, pagination });
    }
    admin();
    if (method === 'delete') {
      db.products = db.products.filter((p: Row) => p._id !== a);
      return ok();
    }
    if (a) {
      const old = find(db.products, a, 'Product');
      Object.assign(old, productData(body, { ...old }));
      return ok({ product: view(old) });
    }
    if (db.products.some((p: Row) => p.sku === body.sku)) fail(409, 'SKU already exists.');
    const product = productData({ _id: uid(), ...body });
    db.products.push(product);
    return ok({ product: view(product) });
  }

  if (root === 'cart') {
    const u = user();
    if (a === 'items' && method === 'post') {
      const p = find(db.products, body.productId, 'Product');
      const v = variantOf(p, body.variant);
      const variant = { sku: v?.sku || p.sku, color: body.variant?.color || '', colorHex: body.variant?.colorHex || '', storage: body.variant?.storage || '' };
      const stock = v ? v.stock : p.stock;
      const item = u.cart.find((i: Row) => i.productId === p._id && i.variant.color === variant.color && i.variant.storage === variant.storage);
      const quantity = (item?.quantity || 0) + (body.quantity || 1);
      if (quantity > stock) fail(400, stock > 0 ? `Only ${stock} unit(s) available in stock.` : 'This product is currently out of stock.');
      if (item) item.quantity = quantity;
      else u.cart.push({ _id: uid(), productId: p._id, variant, quantity });
      return ok(cartSummary(u), `${p.name} added to cart.`);
    }
    if (a === 'items') {
      const item = find(u.cart, b, 'Cart item');
      if (method === 'delete') u.cart = u.cart.filter((i: Row) => i._id !== b);
      else {
        const p = find(db.products, item.productId, 'Product');
        const stock = variantOf(p, item.variant)?.stock ?? p.stock;
        if (body.quantity > stock) fail(400, `Only ${stock} unit(s) available in stock.`);
        item.quantity = body.quantity;
      }
    } else if (a === 'coupon' && method === 'post') {
      const code = String(body.code).toUpperCase().trim();
      const coupon = db.coupons.find((x: Row) => x.code === code && x.isActive) || fail(404, 'Invalid coupon code.');
      const { subtotal } = cartSummary(u);
      if (subtotal < coupon.minimumOrderAmount)
        fail(400, `Minimum order amount of ₹${coupon.minimumOrderAmount.toLocaleString('en-IN')} is required for this coupon.`);
      if (!discountFor(code, subtotal)) fail(400, 'This coupon is no longer valid.');
      u.couponCode = code;
      return ok(cartSummary(u), `Coupon ${code} applied!`);
    } else if (a === 'coupon') u.couponCode = '';
    else if (method === 'delete') { u.cart = []; u.couponCode = ''; }
    return ok(cartSummary(u));
  }

  if (root === 'wishlist') {
    const u = user();
    let added = false;
    if (a === 'toggle') {
      added = !u.wishlist.includes(b);
      u.wishlist = added ? [...u.wishlist, b] : u.wishlist.filter((id: string) => id !== b);
    } else if (method === 'delete') u.wishlist = u.wishlist.filter((id: string) => id !== a);
    const products = db.products.filter((p: Row) => u.wishlist.includes(p._id)).map(view);
    return ok({ added, products, productIds: u.wishlist }, added ? 'Added to wishlist.' : 'Removed from wishlist.');
  }

  if (root === 'users') {
    const u = user();
    if (a === 'profile') { Object.assign(u, body); return ok({ user: publicUser(u) }); }
    if (a === 'recently-viewed') {
      if (method === 'post') u.recent = [b, ...u.recent.filter((id: string) => id !== b)].slice(0, 10);
      return ok({ products: u.recent.flatMap((id: string) => db.products.filter((p: Row) => p._id === id).map(view)) });
    }
    if (method !== 'get') {
      if (body.isDefault) u.addresses.forEach((x: Row) => (x.isDefault = false));
      if (method === 'post') u.addresses.push({ _id: uid(), label: 'Home', country: 'India', isDefault: !u.addresses.length, ...body });
      if (method === 'put') Object.assign(find(u.addresses, b, 'Address'), body);
      if (method === 'delete') u.addresses = u.addresses.filter((x: Row) => x._id !== b);
    }
    return ok({ addresses: u.addresses });
  }

  if (root === 'orders') {
    if (method === 'post' && !a) {
      const u = user();
      if (body.paymentMethod !== 'cod') fail(400, 'Only Cash on Delivery works in the demo.');
      if (body.couponCode) u.couponCode = String(body.couponCode).toUpperCase();
      const cart = cartSummary(u);
      if (!cart.items.length) fail(400, 'Your cart is empty.');
      const items = cart.items.map((i: Row) => {
        const p = i.productId;
        const v = variantOf(p, i.variant);
        if ((v?.stock ?? p.stock) < i.quantity) fail(400, `Insufficient stock for ${p.name}.`);
        return {
          productId: p._id, name: p.name, brand: p.brand, image: p.images[0]?.url || '', sku: v?.sku || p.sku,
          variant: i.variant, quantity: i.quantity, price: i.unitPrice, originalPrice: v?.originalPrice ?? p.originalPrice,
        };
      });
      const order = {
        _id: uid(), orderNumber: `MRM${Date.now().toString().slice(-8)}`, userId: u._id, items,
        shippingAddress: body.shippingAddress, subtotal: cart.subtotal, discount: cart.discount,
        couponCode: cart.couponCode, shippingCost: cart.shippingCost, total: cart.total,
        paymentMethod: 'cod', paymentStatus: 'pending', orderStatus: 'confirmed', notes: body.notes || '',
        statusHistory: [{ status: 'confirmed', note: 'Order placed with Cash on Delivery.', updatedAt: now() }],
        createdAt: now(),
      };
      db.orders.unshift(order);
      changeStock(order, -1);
      const coupon = db.coupons.find((x: Row) => x.code === cart.couponCode);
      if (coupon) coupon.usedCount += 1;
      u.cart = [];
      u.couponCode = '';
      notify(u, `Order ${order.orderNumber} Confirmed!`, `Your order of ₹${order.total.toLocaleString('en-IN')} has been confirmed.`);
      return ok({ order }, 'Order placed successfully!');
    }
    if (a === 'my') return ok({ orders: db.orders.filter((o: Row) => o.userId === user()._id) });
    if (a === 'admin' && b === 'all') {
      admin();
      let list: Row[] = db.orders.map(orderView);
      if (q.status && q.status !== 'all') list = list.filter((o) => o.orderStatus === q.status);
      if (q.search) list = list.filter((o) => o.orderNumber.toLowerCase().includes(String(q.search).toLowerCase()));
      const { items, pagination } = paginate(list, q.page, q.limit || 20);
      return ok({ orders: items, pagination });
    }
    const setStatus = (o: Row, status: string, note?: string) => {
      if (o.orderStatus === 'cancelled') fail(400, 'This order is already cancelled.');
      if (status === 'cancelled') changeStock(o, 1);
      o.orderStatus = status;
      o.statusHistory.push({ status, note: note || '', updatedAt: now() });
    };
    if (a === 'admin') {
      admin();
      const o = find(db.orders, b, 'Order');
      if (body.orderStatus && body.orderStatus !== o.orderStatus) setStatus(o, body.orderStatus, body.note);
      if (body.paymentStatus) o.paymentStatus = body.paymentStatus;
      if (body.trackingNumber !== undefined) o.trackingNumber = body.trackingNumber;
      return ok({ order: orderView(o) });
    }
    const o = find(db.orders, a, 'Order');
    if (o.userId !== user()._id && me!.role !== 'admin') fail(403, 'Not allowed.');
    if (b === 'cancel') {
      if (['shipped', 'delivered'].includes(o.orderStatus)) fail(400, 'This order can no longer be cancelled.');
      setStatus(o, 'cancelled', 'Cancelled by customer.');
    }
    return ok({ order: o });
  }

  if (root === 'reviews') {
    if (method === 'get') {
      const reviews = db.reviews.filter((r: Row) => r.productId === b);
      return ok({ reviews });
    }
    const u = user();
    if (method === 'delete') {
      const r = find(db.reviews, a, 'Review');
      if (r.userId._id !== u._id && u.role !== 'admin') fail(403, 'Not allowed.');
      db.reviews = db.reviews.filter((x: Row) => x._id !== a);
      rate(r.productId);
      return ok();
    }
    db.reviews = db.reviews.filter((r: Row) => !(r.productId === b && r.userId._id === u._id));
    const review = {
      _id: uid(), productId: b, userId: { _id: u._id, name: u.name }, createdAt: now(),
      isVerifiedPurchase: db.orders.some((o: Row) => o.userId === u._id && o.items.some((i: Row) => i.productId === b)),
      ...body,
    };
    db.reviews.unshift(review);
    rate(b);
    return ok({ review });
  }

  if (root === 'coupons') {
    if (a === 'active')
      return ok({ coupons: db.coupons.filter((x: Row) => x.isActive && new Date(x.expiryDate) > new Date()) });
    admin();
    if (method === 'get') return ok({ coupons: db.coupons });
    if (method === 'delete') { db.coupons = db.coupons.filter((x: Row) => x._id !== a); return ok(); }
    const old = a ? find(db.coupons, a, 'Coupon') : null;
    const coupon = old
      ? Object.assign(old, body)
      : { _id: uid(), usedCount: 0, usageLimit: 1000, minimumOrderAmount: 0, isActive: true, ...body };
    coupon.code = String(coupon.code).toUpperCase();
    if (!old) db.coupons.push(coupon);
    return ok({ coupon });
  }

  if (root === 'notifications') {
    const u = user();
    if (method === 'patch')
      u.notifications.forEach((n: Row) => { if (a === 'read-all' || n._id === a) n.read = true; });
    return ok({ notifications: u.notifications, unreadCount: u.notifications.filter((n: Row) => !n.read).length });
  }

  if (root === 'admin') {
    admin();
    if (a === 'users') {
      if (method === 'patch') {
        if (b === me!._id) fail(400, 'You cannot change your own account.');
        const target = find(db.users, b, 'User');
        Object.assign(target, body);
        return ok({ user: publicUser(target) });
      }
      const s = String(q.search || '').toLowerCase();
      return ok({ users: db.users.filter((u: Row) => `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(s)).map(publicUser) });
    }
    if (a === 'messages') return ok({ messages: db.messages });
    const live = db.orders.filter((o: Row) => o.orderStatus !== 'cancelled');
    const low = db.products.filter((p: Row) => p.stock <= 5);
    const counts: Record<string, number> = {};
    const months: Record<string, Row> = {};
    db.orders.forEach((o: Row) => (counts[o.orderStatus] = (counts[o.orderStatus] || 0) + 1));
    live.forEach((o: Row) => {
      const d = new Date(o.createdAt);
      const id = { year: d.getFullYear(), month: d.getMonth() + 1 };
      const m = (months[`${id.year}-${id.month}`] ||= { _id: id, revenue: 0, orders: 0 });
      m.revenue += o.total;
      m.orders += 1;
    });
    return ok({
      stats: {
        totalRevenue: live.reduce((s: number, o: Row) => s + o.total, 0),
        totalOrders: db.orders.length, totalProducts: db.products.length,
        totalUsers: db.users.length, totalCategories: db.categories.length, lowStockCount: low.length,
      },
      lowStockProducts: low.slice(0, 8),
      recentOrders: db.orders.slice(0, 5).map(orderView),
      statusBreakdown: Object.entries(counts).map(([_id, count]) => ({ _id, count })),
      monthlySales: Object.values(months),
    });
  }

  if (root === 'contact') {
    db.messages.unshift({ _id: uid(), ...body, createdAt: now() });
    return ok({}, 'Message saved (demo).');
  }
  if (root === 'hero') {
    if (method === 'put') { admin(); db.hero = body; }
    return ok({ hero: db.hero });
  }
  if (root === 'payments') return ok({ razorpayEnabled: false, razorpayKeyId: '', codEnabled: true });
  return fail(404, `Not available in the demo: ${method} ${path} ${c || ''}`);
}

export const demoAdapter: AxiosAdapter = async (config) => {
  const method = (config.method || 'get').toLowerCase();
  const path = config.url || '';
  const respond = (status: number, data: Row) => ({ data, status, statusText: String(status), headers: {}, config });
  const before = JSON.stringify(db);
  try {
    let body: Row = {};
    if (path === '/upload/images') {
      const files = (config.data as FormData).getAll('images') as File[];
      const images = await Promise.all(files.map(async (f) => ({ url: await shrink(f), publicId: uid() })));
      return respond(200, { success: true, data: { images } });
    }
    if (config.data) body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
    const result = structuredClone(await handle(method, path, config.params || {}, body));
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch {
      throw new Fail(507, 'Browser storage is full. Use smaller or fewer images.');
    }
    return respond(200, result);
  } catch (error) {
    db = JSON.parse(before);
    const known = error instanceof Fail;
    const response = respond(known ? error.status : 500, {
      success: false,
      message: known ? error.message : 'Something went wrong in the demo.',
    });
    throw new AxiosError(response.data.message, 'ERR_BAD_REQUEST', config, null, response);
  }
};
