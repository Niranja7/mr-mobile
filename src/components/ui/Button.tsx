import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'dark' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
  fullWidth?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      fullWidth = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const variants: Record<string, string> = {
      primary:
        'bg-[#FF5A1F] text-white hover:bg-[#E84D15] active:scale-[0.99] shadow-sm shadow-[#FF5A1F]/20',
      dark: 'bg-[#171717] text-white hover:bg-[#2B2B2B] active:scale-[0.99]',
      outline:
        'border border-[#EAEAEA] bg-white text-[#171717] hover:border-[#171717] hover:bg-[#F7F7F7]',
      ghost: 'text-[#171717] hover:bg-[#F7F7F7]',
      danger: 'bg-red-600 text-white hover:bg-red-700',
    };

    const sizes: Record<string, string> = {
      sm: 'h-9 px-3.5 text-xs rounded-xl gap-1.5',
      md: 'h-11 px-5 text-sm rounded-xl gap-2',
      lg: 'h-12 px-7 text-sm rounded-2xl gap-2',
      icon: 'h-10 w-10 rounded-xl p-0',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          'inline-flex items-center justify-center font-semibold transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/30 disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap',
          variants[variant],
          sizes[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
