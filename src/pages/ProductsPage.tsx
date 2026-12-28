import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PackageSearch, SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { categoryService, productService } from '../services';
import { FilterSidebar, ProductFilters } from '../components/product/FilterSidebar';
import { ProductGrid } from '../components/product/ProductGrid';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';

export const ProductsPage: React.FC<{ forcedCategorySlug?: string; headingOverride?: string }> = ({
  forcedCategorySlug,
  headingOverride,
}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const page = Number(searchParams.get('page') || 1);
  const search = searchParams.get('q') || '';
  const hotDeal = searchParams.get('hotDeal') === 'true';
  const featured = searchParams.get('featured') === 'true';

  const filters: ProductFilters = useMemo(
    () => ({
      category: forcedCategorySlug || searchParams.get('category') || 'all',
      brand: searchParams.get('brand') || '',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      minRating: searchParams.get('minRating') || '',
      inStock: searchParams.get('inStock') === 'true',
      sort: searchParams.get('sort') || 'newest',
    }),
    [forcedCategorySlug, searchParams]
  );

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryService.list(false),
  });

  const productsQuery = useQuery({
    queryKey: ['products', { ...filters, page, search, hotDeal, featured }],
    queryFn: () =>
      productService.list({
        category: filters.category !== 'all' ? filters.category : undefined,
        brand: filters.brand || undefined,
        minPrice: filters.minPrice || undefined,
        maxPrice: filters.maxPrice || undefined,
        minRating: filters.minRating || undefined,
        inStock: filters.inStock || undefined,
        sort: filters.sort,
        search: search || undefined,
        hotDeal: hotDeal || undefined,
        featured: featured || undefined,
        page,
        limit: 16,
      }),
  });

  const updateFilters = (patch: Partial<ProductFilters>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === '' || v === false || v === 'all') next.delete(k);
      else next.set(k, String(v));
    });
    next.set('page', '1');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchParams(search ? { q: search } : {});
  };

  const activeCategoryName = categoriesQuery.data?.find((c) => c.slug === filters.category)?.name;
  const pageTitle =
    headingOverride ||
    (search
      ? `Search results for "${search}"`
      : hotDeal
      ? 'Hot Deals'
      : featured
      ? 'Featured Products'
      : activeCategoryName || 'All Products');

  const products = productsQuery.data?.products || [];
  const pagination = productsQuery.data?.pagination;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">{pageTitle}</h1>
          <p className="mt-1 text-sm text-[#858585]">
            {pagination ? `${pagination.total} device(s) found` : 'Loading catalog...'}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            className="lg:hidden"
            onClick={() => setMobileFilterOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </Button>
          <select
            value={filters.sort}
            onChange={(e) => updateFilters({ sort: e.target.value })}
            aria-label="Sort products"
            className="h-9 rounded-xl border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#171717] focus:border-[#FF5A1F] focus:outline-none"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="hidden lg:block lg:col-span-3 sticky top-28">
          <FilterSidebar
            filters={filters}
            categories={categoriesQuery.data || []}
            brands={productsQuery.data?.brands || []}
            onChange={updateFilters}
            onReset={resetFilters}
          />
        </aside>

        <div className="lg:col-span-9">
          {!productsQuery.isLoading && products.length === 0 ? (
            <EmptyState
              icon={<PackageSearch className="h-8 w-8" />}
              title="No products matched your filters"
              description="Try clearing a few filters or searching for a different smartphone or brand."
              actionLabel="Reset Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <ProductGrid
                products={products}
                isLoading={productsQuery.isLoading}
                columns="compact"
                skeletonCount={8}
              />

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => {
                      const next = new URLSearchParams(searchParams);
                      next.set('page', String(page - 1));
                      setSearchParams(next);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    Previous
                  </Button>
                  <span className="px-3 text-xs font-bold text-[#171717]">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pagination.totalPages}
                    onClick={() => {
                      const next = new URLSearchParams(searchParams);
                      next.set('page', String(page + 1));
                      setSearchParams(next);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      <Modal
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Products"
      >
        <FilterSidebar
          filters={filters}
          categories={categoriesQuery.data || []}
          brands={productsQuery.data?.brands || []}
          onChange={(patch) => {
            updateFilters(patch);
            setMobileFilterOpen(false);
          }}
          onReset={() => {
            resetFilters();
            setMobileFilterOpen(false);
          }}
        />
      </Modal>
    </div>
  );
};
