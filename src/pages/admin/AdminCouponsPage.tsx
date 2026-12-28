import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { couponService } from '../../services';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../lib/api';
import { formatDate, formatPrice } from '../../lib/format';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';

export const AdminCouponsPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    discountValue: '10',
    maxDiscountAmount: '5000',
    minimumOrderAmount: '5000',
    expiryDate: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10),
    usageLimit: '100',
  });

  const couponsQuery = useQuery({
    queryKey: ['admin', 'coupons'],
    queryFn: couponService.adminList,
  });

  const createMutation = useMutation({
    mutationFn: () =>
      couponService.create({
        code: form.code.toUpperCase(),
        description: form.description,
        discountType: form.discountType,
        discountValue: Number(form.discountValue),
        maxDiscountAmount: Number(form.maxDiscountAmount),
        minimumOrderAmount: Number(form.minimumOrderAmount),
        expiryDate: form.expiryDate,
        usageLimit: Number(form.usageLimit),
        isActive: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      setModalOpen(false);
      showToast('Coupon created!', 'success');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: couponService.remove,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'coupons'] });
      showToast('Coupon deleted', 'info');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-extrabold text-[#171717]">Coupons</h2>
          <p className="text-sm text-[#858585]">Create promotional discounts & checkout codes</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Add Coupon
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {couponsQuery.data?.map((c) => (
          <div key={c._id} className="rounded-3xl border border-[#EAEAEA] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="rounded-xl bg-[#FF5A1F]/10 px-3 py-1 text-sm font-extrabold text-[#FF5A1F]">
                {c.code}
              </span>
              <button
                onClick={() => deleteMutation.mutate(c._id)}
                className="text-[#858585] hover:text-red-500 p-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-[#858585]">{c.description || 'Store discount coupon'}</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="dark">
                {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `${formatPrice(c.discountValue)} OFF`}
              </Badge>
              <Badge variant="neutral">Min {formatPrice(c.minimumOrderAmount)}</Badge>
            </div>
            <p className="text-[11px] text-[#858585]">
              Used {c.usedCount}/{c.usageLimit} · Expires {formatDate(c.expiryDate)}
            </p>
          </div>
        ))}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Coupon">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-3.5"
        >
          <Input label="Coupon Code" required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="FESTIVE15" />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#171717] mb-1.5">Type</label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value as 'percentage' | 'fixed' })}
                className="w-full h-11 rounded-xl border border-[#EAEAEA] bg-white px-3 text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>
            <Input label="Discount Value" type="number" required value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Min Order (₹)" type="number" value={form.minimumOrderAmount} onChange={(e) => setForm({ ...form, minimumOrderAmount: e.target.value })} />
            <Input label="Usage Limit" type="number" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} />
          </div>
          <Input label="Expiry Date" type="date" required value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
          <Button type="submit" fullWidth isLoading={createMutation.isPending}>
            Create Coupon
          </Button>
        </form>
      </Modal>
    </div>
  );
};
