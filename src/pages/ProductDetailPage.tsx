import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Check,
  ChevronLeft,
  Share2,
  ChevronRight,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
  RotateCcw,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { productService, userService } from '../services';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';
import { formatPrice, getDiscountPercent } from '../lib/format';
import { cn, FALLBACK_PHONE_IMAGE } from '../lib/utils';
import { Button } from '../components/ui/Button';
import { RatingStars } from '../components/ui/RatingStars';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { ProductGrid } from '../components/product/ProductGrid';
import { ProductReviews } from '../components/product/ProductReviews';
import { Skeleton } from '../components/ui/Skeleton';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, isAdding } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [selectedImg, setSelectedImg] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedStorage, setSelectedStorage] = useState('');
  const [quantity, setQuantity] = useState(1);

  const query = useQuery({
    queryKey: ['product', id],
    queryFn: () => productService.getById(id!),
    enabled: Boolean(id),
  });

  const product = query.data?.product;
  const related = query.data?.related || [];

  useEffect(() => {
    if (product) {
      setSelectedImg(0);
      setQuantity(1);
      setSelectedColor(product.colors?.[0]?.name || product.variants?.[0]?.color || '');
      setSelectedStorage(product.storageOptions?.[0] || product.variants?.[0]?.storage || '');
      if (isAuthenticated) {
        userService.trackRecentlyViewed(product._id).catch(() => undefined);
      }
    }
  }, [product?._id, isAuthenticated]);

  const activeVariant = useMemo(() => {
    if (!product || !product.variants?.length) return undefined;
    return (
      product.variants.find(
        (v) =>
          (!selectedColor || v.color === selectedColor) &&
          (!selectedStorage || v.storage === selectedStorage)
      ) ||
      product.variants.find((v) => v.storage === selectedStorage) ||
      product.variants.find((v) => v.color === selectedColor) ||
      product.variants[0]
    );
  }, [product, selectedColor, selectedStorage]);

  if (query.isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Skeleton className="aspect-square rounded-3xl" />
        <div className="space-y-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (query.isError || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-[#171717]">Product not found</h1>
        <p className="mt-2 text-sm text-[#858585]">This device may have been moved or removed.</p>
        <Button className="mt-6" onClick={() => navigate('/products')}>
          Browse All Products
        </Button>
      </div>
    );
  }

  const displayPrice = activeVariant?.price ?? product.price;
  const displayOriginalPrice = activeVariant?.originalPrice ?? product.originalPrice;
  const displayStock = activeVariant?.stock ?? product.stock;
  const discount = getDiscountPercent(displayPrice, displayOriginalPrice);
  const inStock = displayStock > 0;
  const wishlisted = isWishlisted(product._id);
  const images = product.images?.length > 0 ? product.images : [{ url: FALLBACK_PHONE_IMAGE, alt: product.name }];
  const categoryObj = typeof product.category === 'object' ? product.category : null;

  const handleAdd = async (goCheckout = false) => {
    if (!inStock) return;
    await addToCart({
      productId: product._id,
      quantity,
      variant: {
        sku: activeVariant?.sku || product.sku,
        color: selectedColor || activeVariant?.color || '',
        colorHex:
          product.colors?.find((c) => c.name === selectedColor)?.hex || activeVariant?.colorHex || '',
        storage: selectedStorage || activeVariant?.storage || '',
      },
    });
    if (goCheckout && isAuthenticated) {
      navigate('/checkout');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-5 sm:py-8 pb-52 lg:pb-12">
      <div className="lg:hidden flex items-center justify-between mb-3">
        <button onClick={() => navigate(-1)} aria-label="Back" className="h-12 w-12 rounded-full bg-[#F7F7F7] flex items-center justify-center"><ChevronLeft className="h-5 w-5" /></button>
        <div className="flex gap-3">
          <button onClick={() => toggleWishlist(product._id)} aria-label="Toggle wishlist" className="h-12 w-12 rounded-full bg-[#F7F7F7] flex items-center justify-center"><Heart className={cn('h-5 w-5', wishlisted && 'fill-[#FF5A1F] text-[#FF5A1F]')} /></button>
          <button onClick={() => navigator.share ? navigator.share({ title: product.name, url: window.location.href }).catch(() => undefined) : navigator.clipboard?.writeText(window.location.href)} aria-label="Share" className="h-12 w-12 rounded-full bg-[#F7F7F7] flex items-center justify-center"><Share2 className="h-5 w-5" /></button>
        </div>
      </div>
      {/* Breadcrumb */}
      <nav className="hidden lg:flex items-center gap-1.5 text-xs text-[#858585] mb-5 overflow-x-auto no-scrollbar">
        <Link to="/" className="hover:text-[#171717] shrink-0">Home</Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
        {categoryObj && (
          <>
            <Link to={`/category/${categoryObj.slug}`} className="hover:text-[#171717] shrink-0">
              {categoryObj.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          </>
        )}
        <span className="font-semibold text-[#171717] truncate">{product.name}</span>
      </nav>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <div className="relative aspect-square rounded-3xl border border-[#EAEAEA] bg-white overflow-hidden p-4 max-lg:border-0">
            <img
              src={images[selectedImg]?.url || FALLBACK_PHONE_IMAGE}
              alt={product.name}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = FALLBACK_PHONE_IMAGE;
              }}
              className="h-full w-full object-contain rounded-2xl"
            />
            {discount > 0 && (
              <span className="absolute top-4 left-4 rounded-xl bg-[#FF5A1F] px-3 py-1 text-xs font-bold text-white shadow">
                {discount}% OFF
              </span>
            )}
            <button
              onClick={() => toggleWishlist(product._id)}
              className={cn(
                'hidden lg:flex absolute top-4 right-4 h-10 w-10 rounded-full bg-white border border-[#EAEAEA] shadow-sm items-center justify-center transition-all hover:scale-105',
                wishlisted ? 'text-[#FF5A1F]' : 'text-[#171717]'
              )}
              aria-label="Toggle wishlist"
            >
              <Heart className={cn('h-5 w-5', wishlisted && 'fill-[#FF5A1F]')} />
            </button>
          </div>

          {images.length > 1 && (
            <div className="lg:hidden flex justify-center gap-2 mt-2">
              {images.map((img, i) => (
                <span key={img.url + i} className={cn('h-2 rounded-full transition-all', selectedImg === i ? 'w-7 bg-[#FF5A1F]' : 'w-2 bg-[#D0D0D0]')} />
              ))}
            </div>
          )}

          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto no-scrollbar pb-1 max-lg:[justify-content:safe_center]">
              {images.map((img, i) => (
                <button
                  key={img.url + i}
                  onClick={() => setSelectedImg(i)}
                  className={cn(
                    'h-20 w-20 rounded-2xl border-2 bg-white p-1 shrink-0 overflow-hidden transition-all',
                    selectedImg === i ? 'border-[#FF5A1F]' : 'border-[#EAEAEA] hover:border-[#171717]/40'
                  )}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover rounded-xl" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Purchase */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-5 sm:p-8 space-y-5 max-lg:border-0 max-lg:p-0">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold uppercase tracking-widest text-[#FF5A1F]">
                  {product.brand}
                </span>
                <span className="text-[11px] font-medium text-[#858585]">
                  SKU: {activeVariant?.sku || product.sku}
                </span>
              </div>
              <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#171717] tracking-tight">
                {product.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <RatingStars rating={product.rating} count={product.reviewCount} />
                <span className="text-[#EAEAEA]">|</span>
                <span
                  className={cn(
                    'text-xs font-bold',
                    inStock ? 'text-[#16A34A]' : 'text-red-500'
                  )}
                >
                  {inStock ? `In Stock (${displayStock} available)` : 'Out of Stock'}
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 pb-4 border-b border-[#EAEAEA]">
              <span className="text-3xl font-extrabold text-[#171717]">
                {formatPrice(displayPrice)}
              </span>
              {displayOriginalPrice > displayPrice && (
                <>
                  <span className="text-base text-[#858585] line-through">
                    {formatPrice(displayOriginalPrice)}
                  </span>
                  <span className="rounded-lg bg-[#16A34A]/10 px-2 py-0.5 text-xs font-bold text-[#16A34A]">
                    Save {formatPrice(displayOriginalPrice - displayPrice)}
                  </span>
                </>
              )}
            </div>

            {product.shortDescription && (
              <p className="text-sm text-[#858585] leading-relaxed">{product.shortDescription}</p>
            )}

            {/* Color Selector */}
            {product.colors && product.colors.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#858585] mb-2.5">
                  Color: <span className="text-[#171717] normal-case">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((c) => {
                    const active = selectedColor === c.name;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() => setSelectedColor(c.name)}
                        className={cn(
                          'inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all max-lg:rounded-full max-lg:p-1 max-lg:text-[0px] max-lg:gap-0',
                          active
                            ? 'border-[#171717] bg-[#171717] text-white'
                            : 'border-[#EAEAEA] bg-white text-[#171717] hover:border-[#171717]'
                        )}
                      >
                        <span
                          className="h-4 w-4 max-lg:h-7 max-lg:w-7 rounded-full border border-black/15 flex items-center justify-center"
                          style={{ backgroundColor: c.hex }}
                        >
                          {active && <Check className="h-2.5 w-2.5 text-white drop-shadow" />}
                        </span>
                        {c.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Storage Selector */}
            {product.storageOptions && product.storageOptions.length > 0 && (
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#858585] mb-2.5">
                  Storage / Variant
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.storageOptions.map((opt) => {
                    const active = selectedStorage === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSelectedStorage(opt)}
                        className={cn(
                          'min-w-[82px] rounded-xl border px-4 py-2.5 text-xs font-bold transition-all',
                          active
                            ? 'border-[#FF5A1F] bg-[#FF5A1F]/10 text-[#FF5A1F]'
                            : 'border-[#EAEAEA] bg-white text-[#171717] hover:border-[#171717]'
                        )}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4 pt-1">
              <span className="text-xs font-bold uppercase tracking-wider text-[#858585]">Qty</span>
              <QuantityStepper
                value={quantity}
                max={Math.min(displayStock || 1, 20)}
                onChange={setQuantity}
                size="md"
              />
            </div>

            {/* Desktop CTA */}
            <div className="hidden lg:grid grid-cols-2 gap-3 pt-2">
              <Button
                variant="dark"
                size="lg"
                disabled={!inStock}
                isLoading={isAdding}
                onClick={() => handleAdd(false)}
              >
                <ShoppingBag className="h-4.5 w-4.5" /> Add to Cart
              </Button>
              <Button
                variant="primary"
                size="lg"
                disabled={!inStock}
                isLoading={isAdding}
                onClick={() => handleAdd(true)}
              >
                <Zap className="h-4.5 w-4.5" /> Buy Now
              </Button>
            </div>

            {/* Assurance Pills */}
            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#EAEAEA] text-center">
              {[
                { icon: Truck, label: 'Free Delivery' },
                { icon: ShieldCheck, label: '1 Year Warranty' },
                { icon: RotateCcw, label: '7-Day Replace' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="rounded-2xl bg-[#F7F7F7] px-2 py-3">
                  <Icon className="h-4.5 w-4.5 mx-auto text-[#FF5A1F]" />
                  <p className="mt-1 text-[11px] font-semibold text-[#171717]">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Description & Specs */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl border border-[#EAEAEA] bg-white p-5 sm:p-8">
          <h2 className="text-lg font-extrabold text-[#171717] mb-3">Overview</h2>
          <p className="text-sm text-[#858585] leading-relaxed whitespace-pre-line">
            {product.description}
          </p>
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-[#EAEAEA] bg-white p-5 sm:p-8">
          <h2 className="text-lg font-extrabold text-[#171717] mb-3">Specifications</h2>
          {product.specifications?.length > 0 ? (
            <dl className="divide-y divide-[#EAEAEA]">
              {product.specifications.map((spec) => (
                <div key={spec.label} className="py-2.5 flex items-start justify-between gap-4 text-sm">
                  <dt className="text-[#858585] font-medium shrink-0">{spec.label}</dt>
                  <dd className="text-[#171717] font-semibold text-right">{spec.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-[#858585]">Detailed specs coming soon.</p>
          )}
        </div>
      </div>

      {/* Reviews */}
      <ProductReviews productId={product._id} />

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#171717] mb-4">
            You May Also Like
          </h2>
          <ProductGrid products={related} />
        </section>
      )}

      {/* Mobile Sticky Purchase Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 safe-bottom z-30 border-t border-[#EAEAEA] bg-white px-4 py-3 shadow-nav">
        <div className="flex flex-col gap-2.5">
          <div className="hidden">
            <p className="text-[10px] font-bold uppercase text-[#858585]">Price</p>
            <p className="text-base font-extrabold text-[#171717] leading-none">
              {formatPrice(displayPrice)}
            </p>
          </div>
          <Button
            variant="dark"
            size="lg"
            className="w-full !rounded-full"
            disabled={!inStock}
            isLoading={isAdding}
            onClick={() => handleAdd(false)}
          >
            Add to Cart
          </Button>
          <Button
            variant="primary"
            size="lg"
            className="w-full !rounded-full"
            disabled={!inStock}
            isLoading={isAdding}
            onClick={() => handleAdd(true)}
          >
            Buy Now
          </Button>
        </div>
      </div>
    </div>
  );
};
