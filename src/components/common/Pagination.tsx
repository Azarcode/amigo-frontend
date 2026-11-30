'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

export interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
  onLimitChange?: (newLimit: number) => void;
}

export function Pagination({
  page,
  limit,
  total,
  totalPages,
  onPageChange,
  onLimitChange,
}: PaginationProps) {
  if (total <= 0) return null;

  const startRecord = (page - 1) * limit + 1;
  const endRecord = Math.min(page * limit, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 py-3.5 px-5 sm:px-6 border-t border-slate-200/80 bg-white select-none pagination no-print">
      <div className="flex items-center gap-3.5 text-sm text-slate-500">
        <span>
          Showing <strong className="font-semibold text-slate-800">{startRecord}</strong>-
          <strong className="font-semibold text-slate-800">{endRecord}</strong> of{' '}
          <strong className="font-semibold text-slate-800">{total}</strong>
        </span>
        {onLimitChange && (
          <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
            <span className="text-xs text-slate-400 font-medium">Rows:</span>
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              aria-label="Items per page"
              className="h-8 text-xs font-medium rounded-lg border border-slate-200 bg-white px-2 py-0 text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500/40"
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </select>
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="xs"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="h-8 w-8 p-0 rounded-lg"
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-xs text-slate-700 px-2.5 font-semibold">
          {page} / {Math.max(1, totalPages)}
        </span>
        <Button
          variant="outline"
          size="xs"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="h-8 w-8 p-0 rounded-lg"
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
