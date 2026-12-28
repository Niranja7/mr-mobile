import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const PromoBanners: React.FC = () => (
  <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-12">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Link
        to="/category/earbuds"
        className="group relative overflow-hidden rounded-3xl bg-[#171717] text-white p-6 sm:p-8 flex items-center justify-between gap-4"
      >
        <div className="relative z-10 max-w-[60%]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF5A1F]">
            Audio Essentials
          </span>
          <h3 className="mt-1.5 text-xl sm:text-2xl font-extrabold leading-tight">
            Pure ANC Earbuds & Audio
          </h3>
          <p className="mt-1.5 text-xs text-white/70">Up to 25% off AirPods & TWS earbuds</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-[#FF5A1F] transition-colors">
            Shop Audio <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
        <img
          src="https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=450&q=80"
          alt="Wireless Earbuds"
          className="h-28 w-28 sm:h-36 sm:w-36 rounded-2xl object-cover shrink-0 transition-transform duration-300 group-hover:scale-105"
        />
      </Link>

      <Link
        to="/category/smart-watches"
        className="group relative overflow-hidden rounded-3xl bg-[#FF5A1F] text-white p-6 sm:p-8 flex items-center justify-between gap-4"
      >
        <div className="relative z-10 max-w-[60%]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-white/85">
            Wearable Tech
          </span>
          <h3 className="mt-1.5 text-xl sm:text-2xl font-extrabold leading-tight">
            Next-Gen Smart Watches
          </h3>
          <p className="mt-1.5 text-xs text-white/85">Track health, calls & fitness seamlessly</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-white">
            Explore Watches <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
        <img
          src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=450&q=80"
          alt="Smart Watches"
          className="h-28 w-28 sm:h-36 sm:w-36 rounded-2xl object-cover shrink-0 transition-transform duration-300 group-hover:scale-105 shadow-lg"
        />
      </Link>
    </div>
  </section>
);
