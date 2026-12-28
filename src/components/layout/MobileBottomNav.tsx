import React from 'react';
import { Heart, Home, ShoppingBag, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { useWishlist } from '../../hooks/useWishlist';
import { cn } from '../../lib/utils';

export const MobileBottomNav: React.FC = () => {
  const { cart } = useCart();
  const { count: wishlistCount } = useWishlist();

  const items = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/cart', label: 'Cart', icon: ShoppingBag, badge: cart.itemCount, accent: true },
    { to: '/wishlist', label: 'Wishlist', icon: Heart, badge: wishlistCount },
    { to: '/account', label: 'Account', icon: User },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#EAEAEA] shadow-nav safe-bottom">
      <div className="flex items-center justify-between h-16 px-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'relative flex h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors',
                  isActive ? 'bg-[#FF5A1F]/10 text-[#FF5A1F]' : 'text-[#858585] hover:text-[#171717]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon className="h-5 w-5" strokeWidth={isActive ? 2.4 : 1.9} />
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={cn(
                          'absolute -top-1.5 -right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white',
                          item.accent ? 'bg-[#FF5A1F]' : 'bg-[#171717]'
                        )}
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </div>
                  <span className={isActive ? '' : 'sr-only'}>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
