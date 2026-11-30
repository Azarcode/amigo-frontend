'use client';

import React from 'react';
import { Search, RotateCcw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useUsers } from '@/features/users/hooks/useUsers';
import { useBranchAccess } from '@/lib/constants/branches';
import { CandidateStatus, QueryCandidatesParams } from '../types/candidate.types';

export interface CandidateFiltersProps {
  filters: QueryCandidatesParams;
  onChange: (filters: Partial<QueryCandidatesParams>) => void;
  onReset: () => void;
}

const CANDIDATE_STATUSES: { value: CandidateStatus; label: string }[] = [
  { value: 'REGISTERED', label: 'Registered' },
  { value: 'PROFILE_REVIEWED', label: 'Profile Reviewed' },
  { value: 'SHORTLISTED', label: 'Shortlisted' },
  { value: 'INTERVIEW_SCHEDULED', label: 'Interview Scheduled' },
  { value: 'INTERVIEW_COMPLETED', label: 'Interview Completed' },
  { value: 'SELECTED', label: 'Selected' },
  { value: 'OFFER_RELEASED', label: 'Offer Released' },
  { value: 'JOINED', label: 'Joined' },
  { value: 'REJECTED', label: 'Rejected' },
];

export function CandidateFilters({
  filters,
  onChange,
  onReset,
}: CandidateFiltersProps) {
  const { isSuperAdmin, accessibleBranches } = useBranchAccess();
  const { data: usersData } = useUsers({ limit: 100 });
  const users = usersData?.data || [];

  return (
    <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs space-y-3 no-print">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search candidate, phone, email, skills..."
            value={filters.search || ''}
            onChange={(e) => onChange({ search: e.target.value || undefined, page: 1 })}
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
          />
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={filters.status || ''}
            onChange={(e) =>
              onChange({
                status: (e.target.value as CandidateStatus) || undefined,
                page: 1,
              })
            }
            className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
          >
            <option value="">All Recruitment Stages</option>
            {CANDIDATE_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {/* Assigned Agent */}
        <div>
          <select
            value={filters.assignedAgentId || ''}
            onChange={(e) =>
              onChange({
                assignedAgentId: e.target.value || undefined,
                page: 1,
              })
            }
            className="w-full h-9 rounded-lg border border-slate-200 px-3 text-xs bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
          >
            <option value="">All Assigned Counselors / Agents</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role})
              </option>
            ))}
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

        {/* Reset button */}
        <div className="flex items-center gap-2">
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
