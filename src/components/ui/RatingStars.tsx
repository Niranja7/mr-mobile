import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '../../lib/utils';

interface RatingStarsProps {
  rating: number;
  count?: number;
  size?: 'sm' | 'md';
  interactive?: boolean;
  onChange?: (val: number) => void;
}

export const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  count,
  size = 'sm',
  interactive = false,
  onChange,
}) => {
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5';

  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(rating);
          return interactive ? (
            <button
              key={star}
              type="button"
              onClick={() => onChange?.(star)}
              className="focus:outline-none transition-transform hover:scale-110"
              aria-label={`Rate ${star} stars`}
            >
              <Star
                className={cn(
                  iconSize,
                  filled ? 'fill-amber-400 text-amber-400' : 'text-[#EAEAEA] fill-[#EAEAEA]'
                )}
              />
            </button>
          ) : (
            <Star
              key={star}
              className={cn(
                iconSize,
                filled ? 'fill-amber-400 text-amber-400' : 'text-[#EAEAEA] fill-[#EAEAEA]'
              )}
            />
          );
        })}
      </div>
      {count !== undefined && (
        <span className="text-[11px] font-medium text-[#858585]">({count})</span>
      )}
    </div>
  );
};
