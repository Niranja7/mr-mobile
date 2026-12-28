import React from 'react';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { orderService } from '../services';
import { formatPrice, formatDate } from '../lib/format';
import { Button } from '../components/ui/Button';

export const OrderSuccessPage: React.FC = () => {
  const [params] = useSearchParams();
  const orderNumber = params.get('order') || '';

  const orderQuery = useQuery({
    queryKey: ['order', orderNumber],
    queryFn: () => orderService.getById(orderNumber),
    enabled: Boolean(orderNumber),
  });

  const order = orderQuery.data;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-10 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#16A34A]/10 text-[#16A34A]">
          <CheckCircle2 className="h-9 w-9" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
          Order Confirmed!
        </h1>
        <p className="mt-2 text-sm text-[#858585]">
          Thank you for shopping with Mr Mobiles. Your order is being prepared.
        </p>

        {orderNumber && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#F7F7F7] border border-[#EAEAEA] px-4 py-2">
            <Package className="h-4 w-4 text-[#FF5A1F]" />
            <span className="text-xs font-bold text-[#171717]">Order ID: {orderNumber}</span>
          </div>
        )}

        {order && (
          <div className="mt-7 rounded-2xl bg-[#F7F7F7] p-5 text-left space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[#858585]">Date</span>
              <span className="font-semibold text-[#171717]">{formatDate(order.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#858585]">Payment</span>
              <span className="font-semibold text-[#171717] uppercase">
                {order.paymentMethod} ({order.paymentStatus})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#858585]">Deliver To</span>
              <span className="font-semibold text-[#171717] text-right">
                {order.shippingAddress.city}, {order.shippingAddress.state}
              </span>
            </div>
            <div className="pt-2.5 border-t border-[#EAEAEA] flex justify-between text-base">
              <span className="font-bold text-[#171717]">Total Amount</span>
              <span className="font-extrabold text-[#FF5A1F]">{formatPrice(order.total)}</span>
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/account/orders">
            <Button variant="dark" fullWidth>
              Track My Orders
            </Button>
          </Link>
          <Link to="/products">
            <Button variant="primary" fullWidth>
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};
