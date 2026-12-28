import React from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Package, Truck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { orderService } from '../services';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../lib/api';
import { formatDate, formatPrice } from '../lib/format';
import { FALLBACK_PHONE_IMAGE } from '../lib/utils';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';

const statusVariant = (status: string): 'orange' | 'success' | 'warning' | 'danger' | 'neutral' => {
  switch (status) {
    case 'delivered':
    case 'confirmed':
      return 'success';
    case 'shipped':
    case 'processing':
      return 'orange';
    case 'cancelled':
      return 'danger';
    default:
      return 'warning';
  }
};

export const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const ordersQuery = useQuery({
    queryKey: ['orders', 'my'],
    queryFn: orderService.myOrders,
  });

  const cancelMutation = useMutation({
    mutationFn: orderService.cancel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      showToast('Order cancelled', 'info');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const orders = ordersQuery.data || [];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">My Orders</h1>
          <p className="text-sm text-[#858585] mt-0.5">{orders.length} order(s) placed</p>
        </div>
        <Link to="/account" className="text-xs font-bold text-[#FF5A1F] hover:underline">
          Back to Account
        </Link>
      </div>

      {ordersQuery.isLoading ? (
        <p className="text-sm text-[#858585] py-12 text-center">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package className="h-8 w-8" />}
          title="No orders yet"
          description="When you place an order, it will appear here with live tracking updates."
          actionLabel="Start Shopping"
          onAction={() => navigate('/products')}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="rounded-3xl border border-[#EAEAEA] bg-white p-4 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAEAEA]">
                <div>
                  <p className="text-sm font-extrabold text-[#171717]">{order.orderNumber}</p>
                  <p className="text-xs text-[#858585]">Placed on {formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={statusVariant(order.orderStatus)}>
                    {order.orderStatus.toUpperCase()}
                  </Badge>
                  <Badge variant={order.paymentStatus === 'paid' ? 'success' : 'neutral'}>
                    {order.paymentMethod.toUpperCase()} · {order.paymentStatus}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                {order.items.map((item, idx) => (
                  <div key={item.sku + idx} className="flex items-center gap-3">
                    <img
                      src={item.image || FALLBACK_PHONE_IMAGE}
                      alt={item.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_PHONE_IMAGE;
                      }}
                      className="h-14 w-14 rounded-xl bg-[#F7F7F7] object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-[#171717] truncate">{item.name}</p>
                      <p className="text-xs text-[#858585]">
                        Qty {item.quantity}
                        {item.variant?.color ? ` · ${item.variant.color}` : ''}
                        {item.variant?.storage ? ` · ${item.variant.storage}` : ''}
                      </p>
                    </div>
                    <p className="text-sm font-extrabold text-[#171717]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-[#EAEAEA] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#858585]">
                  <span>
                    Total: <strong className="text-sm text-[#171717]">{formatPrice(order.total)}</strong>
                  </span>
                  {order.trackingNumber && (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#FF5A1F]">
                      <Truck className="h-3.5 w-3.5" /> Tracking: {order.trackingNumber}
                    </span>
                  )}
                </div>

                {['pending', 'confirmed'].includes(order.orderStatus) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => cancelMutation.mutate(order._id)}
                    isLoading={cancelMutation.isPending}
                  >
                    Cancel Order
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
