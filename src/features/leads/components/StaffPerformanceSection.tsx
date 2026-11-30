'use client';

import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  RefreshCw,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { getErrorMessage } from '@/lib/api/errors';
import { useStaffPerformance } from '../hooks/useLeads';
import type { StaffPerformancePoint } from '../types/lead.types';

export interface StaffPerformanceSectionProps {
  sector?: 'EDUCATION' | 'JOBS' | 'ALL';
  branch?: string;
}

function toLocalDateInput(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function StaffPerformanceSection({
  sector = 'ALL',
  branch,
}: StaffPerformanceSectionProps) {
  const todayStr = useMemo(() => toLocalDateInput(new Date()), []);
  const defaultStartStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 13);
    return toLocalDateInput(d);
  }, []);

  const [startDate, setStartDate] = useState<string>(defaultStartStr);
  const [endDate, setEndDate] = useState<string>(todayStr);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const tzOffsetMinutes = useMemo(() => new Date().getTimezoneOffset(), []);
  const isInvalidRange = Boolean(startDate && endDate && startDate > endDate);

  const { data, isLoading, isFetching, isError, error, refetch } =
    useStaffPerformance(
      isInvalidRange
        ? undefined
        : {
            startDate,
            endDate,
            tzOffsetMinutes,
            sector,
            branch: branch && branch !== 'ALL' ? branch : undefined,
            employeeId: selectedEmployeeId || undefined,
          },
    );

  const series = useMemo(() => data?.series ?? [], [data?.series]);

  const maxChartValue = useMemo(() => {
    let maxVal = 0;
    for (const point of series) {
      maxVal = Math.max(maxVal, point.overallCount, point.employeeCount ?? 0);
    }
    if (maxVal === 0) return 4;
    if (maxVal <= 4) return 4;
    return Math.ceil(maxVal * 1.15);
  }, [series]);

  const yTicks = useMemo(() => {
    const steps = 4;
    return Array.from({ length: steps + 1 }, (_, i) =>
      Math.round((maxChartValue / steps) * (steps - i)),
    );
  }, [maxChartValue]);

  const rangeLabel = `${startDate} to ${endDate}`;

  const isEmployeeFiltered = Boolean(data?.selectedEmployee);
  const totalInWindow = data?.summary.totalOverallLeads ?? 0;
  const hasAnySeriesData = series.some(
    (p) => p.overallCount > 0 || (p.employeeCount ?? 0) > 0,
  );

  // Build SVG polyline points for trend highlight (tracks employee when selected, else overall)
  const chartWidth = Math.max(series.length * 56, 560);
  const chartHeight = 190;
  const padX = 28;
  const padTop = 14;
  const padBottom = 10;
  const plotHeight = chartHeight - padTop - padBottom;
  const plotWidth = chartWidth - padX * 2;

  const getPointCoords = (
    points: StaffPerformancePoint[],
    accessor: (p: StaffPerformancePoint) => number,
  ) => {
    if (points.length === 0) return [];
    const slotW = plotWidth / points.length;
    return points.map((pt, idx) => {
      const value = accessor(pt);
      const x = padX + slotW * idx + slotW / 2;
      const y = padTop + plotHeight - (value / maxChartValue) * plotHeight;
      return { x, y, value, point: pt };
    });
  };

  const overallCoords = getPointCoords(series, (p) => p.overallCount);
  const employeeCoords = isEmployeeFiltered
    ? getPointCoords(series, (p) => p.employeeCount ?? 0)
    : [];

  const polylineString = (coords: { x: number; y: number }[]) =>
    coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');

  return (
    <Card className="border border-slate-200/80 shadow-xs overflow-hidden">
      <CardHeader className="py-3.5 px-4 sm:px-5 border-b border-slate-100 bg-slate-50/50">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <CardTitle className="text-sm sm:text-base font-bold text-slate-900">
                  Staff Lead Creation Performance
                </CardTitle>
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  <Calendar className="h-3 w-3" />
                  {rangeLabel}
                </span>
                {isFetching && !isLoading && (
                  <LoadingSpinner size="sm" />
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Measured by original lead creator across the selected timeline (independent of later reassignment).
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Super Admin Employee Selector */}
            {data?.canSelectEmployee && (
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="staff-perf-employee-select"
                  className="text-[11px] font-semibold text-slate-500 hidden sm:inline"
                >
                  Employee:
                </label>
                <select
                  id="staff-perf-employee-select"
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 shadow-2xs focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 max-w-[210px]"
                >
                  <option value="">All Staff (Overall Team)</option>
                  {data.employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.role.replace('_', ' ')})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Custom Start Date & End Date Filters */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Date range filter"
            >
              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="staff-perf-start-date"
                  className="text-[11px] font-semibold text-slate-500"
                >
                  Start Date:
                </label>
                <input
                  id="staff-perf-start-date"
                  type="date"
                  value={startDate}
                  max={todayStr}
                  onChange={(e) => {
                    if (e.target.value) setStartDate(e.target.value);
                  }}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 shadow-2xs focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>

              <div className="flex items-center gap-1.5">
                <label
                  htmlFor="staff-perf-end-date"
                  className="text-[11px] font-semibold text-slate-500"
                >
                  End Date:
                </label>
                <input
                  id="staff-perf-end-date"
                  type="date"
                  value={endDate}
                  max={todayStr}
                  onChange={(e) => {
                    if (e.target.value) setEndDate(e.target.value);
                  }}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 shadow-2xs focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 space-y-4">
        {isInvalidRange ? (
          <div className="py-8 px-4 text-center rounded-xl border border-amber-200 bg-amber-50/60 space-y-1">
            <p className="text-xs font-semibold text-amber-800">
              Start Date cannot be after End Date. Please select a valid date range.
            </p>
          </div>
        ) : isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-500">
            <LoadingSpinner size="md" />
            <span>Loading staff lead creation analytics...</span>
          </div>
        ) : isError ? (
          <div className="py-8 px-4 text-center rounded-xl border border-rose-200 bg-rose-50/50 space-y-2.5">
            <p className="text-xs font-medium text-rose-700">
              {getErrorMessage(error)}
            </p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
              Retry
            </Button>
          </div>
        ) : !data ? null : (
          <>
            {/* Summary KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                  Overall ({rangeLabel})
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-xl font-bold text-slate-900">
                    {data.summary.totalOverallLeads}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    avg {data.summary.averagePerPeriod}/day
                  </span>
                </div>
              </div>

              {isEmployeeFiltered && data.selectedEmployee ? (
                <div className="rounded-xl border border-rose-200/90 bg-rose-50/50 px-3.5 py-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-600 block truncate">
                    {data.selectedEmployee.name}
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-xl font-bold text-rose-700">
                      {data.summary.totalSelectedEmployeeLeads ?? 0}
                    </span>
                    <span className="text-[11px] text-rose-600/80">
                      avg {data.summary.employeeAveragePerPeriod ?? 0}/day
                    </span>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                    Active Contributors
                  </span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-xl font-bold text-slate-900">
                      {data.summary.activeCreatorsCount}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      added leads in window
                    </span>
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                  {isEmployeeFiltered ? 'Employee Peak' : 'Team Peak'}
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  {data.summary.peakBucket ? (
                    <>
                      <span className="text-xl font-bold text-slate-900">
                        {data.summary.peakBucket.count}
                      </span>
                      <span className="text-[11px] text-slate-500 truncate">
                        on {data.summary.peakBucket.label}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm font-medium text-slate-400">No leads yet</span>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                  All-Time CRM Leads
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-xl font-bold text-slate-900">
                    {data.summary.allTimeOverallLeads}
                  </span>
                  {data.summary.allTimeUnattributedLeads > 0 && (
                    <span
                      className="text-[10px] text-slate-400 truncate"
                      title="Leads created prior to creator tracking"
                    >
                      ({data.summary.allTimeUnattributedLeads} legacy)
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Responsive Time-Series Chart */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <TrendingUp className="h-3.5 w-3.5 text-rose-600" />
                  <span>
                    Lead Creation Trend ({rangeLabel})
                  </span>
                </div>

                <div className="flex items-center gap-4 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span className="h-2.5 w-2.5 rounded-xs bg-indigo-500/85 inline-block" />
                    Overall Leads
                  </span>
                  {isEmployeeFiltered && data.selectedEmployee && (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-rose-700">
                      <span className="h-2.5 w-2.5 rounded-xs bg-rose-600 inline-block" />
                      {data.selectedEmployee.name}
                    </span>
                  )}
                </div>
              </div>

              {!hasAnySeriesData ? (
                <div className="h-44 flex flex-col items-center justify-center text-center bg-slate-50/60 rounded-lg border border-dashed border-slate-200">
                  <BarChart3 className="h-6 w-6 text-slate-300 mb-1.5" />
                  <p className="text-xs font-medium text-slate-500">
                    No leads recorded between {startDate} and {endDate}.
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Try adjusting Start Date / End Date or adding a new lead.
                  </p>
                </div>
              ) : (
                <div className="relative overflow-x-auto pb-1">
                  <div className="min-w-[520px] flex gap-2">
                    {/* Y-Axis Scale */}
                    <div
                      className="flex flex-col justify-between text-[10px] font-medium text-slate-400 pr-1 py-2 select-none shrink-0 text-right w-7"
                      style={{ height: `${chartHeight}px` }}
                    >
                      {yTicks.map((tick, idx) => (
                        <span key={idx}>{tick}</span>
                      ))}
                    </div>

                    {/* SVG Bar + Trend Chart */}
                    <div className="flex-1 relative">
                      <svg
                        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                        className="w-full overflow-visible"
                        style={{ height: `${chartHeight}px` }}
                        preserveAspectRatio="none"
                      >
                        {/* Horizontal Grid Lines */}
                        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                          const y = padTop + plotHeight * ratio;
                          return (
                            <line
                              key={idx}
                              x1={padX / 2}
                              x2={chartWidth - padX / 2}
                              y1={y}
                              y2={y}
                              stroke="#e2e8f0"
                              strokeDasharray={ratio === 1 ? undefined : '3 3'}
                              strokeWidth="1"
                            />
                          );
                        })}

                        {/* Bars */}
                        {series.map((point, idx) => {
                          const slotW = plotWidth / series.length;
                          const centerX = padX + slotW * idx + slotW / 2;
                          const overallH = Math.max(
                            point.overallCount > 0 ? 4 : 0,
                            (point.overallCount / maxChartValue) * plotHeight,
                          );
                          const employeeVal = point.employeeCount ?? 0;
                          const employeeH = Math.max(
                            employeeVal > 0 ? 4 : 0,
                            (employeeVal / maxChartValue) * plotHeight,
                          );
                          const barW = isEmployeeFiltered
                            ? Math.min(16, Math.max(8, slotW * 0.28))
                            : Math.min(26, Math.max(12, slotW * 0.48));
                          const isHovered = hoveredIndex === idx;

                          return (
                            <g
                              key={point.key}
                              onMouseEnter={() => setHoveredIndex(idx)}
                              onMouseLeave={() => setHoveredIndex(null)}
                              className="cursor-pointer"
                            >
                              {/* Hover highlight column */}
                              <rect
                                x={padX + slotW * idx}
                                y={padTop}
                                width={slotW}
                                height={plotHeight}
                                rx={6}
                                fill={isHovered ? '#f8fafc' : 'transparent'}
                              />

                              {/* Overall Bar */}
                              <rect
                                x={
                                  isEmployeeFiltered
                                    ? centerX - barW - 2
                                    : centerX - barW / 2
                                }
                                y={padTop + plotHeight - overallH}
                                width={barW}
                                height={overallH}
                                rx={3}
                                fill={
                                  isEmployeeFiltered
                                    ? isHovered
                                      ? '#4f46e5'
                                      : '#818cf8'
                                    : isHovered
                                      ? '#e11d48'
                                      : '#6366f1'
                                }
                                className="transition-all duration-150"
                              />

                              {/* Selected Employee Bar */}
                              {isEmployeeFiltered && (
                                <rect
                                  x={centerX + 2}
                                  y={padTop + plotHeight - employeeH}
                                  width={barW}
                                  height={employeeH}
                                  rx={3}
                                  fill={isHovered ? '#be123c' : '#e11d48'}
                                  className="transition-all duration-150"
                                />
                              )}
                            </g>
                          );
                        })}

                        {/* Smooth Trend Line Overlay */}
                        {!isEmployeeFiltered && overallCoords.length > 1 && (
                          <polyline
                            fill="none"
                            stroke="#4338ca"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={polylineString(overallCoords)}
                            className="pointer-events-none opacity-75"
                          />
                        )}
                        {isEmployeeFiltered && employeeCoords.length > 1 && (
                          <polyline
                            fill="none"
                            stroke="#be123c"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            points={polylineString(employeeCoords)}
                            className="pointer-events-none"
                          />
                        )}
                      </svg>

                      {/* X-Axis Labels */}
                      <div
                        className="grid gap-1 pt-1.5 text-center"
                        style={{
                          gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {series.map((pt, idx) => (
                          <button
                            key={pt.key}
                            type="button"
                            onMouseEnter={() => setHoveredIndex(idx)}
                            onMouseLeave={() => setHoveredIndex(null)}
                            className={`text-[10px] leading-tight truncate cursor-pointer ${
                              hoveredIndex === idx
                                ? 'font-bold text-slate-900'
                                : 'text-slate-500 font-medium'
                            }`}
                            title={pt.label}
                          >
                            {pt.label}
                          </button>
                        ))}
                      </div>

                      {/* Tooltip Readout Bar */}
                      {hoveredIndex !== null && series[hoveredIndex] && (
                        <div className="mt-2 inline-flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-900 px-3 py-1.5 text-[11px] text-white shadow-sm">
                          <span className="font-semibold text-slate-200">
                            {series[hoveredIndex].label}
                          </span>
                          <span>
                            Overall:{' '}
                            <strong className="text-indigo-300">
                              {series[hoveredIndex].overallCount}
                            </strong>
                          </span>
                          {isEmployeeFiltered && data.selectedEmployee && (
                            <span>
                              {data.selectedEmployee.name}:{' '}
                              <strong className="text-rose-300">
                                {series[hoveredIndex].employeeCount ?? 0}
                              </strong>
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Staff Breakdown Table */}
            <div className="rounded-xl border border-slate-200/80 overflow-hidden">
              <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-50/70 border-b border-slate-200/80">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Users className="h-3.5 w-3.5 text-rose-600" />
                  <span>Leads Added by Staff Member</span>
                </div>
                {data.canSelectEmployee && selectedEmployeeId && (
                  <button
                    type="button"
                    onClick={() => setSelectedEmployeeId('')}
                    className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                  >
                    Clear employee filter
                  </button>
                )}
              </div>

              {data.staffBreakdown.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No staff lead creation records found yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50/80 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-3.5">Staff Member</th>
                        <th className="py-2 px-3">Role</th>
                        <th className="py-2 px-3 text-center">
                          Added (Selected Range)
                        </th>
                        <th className="py-2 px-3 text-center">All-Time Created</th>
                        <th className="py-2 px-3 text-center">Converted</th>
                        <th className="py-2 px-3.5 text-right">Share</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {data.staffBreakdown.map((member) => {
                        const isSelected = selectedEmployeeId === member.userId;
                        return (
                          <tr
                            key={member.userId}
                            onClick={() => {
                              if (!data.canSelectEmployee) return;
                              setSelectedEmployeeId((prev) =>
                                prev === member.userId ? '' : member.userId,
                              );
                            }}
                            className={`transition-colors ${
                              data.canSelectEmployee ? 'cursor-pointer' : ''
                            } ${
                              isSelected
                                ? 'bg-rose-50/70'
                                : 'hover:bg-slate-50/80'
                            }`}
                          >
                            <td className="py-2.5 px-3.5">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold shrink-0 ${
                                    isSelected
                                      ? 'bg-rose-600 text-white'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {member.name.charAt(0).toUpperCase()}
                                </span>
                                <div className="min-w-0">
                                  <span className="font-semibold text-slate-900 flex items-center gap-1.5">
                                    {member.name}
                                    {isSelected && (
                                      <UserCheck className="h-3 w-3 text-rose-600 shrink-0" />
                                    )}
                                  </span>
                                  {member.email && (
                                    <span className="text-[10px] text-slate-400 block truncate max-w-[180px]">
                                      {member.email}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-3">
                              <Badge variant="purple" size="sm">
                                {member.role.replace('_', ' ')}
                              </Badge>
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <span className="font-bold text-slate-900">
                                {member.periodLeadsCount}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-center text-slate-600 font-medium">
                              {member.allTimeLeadsCount}
                            </td>
                            <td className="py-2.5 px-3 text-center font-semibold text-emerald-600">
                              {member.convertedCount}
                            </td>
                            <td className="py-2.5 px-3.5 text-right">
                              <div className="inline-flex items-center justify-end gap-2 min-w-[90px]">
                                <div className="w-12 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-rose-500"
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        totalInWindow > 0 ? member.sharePercent : 0,
                                      )}%`,
                                    }}
                                  />
                                </div>
                                <span className="font-semibold text-slate-700 tabular-nums w-9 text-right">
                                  {member.sharePercent}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
