import React from 'react';
import { Link } from 'react-router-dom';

const FEATURED_BRANDS = [
  { name: 'Apple', tagline: 'iPhone & Watch' },
  { name: 'Samsung', tagline: 'Galaxy AI Series' },
  { name: 'OnePlus', tagline: 'Never Settle' },
  { name: 'Xiaomi', tagline: 'Redmi Power' },
  { name: 'Vivo', tagline: 'ZEISS Portraits' },
  { name: 'Oppo', tagline: 'AI Camera Pro' },
  { name: 'Realme', tagline: 'Dare to Leap' },
];

export const BrandShowcase: React.FC = () => (
  <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-12">
    <div className="flex items-center justify-between mb-4">
      <h2 className="text-lg sm:text-xl font-extrabold text-[#171717]">Featured Brands</h2>
      <Link to="/products" className="text-xs font-bold text-[#FF5A1F] hover:underline">
        Explore Brands
      </Link>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
      {FEATURED_BRANDS.map((brand) => (
        <Link
          key={brand.name}
          to={`/products?brand=${encodeURIComponent(brand.name)}`}
          className="group flex flex-col items-center justify-center rounded-2xl border border-[#EAEAEA] bg-white px-3 py-5 text-center transition-all hover:border-[#171717] hover:shadow-card"
        >
          <span className="text-base font-extrabold tracking-tight text-[#171717] group-hover:text-[#FF5A1F] transition-colors">
            {brand.name}
          </span>
          <span className="mt-0.5 text-[10px] font-medium text-[#858585]">{brand.tagline}</span>
        </Link>
      ))}
    </div>
  </section>
);
