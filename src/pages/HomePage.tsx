import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Flame, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { categoryService, productService } from '../services';
import { DEFAULT_HERO, heroService } from '../services/hero';
import { getErrorMessage } from '../lib/api';
import { HeroBanner } from '../components/home/HeroBanner';
import { CategoryStrip } from '../components/home/CategoryStrip';
import { BrandShowcase } from '../components/home/BrandShowcase';
import { PromoBanners } from '../components/home/PromoBanners';
import { RecentlyViewed } from '../components/home/RecentlyViewed';
import { ProductGrid } from '../components/product/ProductGrid';

export const HomePage: React.FC = () => {
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.list(false),
    staleTime: 5 * 60 * 1000,
  });

  const hotDealsQuery = useQuery({
    queryKey: ['products', 'hotDeals'],
    queryFn: () => productService.list({ hotDeal: true, limit: 10 }),
  });

  const { data: hero = DEFAULT_HERO } = useQuery({ queryKey: ['hero'], queryFn: heroService.get });
  const dealImage = hero.dealImage || hotDealsQuery.data?.products?.[0]?.images?.[0]?.url;

  const featuredQuery = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => productService.list({ featured: true, limit: 10 }),
  });

  return (
    <div className="pb-6">
      {(featuredQuery.isError || hotDealsQuery.isError) && (
        <div role="alert" className="mx-4 my-3 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
          <p className="font-bold">Products load aagala</p>
          <p className="mt-1">{getErrorMessage(featuredQuery.error || hotDealsQuery.error)}</p>
          <button
            onClick={() => {
              featuredQuery.refetch();
              hotDealsQuery.refetch();
              categoriesQuery.refetch();
            }}
            className="mt-2 rounded-full bg-[#171717] px-4 py-1.5 text-xs font-bold text-white"
          >
            Try again
          </button>
        </div>
      )}
      <div className="hidden lg:block"><HeroBanner /></div>
      <Link
        to="/products?hotDeal=true"
        className="lg:hidden mx-4 mt-1 flex min-h-[11rem] items-center justify-between gap-3 overflow-hidden rounded-3xl bg-gradient-to-br from-[#171717] via-[#24160F] to-[#7A2A0C] p-5"
      >
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-[#FF5A1F]/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#FF8A5C]">
            Limited time
          </span>
          <p className="mt-2 text-3xl font-extrabold leading-tight text-white">{hero.dealTitle}</p>
          <p className="mt-1 text-sm text-white/70">{hero.dealSubtitle}</p>
          <span className="mt-3 inline-block rounded-full bg-[#FF5A1F] px-4 py-1.5 text-xs font-bold text-white">
            Shop now →
          </span>
        </div>
        {dealImage && (
          <img
            src={dealImage}
            alt=""
            className="-mr-5 w-1/2 max-w-xs shrink-0 self-stretch object-contain mix-blend-lighten [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)]"
          />
        )}
      </Link>

      <CategoryStrip
        categories={categoriesQuery.data || []}
        isLoading={categoriesQuery.isLoading}
      />

      {/* Hot Deals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF5A1F]/10 text-[#FF5A1F]">
              <Flame className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#171717] leading-none">
                Hot Deals
              </h2>
              <p className="text-[11px] text-[#858585] mt-0.5">Limited-time flagship savings</p>
            </div>
          </div>
          <Link
            to="/products?hotDeal=true"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5A1F] hover:underline"
          >
            See All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ProductGrid
          products={hotDealsQuery.data?.products || []}
          isLoading={hotDealsQuery.isLoading}
          skeletonCount={5}
        />
      </section>

      <div className="lg:hidden"><RecentlyViewed /></div>

      <PromoBanners />

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-12">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#171717] text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#171717] leading-none">
                Featured Lineup
              </h2>
              <p className="text-[11px] text-[#858585] mt-0.5">Handpicked premium devices</p>
            </div>
          </div>
          <Link
            to="/products?featured=true"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5A1F] hover:underline"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <ProductGrid
          products={featuredQuery.data?.products || []}
          isLoading={featuredQuery.isLoading}
          skeletonCount={5}
        />
      </section>

      <div className="hidden lg:block"><RecentlyViewed /></div>

      <BrandShowcase />
    </div>
  );
};
