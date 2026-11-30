'use client';

import React from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useBranchAccess } from '@/lib/constants/branches';
import { CompanyStatus, QueryCompaniesParams } from '../types/company.types';

export interface CompanyFiltersProps {
  filters: QueryCompaniesParams;
  onChange: (filters: Partial<QueryCompaniesParams>) => void;
  onReset: () => void;
}

export function CompanyFilters({ filters, onChange, onReset }: CompanyFiltersProps) {
  const { isSuperAdmin, accessibleBranches } = useBranchAccess();

  return (
    <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs space-y-3 no-print">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {/* Search */}
        <div className="relative lg:col-span-2">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search company name, industry, contact person, email, city..."
            value={filters.search || ''}
            onChange={(e) => onChange({ search: e.target.value || undefined, page: 1 })}
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
          />
        </div>

        {/* Status */}
        <div>
          <select
            value={filters.status || ''}
            onChange={(e) =>
              onChange({
                status: (e.target.value as CompanyStatus) || undefined,
                page: 1,
              })
            }
            className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
          >
            <option value="">All Company Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="BLACKLISTED">Blacklisted</option>
          </select>
        </div>

        {/* Branch Filter */}
        {(isSuperAdmin || accessibleBranches.length > 1) && (
          <div>
            <select
              value={filters.branch || ''}
              onChange={(e) =>
                onChange({
                  branch: e.target.value || undefined,
                  page: 1,
                })
              }
              className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="">All Branches</option>
              {accessibleBranches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Reset */}
        <div>
          <Button
            size="sm"
            variant="outline"
            onClick={onReset}
            className="w-full h-9 text-xs border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Reset Filters
          </Button>
        </div>
      </div>
    </div>
  );
}
