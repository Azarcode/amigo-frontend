'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  FileText,
  Filter,
  GraduationCap,
  Handshake,
  Package,
  Phone,
  RefreshCw,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/components/providers/AuthProvider';
import { StaffPerformanceSection } from '@/features/leads/components/StaffPerformanceSection';
import { useAcademicYears, useEducationDashboard } from '../hooks/useEducation';
import { formatDate } from '@/lib/utils';
import { useBranchAccess } from '@/lib/constants/branches';

export function EducationDashboard() {
  const { user, hasFeature } = useAuth();
  const { isSuperAdmin: isBranchSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedCounsellor, setSelectedCounsellor] = useState('ALL');
  const [hoveredStage, setHoveredStage] = useState<string | null>(null);
  const { academicYears } = useAcademicYears(selectedYear !== 'ALL' ? [selectedYear] : undefined);

  const effectiveBranch =
    isBranchSuperAdmin || accessibleBranches.length > 1
      ? selectedBranch !== 'ALL'
        ? selectedBranch
        : undefined
      : defaultBranch;

  const { data, isLoading, refetch, isRefetching } = useEducationDashboard({
    branch: effectiveBranch,
    academicYear: selectedYear !== 'ALL' ? selectedYear : undefined,
    counsellorId: selectedCounsellor !== 'ALL' ? selectedCounsellor : undefined,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  const overview = data?.overview || {};
  const statusBreakdown = data?.statusBreakdown || {};
  const notifications = data?.notifications || [];
  const reminders = data?.reminders || [];
  const studentsPendingDocs = data?.studentsPendingDocs || [];
  const counsellors = data?.counsellorPerformance || [];

  const totalStatusCount =
    (statusBreakdown.NEW || 0) +
    (statusBreakdown.HOT || 0) +
    (statusBreakdown.WARM || 0) +
    (statusBreakdown.COLD || 0) +
    (statusBreakdown.CONVERTED || 0) +
    (statusBreakdown.LOST || 0);

  const totalActiveNotifications = notifications.length + reminders.length;

  return (
    <div className="space-y-4 pb-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-white p-4 sm:p-5 shadow-xs border border-slate-200/90">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold mb-2.5">
              <GraduationCap className="h-3.5 w-3.5 text-rose-600" />
              Education Consultancy Master Workspace
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Welcome back, {user?.name || 'Counsellor'}
            </h1>
            <p className="text-slate-600 text-sm mt-1 max-w-xl">
              Track student inquiries, college admissions, fee reconciliations, and academic milestones in real time.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isRefetching}
              className="bg-white hover:bg-slate-50 text-slate-700 border-slate-300 font-medium"
            >
              <RefreshCw className={`h-4 w-4 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Link href="/notifications">
              <Button size="sm" className="bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-xs relative">
                <Bell className="h-4 w-4 mr-1.5" />
                Notifications
                {totalActiveNotifications > 0 && (
                  <span className="ml-1.5 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-white text-rose-600">
                    {totalActiveNotifications}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="shadow-2xs border-slate-200">
        <CardContent className="p-3.5 sm:p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
              <Filter className="h-3.5 w-3.5 text-rose-600" />
              <span>Dashboard Filters</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1 sm:max-w-2xl">
              {/* Branch Filter */}
              {(isBranchSuperAdmin || accessibleBranches.length > 1) ? (
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="w-full py-1.5 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="ALL">All Branches</option>
                  {accessibleBranches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                  <Building2 className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                  <span className="truncate">{defaultBranch}</span>
                </div>
              )}

              {/* Academic Year Filter */}
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full py-1.5 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="ALL">All Academic Years</option>
                {academicYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              {/* Counsellor Filter */}
              <select
                value={selectedCounsellor}
                onChange={(e) => setSelectedCounsellor(e.target.value)}
                className="w-full py-1.5 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="ALL">All Counsellors</option>
                {counsellors.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {(selectedBranch !== 'ALL' || selectedYear !== 'ALL' || selectedCounsellor !== 'ALL') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedBranch('ALL');
                  setSelectedYear('ALL');
                  setSelectedCounsellor('ALL');
                }}
                className="text-xs text-rose-600 font-medium h-8 px-2"
              >
                Reset Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Primary KPI Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Total Enquiries */}
        <Link href="/leads">
          <Card className="hover:border-rose-300 transition-all cursor-pointer shadow-xs">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Enquiries
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <Sparkles className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900">
                {overview.totalEnquiries || 0}
              </div>
              <div className="flex flex-col gap-0.5 text-xs mt-1.5">
                <div className="flex items-center gap-1.5 text-rose-600 font-medium">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-rose-600" />
                  <span>{overview.enquiriesToday || 0} added today</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 text-[11px] pt-1 border-t border-slate-100 mt-1">
                  <span>Pending: <b className="text-slate-800">{overview.pendingEnquiries || 0}</b></span>
                  <span>Converted: <b className="text-emerald-600">{overview.convertedEnquiries || 0}</b></span>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* 2. Admissions */}
        <Link href="/students">
          <Card className="hover:border-rose-300 transition-all cursor-pointer shadow-xs">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Students & Admissions
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Award className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900">
                {overview.totalAdmissions || 0}
              </div>
              <div className="flex flex-col gap-0.5 text-xs mt-1.5">
                <div className="flex items-center gap-1.5 text-emerald-600 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{overview.admissionsConfirmed || 0} confirmed</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 text-[11px] pt-1 border-t border-slate-100 mt-1">
                  <span>Docs Pending: <b className="text-amber-600">{overview.pendingDocsCount || 0}</b></span>
                  {overview.cancelledAdmissions ? (
                    <span className="text-rose-600 font-medium">Cancelled: <b>{overview.cancelledAdmissions}</b></span>
                  ) : (
                    <span className="text-rose-600 font-semibold">View 360°</span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* 3. Follow-ups Today */}
        <Link href="/leads">
          <Card className="hover:border-rose-300 transition-all cursor-pointer shadow-xs">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Today&apos;s Follow-ups
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Clock className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900">
                {overview.followUpsToday || 0}
              </div>
              <div className="flex flex-col gap-0.5 text-xs mt-1.5">
                <div className="flex items-center gap-1.5 text-amber-600 font-medium">
                  <span>Scheduled for today</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 text-[11px] pt-1 border-t border-slate-100 mt-1">
                  <span>Overdue: <b className="text-rose-600 font-bold">{overview.overdueFollowUps || 0}</b></span>
                  <span className="text-rose-600 font-semibold">Action &rarr;</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* 4. Referrals */}
        <Link href="/referrals">
          <Card className="hover:border-rose-300 transition-all cursor-pointer shadow-xs">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Referrals
                </span>
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Handshake className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900">
                {overview.activeAgentsCount || 0}
              </div>
              <div className="flex flex-col gap-0.5 text-xs mt-1.5">
                <div className="flex items-center gap-1.5 text-indigo-600 font-medium">
                  <span>Enquiry-linked referrals</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 text-[11px] pt-1 border-t border-slate-100 mt-1">
                  <span>Lead attribution</span>
                  <span className="text-rose-600 font-semibold">View &rarr;</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Live Action Center & Compact Enquiry Pipeline Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Pending Follow-ups & Reminders */}
        <Card className="lg:col-span-8 shadow-xs flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-600" />
              <CardTitle className="text-sm font-bold text-slate-900">
                Action Required: Follow-up Reminders
              </CardTitle>
            </div>
            <Link href="/leads">
              <span className="text-xs font-semibold text-rose-600 hover:underline">
                View All Leads
              </span>
            </Link>
          </CardHeader>
          <CardContent className="pt-3 flex-1 flex flex-col justify-center">
            {reminders.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                <CheckCircle2 className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                No overdue or today follow-up reminders pending!
              </div>
            ) : (
              <div className="space-y-2.5">
                {reminders.map((rem: any) => (
                  <div
                    key={rem.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:border-rose-200 transition-colors flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 truncate">
                          {rem.studentName}
                        </span>
                        <Badge
                          variant={rem.leadStatus === 'HOT' ? 'danger' : 'warning'}
                          className="text-[10px]"
                        >
                          {rem.leadStatus}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3 text-slate-400" />
                          {rem.phoneNumber}
                        </span>
                        {rem.courseDemanded && (
                          <span>&bull; {rem.courseDemanded}</span>
                        )}
                        {rem.calledBy && (
                          <span>&bull; Assigned: {rem.calledBy.name}</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[11px] font-bold text-rose-600 block">
                        {rem.nextFollowUp ? formatDate(rem.nextFollowUp) : 'Today'}
                      </span>
                      <Link href={`/leads`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-[10px] text-rose-600 hover:bg-rose-50 mt-1 font-semibold"
                        >
                          Follow-up &rarr;
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: Compact Enquiry Pipeline Circle/Donut Chart */}
        {(() => {
          const pipelineStages = [
            {
              key: 'NEW',
              label: 'New',
              count: statusBreakdown.NEW || 0,
              color: '#3b82f6',
              dotCls: 'bg-blue-500',
              textCls: 'text-blue-700',
              pillCls: 'border-blue-100 bg-blue-50/40 hover:border-blue-300',
            },
            {
              key: 'HOT',
              label: 'Hot',
              count: statusBreakdown.HOT || 0,
              color: '#f43f5e',
              dotCls: 'bg-rose-500',
              textCls: 'text-rose-700',
              pillCls: 'border-rose-100 bg-rose-50/40 hover:border-rose-300',
            },
            {
              key: 'WARM',
              label: 'Warm',
              count: statusBreakdown.WARM || 0,
              color: '#f59e0b',
              dotCls: 'bg-amber-500',
              textCls: 'text-amber-700',
              pillCls: 'border-amber-100 bg-amber-50/40 hover:border-amber-300',
            },
            {
              key: 'COLD',
              label: 'Cold',
              count: statusBreakdown.COLD || 0,
              color: '#94a3b8',
              dotCls: 'bg-slate-400',
              textCls: 'text-slate-600',
              pillCls: 'border-slate-200 bg-slate-50/70 hover:border-slate-300',
            },
            {
              key: 'CONVERTED',
              label: 'Converted',
              count: statusBreakdown.CONVERTED || 0,
              color: '#10b981',
              dotCls: 'bg-emerald-500',
              textCls: 'text-emerald-700',
              pillCls: 'border-emerald-100 bg-emerald-50/40 hover:border-emerald-300',
            },
            {
              key: 'LOST',
              label: 'Lost',
              count: statusBreakdown.LOST || 0,
              color: '#881337',
              dotCls: 'bg-rose-900',
              textCls: 'text-rose-900',
              pillCls: 'border-slate-200 bg-slate-100/60 hover:border-slate-300',
            },
          ];

          const cx = 64;
          const cy = 64;
          const outerR = 54;
          const innerR = 35;

          const polarToCartesian = (angleDeg: number, r: number) => {
            const rad = ((angleDeg - 90) * Math.PI) / 180;
            return {
              x: cx + r * Math.cos(rad),
              y: cy + r * Math.sin(rad),
            };
          };

          const describeDonutSlice = (startAngle: number, endAngle: number, rOut: number, rIn: number) => {
            const largeArc = endAngle - startAngle > 180 ? 1 : 0;
            const p1 = polarToCartesian(startAngle, rOut);
            const p2 = polarToCartesian(endAngle, rOut);
            const p3 = polarToCartesian(endAngle, rIn);
            const p4 = polarToCartesian(startAngle, rIn);
            return [
              `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
              `A ${rOut} ${rOut} 0 ${largeArc} 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
              `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
              `A ${rIn} ${rIn} 0 ${largeArc} 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
              'Z',
            ].join(' ');
          };

          const nonZeroStages = pipelineStages.filter((s) => s.count > 0);
          const sliceGapDeg = nonZeroStages.length > 1 ? 2.2 : 0;
          const totalGapDeg = nonZeroStages.length * sliceGapDeg;
          const usableDeg = Math.max(0, 360 - totalGapDeg);

          let cursorAngle = 0;
          const arcSlices =
            totalStatusCount > 0
              ? nonZeroStages.map((stage) => {
                  const rawSweep = (stage.count / totalStatusCount) * usableDeg;
                  const startAngle = cursorAngle + sliceGapDeg / 2;
                  const endAngle = startAngle + Math.max(rawSweep, 1.5);
                  cursorAngle += rawSweep + sliceGapDeg;
                  return {
                    ...stage,
                    startAngle,
                    endAngle,
                    pct: Math.round((stage.count / totalStatusCount) * 100),
                  };
                })
              : [];

          const activeStage = hoveredStage
            ? pipelineStages.find((s) => s.key === hoveredStage) || null
            : null;
          const activeStagePct =
            activeStage && totalStatusCount > 0
              ? Math.round((activeStage.count / totalStatusCount) * 100)
              : 0;

          return (
            <Card className="lg:col-span-4 shadow-xs flex flex-col">
              <CardHeader className="pb-2.5 flex flex-row items-center justify-between border-b border-slate-100">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-rose-600" />
                  <CardTitle className="text-sm font-bold text-slate-900">
                    Enquiry Pipeline
                  </CardTitle>
                </div>
                <span className="text-[11px] text-slate-500 font-medium">
                  Total: <b className="text-slate-900">{totalStatusCount}</b>
                </span>
              </CardHeader>
              <CardContent className="pt-3.5 pb-3.5 flex-1 flex flex-col items-center justify-between gap-3">
                <div className="relative h-32 w-32 shrink-0">
                  <svg viewBox="0 0 128 128" className="h-full w-full">
                    {totalStatusCount === 0 ? (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={(outerR + innerR) / 2}
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth={outerR - innerR}
                      />
                    ) : arcSlices.length === 1 ? (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={(outerR + innerR) / 2}
                        fill="none"
                        stroke={arcSlices[0].color}
                        strokeWidth={outerR - innerR}
                        onMouseEnter={() => setHoveredStage(arcSlices[0].key)}
                        onMouseLeave={() => setHoveredStage(null)}
                        className="cursor-pointer transition-opacity duration-150"
                      >
                        <title>
                          {arcSlices[0].label}: {arcSlices[0].count} (100%)
                        </title>
                      </circle>
                    ) : (
                      arcSlices.map((slice) => {
                        const isHovered = hoveredStage === slice.key;
                        const isDimmed = hoveredStage !== null && !isHovered;
                        return (
                          <path
                            key={slice.key}
                            d={describeDonutSlice(
                              slice.startAngle,
                              slice.endAngle,
                              isHovered ? outerR + 3 : outerR,
                              innerR,
                            )}
                            fill={slice.color}
                            opacity={isDimmed ? 0.35 : 1}
                            onMouseEnter={() => setHoveredStage(slice.key)}
                            onMouseLeave={() => setHoveredStage(null)}
                            className="cursor-pointer transition-all duration-150"
                          >
                            <title>
                              {slice.label}: {slice.count} ({slice.pct}%)
                            </title>
                          </path>
                        );
                      })
                    )}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-2 text-center">
                    <span className="text-xl font-black text-slate-900 leading-none tabular-nums">
                      {activeStage ? activeStage.count : totalStatusCount}
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-500 mt-1 truncate max-w-[74px]">
                      {activeStage ? `${activeStage.label} (${activeStagePct}%)` : 'Leads'}
                    </span>
                  </div>
                </div>

                {/* Stacked Proportional Distribution Bar */}
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden flex">
                  {totalStatusCount > 0 &&
                    nonZeroStages.map((stage) => (
                      <div
                        key={`bar-${stage.key}`}
                        style={{
                          width: `${(stage.count / totalStatusCount) * 100}%`,
                          backgroundColor: stage.color,
                        }}
                        className={`h-full transition-opacity duration-150 ${
                          hoveredStage && hoveredStage !== stage.key ? 'opacity-30' : 'opacity-100'
                        }`}
                        title={`${stage.label}: ${stage.count}`}
                      />
                    ))}
                </div>

                <div className="grid grid-cols-2 gap-1.5 w-full">
                  {pipelineStages.map((stage) => {
                    const pct =
                      totalStatusCount > 0
                        ? Math.round((stage.count / totalStatusCount) * 100)
                        : 0;
                    const isHovered = hoveredStage === stage.key;
                    return (
                      <Link
                        key={stage.key}
                        href={`/leads?leadStatus=${stage.key}`}
                        onMouseEnter={() => setHoveredStage(stage.key)}
                        onMouseLeave={() => setHoveredStage(null)}
                        className={`flex items-center justify-between gap-1.5 rounded-lg border px-2 py-1.5 transition-all ${stage.pillCls} ${
                          isHovered ? 'ring-1 ring-slate-300 shadow-2xs' : ''
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`h-2 w-2 rounded-full shrink-0 ${stage.dotCls}`} />
                          <span className={`text-[11px] font-bold truncate ${stage.textCls}`}>
                            {stage.label}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-slate-800 shrink-0 tabular-nums">
                          {stage.count}
                          <span className="text-[10px] font-normal text-slate-400 ml-0.5">
                            ({pct}%)
                          </span>
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })()}
      </div>

      {/* Milestones & Document Verification */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Upcoming Entrance & Milestone Alerts */}
        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-rose-600" />
              <CardTitle className="text-sm font-bold text-slate-900">
                Entrance & Academic Milestones
              </CardTitle>
            </div>
            <Link href="/notifications">
              <span className="text-xs font-semibold text-rose-600 hover:underline">
                Manage Alerts
              </span>
            </Link>
          </CardHeader>
          <CardContent className="pt-3">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No upcoming notifications scheduled.
              </div>
            ) : (
              <div className="space-y-2.5">
                {notifications.slice(0, 3).map((n: any) => (
                  <div
                    key={n.id}
                    className="p-2.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:border-slate-200 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-0.5">
                      <Badge variant="purple" className="text-[10px]">
                        {n.category.replace('_', ' ')}
                      </Badge>
                      <span className="text-[11px] font-semibold text-rose-600">
                        {formatDate(n.eventDate)}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                      {n.title}
                    </h4>
                    {n.description && (
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                        {n.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pending Documents Verification */}
        <Card className="shadow-xs">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-amber-600" />
              <CardTitle className="text-sm font-bold text-slate-900">
                Document Verification Pipeline
              </CardTitle>
            </div>
            <Link href="/documents">
              <span className="text-xs font-semibold text-rose-600 hover:underline">
                Documents Hub
              </span>
            </Link>
          </CardHeader>
          <CardContent className="pt-3">
            {studentsPendingDocs.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">
                No pending document verification requests.
              </div>
            ) : (
              <div className="space-y-2">
                {studentsPendingDocs.map((std: any) => (
                  <div
                    key={std.id}
                    className="p-2 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between text-xs"
                  >
                    {hasFeature('students') ? (
                      <div>
                        <Link
                          href={`/students/${std.id}`}
                          className="font-bold text-slate-900 hover:text-rose-600"
                        >
                          {std.name}
                        </Link>
                        <span className="text-[11px] text-slate-500 block">
                          {std.courseSelected || 'Course unselected'} &bull; ID: {std.studentId}
                        </span>
                      </div>
                    ) : (
                      <div>
                        <span className="font-bold text-slate-900">{std.name}</span>
                        <span className="text-[11px] text-slate-500 block">
                          {std.courseSelected || 'Course unselected'} &bull; ID: {std.studentId}
                        </span>
                      </div>
                    )}
                    {hasFeature('students') && (
                      <Link href={`/students/${std.id}`}>
                        <Button variant="outline" size="sm" className="h-6 px-2 text-[10px] font-semibold">
                          Verify Docs
                        </Button>
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Staff Lead Creation Performance Analytics */}
      {hasFeature('staff_performance') && (
        <StaffPerformanceSection sector="EDUCATION" branch={effectiveBranch} />
      )}

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {hasFeature('students') && (
          <Link href="/students">
            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
              <GraduationCap className="h-6 w-6 text-rose-600 mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-slate-800">Students 360°</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Admissions & Profiles</span>
            </div>
          </Link>
        )}

        {hasFeature('fees') && (
          <Link href="/fees/structures">
            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
              <FileSpreadsheet className="h-6 w-6 text-amber-600 mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-slate-800">College Fee Structure</span>
              <span className="text-[10px] text-slate-400 mt-0.5">College Database</span>
            </div>
          </Link>
        )}

        {hasFeature('document_tracking') && (
          <Link href="/document-tracking">
            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
              <Package className="h-6 w-6 text-indigo-600 mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-slate-800">Document Tracking</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Dispatch Records</span>
            </div>
          </Link>
        )}

        {hasFeature('office_reception') && (
          <Link href="/visitors">
            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
              <Building2 className="h-6 w-6 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-slate-800">Visitors</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Office Reception</span>
            </div>
          </Link>
        )}

        {hasFeature('hr') && (
          <Link href="/hr">
            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
              <Users className="h-6 w-6 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-slate-800">HR & Payroll</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Staff Attendance</span>
            </div>
          </Link>
        )}

        {hasFeature('reports') && (
          <Link href="/reports">
            <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
              <BarChart3 className="h-6 w-6 text-purple-600 mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-slate-800">Analytics</span>
              <span className="text-[10px] text-slate-400 mt-0.5">Audits & Reports</span>
            </div>
          </Link>
        )}
      </div>
    </div>
  );
}
