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

  const { maxChartValue, yTicks } = useMemo(() => {
    let maxVal = 0;
    for (const point of series) {
      maxVal = Math.max(maxVal, point.overallCount, point.employeeCount ?? 0);
    }
    const step = Math.max(1, Math.ceil(maxVal / 4));
    const ceilMax = step * 4;
    return {
      maxChartValue: ceilMax,
      yTicks: [step * 4, step * 3, step * 2, step, 0],
    };
  }, [series]);

  const rangeLabel = `${startDate} to ${endDate}`;

  const isEmployeeFiltered = Boolean(data?.selectedEmployee);
  const totalInWindow = data?.summary.totalOverallLeads ?? 0;
  const hasAnySeriesData = series.some(
    (p) => p.overallCount > 0 || (p.employeeCount ?? 0) > 0,
  );

  // Unified SVG coordinates so Y-axis, horizontal grid lines, bars, trend nodes, and X-axis dates align cleanly
  const chartWidth = Math.max(series.length * 52 + 64, 680);
  const chartHeight = 230;
  const padLeft = 38;
  const padRight = 18;
  const padTop = 24;
  const padBottom = 30;
  const plotHeight = chartHeight - padTop - padBottom;
  const plotWidth = chartWidth - padLeft - padRight;

  const getPointCoords = (
    points: StaffPerformancePoint[],
    accessor: (p: StaffPerformancePoint) => number,
  ) => {
    if (points.length === 0) return [];
    const slotW = plotWidth / points.length;
    return points.map((pt, idx) => {
      const value = accessor(pt);
      const x = padLeft + slotW * idx + slotW / 2;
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

  const areaPathString = (coords: { x: number; y: number }[]) => {
    if (coords.length < 2) return '';
    const baseY = padTop + plotHeight;
    const first = coords[0];
    const last = coords[coords.length - 1];
    const lineSegs = coords.map((c) => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    return `M ${first.x.toFixed(1)} ${baseY.toFixed(1)} ${lineSegs} L ${last.x.toFixed(1)} ${baseY.toFixed(1)} Z`;
  };

  const xLabelStride = series.length > 14 ? Math.ceil(series.length / 10) : 1;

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
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <TrendingUp className="h-3.5 w-3.5 text-rose-600" />
                  <span>Lead Creation Trend ({rangeLabel})</span>
                  {hoveredIndex !== null && series[hoveredIndex] && (
                    <span className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-white shadow-xs">
                      <span className="text-slate-300">{series[hoveredIndex].label}:</span>
                      <strong className="text-indigo-300 tabular-nums">
                        {series[hoveredIndex].overallCount} overall
                      </strong>
                      {isEmployeeFiltered && data.selectedEmployee && (
                        <strong className="text-rose-300 tabular-nums">
                          / {series[hoveredIndex].employeeCount ?? 0} {data.selectedEmployee.name}
                        </strong>
                      )}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-4 text-[11px] text-slate-600">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <span className="h-2.5 w-2.5 rounded-xs bg-indigo-500 inline-block" />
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
                <div className="overflow-x-auto pb-1">
                  <svg
                    viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                    className="w-full min-w-[600px] h-[230px] select-none"
                  >
                    <defs>
                      <linearGradient id="staffPerfOverallArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6366f1" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#6366f1" stopOpacity="0.01" />
                      </linearGradient>
                      <linearGradient id="staffPerfEmpArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#e11d48" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#e11d48" stopOpacity="0.01" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Grid Lines + Aligned Y-Axis Labels */}
                    {yTicks.map((tick, idx) => {
                      const ratio = idx / (yTicks.length - 1);
                      const y = padTop + plotHeight * ratio;
                      const isBaseline = tick === 0;
                      return (
                        <g key={`ytick-${tick}-${idx}`}>
                          <line
                            x1={padLeft}
                            x2={chartWidth - padRight}
                            y1={y}
                            y2={y}
                            stroke={isBaseline ? '#cbd5e1' : '#e2e8f0'}
                            strokeDasharray={isBaseline ? undefined : '4 4'}
                            strokeWidth="1"
                          />
                          <text
                            x={padLeft - 8}
                            y={y + 3.5}
                            textAnchor="end"
                            fill="#64748b"
                            fontSize="10"
                            fontWeight="600"
                          >
                            {tick}
                          </text>
                        </g>
                      );
                    })}

                    {/* Subtle Area Under Active Trend */}
                    {!isEmployeeFiltered && overallCoords.length > 1 && (
                      <path d={areaPathString(overallCoords)} fill="url(#staffPerfOverallArea)" />
                    )}
                    {isEmployeeFiltered && employeeCoords.length > 1 && (
                      <path d={areaPathString(employeeCoords)} fill="url(#staffPerfEmpArea)" />
                    )}

                    {/* Bars + Aligned X-Axis Date Labels + Count Badges */}
                    {series.map((point, idx) => {
                      const slotW = plotWidth / series.length;
                      const centerX = padLeft + slotW * idx + slotW / 2;
                      const overallH =
                        point.overallCount > 0
                          ? Math.max(4, (point.overallCount / maxChartValue) * plotHeight)
                          : 0;
                      const employeeVal = point.employeeCount ?? 0;
                      const employeeH =
                        employeeVal > 0
                          ? Math.max(4, (employeeVal / maxChartValue) * plotHeight)
                          : 0;
                      const barW = isEmployeeFiltered
                        ? Math.min(16, Math.max(7, slotW * 0.28))
                        : Math.min(26, Math.max(10, slotW * 0.45));
                      const isHovered = hoveredIndex === idx;
                      const showXLabel =
                        idx === 0 ||
                        idx === series.length - 1 ||
                        idx % xLabelStride === 0 ||
                        isHovered;

                      return (
                        <g
                          key={point.key}
                          onMouseEnter={() => setHoveredIndex(idx)}
                          onMouseLeave={() => setHoveredIndex(null)}
                          className="cursor-pointer"
                        >
                          <rect
                            x={padLeft + slotW * idx}
                            y={padTop}
                            width={slotW}
                            height={plotHeight}
                            rx={6}
                            fill={isHovered ? '#f1f5f9' : 'transparent'}
                          />

                          {/* Overall Bar */}
                          {overallH > 0 && (
                            <rect
                              x={
                                isEmployeeFiltered
                                  ? centerX - barW - 2
                                  : centerX - barW / 2
                              }
                              y={padTop + plotHeight - overallH}
                              width={barW}
                              height={overallH}
                              rx={4}
                              fill={
                                isEmployeeFiltered
                                  ? isHovered
                                    ? '#4f46e5'
                                    : '#818cf8'
                                  : isHovered
                                    ? '#e11d48'
                                    : '#6366f1'
                              }
                            />
                          )}

                          {/* Value Label Above Bar (Overall mode) */}
                          {!isEmployeeFiltered && point.overallCount > 0 && (
                            <text
                              x={centerX}
                              y={padTop + plotHeight - overallH - 6}
                              textAnchor="middle"
                              fill={isHovered ? '#be123c' : '#4338ca'}
                              fontSize="10"
                              fontWeight="700"
                            >
                              {point.overallCount}
                            </text>
                          )}

                          {/* Selected Employee Bar */}
                          {isEmployeeFiltered && employeeH > 0 && (
                            <rect
                              x={centerX + 2}
                              y={padTop + plotHeight - employeeH}
                              width={barW}
                              height={employeeH}
                              rx={4}
                              fill={isHovered ? '#be123c' : '#e11d48'}
                            />
                          )}

                          {isEmployeeFiltered && employeeVal > 0 && (
                            <text
                              x={centerX + 2 + barW / 2}
                              y={padTop + plotHeight - employeeH - 6}
                              textAnchor="middle"
                              fill="#be123c"
                              fontSize="9.5"
                              fontWeight="700"
                            >
                              {employeeVal}
                            </text>
                          )}

                          {/* Exact Center X-Axis Label */}
                          {showXLabel && (
                            <text
                              x={centerX}
                              y={padTop + plotHeight + 17}
                              textAnchor="middle"
                              fill={isHovered ? '#0f172a' : '#64748b'}
                              fontSize="10"
                              fontWeight={isHovered ? '700' : '500'}
                            >
                              {point.label}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {/* Trend Line & Nodes */}
                    {!isEmployeeFiltered && overallCoords.length > 1 && (
                      <>
                        <polyline
                          fill="none"
                          stroke="#4338ca"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={polylineString(overallCoords)}
                          className="pointer-events-none"
                        />
                        {overallCoords.map((c, idx) => (
                          <circle
                            key={`dot-${c.point.key}`}
                            cx={c.x}
                            cy={c.y}
                            r={hoveredIndex === idx ? 4.5 : 3}
                            fill={hoveredIndex === idx ? '#e11d48' : '#ffffff'}
                            stroke={hoveredIndex === idx ? '#ffffff' : '#4338ca'}
                            strokeWidth="2"
                            className="pointer-events-none"
                          />
                        ))}
                      </>
                    )}
                    {isEmployeeFiltered && employeeCoords.length > 1 && (
                      <>
                        <polyline
                          fill="none"
                          stroke="#be123c"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={polylineString(employeeCoords)}
                          className="pointer-events-none"
                        />
                        {employeeCoords.map((c, idx) => (
                          <circle
                            key={`edot-${c.point.key}`}
                            cx={c.x}
                            cy={c.y}
                            r={hoveredIndex === idx ? 4.5 : 3}
                            fill={hoveredIndex === idx ? '#be123c' : '#ffffff'}
                            stroke={hoveredIndex === idx ? '#ffffff' : '#be123c'}
                            strokeWidth="2"
                            className="pointer-events-none"
                          />
                        ))}
                      </>
                    )}
                  </svg>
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
