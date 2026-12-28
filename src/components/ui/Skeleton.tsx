import React from 'react';
import { cn } from '../../lib/utils';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => (
  <div className={cn('animate-pulse rounded-xl bg-[#EAEAEA]/80', className)} />
);

export const ProductCardSkeleton: React.FC = () => (
  <div className="rounded-2xl border border-[#EAEAEA] bg-white p-3">
    <Skeleton className="aspect-square w-full rounded-xl mb-3" />
    <Skeleton className="h-3 w-16 mb-2" />
    <Skeleton className="h-4 w-full mb-1.5" />
    <Skeleton className="h-4 w-2/3 mb-3" />
    <div className="flex items-center justify-between">
      <Skeleton className="h-5 w-20" />
      <Skeleton className="h-9 w-9 rounded-xl" />
    </div>
  </div>
);
