import React, { useState } from 'react';
import { ArrowRight, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../hooks/useCart';
import { couponService } from '../services';
import { formatPrice } from '../lib/format';
import { FALLBACK_PHONE_IMAGE } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { QuantityStepper } from '../components/ui/QuantityStepper';

export const CartPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const {
    cart,
    isLoading,
    updateItem,
    isUpdating,
    removeItem,
    applyCoupon,
    isApplyingCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');

  const couponsQuery = useQuery({
    queryKey: ['activeCoupons'],
    queryFn: couponService.active,
  });

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <EmptyState
          icon={<ShoppingBag className="h-8 w-8" />}
          title="Sign in to view your cart"
          description="Your shopping cart is securely synced with your Mr Mobiles account."
          actionLabel="Login / Register"
          onAction={() => navigate('/login', { state: { from: '/cart' } })}
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-14 text-center text-sm text-[#858585]">
        Loading your cart...
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <EmptyState
          icon={<ShoppingBag className="h-8 w-8" />}
          title="Your cart is empty"
          description="Explore the latest flagship smartphones, earbuds, and accessories to fill it up."
          actionLabel="Start Shopping"
          onAction={() => navigate('/products')}
        />
      </div>
    );
  }

  const handleApplyCoupon = async (code: string) => {
    if (!code.trim()) return;
    try {
      await applyCoupon(code.trim());
      setCouponInput('');
    } catch {
      // handled by toast
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717] mb-1">Shopping Cart</h1>
      <p className="text-sm text-[#858585] mb-6">{cart.itemCount} item(s) in your bag</p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-3">
          {cart.items.map((item) => {
            const product = item.productId;
            if (!product) return null;
            const img = product.images?.[0]?.url || FALLBACK_PHONE_IMAGE;

            return (
              <div
                key={item._id}
                className="flex gap-3 sm:gap-4 rounded-2xl border border-[#EAEAEA] bg-white p-3 sm:p-4"
              >
                <Link
                  to={`/products/${product.slug || product._id}`}
                  className="h-24 w-24 sm:h-28 sm:w-28 rounded-xl bg-[#F7F7F7] shrink-0 overflow-hidden"
                >
                  <img
                    src={img}
                    alt={product.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_PHONE_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#858585]">
                        {product.brand}
                      </p>
                      <Link
                        to={`/products/${product.slug || product._id}`}
                        className="text-sm sm:text-base font-bold text-[#171717] hover:text-[#FF5A1F] line-clamp-2"
                      >
                        {product.name}
                      </Link>
                      {(item.variant?.color || item.variant?.storage) && (
                        <p className="mt-1 text-xs text-[#858585]">
                          {[item.variant.color, item.variant.storage].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => removeItem(item._id)}
                      className="text-[#858585] hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors shrink-0"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto pt-3 flex flex-wrap items-center justify-between gap-3">
                    <QuantityStepper
                      value={item.quantity}
                      disabled={isUpdating}
                      onChange={(qty) => updateItem({ itemId: item._id, quantity: qty })}
                    />
                    <div className="text-right">
                      <p className="text-base font-extrabold text-[#171717]">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-[11px] text-[#858585]">
                          {formatPrice(item.unitPrice)} each
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary Sidebar */}
        <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-28">
          {/* Coupon Box */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-5">
            <div className="flex items-center gap-2 mb-3">
              <Tag className="h-4 w-4 text-[#FF5A1F]" />
              <h3 className="text-sm font-bold text-[#171717]">Apply Coupon</h3>
            </div>

            {cart.couponCode ? (
              <div className="flex items-center justify-between rounded-xl bg-[#16A34A]/10 px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-extrabold text-[#16A34A]">{cart.couponCode} applied</p>
                  <p className="text-[11px] text-[#16A34A]/80">
                    You saved {formatPrice(cart.discount)}
                  </p>
                </div>
                <button
                  onClick={() => removeCoupon()}
                  className="text-[#16A34A] hover:text-red-500 p-1"
                  aria-label="Remove coupon"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleApplyCoupon(couponInput);
                }}
                className="flex gap-2"
              >
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g. MRM10)"
                  className="flex-1 h-10 rounded-xl border border-[#EAEAEA] px-3 text-xs font-bold uppercase focus:border-[#FF5A1F] focus:outline-none"
                />
                <Button type="submit" variant="dark" size="sm" isLoading={isApplyingCoupon} className="h-10">
                  Apply
                </Button>
              </form>
            )}

            {!cart.couponCode && couponsQuery.data && couponsQuery.data.length > 0 && (
              <div className="mt-3 space-y-1.5">
                {couponsQuery.data.slice(0, 3).map((c) => (
                  <button
                    key={c._id}
                    onClick={() => handleApplyCoupon(c.code)}
                    className="w-full text-left rounded-xl border border-dashed border-[#EAEAEA] hover:border-[#FF5A1F] px-3 py-2 transition-colors"
                  >
                    <span className="text-[11px] font-extrabold text-[#FF5A1F]">{c.code}</span>
                    <p className="text-[11px] text-[#858585] line-clamp-1">{c.description}</p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-5 space-y-3">
            <h3 className="text-base font-extrabold text-[#171717]">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#858585]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#171717]">{formatPrice(cart.subtotal)}</span>
              </div>
              {cart.discount > 0 && (
                <div className="flex justify-between text-[#16A34A]">
                  <span>Coupon Discount</span>
                  <span className="font-semibold">-{formatPrice(cart.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#858585]">
                <span>Shipping</span>
                <span className="font-semibold text-[#171717]">
                  {cart.shippingCost === 0 ? (
                    <span className="text-[#16A34A]">FREE</span>
                  ) : (
                    formatPrice(cart.shippingCost)
                  )}
                </span>
              </div>
            </div>
            <div className="pt-3 border-t border-[#EAEAEA] flex justify-between items-baseline">
              <span className="text-base font-bold text-[#171717]">Total</span>
              <span className="text-xl font-extrabold text-[#171717]">{formatPrice(cart.total)}</span>
            </div>
            <Button
              size="lg"
              fullWidth
              onClick={() => navigate('/checkout')}
              className="mt-2"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Button>
            <p className="text-center text-[11px] text-[#858585]">
              Inclusive of all taxes · Secure Razorpay & COD checkout
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
