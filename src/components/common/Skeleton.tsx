import React from 'react';
import { cn } from '@/lib/utils';

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-slate-200/70', className)}
      {...props}
    />
  );
}

export function TableSkeleton({
  columns = 5,
  cols,
  rows = 5,
}: {
  columns?: number;
  cols?: number;
  rows?: number;
}) {
  const finalCols = cols ?? columns;
  return (
    <div className="w-full space-y-2 p-2">
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="flex items-center gap-4 py-2.5 px-3">
          {Array.from({ length: finalCols }).map((_, cIdx) => (
            <Skeleton
              key={cIdx}
              className={cn(
                'h-4',
                cIdx === 0 ? 'w-24' : cIdx === 1 ? 'w-36' : 'flex-1',
              )}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-40 rounded-2xl bg-slate-200/70 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-64 rounded-xl bg-slate-200/70 animate-pulse" />
        <div className="h-64 rounded-xl bg-slate-200/70 animate-pulse" />
      </div>
    </div>
  );
}
