'use client';

import React, { useState } from 'react';
import { Eye, RotateCcw, Search } from 'lucide-react';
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
import { DailyWorkDetailModal } from '@/features/daily-work/components/DailyWorkDetailModal';
import { DailyWorkSubnav } from '@/features/daily-work/components/DailyWorkSubnav';
import { WorkStatusBadge } from '@/features/daily-work/components/DailyWorkBadges';
import { useMyWorkHistory } from '@/features/daily-work/hooks/useDailyWork';
import {
  DailyWorkStatus,
  DailyWorkUpdate,
  QueryDailyWorkUpdatesParams,
} from '@/features/daily-work/types/daily-work.types';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate, formatDateTime } from '@/lib/utils';

export default function MyWorkHistoryPage() {
  const [filters, setFilters] = useState<QueryDailyWorkUpdatesParams>({
    page: 1,
    limit: 15,
  });
  const [selectedUpdate, setSelectedUpdate] = useState<DailyWorkUpdate | null>(null);

  const { data, isLoading, isError, error, refetch } = useMyWorkHistory(filters);

  const handleReset = () => {
    setFilters({
      page: 1,
      limit: 15,
      search: undefined,
      startDate: undefined,
      endDate: undefined,
      workStatus: undefined,
    });
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          My Work History
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          View your submitted daily work reports and work history
        </p>
      </div>

      <DailyWorkSubnav />

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div className="lg:col-span-2 relative">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Search Reports
            </label>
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
                placeholder="Search summary, completed, pending work..."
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
        </div>

        <div className="flex justify-end">
          <Button type="button" variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Reset Filters
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <TableSkeleton rows={6} cols={8} />
          ) : isError ? (
            <div className="p-8 text-center text-xs text-rose-600 space-y-2">
              <p>{getErrorMessage(error)}</p>
              <Button type="button" size="sm" variant="outline" onClick={() => refetch()}>
                Retry
              </Button>
            </div>
          ) : !data?.data.length ? (
            <EmptyState
              title="No Daily Work History Found"
              description="Your submitted daily work reports will appear here."
              actionLabel="Submit Today's Update"
              onAction={() => {
                window.location.href = '/daily-work';
              }}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/90 border-b border-slate-200">
                      <TableHead>Date</TableHead>
                      <TableHead>Employee Name</TableHead>
                      <TableHead>Branch</TableHead>
                      <TableHead className="min-w-[180px]">Work Summary</TableHead>
                      <TableHead className="min-w-[160px]">Completed Work</TableHead>
                      <TableHead className="min-w-[150px]">Pending Work</TableHead>
                      <TableHead>Work Status</TableHead>
                      <TableHead>Submitted Time</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-100">
                    {data.data.map((row) => (
                      <TableRow key={row.id} className="hover:bg-slate-50/60">
                        <TableCell className="font-semibold text-slate-900 whitespace-nowrap">
                          {formatDate(row.workDate)}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <p className="font-medium text-slate-900">{row.employeeName}</p>
                          <p className="text-[11px] text-slate-500">{row.designation}</p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-slate-700">
                          {row.branch}
                        </TableCell>
                        <TableCell className="max-w-[220px]">
                          <p className="text-xs text-slate-700 line-clamp-2">{row.workSummary}</p>
                        </TableCell>
                        <TableCell className="max-w-[190px]">
                          <p className="text-xs text-slate-700 line-clamp-2">
                            {row.completedDescription}
                          </p>
                        </TableCell>
                        <TableCell className="max-w-[180px]">
                          <p className="text-xs text-slate-600 line-clamp-2">
                            {row.hasPendingWork ? row.pendingDescription : 'No pending work'}
                          </p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <WorkStatusBadge status={row.workStatus} />
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-slate-600">
                          {formatDateTime(row.submittedAt)}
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
