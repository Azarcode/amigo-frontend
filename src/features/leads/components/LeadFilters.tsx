'use client';

import React, { useState } from 'react';
import { Briefcase, Filter, GraduationCap, LayoutGrid, RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { DatePicker } from '@/components/common/DatePicker';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { useAuth } from '@/components/providers/AuthProvider';
import { useAcademicYears } from '@/features/education/hooks/useEducation';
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
  const { academicYears } = useAcademicYears([filters.academicYear]);
  const { data: usersData } = useUsers(isPrivileged ? { limit: 100 } : undefined);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const staffOptions =
    usersData?.data.map((u) => ({
      label: `${u.name} (${u.role})`,
      value: u.id,
    })) || [];

  const counsellorOptions =
    usersData?.data.map((u) => ({
      label: `${u.name} (${u.role.replace('_', ' ')})`,
      value: u.name,
    })) || [];

  const hasActiveAdvanced =
    !!filters.studyMode ||
    !!filters.source ||
    !!filters.calledById ||
    !!filters.assignedCounsellor ||
    !!filters.courseDemanded ||
    !!filters.createdFrom ||
    !!filters.createdTo ||
    !!filters.nextFollowUpFrom ||
    !!filters.nextFollowUpTo;

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4 mb-5">
      {/* Top Bar: Sector Tabs + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => onFilterChange({ sector: undefined, page: 1 })}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
              filters.sector === undefined
                ? 'bg-white text-slate-900 shadow-2xs'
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
                ? 'bg-rose-600 text-white shadow-2xs'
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
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900',
            )}
          >
            <Briefcase className="h-3.5 w-3.5" />
            <span>Jobs</span>
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 lg:max-w-md">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search || ''}
              onChange={(e) => onFilterChange({ search: e.target.value, page: 1 })}
              placeholder="Search name, phone, course, skills..."
              className="h-9 w-full pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50/70 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 focus:bg-white transition-colors"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
            title="More filters"
            className={cn(
              'h-9 px-3 text-xs font-semibold shrink-0 rounded-xl cursor-pointer',
              showAdvanced || hasActiveAdvanced
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'text-slate-700',
            )}
          >
            <Filter className="h-3.5 w-3.5 mr-1.5" />
            More {hasActiveAdvanced && <span className="h-2 w-2 rounded-full bg-rose-600 ml-1" />}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            title="Reset Filters"
            className="h-9 w-9 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 shrink-0 rounded-xl cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Structured Primary Filter Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {(isSuperAdmin || accessibleBranches.length > 1) && (
          <Select
            label="Branch"
            aria-label="Filter by branch"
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
            className="h-9 rounded-lg text-xs font-medium"
          />
        )}

        <Select
          label="Academic Year"
          aria-label="Filter by academic year"
          value={filters.academicYear || ''}
          onChange={(e) =>
            onFilterChange({
              academicYear: e.target.value || undefined,
              page: 1,
            })
          }
          options={[
            { label: 'All Academic Years', value: '' },
            ...academicYears.map((year) => ({ label: year, value: year })),
          ]}
          className="h-9 rounded-lg text-xs font-medium"
        />

        <Select
          label="Lead Status"
          aria-label="Filter by status"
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
            { label: 'Contacted', value: 'CONTACTED' },
            { label: 'Counselling Done', value: 'COUNSELLING_DONE' },
            { label: 'Parent Contacted', value: 'PARENT_CONTACTED' },
            { label: 'Interested', value: 'INTERESTED' },
            { label: 'College Visit Planned', value: 'COLLEGE_VISIT_PLANNED' },
            { label: 'Application Started', value: 'APPLICATION_STARTED' },
            { label: 'Admission Processing', value: 'ADMISSION_PROCESSING' },
            { label: 'Admission Confirmed', value: 'ADMISSION_CONFIRMED' },
            { label: 'Not Interested', value: 'NOT_INTERESTED' },
            { label: 'Lost', value: 'LOST' },
            { label: 'Hot', value: 'HOT' },
            { label: 'Warm', value: 'WARM' },
            { label: 'Cold', value: 'COLD' },
            { label: 'Follow Up', value: 'FOLLOW_UP' },
            { label: 'Converted', value: 'CONVERTED' },
          ]}
          className="h-9 rounded-lg text-xs font-medium"
        />

        <Select
          label="Sort Order"
          aria-label="Sort leads"
          value={filters.sortBy || 'createdAt'}
          onChange={(e) =>
            onFilterChange({
              sortBy: e.target.value as QueryLeadsParams['sortBy'],
              page: 1,
            })
          }
          options={[
            { label: 'Newest First', value: 'createdAt' },
            { label: 'Last Updated', value: 'lastUpdate' },
            { label: 'Follow-Up Date', value: 'nextFollowUp' },
            { label: 'Enquiry Order', value: 'serialNumber' },
          ]}
          className="h-9 rounded-lg text-xs font-medium"
        />
      </div>

      {/* Advanced Filters Expandable Row */}
      {showAdvanced && (
        <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
              className="h-9 rounded-lg text-xs font-medium"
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
            className="h-9 rounded-lg text-xs font-medium"
          />

          {isPrivileged && (
            <Select
              label="Assigned Telecaller"
              value={filters.calledById || ''}
              onChange={(e) =>
                onFilterChange({
                  calledById: e.target.value || undefined,
                  page: 1,
                })
              }
              options={[{ label: 'All Telecallers', value: '' }, ...staffOptions]}
              className="h-9 rounded-lg text-xs font-medium"
            />
          )}

          {isPrivileged ? (
            <Select
              label="Assigned Counsellor"
              value={filters.assignedCounsellor || ''}
              onChange={(e) =>
                onFilterChange({
                  assignedCounsellor: e.target.value || undefined,
                  page: 1,
                })
              }
              options={[{ label: 'All Counsellors', value: '' }, ...counsellorOptions]}
              className="h-9 rounded-lg text-xs font-medium"
            />
          ) : (
            <Input
              label="Assigned Counsellor"
              placeholder="Filter by counsellor name..."
              value={filters.assignedCounsellor || ''}
              onChange={(e) =>
                onFilterChange({
                  assignedCounsellor: e.target.value || undefined,
                  page: 1,
                })
              }
              className="h-9 rounded-lg text-xs font-medium"
            />
          )}

          <DatePicker
            label="Created Date From"
            value={filters.createdFrom || ''}
            onChange={(e) =>
              onFilterChange({
                createdFrom: e.target.value || undefined,
                page: 1,
              })
            }
          />

          <DatePicker
            label="Created Date To"
            value={filters.createdTo || ''}
            onChange={(e) =>
              onFilterChange({
                createdTo: e.target.value || undefined,
                page: 1,
              })
            }
          />

          <DatePicker
            label="Next Follow-up From"
            value={filters.nextFollowUpFrom || ''}
            onChange={(e) =>
              onFilterChange({
                nextFollowUpFrom: e.target.value || undefined,
                page: 1,
              })
            }
          />

          <DatePicker
            label="Next Follow-up To"
            value={filters.nextFollowUpTo || ''}
            onChange={(e) =>
              onFilterChange({
                nextFollowUpTo: e.target.value || undefined,
                page: 1,
              })
            }
          />
        </div>
      )}
    </div>
  );
}
