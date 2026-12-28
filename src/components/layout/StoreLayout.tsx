import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';

export const StoreLayout: React.FC = () => {
  const { pathname } = useLocation();
  // Product and checkout screens are full-screen on phones
  const focused = /^\/(products\/[^/]+|checkout)/.test(pathname);

  return (
  <div className="min-h-screen flex flex-col bg-white lg:bg-[#F7F7F7]">
    <div className={focused ? 'hidden lg:contents' : 'contents'}><Header /></div>
    <main className="flex-1">
      <Outlet />
    </main>
    <div className={focused ? 'hidden lg:block' : ''}><Footer /></div>
    {!focused && <MobileBottomNav />}
  </div>
  );
};
