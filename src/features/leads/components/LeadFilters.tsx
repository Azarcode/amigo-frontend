'use client';

import React, { useState } from 'react';
import { Briefcase, Filter, GraduationCap, LayoutGrid, RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Select } from '@/components/common/Select';
import { useAuth } from '@/components/providers/AuthProvider';
import { useUsers } from '@/features/users/hooks/useUsers';
import { useBranchAccess } from '@/lib/constants/branches';
import { cn } from '@/lib/utils';
import {
  LeadSource,
  LeadStatus,
  QueryLeadsParams,
  StudyMode,
} from '../types/lead.types';

export interface LeadFiltersProps {
  filters: QueryLeadsParams;
  onFilterChange: (newFilters: Partial<QueryLeadsParams>) => void;
  onReset: () => void;
}

export function LeadFilters({
  filters,
  onFilterChange,
  onReset,
}: LeadFiltersProps) {
  const { isPrivileged } = useAuth();
  const { isSuperAdmin, accessibleBranches } = useBranchAccess();
  const { data: usersData } = useUsers(isPrivileged ? { limit: 100 } : undefined);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const staffOptions =
    usersData?.data.map((u) => ({
      label: `${u.name} (${u.role})`,
      value: u.id,
    })) || [];

  const hasActiveAdvanced =
    !!filters.studyMode || !!filters.source || !!filters.calledById || !!filters.courseDemanded;

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4 mb-5">
      {/* Sector Selection Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-xl">
          <button
            type="button"
            onClick={() => onFilterChange({ sector: undefined, page: 1 })}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
              filters.sector === undefined
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5 text-slate-500" />
            <span>All Sectors</span>
          </button>

          <button
            type="button"
            onClick={() => onFilterChange({ sector: 'EDUCATION', page: 1 })}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
              filters.sector === 'EDUCATION'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Education</span>
          </button>

          <button
            type="button"
            onClick={() => onFilterChange({ sector: 'JOBS', page: 1 })}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
              filters.sector === 'JOBS'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>Jobs</span>
          </button>
        </div>

        <span className="text-xs text-slate-400 font-medium hidden sm:inline">
          Filter inquiries by industry sector
        </span>
      </div>

      {/* Search and Primary Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={filters.search || ''}
            onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
            placeholder="Search leads by name, phone, serial #, preference, skills..."
            className="h-10 w-full pl-10 pr-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
          {(isSuperAdmin || accessibleBranches.length > 1) && (
            <Select
              aria-label="Filter by branch"
              containerClassName="w-full sm:w-44 shrink-0"
              value={filters.branch || ''}
              onChange={(e) =>
                onFilterChange({
                  branch: e.target.value || undefined,
                  page: 1,
                })
              }
              options={[
                { label: 'All Branches', value: '' },
                ...accessibleBranches.map((b) => ({ label: b, value: b })),
              ]}
              className="h-10 rounded-xl text-xs font-medium"
            />
          )}

          <Select
            aria-label="Filter by status"
            containerClassName="w-[calc(50%-0.25rem)] sm:w-36 shrink-0"
            value={filters.leadStatus || ''}
            onChange={(e) =>
              onFilterChange({
                leadStatus: (e.target.value as LeadStatus) || undefined,
                page: 1,
              })
            }
            options={[
              { label: 'All Statuses', value: '' },
              { label: 'New', value: 'NEW' },
              { label: 'Hot', value: 'HOT' },
              { label: 'Warm', value: 'WARM' },
              { label: 'Cold', value: 'COLD' },
              { label: 'Contacted', value: 'CONTACTED' },
              { label: 'Follow Up', value: 'FOLLOW_UP' },
              { label: 'Converted', value: 'CONVERTED' },
              { label: 'Lost', value: 'LOST' },
            ]}
            className="h-10 rounded-xl text-xs font-medium"
          />

          <Select
            aria-label="Sort leads"
            containerClassName="w-[calc(50%-0.25rem)] sm:w-36 shrink-0"
            value={filters.sortBy || 'createdAt'}
            onChange={(e) =>
              onFilterChange({
                sortBy: e.target.value as QueryLeadsParams['sortBy'],
                page: 1,
              })
            }
            options={[
              { label: 'Newest', value: 'createdAt' },
              { label: 'Last Updated', value: 'lastUpdate' },
              { label: 'Follow-Up Date', value: 'nextFollowUp' },
              { label: 'Enquiry Order', value: 'serialNumber' },
            ]}
            className="h-10 rounded-xl text-xs font-medium"
          />

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
            title="More filters"
            className={cn(
              'h-10 px-3 text-xs font-medium shrink-0 rounded-xl cursor-pointer',
              showAdvanced || hasActiveAdvanced
                ? 'border-rose-300 bg-rose-50/70 text-rose-700'
                : 'text-slate-700',
            )}
          >
            <Filter className="h-3.5 w-3.5 mr-1.5" />
            Filters {hasActiveAdvanced && <span className="h-2 w-2 rounded-full bg-rose-600 ml-1" />}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            title="Reset Filters"
            className="h-10 w-10 p-0 text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0 rounded-xl cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Advanced Filters Expandable Row */}
      {showAdvanced && (
        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {filters.sector !== 'JOBS' && (
            <Select
              label="Study Mode"
              value={filters.studyMode || ''}
              onChange={(e) =>
                onFilterChange({
                  studyMode: (e.target.value as StudyMode) || undefined,
                  page: 1,
                })
              }
              options={[
                { label: 'All Modes', value: '' },
                { label: 'Regular', value: 'REGULAR' },
                { label: 'Online', value: 'ONLINE' },
                { label: 'Distance', value: 'DISTANCE' },
                { label: 'NIOS', value: 'NIOS' },
                { label: 'BOSSE', value: 'BOSSE' },
                { label: 'Irregular', value: 'IRREGULAR' },
                { label: 'Lateral Entry', value: 'LATERAL_ENTRY' },
              ]}
            />
          )}

          <Select
            label="Lead Source"
            value={filters.source || ''}
            onChange={(e) =>
              onFilterChange({
                source: (e.target.value as LeadSource) || undefined,
                page: 1,
              })
            }
            options={[
              { label: 'All Sources', value: '' },
              { label: 'Facebook', value: 'FACEBOOK' },
              { label: 'Instagram', value: 'INSTAGRAM' },
              { label: 'Website', value: 'WEBSITE' },
              { label: 'Referral', value: 'REFERRAL' },
              { label: 'Other', value: 'OTHER' },
            ]}
          />

          {isPrivileged && (
            <Select
              label="Assigned Staff"
              value={filters.calledById || ''}
              onChange={(e) =>
                onFilterChange({
                  calledById: e.target.value || undefined,
                  page: 1,
                })
              }
              options={[{ label: 'All Staff', value: '' }, ...staffOptions]}
            />
          )}
        </div>
      )}
    </div>
  );
}
