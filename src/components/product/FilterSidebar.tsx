import React from 'react';
import { RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { Category } from '../../types';
import { cn } from '../../lib/utils';

export interface ProductFilters {
  category: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
  minRating: string;
  inStock: boolean;
  sort: string;
}

interface FilterSidebarProps {
  filters: ProductFilters;
  categories: Category[];
  brands: string[];
  onChange: (next: Partial<ProductFilters>) => void;
  onReset: () => void;
  onCloseMobile?: () => void;
}

const PRICE_PRESETS = [
  { label: 'Under ₹20,000', min: '', max: '20000' },
  { label: '₹20,000 – ₹50,000', min: '20000', max: '50000' },
  { label: '₹50,000 – ₹1,00,000', min: '50000', max: '100000' },
  { label: 'Above ₹1,00,000', min: '100000', max: '' },
];

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  categories,
  brands,
  onChange,
  onReset,
  onCloseMobile,
}) => (
  <div className="bg-white rounded-3xl border border-[#EAEAEA] p-5 space-y-6">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-[#FF5A1F]" />
        <h3 className="text-sm font-bold text-[#171717]">Filters</h3>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#858585] hover:text-[#FF5A1F] transition-colors"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="lg:hidden h-7 w-7 rounded-full bg-[#F7F7F7] flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>

    {/* Category */}
    <div>
      <h4 className="text-xs font-bold uppercase tracking-wider text-[#858585] mb-3">Category</h4>
      <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
        <button
          onClick={() => onChange({ category: 'all' })}
          className={cn(
            'w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors',
            filters.category === 'all' || !filters.category
              ? 'bg-[#171717] text-white'
              : 'text-[#171717] hover:bg-[#F7F7F7]'
          )}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => onChange({ category: cat.slug })}
            className={cn(
              'w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors',
              filters.category === cat.slug
                ? 'bg-[#FF5A1F] text-white'
                : 'text-[#171717] hover:bg-[#F7F7F7]'
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>
    </div>

    {/* Brands */}
    {brands.length > 0 && (
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#858585] mb-3">Brand</h4>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => onChange({ brand: '' })}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors',
              !filters.brand
                ? 'bg-[#171717] text-white border-[#171717]'
                : 'bg-white text-[#171717] border-[#EAEAEA] hover:border-[#171717]'
            )}
          >
            All
          </button>
          {brands.map((b) => {
            const active = filters.brand === b;
            return (
              <button
                key={b}
                onClick={() => onChange({ brand: active ? '' : b })}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors',
                  active
                    ? 'bg-[#FF5A1F] text-white border-[#FF5A1F]'
                    : 'bg-white text-[#171717] border-[#EAEAEA] hover:border-[#171717]'
                )}
              >
                {b}
              </button>
            );
          })}
        </div>
      </div>
    )}

    {/* Price Range */}
    <div>
      <h4 className="text-xs font-bold uppercase tracking-wider text-[#858585] mb-3">Price Range</h4>
      <div className="space-y-1.5 mb-3">
        {PRICE_PRESETS.map((preset) => {
          const active = filters.minPrice === preset.min && filters.maxPrice === preset.max;
          return (
            <button
              key={preset.label}
              onClick={() => onChange({ minPrice: preset.min, maxPrice: preset.max })}
              className={cn(
                'w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors',
                active
                  ? 'bg-[#FF5A1F]/10 text-[#FF5A1F]'
                  : 'text-[#171717] hover:bg-[#F7F7F7]'
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <input
          type="number"
          placeholder="Min ₹"
          value={filters.minPrice}
          onChange={(e) => onChange({ minPrice: e.target.value })}
          className="h-9 rounded-xl border border-[#EAEAEA] px-3 text-xs focus:border-[#FF5A1F] focus:outline-none"
        />
        <input
          type="number"
          placeholder="Max ₹"
          value={filters.maxPrice}
          onChange={(e) => onChange({ maxPrice: e.target.value })}
          className="h-9 rounded-xl border border-[#EAEAEA] px-3 text-xs focus:border-[#FF5A1F] focus:outline-none"
        />
      </div>
    </div>

    {/* Rating */}
    <div>
      <h4 className="text-xs font-bold uppercase tracking-wider text-[#858585] mb-3">Customer Rating</h4>
      <div className="space-y-1">
        {['4', '3', ''].map((val) => (
          <button
            key={val || 'any'}
            onClick={() => onChange({ minRating: val })}
            className={cn(
              'w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors',
              filters.minRating === val
                ? 'bg-[#171717] text-white'
                : 'text-[#171717] hover:bg-[#F7F7F7]'
            )}
          >
            {val ? `${val}★ & above` : 'All ratings'}
          </button>
        ))}
      </div>
    </div>

    {/* In Stock */}
    <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-[#EAEAEA]">
      <span className="text-xs font-bold text-[#171717]">In Stock Only</span>
      <input
        type="checkbox"
        checked={filters.inStock}
        onChange={(e) => onChange({ inStock: e.target.checked })}
        className="h-4 w-4 accent-[#FF5A1F] rounded"
      />
    </label>
  </div>
);
