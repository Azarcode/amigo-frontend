'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  RotateCcw,
  Search,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Input } from '@/components/common/Input';
import { Pagination } from '@/components/common/Pagination';
import { Select } from '@/components/common/Select';
import { TableSkeleton } from '@/components/common/Skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { useAuth } from '@/components/providers/AuthProvider';
import { DailyWorkDetailModal } from '@/features/daily-work/components/DailyWorkDetailModal';
import { DailyWorkSubnav } from '@/features/daily-work/components/DailyWorkSubnav';
import { WorkStatusBadge } from '@/features/daily-work/components/DailyWorkBadges';
import {
  useManagementUpdates,
  useScopedDailyWorkEmployees,
} from '@/features/daily-work/hooks/useDailyWork';
import {
  DailyWorkStatus,
  DailyWorkUpdate,
  QueryDailyWorkUpdatesParams,
} from '@/features/daily-work/types/daily-work.types';
import { getErrorMessage } from '@/lib/api/errors';
import { useBranchAccess } from '@/lib/constants/branches';
import { formatDate } from '@/lib/utils';

export default function ManagementDailyUpdatesPage() {
  const { isPrivileged } = useAuth();
  const { isSuperAdmin, accessibleBranches } = useBranchAccess();

  const [filters, setFilters] = useState<QueryDailyWorkUpdatesParams>({
    page: 1,
    limit: 20,
  });
  const [showMissingList, setShowMissingList] = useState(false);
  const [selectedUpdate, setSelectedUpdate] = useState<DailyWorkUpdate | null>(null);

  const { data: employees = [] } = useScopedDailyWorkEmployees(filters.branch, {
    enabled: isPrivileged,
  });
  const { data, isLoading, isError, error, refetch } = useManagementUpdates(filters, {
    enabled: isPrivileged,
  });

  if (!isPrivileged) {
    return (
      <div className="space-y-4">
        <DailyWorkSubnav />
        <div className="max-w-lg mx-auto my-10 rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs space-y-2">
          <ShieldAlert className="h-8 w-8 text-rose-600 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">Management Access Only</h2>
          <p className="text-xs text-slate-600">
            Employees can only view their own daily updates under My Work History.
          </p>
        </div>
      </div>
    );
  }

  const handleReset = () => {
    setFilters({
      page: 1,
      limit: 20,
      startDate: undefined,
      endDate: undefined,
      branch: undefined,
      employeeId: undefined,
      designation: undefined,
      workStatus: undefined,
      search: undefined,
    });
  };

  const summary = data?.summary;

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          All Employee Daily Updates
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Monitor daily work submissions and spot missing updates across authorized branches
        </p>
      </div>

      <DailyWorkSubnav />

      {/* Summary Boxes */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Filtered Updates
          </span>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {summary?.totalSubmissions ?? 0}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-200/80 p-3.5 shadow-2xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Completed
          </span>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {summary?.workStatusCounts?.COMPLETED ?? 0}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-amber-200/80 p-3.5 shadow-2xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-800 flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            Partial / Pending
          </span>
          <p className="text-2xl font-bold text-amber-700 mt-1">
            {(summary?.workStatusCounts?.PARTIALLY_COMPLETED ?? 0) +
              (summary?.workStatusCounts?.PENDING ?? 0)}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowMissingList((prev) => !prev)}
          className="text-left bg-rose-50/70 hover:bg-rose-50 rounded-2xl border border-rose-200 p-3.5 shadow-2xs transition-colors cursor-pointer"
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 flex items-center gap-1">
            <AlertTriangle className="h-3.5 w-3.5" />
            Missing ({summary?.missingDate || 'Today'})
          </span>
          <div className="flex items-baseline justify-between mt-1">
            <p className="text-2xl font-bold text-rose-700">
              {summary?.missingCount ?? 0}
            </p>
            <span className="text-[11px] font-semibold text-rose-600 underline">
              {showMissingList ? 'Hide list' : 'View list'}
            </span>
          </div>
        </button>
      </div>

      {/* Missing Employees Panel */}
      {showMissingList && summary && (
        <div className="bg-white rounded-2xl border border-rose-200 p-4 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-800 flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              Employees Without Submission on {formatDate(summary.missingDate)}
            </h3>
            <span className="text-xs text-slate-500">{summary.missingCount} employees</span>
          </div>
          {summary.missingEmployees.length === 0 ? (
            <p className="text-xs text-emerald-700 font-medium">
              All scoped employees have submitted their daily update for this date.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {summary.missingEmployees.map((emp) => (
                <div
                  key={emp.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                >
                  <p className="font-semibold text-slate-900">{emp.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {emp.designation} • {emp.branch}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={filters.search || ''}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    search: e.target.value || undefined,
                    page: 1,
                  }))
                }
                placeholder="Employee, work, pending..."
                className="h-10 w-full pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>
          </div>

          <Input
            label="From Date"
            type="date"
            value={filters.startDate || ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                startDate: e.target.value || undefined,
                page: 1,
              }))
            }
          />

          <Input
            label="To Date"
            type="date"
            value={filters.endDate || ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                endDate: e.target.value || undefined,
                page: 1,
              }))
            }
          />

          {(isSuperAdmin || accessibleBranches.length > 1) && (
            <Select
              label="Branch"
              value={filters.branch || ''}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  branch: e.target.value || undefined,
                  employeeId: undefined,
                  page: 1,
                }))
              }
              options={[
                { label: 'All Authorized Branches', value: '' },
                ...accessibleBranches.map((b) => ({ label: b, value: b })),
              ]}
            />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <Select
            label="Employee"
            value={filters.employeeId || ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                employeeId: e.target.value || undefined,
                page: 1,
              }))
            }
            options={[
              { label: 'All Employees', value: '' },
              ...employees.map((emp) => ({
                label: `${emp.name} (${emp.branch})`,
                value: emp.id,
              })),
            ]}
          />

          <Input
            label="Designation"
            value={filters.designation || ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                designation: e.target.value || undefined,
                page: 1,
              }))
            }
            placeholder="Filter by designation..."
          />

          <Select
            label="Work Status"
            value={filters.workStatus || ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                workStatus: (e.target.value as DailyWorkStatus) || undefined,
                page: 1,
              }))
            }
            options={[
              { label: 'All Work Statuses', value: '' },
              { label: 'Completed', value: 'COMPLETED' },
              { label: 'Partially Completed', value: 'PARTIALLY_COMPLETED' },
              { label: 'Pending', value: 'PENDING' },
            ]}
          />

          <div className="flex justify-end">
            <Button type="button" variant="outline" size="sm" onClick={handleReset} className="h-10">
              <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
              Reset
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <TableSkeleton rows={6} cols={9} />
          ) : isError ? (
            <div className="p-8 text-center text-xs text-rose-600 space-y-2">
              <p>{getErrorMessage(error)}</p>
              <Button type="button" size="sm" variant="outline" onClick={() => refetch()}>
                Retry
              </Button>
            </div>
          ) : !data?.data.length ? (
            <EmptyState
              title="No Employee Submissions Match"
              description="Try adjusting your date range, branch, or status filters."
              actionLabel="Reset Filters"
              onAction={handleReset}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/90 border-b border-slate-200">
                      <TableHead>Employee Name</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead>Designation</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="min-w-[160px]">Today&apos;s Work</TableHead>
                      <TableHead className="min-w-[150px]">Completed Work</TableHead>
                      <TableHead className="min-w-[140px]">Pending Work</TableHead>
                      <TableHead>Calls / FU / +ve</TableHead>
                      <TableHead>Work Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-100">
                    {data.data.map((row) => (
                      <TableRow key={row.id} className="hover:bg-slate-50/60">
                        <TableCell className="font-semibold text-slate-900 whitespace-nowrap">
                          {row.employeeName}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-slate-700">
                          {row.branch}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-slate-600">
                          {row.designation}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-slate-700">
                          {formatDate(row.workDate)}
                        </TableCell>
                        <TableCell className="max-w-[180px]">
                          <p className="text-xs text-slate-700 line-clamp-2">{row.workSummary}</p>
                        </TableCell>
                        <TableCell className="max-w-[170px]">
                          <p className="text-xs text-slate-700 line-clamp-2">
                            {row.completedDescription}
                          </p>
                        </TableCell>
                        <TableCell className="max-w-[160px]">
                          <p className="text-xs text-slate-600 line-clamp-2">
                            {row.hasPendingWork ? row.pendingDescription : 'None'}
                          </p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-slate-700 font-medium">
                          {row.totalCalls} / {row.followUpsCount} /{' '}
                          <span className="text-emerald-700 font-semibold">
                            {row.positiveResponses}
                          </span>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <WorkStatusBadge status={row.workStatus} />
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedUpdate(row)}
                            className="h-8 px-2.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5 mr-1" />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <Pagination
                page={data.meta.page}
                limit={data.meta.limit}
                total={data.meta.total}
                totalPages={data.meta.totalPages}
                onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))}
                onLimitChange={(limit) => setFilters((prev) => ({ ...prev, limit, page: 1 }))}
              />
            </>
          )}
        </CardContent>
      </Card>

      <DailyWorkDetailModal
        update={selectedUpdate}
        isOpen={Boolean(selectedUpdate)}
        onClose={() => setSelectedUpdate(null)}
      />
    </div>
  );
}
