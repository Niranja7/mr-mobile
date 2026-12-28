import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services';
import { ProductGrid } from '../product/ProductGrid';

export const RecentlyViewed: React.FC = () => {
  const { isAuthenticated } = useAuth();

  const query = useQuery({
    queryKey: ['recentlyViewed'],
    queryFn: userService.getRecentlyViewed,
    enabled: isAuthenticated,
    staleTime: 60 * 1000,
  });

  if (!isAuthenticated || !query.data || query.data.length === 0) {
    return null;
  }

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-12">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="h-5 w-5 text-[#FF5A1F]" />
        <h2 className="text-lg sm:text-xl font-extrabold text-[#171717]">Recently Viewed</h2>
      </div>
      <ProductGrid products={query.data.slice(0, 5)} />
    </section>
  );
};
