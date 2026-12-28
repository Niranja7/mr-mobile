import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Heart,
  LogOut,
  Search,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { Logo } from './Logo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { notificationService } from '../../services';
import { formatDate } from '../../lib/format';
import { cn } from '../../lib/utils';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'All Products' },
  { to: '/category/iphone', label: 'iPhone' },
  { to: '/category/samsung', label: 'Samsung' },
  { to: '/category/oneplus', label: 'OnePlus' },
  { to: '/category/accessories', label: 'Accessories' },
  { to: '/about', label: 'About' },
];

export const Header: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const { count: wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  const notifQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationService.list,
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
  });

  const markAllReadMutation = useMutation({
    mutationFn: notificationService.markAllRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      navigate('/products');
      return;
    }
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const unreadCount = notifQuery.data?.unreadCount || 0;
  const notifications = notifQuery.data?.notifications || [];

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-all duration-200 border-b',
        scrolled
          ? 'bg-white border-[#EAEAEA] shadow-sm'
          : 'bg-white border-[#EAEAEA]/80'
      )}
    >
      {/* Top Promo Ribbon (Desktop & Tablet) */}
      <div className="hidden sm:block bg-[#171717] text-white text-[11px] font-medium">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 h-8">
          <p className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FF5A1F]" />
            Free Express Delivery on orders above ₹999 · Use code{' '}
            <strong className="text-[#FF5A1F]">WELCOME500</strong>
          </p>
          <div className="flex items-center gap-4 text-white/75">
            <Link to="/contact" className="hover:text-white transition-colors">
              Support
            </Link>
            <Link to="/account/orders" className="hover:text-white transition-colors">
              Track Order
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-3 sm:gap-5">
          <Logo />

          {/* Desktop Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl relative">
            <Search className="h-4 w-4 text-[#858585] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search iPhone 16, Samsung S24, earbuds, chargers..."
              className="w-full h-11 rounded-full bg-[#F7F7F7] border border-[#EAEAEA] pl-11 pr-24 text-sm text-[#171717] placeholder:text-[#858585] focus:bg-white focus:border-[#FF5A1F] focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/15 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-20 top-1/2 -translate-y-1/2 text-[#858585] hover:text-[#171717]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 px-4 rounded-full bg-[#171717] text-white text-xs font-semibold hover:bg-[#FF5A1F] transition-colors"
            >
              Search
            </button>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate('/login');
                    return;
                  }
                  setNotifOpen((p) => !p);
                  setAccountOpen(false);
                }}
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F7F7] text-[#171717] hover:bg-[#EAEAEA] transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-[19px] w-[19px]" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-[#FF5A1F] ring-2 ring-white" />
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-[#EAEAEA] bg-white shadow-xl overflow-hidden z-50"
                  >
                    <div className="flex items-center justify-between px-4 py-3 border-b border-[#EAEAEA]">
                      <span className="text-sm font-bold text-[#171717]">Notifications</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => markAllReadMutation.mutate()}
                          className="text-xs font-semibold text-[#FF5A1F] hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-[#EAEAEA]">
                      {notifications.length === 0 ? (
                        <p className="p-6 text-center text-sm text-[#858585]">No notifications yet.</p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n._id}
                            onClick={async () => {
                              if (!n.read) {
                                await notificationService.markRead(n._id);
                                queryClient.invalidateQueries({ queryKey: ['notifications'] });
                              }
                              setNotifOpen(false);
                              if (n.link) navigate(n.link);
                            }}
                            className={cn(
                              'w-full text-left px-4 py-3 hover:bg-[#F7F7F7] transition-colors',
                              !n.read && 'bg-[#FF5A1F]/[0.04]'
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-bold text-[#171717]">{n.title}</p>
                              {!n.read && (
                                <span className="h-2 w-2 rounded-full bg-[#FF5A1F] shrink-0 mt-1" />
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-[#858585] line-clamp-2">{n.message}</p>
                            <p className="mt-1 text-[10px] text-[#858585]">{formatDate(n.createdAt)}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Wishlist (hidden on smallest mobile to keep clean with bottom nav) */}
            <Link
              to="/wishlist"
              className="hidden sm:flex relative h-10 w-10 items-center justify-center rounded-full bg-[#F7F7F7] text-[#171717] hover:bg-[#EAEAEA] transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="h-[19px] w-[19px]" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#171717] px-1 text-[10px] font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F7F7] text-[#171717] hover:bg-[#EAEAEA] transition-colors"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="h-[19px] w-[19px]" />
              {cart.itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#FF5A1F] px-1 text-[10px] font-bold text-white shadow-sm">
                  {cart.itemCount > 99 ? '99+' : cart.itemCount}
                </span>
              )}
            </Link>

            {/* Account Dropdown */}
            <div className="relative hidden sm:block" ref={accountRef}>
              {isAuthenticated && user ? (
                <button
                  onClick={() => {
                    setAccountOpen((p) => !p);
                    setNotifOpen(false);
                  }}
                  className="flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white pl-1.5 pr-3 hover:border-[#171717] transition-colors"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#171717] text-xs font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden lg:inline text-xs font-semibold text-[#171717] max-w-[90px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                </button>
              ) : (
                <Link
                  to="/login"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#171717] px-4 text-xs font-semibold text-white hover:bg-[#FF5A1F] transition-colors"
                >
                  <UserIcon className="h-4 w-4" />
                  <span>Login</span>
                </Link>
              )}

              <AnimatePresence>
                {accountOpen && isAuthenticated && user && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#EAEAEA] bg-white shadow-xl py-1.5 z-50"
                  >
                    <div className="px-4 py-2.5 border-b border-[#EAEAEA]">
                      <p className="text-sm font-bold text-[#171717] truncate">{user.name}</p>
                      <p className="text-xs text-[#858585] truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/account"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#171717] hover:bg-[#F7F7F7]"
                    >
                      <UserIcon className="h-4 w-4 text-[#858585]" /> My Account
                    </Link>
                    <Link
                      to="/account/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#171717] hover:bg-[#F7F7F7]"
                    >
                      <ShoppingBag className="h-4 w-4 text-[#858585]" /> My Orders
                    </Link>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-[#FF5A1F] hover:bg-[#FF5A1F]/5"
                      >
                        <ShieldCheck className="h-4 w-4" /> Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={async () => {
                        setAccountOpen(false);
                        await logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 border-t border-[#EAEAEA] mt-1"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <form onSubmit={handleSearch} className="md:hidden pb-3 flex items-center gap-3">
          <div className="flex-1">
          <div className="relative">
            <Search className="h-4 w-4 text-[#858585] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search smartphones, brands, earbuds..."
              className="w-full h-10 rounded-full bg-[#F7F7F7] border border-[#EAEAEA] pl-10 pr-4 text-sm text-[#171717] placeholder:text-[#858585] focus:bg-white focus:border-[#FF5A1F] focus:outline-none"
            />
          </div>
          </div>
          </form>

        {/* Desktop Sub-Nav */}
        <nav className="hidden lg:flex items-center gap-6 h-11 border-t border-[#EAEAEA]/60">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                cn(
                  'text-[13px] font-semibold transition-colors relative py-3',
                  isActive ? 'text-[#FF5A1F]' : 'text-[#171717]/80 hover:text-[#171717]'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold text-[#FF5A1F] bg-[#FF5A1F]/10 px-3 py-1 rounded-full hover:bg-[#FF5A1F] hover:text-white transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Admin Dashboard
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
};
