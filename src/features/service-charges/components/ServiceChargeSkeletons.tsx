'use client';

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader } from '@/components/common/Card';
import { Skeleton } from '@/components/common/Skeleton';

/**
 * Compact inline badge shown while filtered/cached Service Charge queries refetch.
 */
export function ScRefreshingBadge({ label = 'Refreshing...' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700">
      <RefreshCw className="h-3 w-3 animate-spin" />
      {label}
    </span>
  );
}

/**
 * Shared Service Charges error block with a Retry action.
 */
export function ScErrorState({
  title = 'Unable to load Service Charge data',
  message,
  onRetry,
  isRetrying = false,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
}) {
  return (
    <Card className="border border-rose-200 bg-rose-50/60 shadow-2xs">
      <CardContent className="p-6 text-center space-y-3">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <AlertCircle className="h-5 w-5" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-rose-900">{title}</h3>
          <p className="text-xs text-rose-700 max-w-md mx-auto">{message}</p>
        </div>
        {onRetry && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            isLoading={isRetrying}
            className="h-8 px-3 text-xs font-semibold border-rose-300 text-rose-700 hover:bg-rose-100/60 cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
            Retry
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Skeleton placeholders matching KPI summary card grids.
 */
export function KpiCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className={`grid grid-cols-2 ${
        count === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
      } gap-3.5`}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} className="shadow-2xs border-slate-200/80">
          <CardContent className="p-4 space-y-2.5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-6 w-20" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

/**
 * Skeleton placeholders matching tabular Service Charge listings (College SC, Agent SC, Reports).
 */
export function ScTableCardSkeleton({
  columns = 6,
  rows = 5,
  withCardHeader = false,
}: {
  columns?: number;
  rows?: number;
  withCardHeader?: boolean;
}) {
  return (
    <Card className="shadow-xs overflow-hidden">
      {withCardHeader && (
        <CardHeader className="py-3 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-6 w-16 rounded-md" />
        </CardHeader>
      )}
      <CardContent className="p-0 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              {Array.from({ length: columns }).map((_, idx) => (
                <th key={idx} className="py-3 px-4">
                  <Skeleton
                    className={`h-3 ${idx === 0 ? 'w-28' : idx === columns - 1 ? 'w-16 ml-auto' : 'w-20'}`}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {Array.from({ length: rows }).map((_, rIdx) => (
              <tr key={rIdx}>
                {Array.from({ length: columns }).map((_, cIdx) => (
                  <td key={cIdx} className="py-3.5 px-4">
                    <Skeleton
                      className={`h-3.5 ${
                        cIdx === 0
                          ? 'w-32'
                          : cIdx === columns - 1
                            ? 'w-16 ml-auto'
                            : 'w-24'
                      }`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

/**
 * Full Service Charge Reports skeleton tailored to the active report focus tab.
 */
export function ScReportsSkeleton({
  focus = 'ALL',
}: {
  focus?: 'ALL' | 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'R6';
}) {
  const show = (code: 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'R6') =>
    focus === 'ALL' || focus === code;

  return (
    <div className="space-y-6">
      {show('R1') && <ScTableCardSkeleton columns={6} rows={4} withCardHeader />}
      {show('R2') && <ScTableCardSkeleton columns={5} rows={4} withCardHeader />}
      {show('R3') && (
        <Card className="shadow-xs overflow-hidden">
          <CardHeader className="py-3 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3 w-72 max-w-full" />
            </div>
            <Skeleton className="h-6 w-16 rounded-md" />
          </CardHeader>
          <CardContent className="p-4">
            <KpiCardsSkeleton count={5} />
          </CardContent>
        </Card>
      )}
      {show('R4') && <ScTableCardSkeleton columns={7} rows={5} withCardHeader />}
      {show('R5') && <ScTableCardSkeleton columns={7} rows={4} withCardHeader />}
      {show('R6') && <ScTableCardSkeleton columns={9} rows={4} withCardHeader />}
    </div>
  );
}

/**
 * Skeleton placeholders matching Student-wise SC cards and transaction tables.
 */
export function StudentScSectionSkeleton() {
  return (
    <div className="space-y-5 py-1">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 3 }).map((__, colIdx) => (
                <div key={colIdx} className="space-y-1.5">
                  <Skeleton className="h-2.5 w-12" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {Array.from({ length: 2 }).map((_, tblIdx) => (
          <div key={tblIdx} className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <Skeleton className="h-3.5 w-36" />
              <Skeleton className="h-3.5 w-20" />
            </div>
            <div className="divide-y divide-slate-100">
              {Array.from({ length: 3 }).map((__, rowIdx) => (
                <div key={rowIdx} className="px-4 py-3 flex items-center justify-between gap-2">
                  <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-3.5 w-36" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton rows inside the SC Fee Structure preview table while rates resolve.
 */
export function ScPreviewRateSkeleton() {
  return (
    <tbody className="divide-y divide-slate-100">
      {Array.from({ length: 3 }).map((_, idx) => (
        <tr key={idx} className={idx === 2 ? 'bg-indigo-50/40' : ''}>
          <td className="py-2.5 px-3">
            <Skeleton className="h-3.5 w-28" />
          </td>
          <td className="py-2.5 px-3">
            <Skeleton className="h-3.5 w-20 ml-auto" />
          </td>
        </tr>
      ))}
    </tbody>
  );
}
