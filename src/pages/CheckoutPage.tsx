import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Banknote, CheckCircle2, ChevronLeft, CreditCard, Lock, MapPin, ShieldCheck } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCart } from '../hooks/useCart';
import { orderService, paymentService, userService } from '../services';
import { getErrorMessage } from '../lib/api';
import { formatPrice } from '../lib/format';
import { cn, FALLBACK_PHONE_IMAGE } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

const loadRazorpayScript = (): Promise<boolean> =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const checkoutSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().min(8, 'Valid mobile number required'),
  street: z.string().min(3, 'Street address is required'),
  apartment: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(4, 'PIN code is required'),
  country: z.string().default('India'),
  notes: z.string().optional(),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth();
  const { cart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'razorpay'>('cod');
  const [submitting, setSubmitting] = useState(false);

  const addressesQuery = useQuery({
    queryKey: ['addresses'],
    queryFn: userService.getAddresses,
  });

  const payConfigQuery = useQuery({
    queryKey: ['paymentConfig'],
    queryFn: paymentService.getConfig,
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: user?.name || '',
      phone: user?.phone || '',
      country: 'India',
    },
  });

  useEffect(() => {
    const defaultAddr = addressesQuery.data?.find((a) => a.isDefault) || addressesQuery.data?.[0];
    if (defaultAddr) {
      setValue('fullName', defaultAddr.fullName);
      setValue('phone', defaultAddr.phone);
      setValue('street', defaultAddr.street);
      setValue('apartment', defaultAddr.apartment || '');
      setValue('city', defaultAddr.city);
      setValue('state', defaultAddr.state);
      setValue('postalCode', defaultAddr.postalCode);
      setValue('country', defaultAddr.country || 'India');
    }
  }, [addressesQuery.data, setValue]);

  const onSubmit = async (formData: CheckoutForm) => {
    if (cart.items.length === 0) {
      showToast('Your cart is empty.', 'error');
      navigate('/cart');
      return;
    }

    setSubmitting(true);
    try {
      const order = await orderService.create({
        shippingAddress: {
          fullName: formData.fullName,
          phone: formData.phone,
          street: formData.street,
          apartment: formData.apartment || '',
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
          country: formData.country || 'India',
        },
        paymentMethod,
        couponCode: cart.couponCode,
        notes: formData.notes,
      });

      if (paymentMethod === 'cod') {
        queryClient.invalidateQueries({ queryKey: ['cart'] });
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        queryClient.invalidateQueries({ queryKey: ['notifications'] });
        navigate(`/order-success?order=${order.orderNumber}`);
        return;
      }

      // Razorpay flow
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        showToast('Unable to load Razorpay checkout SDK. Check your connection.', 'error');
        return;
      }

      const rpOrder = await paymentService.createRazorpayOrder(order._id);

      const rzp = new window.Razorpay!({
        key: rpOrder.keyId,
        amount: rpOrder.amount,
        currency: rpOrder.currency,
        name: 'Mr Mobiles',
        description: `Order ${rpOrder.orderNumber}`,
        order_id: rpOrder.razorpayOrderId,
        prefill: {
          name: formData.fullName,
          email: user?.email,
          contact: formData.phone,
        },
        theme: { color: '#FF5A1F' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await paymentService.verifyRazorpayPayment({
              orderId: order._id,
              ...response,
            });
            queryClient.invalidateQueries({ queryKey: ['cart'] });
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            navigate(`/order-success?order=${order.orderNumber}`);
          } catch (err) {
            showToast(getErrorMessage(err, 'Payment verification failed.'), 'error');
          }
        },
      });

      rzp.open();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-extrabold text-[#171717]">No items to checkout</h1>
        <p className="mt-2 text-sm text-[#858585]">Add products to your cart first.</p>
        <Button className="mt-6" onClick={() => navigate('/products')}>
          Browse Products
        </Button>
      </div>
    );
  }

  const razorpayEnabled = Boolean(payConfigQuery.data?.razorpayEnabled);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex items-center gap-4 mb-3">
        <button type="button" onClick={() => navigate(-1)} aria-label="Back" className="lg:hidden h-12 w-12 rounded-full bg-[#F7F7F7] flex items-center justify-center"><ChevronLeft className="h-5 w-5" /></button>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">Checkout</h1>
      </div>
      <p className="hidden lg:flex text-sm text-[#858585] mb-6 items-center gap-1.5">
        <Lock className="h-3.5 w-3.5 text-[#16A34A]" /> Secure encrypted checkout
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start max-lg:pb-24">
        {/* Left: Shipping + Payment */}
        <div className="lg:col-span-7 space-y-5 max-lg:order-2">
          {/* Saved Address Quick Pick */}
          {addressesQuery.data && addressesQuery.data.length > 0 && (
            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-5">
              <div className="flex items-center gap-2 mb-3">
                <MapPin className="h-4 w-4 text-[#FF5A1F]" />
                <h2 className="text-sm font-bold text-[#171717]">Saved Addresses</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {addressesQuery.data.map((addr) => (
                  <button
                    key={addr._id}
                    type="button"
                    onClick={() => {
                      setValue('fullName', addr.fullName);
                      setValue('phone', addr.phone);
                      setValue('street', addr.street);
                      setValue('apartment', addr.apartment || '');
                      setValue('city', addr.city);
                      setValue('state', addr.state);
                      setValue('postalCode', addr.postalCode);
                    }}
                    className="text-left rounded-2xl border border-[#EAEAEA] hover:border-[#FF5A1F] p-3 transition-colors"
                  >
                    <span className="text-[11px] font-bold uppercase text-[#FF5A1F]">{addr.label}</span>
                    <p className="text-xs font-bold text-[#171717] mt-0.5">{addr.fullName}</p>
                    <p className="text-[11px] text-[#858585] line-clamp-2">
                      {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Form */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#171717]">Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                placeholder="Rahul Sharma"
                error={errors.fullName?.message}
                {...register('fullName')}
              />
              <Input
                label="Mobile Number"
                placeholder="9876543210"
                error={errors.phone?.message}
                {...register('phone')}
              />
            </div>
            <Input
              label="Street Address"
              placeholder="House no., Building, Street name"
              error={errors.street?.message}
              {...register('street')}
            />
            <Input
              label="Apartment / Landmark (Optional)"
              placeholder="Near Metro Station"
              {...register('apartment')}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input label="City" error={errors.city?.message} {...register('city')} />
              <Input label="State" error={errors.state?.message} {...register('state')} />
              <Input label="PIN Code" error={errors.postalCode?.message} {...register('postalCode')} />
            </div>
            <Input
              label="Order Notes (Optional)"
              placeholder="Delivery instructions..."
              {...register('notes')}
            />
          </div>

          {/* Payment Method */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-5 sm:p-6 space-y-3 max-lg:border-0 max-lg:p-0 max-lg:space-y-0 max-lg:flex max-lg:gap-3 max-lg:flex-wrap">
            <h2 className="w-full text-base font-extrabold text-[#171717]">Select your payment method</h2>

            <button
              type="button"
              onClick={() => setPaymentMethod('cod')}
              className={cn(
                'w-full flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all max-lg:flex-1 max-lg:w-0 max-lg:min-h-[150px] max-lg:items-start max-lg:border-0 max-lg:bg-gradient-to-r max-lg:from-[#E88AC4] max-lg:to-[#FF6A1F] max-lg:[&_p]:text-white max-lg:[&_span]:text-white',
                paymentMethod === 'cod'
                  ? 'border-[#FF5A1F] bg-[#FF5A1F]/[0.04]'
                  : 'border-[#EAEAEA] hover:border-[#171717]/40'
              )}
            >
              <div className="flex items-center gap-3 max-lg:flex-col max-lg:items-start">
                <div className="h-10 w-10 rounded-xl bg-[#F7F7F7] flex items-center justify-center text-[#171717]">
                  <Banknote className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717]">Cash on Delivery</p>
                  <p className="text-xs text-[#858585]">Pay securely when your device arrives</p>
                </div>
              </div>
              {paymentMethod === 'cod' && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FF5A1F] max-lg:rounded-full max-lg:bg-white" />}
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('razorpay')}
              className={cn(
                'w-full flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all max-lg:flex-1 max-lg:w-0 max-lg:min-h-[150px] max-lg:items-start max-lg:border-0 max-lg:bg-gradient-to-r max-lg:from-[#5B1E96] max-lg:to-[#9A74C4] max-lg:[&_p]:text-white max-lg:[&_span]:text-white',
                paymentMethod === 'razorpay'
                  ? 'border-[#FF5A1F] bg-[#FF5A1F]/[0.04]'
                  : 'border-[#EAEAEA] hover:border-[#171717]/40'
              )}
            >
              <div className="flex items-center gap-3 max-lg:flex-col max-lg:items-start">
                <div className="h-10 w-10 rounded-xl bg-[#F7F7F7] flex items-center justify-center text-[#171717]">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717]">
                    Razorpay Online Payment
                    <span className="ml-2 text-[10px] font-semibold text-[#858585]">
                      UPI · Card · NetBanking
                    </span>
                  </p>
                  <p className="text-xs text-[#858585]">
                    {razorpayEnabled
                      ? 'Test mode enabled with server-side signature verification'
                      : 'Configure RAZORPAY_KEY_ID & SECRET in backend/.env to enable'}
                  </p>
                </div>
              </div>
              {paymentMethod === 'razorpay' && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FF5A1F] max-lg:rounded-full max-lg:bg-white" />}
            </button>
          </div>
        </div>

        {/* Right: Summary */}
        <div className="max-lg:order-1 max-lg:border-0 max-lg:p-0 lg:col-span-5 lg:sticky lg:top-28 rounded-3xl border border-[#EAEAEA] bg-white p-5 sm:p-6 space-y-4">
          <h2 className="text-base font-extrabold text-[#171717]">
            Order Summary ({cart.itemCount})
          </h2>

          <div className="max-h-72 overflow-y-auto divide-y divide-[#EAEAEA] pr-1">
            {cart.items.map((item) => (
              <div key={item._id} className="py-3 first:pt-0 flex items-center gap-3">
                <img
                  src={item.productId?.images?.[0]?.url || FALLBACK_PHONE_IMAGE}
                  alt={item.productId?.name}
                  className="h-14 w-14 rounded-xl bg-[#F7F7F7] object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#171717] truncate">{item.productId?.name}</p>
                  <p className="text-[11px] text-[#858585]">
                    Qty {item.quantity}
                    {item.variant?.storage ? ` · ${item.variant.storage}` : ''}
                  </p>
                </div>
                <p className="text-xs font-extrabold text-[#171717]">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#EAEAEA] space-y-2 text-sm">
            <div className="flex justify-between text-[#858585]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#171717]">{formatPrice(cart.subtotal)}</span>
            </div>
            {cart.discount > 0 && (
              <div className="flex justify-between text-[#16A34A]">
                <span>Discount ({cart.couponCode})</span>
                <span className="font-semibold">-{formatPrice(cart.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#858585]">
              <span>Shipping</span>
              <span className="font-semibold text-[#171717]">
                {cart.shippingCost === 0 ? 'FREE' : formatPrice(cart.shippingCost)}
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-[#EAEAEA] flex justify-between items-baseline">
            <span className="text-base font-bold text-[#171717]">Total Payable</span>
            <span className="text-2xl font-extrabold text-[#171717]">{formatPrice(cart.total)}</span>
          </div>

          <div className="max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-30 max-lg:bg-white max-lg:px-4 max-lg:py-3 safe-bottom">
          <Button type="submit" size="lg" fullWidth isLoading={submitting} className="max-lg:!rounded-full">
            {paymentMethod === 'cod'
              ? `Place Order · ${formatPrice(cart.total)}`
              : `Pay with Razorpay · ${formatPrice(cart.total)}`}
          </Button>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#858585]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" /> Genuine Warranty & Safe Delivery
          </p>
        </div>
      </form>
    </div>
  );
};
