import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '../../lib/utils';

interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

export const QuantityStepper: React.FC<QuantityStepperProps> = ({
  value,
  min = 1,
  max = 20,
  onChange,
  disabled = false,
  size = 'sm',
}) => {
  const btnClass = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  return (
    <div className="inline-flex items-center rounded-xl border border-[#EAEAEA] bg-[#F7F7F7] p-0.5">
      <button
        type="button"
        disabled={disabled || value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={cn(
          'flex items-center justify-center rounded-lg bg-white text-[#171717] shadow-sm transition-colors hover:bg-[#171717] hover:text-white disabled:opacity-40 disabled:pointer-events-none',
          btnClass
        )}
        aria-label="Decrease quantity"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <span className="min-w-[2.25rem] text-center text-sm font-bold text-[#171717]">{value}</span>
      <button
        type="button"
        disabled={disabled || value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={cn(
          'flex items-center justify-center rounded-lg bg-white text-[#171717] shadow-sm transition-colors hover:bg-[#171717] hover:text-white disabled:opacity-40 disabled:pointer-events-none',
          btnClass
        )}
        aria-label="Increase quantity"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
