import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { userService } from '../services';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';

const emptyAddress = {
  label: 'Home',
  fullName: '',
  phone: '',
  street: '',
  apartment: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

export const AddressesPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyAddress);

  const addressesQuery = useQuery({
    queryKey: ['addresses'],
    queryFn: userService.getAddresses,
  });

  const addMutation = useMutation({
    mutationFn: userService.addAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setModalOpen(false);
      setForm(emptyAddress);
      showToast('Address saved!', 'success');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: userService.deleteAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      showToast('Address removed', 'info');
    },
    onError: (err) => showToast(getErrorMessage(err), 'error'),
  });

  const addresses = addressesQuery.data || [];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">Saved Addresses</h1>
          <Link to="/account" className="text-xs font-bold text-[#FF5A1F] hover:underline">
            ← Back to Account
          </Link>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" /> Add Address
        </Button>
      </div>

      {addresses.length === 0 ? (
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-12 text-center">
          <MapPin className="h-8 w-8 mx-auto text-[#FF5A1F] mb-3" />
          <p className="text-base font-bold text-[#171717]">No saved addresses</p>
          <p className="text-sm text-[#858585] mt-1">Add an address for faster checkout.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr._id}
              className="rounded-3xl border border-[#EAEAEA] bg-white p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase text-[#FF5A1F]">
                      {addr.label}
                    </span>
                    {addr.isDefault && <Badge variant="success">Default</Badge>}
                  </div>
                  <button
                    onClick={() => addr._id && deleteMutation.mutate(addr._id)}
                    className="text-[#858585] hover:text-red-500 p-1"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm font-bold text-[#171717]">{addr.fullName}</p>
                <p className="text-xs text-[#858585] mt-1 leading-relaxed">
                  {addr.street}
                  {addr.apartment ? `, ${addr.apartment}` : ''}
                  <br />
                  {addr.city}, {addr.state} - {addr.postalCode}
                  <br />
                  {addr.country}
                </p>
                <p className="text-xs font-semibold text-[#171717] mt-2">Phone: {addr.phone}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Shipping Address">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addMutation.mutate(form);
          }}
          className="space-y-3.5"
        >
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Label"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder="Home / Work"
              required
            />
            <Input
              label="Mobile Number"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              required
            />
          </div>
          <Input
            label="Full Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            required
          />
          <Input
            label="Street Address"
            value={form.street}
            onChange={(e) => setForm({ ...form, street: e.target.value })}
            required
          />
          <Input
            label="Apartment / Landmark"
            value={form.apartment}
            onChange={(e) => setForm({ ...form, apartment: e.target.value })}
          />
          <div className="grid grid-cols-3 gap-3">
            <Input
              label="City"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              required
            />
            <Input
              label="State"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              required
            />
            <Input
              label="PIN"
              value={form.postalCode}
              onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
              required
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#171717] pt-1">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              className="accent-[#FF5A1F]"
            />
            Set as default address
          </label>
          <Button type="submit" fullWidth isLoading={addMutation.isPending}>
            Save Address
          </Button>
        </form>
      </Modal>
    </div>
  );
};
