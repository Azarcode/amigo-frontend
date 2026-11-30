import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'orange' | 'navy';
  size?: 'sm' | 'md';
}

export function Badge({
  className,
  variant = 'default',
  size = 'sm',
  children,
  ...props
}: BadgeProps) {
  const variants = {
    default: 'bg-slate-100 text-slate-700 border-slate-200/80',
    success: 'bg-emerald-50/80 text-emerald-700 border-emerald-200/80',
    warning: 'bg-amber-50/80 text-amber-700 border-amber-200/80',
    danger: 'bg-rose-50/80 text-rose-700 border-rose-200/80',
    info: 'bg-blue-50/80 text-blue-700 border-blue-200/80',
    purple: 'bg-purple-50/80 text-purple-700 border-purple-200/80',
    orange: 'bg-orange-50/80 text-orange-700 border-orange-200/80',
    navy: 'bg-slate-900 text-white border-slate-900',
  };

  const sizes = {
    sm: 'px-2.5 py-0.5 text-xs font-medium',
    md: 'px-3 py-1 text-xs sm:text-sm font-semibold',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border shadow-2xs select-none shrink-0',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
