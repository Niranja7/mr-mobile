import React from 'react';
import { cn } from '../../lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'orange' | 'dark' | 'success' | 'warning' | 'danger' | 'neutral';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'neutral', className }) => {
  const styles: Record<string, string> = {
    orange: 'bg-[#FF5A1F]/10 text-[#FF5A1F]',
    dark: 'bg-[#171717] text-white',
    success: 'bg-[#16A34A]/10 text-[#16A34A]',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-red-100 text-red-600',
    neutral: 'bg-[#F7F7F7] text-[#858585]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
};
