'use client';

import React, { useEffect, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Select } from '@/components/common/Select';
import { useAuth } from '@/components/providers/AuthProvider';
import { useUsers } from '@/features/users/hooks/useUsers';
import { useAcademicYears } from '@/features/education/hooks/useEducation';
import { useBranchAccess } from '@/lib/constants/branches';
import {
  AdmissionStatus,
  FEE_YEAR_OPTIONS,
  FeeYear,
  PaymentStatus,
  QueryStudentsParams,
} from '../types/student.types';

export interface StudentFiltersProps {
  filters: QueryStudentsParams;
  onFilterChange: (newFilters: Partial<QueryStudentsParams>) => void;
  onReset: () => void;
}

const ADMISSION_STATUS_OPTIONS: { label: string; value: AdmissionStatus }[] = [
  { label: '1. Lead Converted', value: 'LEAD_CONVERTED' },
  { label: '2. Documents Pending', value: 'DOCUMENTS_PENDING' },
  { label: '3. Documents Submitted', value: 'DOCUMENTS_SUBMITTED' },
  { label: '4. Documents Verified', value: 'DOCUMENTS_VERIFIED' },
  { label: '5. Application Submitted', value: 'COLLEGE_APPLICATION_SUBMITTED' },
  { label: '6. Under Review', value: 'APPLICATION_UNDER_REVIEW' },
  { label: '7. Admission Confirmed', value: 'ADMISSION_CONFIRMED' },
  { label: '8. Fee Payment Pending', value: 'FEE_PAYMENT_PENDING' },
  { label: '9. Fee Payment Completed', value: 'FEE_PAYMENT_COMPLETED' },
  { label: '10. Admission Completed', value: 'ADMISSION_COMPLETED' },
  { label: '11. Cancelled', value: 'CANCELLED' },
];

const FEE_STATUS_OPTIONS: { label: string; value: PaymentStatus }[] = [
  { label: 'Pending', value: 'PENDING' },
  { label: 'Partially Paid', value: 'PARTIALLY_PAID' },
  { label: 'Fully Paid', value: 'PAID' },
];

const STUDY_MODE_OPTIONS = [
  { label: 'Regular', value: 'REGULAR' },
  { label: 'Distance', value: 'DISTANCE' },
  { label: 'Online', value: 'ONLINE' },
];

export function StudentFilters({
  filters,
  onFilterChange,
  onReset,
}: StudentFiltersProps) {
  const { isPrivileged } = useAuth();
  const { isSuperAdmin, accessibleBranches } = useBranchAccess();
  const { academicYears } = useAcademicYears([filters.academicYear]);
  const { data: usersData } = useUsers(isPrivileged ? { limit: 100 } : undefined);

  // Local state for search input to allow user to type and click search / hit Enter
  const [searchInput, setSearchInput] = useState(filters.search || '');

  useEffect(() => {
    setSearchInput(filters.search || '');
  }, [filters.search]);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onFilterChange({
      search: searchInput.trim() ? searchInput.trim() : undefined,
      page: 1,
    });
  };

  const handleClearSearch = () => {
    setSearchInput('');
    onFilterChange({ search: undefined, page: 1 });
  };

  const staffOptions =
    usersData?.data.map((u) => ({
      label: `${u.name} (${u.role})`,
      value: u.id,
    })) || [];

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.admissionStatus ||
      filters.feeStatus ||
      filters.studyMode ||
      filters.branch ||
      filters.assignedAgentId ||
      filters.collegePreferred ||
      filters.courseSelected ||
      filters.academicYear ||
      filters.feeYear,
  );

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3.5 mb-5">
      {/* Search Bar with Explicit Search Button */}
      <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-2.5">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearchSubmit();
              }
            }}
            placeholder="Search students by name, ID, phone, email, course, college..."
            className="h-10 w-full pl-10 pr-9 rounded-xl border border-slate-200 bg-slate-50/50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 focus:bg-white transition-colors"
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
              title="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <Button
          type="submit"
          size="sm"
          className="h-10 px-5 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shrink-0 shadow-xs cursor-pointer w-full sm:w-auto"
        >
          <Search className="h-3.5 w-3.5 mr-1.5" />
          Search Database
        </Button>
      </form>

      {/* Filter Dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-slate-100">
        <div>
          <label className="text-[11px] font-semibold text-slate-500 block mb-1">Admission Stage</label>
          <Select
            value={filters.admissionStatus || ''}
            onChange={(e) =>
              onFilterChange({
                admissionStatus: (e.target.value as AdmissionStatus) || undefined,
                page: 1,
              })
            }
            options={[
              { label: 'All Admission Stages', value: '' },
              ...ADMISSION_STATUS_OPTIONS,
            ]}
            className="w-full text-xs h-9"
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-500 block mb-1">Fee Status</label>
          <Select
            value={filters.feeStatus || ''}
            onChange={(e) =>
              onFilterChange({
                feeStatus: (e.target.value as PaymentStatus) || undefined,
                page: 1,
              })
            }
            options={[
              { label: 'All Fee Statuses', value: '' },
              ...FEE_STATUS_OPTIONS,
            ]}
            className="w-full text-xs h-9"
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-500 block mb-1">Study Mode</label>
          <Select
            value={filters.studyMode || ''}
            onChange={(e) =>
              onFilterChange({
                studyMode: (e.target.value as any) || undefined,
                page: 1,
              })
            }
            options={[
              { label: 'All Study Modes', value: '' },
              ...STUDY_MODE_OPTIONS,
            ]}
            className="w-full text-xs h-9"
          />
        </div>

        {isPrivileged && (
          <div>
            <label className="text-[11px] font-semibold text-slate-500 block mb-1">Assigned Agent</label>
            <Select
              value={filters.assignedAgentId || ''}
              onChange={(e) =>
                onFilterChange({
                  assignedAgentId: e.target.value || undefined,
                  page: 1,
                })
              }
              options={[
                { label: 'All Assigned Agents', value: '' },
                ...staffOptions,
              ]}
              className="w-full text-xs h-9"
            />
          </div>
        )}
      </div>

      {/* Course / College filters & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={filters.courseSelected || ''}
            onChange={(e) =>
              onFilterChange({
                courseSelected: e.target.value ? e.target.value : undefined,
                page: 1,
              })
            }
            placeholder="Filter by course..."
            className="h-8 px-3 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 w-36 sm:w-44 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 focus:outline-none"
          />

          <input
            type="text"
            value={filters.collegePreferred || ''}
            onChange={(e) =>
              onFilterChange({
                collegePreferred: e.target.value ? e.target.value : undefined,
                page: 1,
              })
            }
            placeholder="Filter by college..."
            className="h-8 px-3 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 w-36 sm:w-44 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 focus:outline-none"
          />

          <select
            aria-label="Filter students by academic year"
            value={filters.academicYear || ''}
            onChange={(e) =>
              onFilterChange({
                academicYear: e.target.value || undefined,
                page: 1,
              })
            }
            className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 focus:outline-none"
          >
            <option value="">All Academic Years</option>
            {academicYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter students by fee year"
            value={filters.feeYear || ''}
            onChange={(e) =>
              onFilterChange({
                feeYear: (e.target.value as FeeYear) || undefined,
                page: 1,
              })
            }
            className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 focus:outline-none"
          >
            <option value="">All Fee Years</option>
            {FEE_YEAR_OPTIONS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          {(isSuperAdmin || accessibleBranches.length > 1) && (
            <select
              aria-label="Filter students by branch"
              value={filters.branch || ''}
              onChange={(e) =>
                onFilterChange({
                  branch: e.target.value || undefined,
                  page: 1,
                })
              }
              className="h-8 px-2.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 focus:outline-none"
            >
              <option value="">All Branches</option>
              {accessibleBranches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          )}
        </div>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchInput('');
              onReset();
            }}
            className="text-xs text-rose-600 hover:text-rose-700 h-8 px-2 font-semibold"
          >
            <RotateCcw className="h-3 w-3 mr-1.5" />
            Reset All Filters
          </Button>
        )}
      </div>
    </div>
  );
}
