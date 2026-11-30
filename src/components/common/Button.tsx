import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'secondary' | 'danger' | 'success' | 'outline' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref,
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/30 disabled:pointer-events-none disabled:opacity-50 select-none';

    const variants = {
      primary:
        'bg-slate-900 text-white hover:bg-slate-800 active:bg-slate-950 shadow-xs border border-slate-900/40',
      accent:
        'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-xs border border-rose-600/40',
      secondary:
        'bg-slate-100 text-slate-800 hover:bg-slate-200/90 active:bg-slate-200 border border-slate-200/70',
      danger:
        'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-xs border border-rose-600/40',
      success:
        'bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 shadow-xs border border-emerald-600/40',
      outline:
        'border border-slate-200/90 bg-white text-slate-700 hover:bg-slate-50/80 hover:text-slate-900 active:bg-slate-100 shadow-2xs',
      ghost:
        'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 active:bg-slate-200/70',
    };

    const sizes = {
      xs: 'h-7 px-2.5 text-xs gap-1 rounded-lg font-medium',
      sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg font-medium',
      md: 'h-9 px-3.5 text-xs sm:text-sm gap-2 rounded-lg font-medium shadow-xs',
      lg: 'h-10 px-4 text-sm gap-2 rounded-xl font-semibold shadow-xs',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
