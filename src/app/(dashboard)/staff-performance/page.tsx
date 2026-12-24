'use client';

import React, { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  GraduationCap,
  RefreshCw,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useStaffPerformance } from '@/features/leads/hooks/useLeads';
import { useBranchAccess } from '@/lib/constants/branches';
import { getErrorMessage } from '@/lib/api/errors';

type PeriodPreset = 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'CUSTOM';

function toLocalDateInput(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPresetDates(preset: Exclude<PeriodPreset, 'CUSTOM'>): {
  startDate: string;
  endDate: string;
} {
  const end = new Date();
  const start = new Date();
  if (preset === 'WEEKLY') {
    start.setDate(end.getDate() - 6);
  } else if (preset === 'MONTHLY') {
    start.setDate(end.getDate() - 29);
  } else if (preset === 'YEARLY') {
    start.setDate(end.getDate() - 364);
  }
  return {
    startDate: toLocalDateInput(start),
    endDate: toLocalDateInput(end),
  };
}

export default function StaffPerformancePage() {
  const { isSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();

  const initialDates = useMemo(() => getPresetDates('MONTHLY'), []);
  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>('MONTHLY');
  const [startDate, setStartDate] = useState<string>(initialDates.startDate);
  const [endDate, setEndDate] = useState<string>(initialDates.endDate);
  const [selectedBranch, setSelectedBranch] = useState<string>('ALL');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');

  const tzOffsetMinutes = useMemo(() => new Date().getTimezoneOffset(), []);
  const isInvalidRange = Boolean(startDate && endDate && startDate > endDate);

  const effectiveBranch =
    isSuperAdmin || accessibleBranches.length > 1
      ? selectedBranch !== 'ALL'
        ? selectedBranch
        : undefined
      : defaultBranch;

  const { data, isLoading, isFetching, isError, error, refetch } = useStaffPerformance(
    isInvalidRange
      ? undefined
      : {
          startDate,
          endDate,
          tzOffsetMinutes,
          sector: 'ALL',
          branch: effectiveBranch,
          employeeId: selectedEmployeeId || undefined,
        },
  );

  const handleSelectPreset = (preset: Exclude<PeriodPreset, 'CUSTOM'>) => {
    const next = getPresetDates(preset);
    setPeriodPreset(preset);
    setStartDate(next.startDate);
    setEndDate(next.endDate);
  };

  const summary = data?.summary;
  const bestPerformer = data?.bestPerformer ?? null;
  const staffRows = data?.staffBreakdown ?? [];
  const employeeOptions = data?.employees ?? [];

  return (
    <div className="space-y-5 max-w-[1600px] mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <TrendingUp className="h-6 w-6 text-rose-600" />
            Staff Performance
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track weekly, monthly, and yearly lead creation, follow-ups, confirmed admissions, and attendance.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isFetching}
          className="h-9 text-xs font-medium cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isFetching ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card className="border-slate-200/80 shadow-xs">
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Period Presets */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {(['WEEKLY', 'MONTHLY', 'YEARLY', 'CUSTOM'] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() =>
                    preset === 'CUSTOM'
                      ? setPeriodPreset('CUSTOM')
                      : handleSelectPreset(preset)
                  }
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    periodPreset === preset
                      ? 'bg-white text-rose-600 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {preset === 'WEEKLY'
                    ? 'Weekly'
                    : preset === 'MONTHLY'
                      ? 'Monthly'
                      : preset === 'YEARLY'
                        ? 'Yearly'
                        : 'Custom Range'}
                </button>
              ))}
            </div>

            <div className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span>
                {startDate} to {endDate}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Start Date
              </label>
              <input
                type="date"
                aria-label="Performance Start Date"
                value={startDate}
                onChange={(e) => {
                  setPeriodPreset('CUSTOM');
                  setStartDate(e.target.value);
                }}
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                End Date
              </label>
              <input
                type="date"
                aria-label="Performance End Date"
                value={endDate}
                onChange={(e) => {
                  setPeriodPreset('CUSTOM');
                  setEndDate(e.target.value);
                }}
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Branch
              </label>
              {isSuperAdmin || accessibleBranches.length > 1 ? (
                <select
                  aria-label="Filter by Branch"
                  value={selectedBranch}
                  onChange={(e) => {
                    setSelectedBranch(e.target.value);
                    setSelectedEmployeeId('');
                  }}
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800"
                >
                  <option value="ALL">All Branches</option>
                  {accessibleBranches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="h-9 px-2.5 flex items-center text-xs rounded-lg border border-slate-200 bg-slate-50 font-semibold text-slate-700">
                  {defaultBranch}
                </div>
              )}
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Staff Member
              </label>
              {data?.canSelectEmployee ? (
                <select
                  aria-label="Filter by Staff"
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800"
                >
                  <option value="">All Staff</option>
                  {employeeOptions.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.role})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="h-9 px-2.5 flex items-center text-xs rounded-lg border border-slate-200 bg-slate-50 font-semibold text-slate-700">
                  My Performance
                </div>
              )}
            </div>
          </div>

          {isInvalidRange && (
            <p className="text-xs font-medium text-rose-600">
              Start date cannot be after end date.
            </p>
          )}
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner />
        </div>
      ) : isError ? (
        <Card className="p-8 text-center space-y-2 border-slate-200">
          <p className="text-xs text-rose-600 font-medium">{getErrorMessage(error)}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </Card>
      ) : (
        <>
          {/* Summary Boxes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <Card className="border-slate-200/80 shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                    Total Leads Created
                  </span>
                  <span className="text-2xl font-bold text-slate-900 font-mono mt-1 block">
                    {summary?.totalLeadsCreated ?? summary?.totalOverallLeads ?? 0}
                  </span>
                </div>
                <div className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Users className="h-4.5 w-4.5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200/80 shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                    Total Follow-ups Completed
                  </span>
                  <span className="text-2xl font-bold text-indigo-700 font-mono mt-1 block">
                    {summary?.totalFollowUpsCompleted ?? 0}
                  </span>
                </div>
                <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <CheckCircle2 className="h-4.5 w-4.5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200/80 shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                    Total Admissions Confirmed
                  </span>
                  <span className="text-2xl font-bold text-emerald-700 font-mono mt-1 block">
                    {summary?.totalAdmissionsConfirmed ?? 0}
                  </span>
                </div>
                <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <GraduationCap className="h-4.5 w-4.5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200/80 shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                    Total Staff Attendance
                  </span>
                  <span className="text-2xl font-bold text-sky-700 font-mono mt-1 block">
                    {summary?.averageAttendancePercentage ?? 0}%
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Present: {summary?.totalPresentDays ?? 0} • Absent: {summary?.totalAbsentDays ?? 0} • Leave: {summary?.totalLeaveDays ?? 0}
                  </span>
                </div>
                <div className="h-9 w-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                  <UserCheck className="h-4.5 w-4.5" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200/80 shadow-xs">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 block">
                    Average Staff Performance
                  </span>
                  <span className="text-2xl font-bold text-slate-900 font-mono mt-1 block">
                    {summary?.averagePerformanceScore ?? 0}
                    <span className="text-xs font-normal text-slate-500"> / 100</span>
                  </span>
                </div>
                <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                  <TrendingUp className="h-4.5 w-4.5" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Best Performer Section */}
          <Card className="border-amber-200/90 bg-amber-50/30 shadow-xs">
            <CardHeader className="pb-2 flex flex-row items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Award className="h-4.5 w-4.5 text-amber-600" />
                <CardTitle className="text-sm font-bold text-slate-900">
                  Best Performer
                </CardTitle>
              </div>
              <span className="text-[11px] text-slate-500 font-medium">
                Calculated Score = 25% Leads Created + 25% Follow-ups + 35% Admissions Confirmed + 15% Attendance
              </span>
            </CardHeader>
            <CardContent>
              {!bestPerformer ? (
                <p className="text-xs text-slate-500">
                  No qualifying staff activity or attendance recorded for the selected period.
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 bg-white p-3.5 rounded-xl border border-amber-200/80 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                      Employee Name
                    </span>
                    <strong className="text-slate-900 text-sm">{bestPerformer.name}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                      Branch
                    </span>
                    <span className="font-semibold text-slate-700">{bestPerformer.branch}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                      Performance Period
                    </span>
                    <span className="font-medium text-slate-700">{bestPerformer.periodLabel}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                      Leads Created
                    </span>
                    <strong className="font-mono text-slate-900">
                      {bestPerformer.leadsCreated}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                      Admissions Confirmed
                    </span>
                    <strong className="font-mono text-emerald-700">
                      {bestPerformer.admissionsConfirmed}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                      Attendance %
                    </span>
                    <strong className="font-mono text-sky-700">
                      {bestPerformer.attendancePercentage}%
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                      Performance Score
                    </span>
                    <Badge variant="warning" size="sm">
                      {bestPerformer.performanceScore} / 100
                    </Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Individual Staff Performance & Attendance Table */}
          <Card className="border-slate-200/80 shadow-xs overflow-hidden">
            <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-slate-900">
                Individual Staff Performance &amp; Attendance
              </CardTitle>
              <span className="text-xs text-slate-500">
                Lead creation credit reflects original creator only
              </span>
            </CardHeader>
            <CardContent className="p-0">
              {staffRows.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500">
                  No staff records match the selected filters.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">Staff Name</th>
                        <th className="py-3 px-4">Branch</th>
                        <th className="py-3 px-4 text-center">Leads Created</th>
                        <th className="py-3 px-4 text-center">Follow-ups Completed</th>
                        <th className="py-3 px-4 text-center">Admissions Confirmed</th>
                        <th className="py-3 px-4">Attendance (P / A / L / %)</th>
                        <th className="py-3 px-4 text-right">Performance Indicator</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {staffRows.map((row) => {
                        const score = Number(row.performanceScore ?? 0);
                        const attPct = Number(row.attendancePercentage ?? 0);
                        const indicatorVariant =
                          score >= 70
                            ? 'success'
                            : score >= 40
                              ? 'warning'
                              : 'default';

                        return (
                          <tr key={row.userId} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-slate-900">{row.name}</div>
                              <div className="text-[10px] text-slate-500">{row.role}</div>
                            </td>
                            <td className="py-3.5 px-4 text-slate-700">
                              {row.branch || 'Kollam (Head Office)'}
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-900">
                              {row.periodLeadsCount}
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-semibold text-indigo-700">
                              {row.followUpsCompleted ?? 0}
                            </td>
                            <td className="py-3.5 px-4 text-center font-mono font-bold text-emerald-700">
                              {row.admissionsConfirmed ?? 0}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-mono font-bold text-sky-700">
                                  {attPct}%
                                </span>
                                <span className="text-[11px] text-slate-500">
                                  ({row.presentDays ?? 0}P / {row.absentDays ?? 0}A /{' '}
                                  {row.leaveDays ?? 0}L)
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <div className="inline-flex items-center gap-2 justify-end">
                                <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      score >= 70
                                        ? 'bg-emerald-500'
                                        : score >= 40
                                          ? 'bg-amber-500'
                                          : 'bg-slate-400'
                                    }`}
                                    style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                                  />
                                </div>
                                <Badge variant={indicatorVariant} size="sm">
                                  {score} / 100
                                </Badge>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
