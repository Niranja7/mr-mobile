import React from 'react';
import { Heart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../hooks/useWishlist';
import { ProductGrid } from '../components/product/ProductGrid';
import { EmptyState } from '../components/ui/EmptyState';

export const WishlistPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const { products, isLoading } = useWishlist();

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14">
        <EmptyState
          icon={<Heart className="h-8 w-8" />}
          title="Save your favorite devices"
          description="Sign in to view and sync your wishlist across all your devices."
          actionLabel="Login"
          onAction={() => navigate('/login', { state: { from: '/wishlist' } })}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717] mb-1">My Wishlist</h1>
      <p className="text-sm text-[#858585] mb-6">{products.length} saved item(s)</p>

      {!isLoading && products.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-8 w-8" />}
          title="Your wishlist is empty"
          description="Tap the heart icon on any smartphone or gadget to save it for later."
          actionLabel="Browse Products"
          onAction={() => navigate('/products')}
        />
      ) : (
        <ProductGrid products={products} isLoading={isLoading} />
      )}
    </div>
  );
};
