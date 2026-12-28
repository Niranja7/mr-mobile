import React from 'react';
import { Button } from './Button';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="flex flex-col items-center justify-center rounded-3xl border border-[#EAEAEA] bg-white px-6 py-16 text-center">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F7F7F7] text-[#FF5A1F]">
      {icon}
    </div>
    <h3 className="text-lg font-bold text-[#171717]">{title}</h3>
    <p className="mt-1.5 max-w-sm text-sm text-[#858585]">{description}</p>
    {actionLabel && onAction && (
      <Button onClick={onAction} className="mt-6">
        {actionLabel}
      </Button>
    )}
  </div>
);
