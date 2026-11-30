import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LoadingSpinner({
  className,
  size = 'md',
  message,
}: {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  message?: string;
}) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  return (
    <div className={cn('flex flex-col items-center justify-center p-8 gap-3', className)}>
      <Loader2 className={cn('animate-spin text-teal-600', sizes[size])} />
      {message && <p className="text-xs text-slate-500 font-medium">{message}</p>}
    </div>
  );
}
