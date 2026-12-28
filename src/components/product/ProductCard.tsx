import React from 'react';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product } from '../../types';
import { formatPrice, getDiscountPercent } from '../../lib/format';
import { cn, FALLBACK_PHONE_IMAGE } from '../../lib/utils';
import { useWishlist } from '../../hooks/useWishlist';
import { useCart } from '../../hooks/useCart';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { addToCart, isAdding } = useCart();

  const wishlisted = isWishlisted(product._id);
  const discount = product.discount || getDiscountPercent(product.price, product.originalPrice);
  const inStock = product.stock > 0;
  const imageUrl = product.images?.[0]?.url || FALLBACK_PHONE_IMAGE;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;
    const defaultVariant = product.variants?.[0];
    addToCart({
      productId: product._id,
      quantity: 1,
      variant: defaultVariant
        ? {
            sku: defaultVariant.sku,
            color: defaultVariant.color,
            colorHex: defaultVariant.colorHex,
            storage: defaultVariant.storage,
          }
        : undefined,
    });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product._id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay: Math.min(index * 0.03, 0.2) }}
      className="group relative flex flex-col rounded-2xl border border-[#EAEAEA] bg-white p-2.5 sm:p-3 max-lg:border-0 max-lg:bg-[#F7F7F7] transition-[box-shadow,transform] duration-200 hover:shadow-card-hover hover:-translate-y-0.5"
    >
      {/* Image Box */}
      <Link
        to={`/products/${product.slug || product._id}`}
        className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F7F7F7] mb-3 max-lg:mix-blend-multiply"
      >
        <img
          src={imageUrl}
          alt={product.name}
          loading="lazy"
                  decoding="async"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = FALLBACK_PHONE_IMAGE;
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Discount Badge */}
        {discount > 0 && (
          <span className="absolute top-2 left-2 rounded-lg bg-[#FF5A1F] px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
            -{discount}%
          </span>
        )}

        {/* Wishlist Button */}
        <button
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={cn(
            'absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm transition-all hover:scale-110',
            wishlisted ? 'text-[#FF5A1F]' : 'text-[#171717]/70 hover:text-[#FF5A1F]'
          )}
        >
          <Heart className={cn('h-4 w-4', wishlisted && 'fill-[#FF5A1F]')} />
        </button>

        {/* Out of Stock Overlay */}
        {!inStock && (
          <div className="absolute inset-0 bg-white/75 flex items-center justify-center">
            <span className="rounded-full bg-[#171717] px-3 py-1 text-[11px] font-bold text-white">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      {/* Meta */}
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#858585] truncate">
          {product.brand}
        </span>
        {product.rating > 0 && (
          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#171717] shrink-0">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        )}
      </div>

      {/* Product Name */}
      <Link
        to={`/products/${product.slug || product._id}`}
        className="text-[13px] sm:text-sm font-bold text-[#171717] line-clamp-2 leading-snug hover:text-[#FF5A1F] transition-colors min-h-[2.4rem]"
      >
        {product.name}
      </Link>

      {/* Stock Status */}
      <p
        className={cn(
          'mt-1 text-[10px] font-semibold',
          inStock
            ? product.stock <= 5
              ? 'text-amber-600'
              : 'text-[#16A34A]'
            : 'text-red-500'
        )}
      >
        {inStock ? (product.stock <= 5 ? `Only ${product.stock} left` : 'In Stock') : 'Out of Stock'}
      </p>

      {/* Price & Add Button */}
      <div className="mt-auto pt-2.5 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[15px] sm:text-base font-extrabold text-[#171717] leading-none">
            {formatPrice(product.price)}
          </p>
          {product.originalPrice > product.price && (
            <p className="mt-1 text-[11px] text-[#858585] line-through leading-none">
              {formatPrice(product.originalPrice)}
            </p>
          )}
        </div>

        <button
          onClick={handleAddToCart}
          disabled={!inStock || isAdding}
          aria-label={`Add ${product.name} to cart`}
          className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-[#171717] text-white transition-all hover:bg-[#FF5A1F] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ShoppingBag className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
};
