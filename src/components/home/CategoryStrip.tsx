import React from 'react';
import { Link } from 'react-router-dom';
import { Category } from '../../types';
import { FALLBACK_PHONE_IMAGE } from '../../lib/utils';
import { Skeleton } from '../ui/Skeleton';

interface CategoryStripProps {
  categories: Category[];
  isLoading?: boolean;
}

export const CategoryStrip: React.FC<CategoryStripProps> = ({ categories, isLoading }) => (
  <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-8">
    <div className="hidden lg:flex items-center justify-between mb-4">
      <h2 className="text-lg sm:text-xl font-extrabold text-[#171717]">Shop by Category</h2>
      <Link to="/products" className="text-xs font-bold text-[#FF5A1F] hover:underline">
        View All
      </Link>
    </div>

    <div className="lg:hidden flex gap-2.5 overflow-x-auto no-scrollbar">
      {categories.map((cat) => (
        <Link key={cat._id} to={`/category/${cat.slug}`} className="shrink-0 rounded-full border border-[#DADADA] px-5 py-2.5 text-sm font-medium text-[#171717]">
          {cat.name}
        </Link>
      ))}
    </div>

    <div className="hidden lg:flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar pb-2">
      {isLoading
        ? Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2 shrink-0 w-[76px] sm:w-[88px]">
              <Skeleton className="h-[68px] w-[68px] sm:h-[76px] sm:w-[76px] rounded-2xl" />
              <Skeleton className="h-3 w-14" />
            </div>
          ))
        : categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/category/${cat.slug}`}
              className="group flex flex-col items-center gap-2 shrink-0 w-[76px] sm:w-[88px]"
            >
              <div className="h-[68px] w-[68px] sm:h-[76px] sm:w-[76px] rounded-2xl border border-[#EAEAEA] bg-white p-1.5 shadow-card overflow-hidden transition-all duration-200 group-hover:border-[#FF5A1F] group-hover:-translate-y-0.5">
                <img
                  src={cat.image || FALLBACK_PHONE_IMAGE}
                  alt={cat.name}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = FALLBACK_PHONE_IMAGE;
                  }}
                  className="h-full w-full object-cover rounded-xl transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <span className="text-[11px] sm:text-xs font-semibold text-[#171717] text-center leading-tight group-hover:text-[#FF5A1F] transition-colors line-clamp-1">
                {cat.name}
              </span>
            </Link>
          ))}
    </div>
  </section>
);
