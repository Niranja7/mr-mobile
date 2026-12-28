import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { orderService } from '../../services';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../lib/api';
import { formatDate, formatPrice } from '../../lib/format';
import { Order } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';

export const AdminOrdersPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderStatus, setOrderStatus] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');

  const ordersQuery = useQuery({
    queryKey: ['admin', 'orders', statusFilter, search],
    queryFn: () => orderService.adminList({ status: statusFilter, search: search || undefined }),
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      orderService.adminUpdateStatus(selectedOrder!._id, {
        orderStatus,
        paymentStatus,
        trackingNumber,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      setSelectedOrder(null);
      showToast('Order updated & customer notified!', 'success');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const openManage = (o: Order) => {
    setSelectedOrder(o);
    setOrderStatus(o.orderStatus);
    setPaymentStatus(o.paymentStatus);
    setTrackingNumber(o.trackingNumber || '');
  };

  const orders = ordersQuery.data?.orders || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#171717]">Orders</h2>
        <p className="text-sm text-[#858585]">Manage fulfillment, payments & shipment tracking</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Search order #, name, or phone..."
            leftIcon={<Search className="h-4 w-4" />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-11 rounded-xl border border-[#EAEAEA] bg-white px-4 text-xs font-bold focus:border-[#FF5A1F] focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="rounded-3xl border border-[#EAEAEA] bg-white overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[720px]">
          <thead>
            <tr className="border-b border-[#EAEAEA] text-xs uppercase text-[#858585]">
              <th className="p-4 font-bold">Order #</th>
              <th className="p-4 font-bold">Customer</th>
              <th className="p-4 font-bold">Payment</th>
              <th className="p-4 font-bold">Status</th>
              <th className="p-4 font-bold text-right">Total</th>
              <th className="p-4 font-bold text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAEAEA]">
            {orders.map((o) => (
              <tr key={o._id} className="hover:bg-[#F7F7F7]/60">
                <td className="p-4">
                  <p className="font-bold text-[#171717]">{o.orderNumber}</p>
                  <p className="text-xs text-[#858585]">{formatDate(o.createdAt)}</p>
                </td>
                <td className="p-4">
                  <p className="font-semibold text-[#171717]">{o.shippingAddress.fullName}</p>
                  <p className="text-xs text-[#858585]">{o.shippingAddress.phone}</p>
                </td>
                <td className="p-4">
                  <Badge variant={o.paymentStatus === 'paid' ? 'success' : 'neutral'}>
                    {o.paymentMethod.toUpperCase()} · {o.paymentStatus}
                  </Badge>
                </td>
                <td className="p-4">
                  <Badge
                    variant={
                      o.orderStatus === 'delivered'
                        ? 'success'
                        : o.orderStatus === 'cancelled'
                        ? 'danger'
                        : 'orange'
                    }
                  >
                    {o.orderStatus}
                  </Badge>
                </td>
                <td className="p-4 text-right font-extrabold text-[#171717]">
                  {formatPrice(o.total)}
                </td>
                <td className="p-4 text-right">
                  <Button variant="outline" size="sm" onClick={() => openManage(o)}>
                    Manage
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!ordersQuery.isLoading && orders.length === 0 && (
          <p className="p-10 text-center text-sm text-[#858585]">No orders found.</p>
        )}
      </div>

      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Manage ${selectedOrder?.orderNumber || ''}`}
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#F7F7F7] p-4 text-xs space-y-1">
              <p className="font-bold text-[#171717]">{selectedOrder.shippingAddress.fullName}</p>
              <p className="text-[#858585]">
                {selectedOrder.shippingAddress.street}, {selectedOrder.shippingAddress.city},{' '}
                {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.postalCode}
              </p>
              <p className="font-semibold text-[#171717]">Total: {formatPrice(selectedOrder.total)}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1.5">Order Status</label>
              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#FF5A1F] focus:outline-none"
              >
                {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => (
                  <option key={s} value={s}>{s.toUpperCase()}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1.5">Payment Status</label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full h-11 rounded-xl border border-[#EAEAEA] bg-white px-3 text-sm focus:border-[#FF5A1F] focus:outline-none"
              >
                {['pending', 'paid', 'failed', 'refunded'].map((s) => (
                  <option key={s} value={s}>{s.toUpperCase()}</option>
                ))}
              </select>
            </div>

            <Input
              label="Tracking Number"
              placeholder="e.g. BLUEDART1234567"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
            />

            <Button fullWidth isLoading={updateMutation.isPending} onClick={() => updateMutation.mutate()}>
              Update Order
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};
