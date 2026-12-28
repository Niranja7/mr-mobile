import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, DollarSign, Package, ShoppingCart, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services';
import { formatDate, formatPrice } from '../../lib/format';
import { FALLBACK_PHONE_IMAGE } from '../../lib/utils';
import { Badge } from '../../components/ui/Badge';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const AdminDashboardPage: React.FC = () => {
  const query = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: adminService.dashboard,
  });

  if (query.isLoading) {
    return <p className="text-sm text-[#858585] py-12 text-center">Loading dashboard analytics...</p>;
  }

  const data = query.data;
  if (!data) return null;

  const { stats, lowStockProducts, recentOrders, statusBreakdown, monthlySales } = data;
  const maxRev = Math.max(...monthlySales.map((m) => m.revenue), 1);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-[#171717]">Overview</h2>
        <p className="text-sm text-[#858585]">Live store metrics from MongoDB</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Revenue', value: formatPrice(stats.totalRevenue), icon: DollarSign, accent: 'bg-[#FF5A1F]/10 text-[#FF5A1F]' },
          { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, accent: 'bg-blue-50 text-blue-600' },
          { label: 'Products', value: stats.totalProducts, icon: Package, accent: 'bg-[#171717]/10 text-[#171717]' },
          { label: 'Customers', value: stats.totalUsers, icon: Users, accent: 'bg-[#16A34A]/10 text-[#16A34A]' },
        ].map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="rounded-3xl border border-[#EAEAEA] bg-white p-5">
            <div className={`h-10 w-10 rounded-2xl flex items-center justify-center ${accent} mb-3`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-xs font-semibold text-[#858585]">{label}</p>
            <p className="mt-1 text-xl sm:text-2xl font-extrabold text-[#171717]">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Revenue Bar */}
        <div className="lg:col-span-7 rounded-3xl border border-[#EAEAEA] bg-white p-6">
          <h3 className="text-base font-extrabold text-[#171717] mb-5">Revenue Trend</h3>
          {monthlySales.length === 0 ? (
            <p className="text-sm text-[#858585] py-10 text-center">No sales data yet.</p>
          ) : (
            <div className="flex items-end justify-around gap-3 h-48 pt-4">
              {monthlySales.map((m) => {
                const pct = Math.max(8, Math.round((m.revenue / maxRev) * 100));
                return (
                  <div key={`${m._id.year}-${m._id.month}`} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-[10px] font-bold text-[#171717]">
                      {formatPrice(m.revenue)}
                    </span>
                    <div className="w-full max-w-[48px] bg-[#F7F7F7] rounded-t-xl h-32 flex items-end overflow-hidden">
                      <div
                        className="w-full bg-[#FF5A1F] rounded-t-xl transition-all"
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-[#858585]">
                      {MONTH_NAMES[(m._id.month - 1) % 12]}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Status Breakdown */}
        <div className="lg:col-span-5 rounded-3xl border border-[#EAEAEA] bg-white p-6">
          <h3 className="text-base font-extrabold text-[#171717] mb-4">Orders by Status</h3>
          {statusBreakdown.length === 0 ? (
            <p className="text-sm text-[#858585] py-10 text-center">No orders yet.</p>
          ) : (
            <div className="space-y-3">
              {statusBreakdown.map((s) => (
                <div key={s._id} className="flex items-center justify-between">
                  <span className="text-sm font-semibold capitalize text-[#171717]">{s._id}</span>
                  <Badge variant={s._id === 'delivered' ? 'success' : s._id === 'cancelled' ? 'danger' : 'orange'}>
                    {s.count}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl border border-[#EAEAEA] bg-white p-6 overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-extrabold text-[#171717]">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs font-bold text-[#FF5A1F] hover:underline">
              View All
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-[#858585] py-8 text-center">No orders placed yet.</p>
          ) : (
            <table className="w-full text-left text-sm min-w-[460px]">
              <thead>
                <tr className="border-b border-[#EAEAEA] text-xs uppercase text-[#858585]">
                  <th className="pb-2.5 font-bold">Order</th>
                  <th className="pb-2.5 font-bold">Customer</th>
                  <th className="pb-2.5 font-bold">Status</th>
                  <th className="pb-2.5 font-bold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {recentOrders.map((o) => (
                  <tr key={o._id}>
                    <td className="py-3 font-bold text-[#171717]">
                      {o.orderNumber}
                      <p className="text-[11px] font-normal text-[#858585]">{formatDate(o.createdAt)}</p>
                    </td>
                    <td className="py-3 text-[#171717]">
                      {typeof o.userId === 'object' ? o.userId.name : o.shippingAddress.fullName}
                    </td>
                    <td className="py-3">
                      <Badge variant={o.orderStatus === 'delivered' ? 'success' : 'orange'}>
                        {o.orderStatus}
                      </Badge>
                    </td>
                    <td className="py-3 text-right font-extrabold text-[#171717]">
                      {formatPrice(o.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-[#EAEAEA] bg-white p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-4.5 w-4.5 text-amber-500" />
            <h3 className="text-base font-extrabold text-[#171717]">Low Stock Alert</h3>
          </div>
          {lowStockProducts.length === 0 ? (
            <p className="text-sm text-[#16A34A] py-8 text-center font-semibold">
              All products are well stocked!
            </p>
          ) : (
            <div className="space-y-3">
              {lowStockProducts.map((p) => (
                <div key={p._id} className="flex items-center gap-3">
                  <img
                    src={p.images?.[0]?.url || FALLBACK_PHONE_IMAGE}
                    alt={p.name}
                    className="h-11 w-11 rounded-xl bg-[#F7F7F7] object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-[#171717] truncate">{p.name}</p>
                    <p className="text-[11px] text-[#858585]">{p.sku}</p>
                  </div>
                  <Badge variant={p.stock === 0 ? 'danger' : 'warning'}>{p.stock} left</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
