import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

interface LogoProps {
  className?: string;
  compact?: boolean;
  dark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className, compact = false, dark = false }) => (
  <Link to="/" className={cn('inline-flex items-center shrink-0', dark && 'rounded-xl bg-white px-2 py-1', className)}>
    <img
      src="/logo.png"
      alt="Mr Mobiles"
      className={cn('w-auto object-contain', compact ? 'h-8' : 'h-9 sm:h-12')}
    />
  </Link>
);
