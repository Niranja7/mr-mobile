import React, { useState } from 'react';
import { Heart, LogOut, MapPin, Package, ShieldCheck, User as UserIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userService } from '../services';
import { getErrorMessage } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const AccountPage: React.FC = () => {
  const { user, isAdmin, setUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await userService.updateProfile({ name, phone });
      setUser(updated);
      showToast('Profile updated!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717] mb-6">My Account</h1>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Navigation Cards */}
        <div className="md:col-span-4 space-y-3">
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-5 flex items-center gap-3">
            <div className="h-12 w-12 rounded-2xl bg-[#171717] text-white flex items-center justify-center text-lg font-extrabold shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#171717] truncate">{user?.name}</p>
              <p className="text-xs text-[#858585] truncate">{user?.email}</p>
            </div>
          </div>

          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-2 space-y-1">
            {[
              { to: '/account', label: 'Profile Settings', icon: UserIcon },
              { to: '/account/orders', label: 'My Orders', icon: Package },
              { to: '/account/addresses', label: 'Saved Addresses', icon: MapPin },
              { to: '/wishlist', label: 'Wishlist', icon: Heart },
            ].map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-[#171717] hover:bg-[#F7F7F7] transition-colors"
              >
                <Icon className="h-4.5 w-4.5 text-[#FF5A1F]" /> {label}
              </Link>
            ))}

            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-[#FF5A1F] bg-[#FF5A1F]/10 hover:bg-[#FF5A1F] hover:text-white transition-colors"
              >
                <ShieldCheck className="h-4.5 w-4.5" /> Admin Dashboard
              </Link>
            )}

            <button
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="h-4.5 w-4.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Profile Form */}
        <div className="md:col-span-8 rounded-3xl border border-[#EAEAEA] bg-white p-6">
          <h2 className="text-lg font-extrabold text-[#171717] mb-4">Profile Details</h2>
          <form onSubmit={handleSave} className="space-y-4 max-w-lg">
            <Input
              label="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input label="Email Address" value={user?.email || ''} disabled />
            <Input
              label="Mobile Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <Button type="submit" isLoading={saving}>
              Save Changes
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
