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
import { useEducationDashboard } from '../hooks/useEducation';
import { formatDate } from '@/lib/utils';
import { useBranchAccess } from '@/lib/constants/branches';

export function EducationDashboard() {
  const { user, canAccessAmigoFees, canAccessCollegeFees } = useAuth();
  const { isSuperAdmin: isBranchSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();
  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedCounsellor, setSelectedCounsellor] = useState('ALL');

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
  const fees = data?.fees || {};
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
                <option value="2026-2027">2026-2027</option>
                <option value="2025-2026">2025-2026</option>
                <option value="2024-2025">2024-2025</option>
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

        {/* 4. Active Agents */}
        <Link href="/agents">
          <Card className="hover:border-rose-300 transition-all cursor-pointer shadow-xs">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Agent Partners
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
                  <span>Active referral network</span>
                </div>
                <div className="flex items-center justify-between text-slate-500 text-[11px] pt-1 border-t border-slate-100 mt-1">
                  <span>Network reach</span>
                  <span className="text-rose-600 font-semibold">Manage &rarr;</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Enquiry Conversion Funnel & Status Breakdown */}
      <Card className="shadow-2xs">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-rose-600" />
            <CardTitle className="text-sm font-bold text-slate-900">
              Enquiry Pipeline Status Breakdown
            </CardTitle>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Total Pipeline: <b className="text-slate-900">{totalStatusCount}</b>
          </span>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Progress Distribution Bar */}
          <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden flex">
            {totalStatusCount > 0 ? (
              <>
                <div
                  style={{ width: `${((statusBreakdown.HOT || 0) / totalStatusCount) * 100}%` }}
                  className="bg-rose-500 h-full"
                  title={`HOT: ${statusBreakdown.HOT || 0}`}
                />
                <div
                  style={{ width: `${((statusBreakdown.WARM || 0) / totalStatusCount) * 100}%` }}
                  className="bg-amber-500 h-full"
                  title={`WARM: ${statusBreakdown.WARM || 0}`}
                />
                <div
                  style={{ width: `${((statusBreakdown.NEW || 0) / totalStatusCount) * 100}%` }}
                  className="bg-blue-500 h-full"
                  title={`NEW: ${statusBreakdown.NEW || 0}`}
                />
                <div
                  style={{ width: `${((statusBreakdown.COLD || 0) / totalStatusCount) * 100}%` }}
                  className="bg-slate-400 h-full"
                  title={`COLD: ${statusBreakdown.COLD || 0}`}
                />
                <div
                  style={{ width: `${((statusBreakdown.CONVERTED || 0) / totalStatusCount) * 100}%` }}
                  className="bg-emerald-500 h-full"
                  title={`CONVERTED: ${statusBreakdown.CONVERTED || 0}`}
                />
                <div
                  style={{ width: `${((statusBreakdown.LOST || 0) / totalStatusCount) * 100}%` }}
                  className="bg-rose-900 h-full"
                  title={`LOST: ${statusBreakdown.LOST || 0}`}
                />
              </>
            ) : (
              <div className="w-full bg-slate-200 h-full" />
            )}
          </div>

          {/* Status Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs">
            <div className="p-2 rounded-xl bg-blue-50 border border-blue-100">
              <span className="text-[10px] uppercase font-bold text-blue-600 block">New</span>
              <span className="text-base font-black text-blue-900">{statusBreakdown.NEW || 0}</span>
            </div>
            <div className="p-2 rounded-xl bg-rose-50 border border-rose-100">
              <span className="text-[10px] uppercase font-bold text-rose-600 block">Hot</span>
              <span className="text-base font-black text-rose-900">{statusBreakdown.HOT || 0}</span>
            </div>
            <div className="p-2 rounded-xl bg-amber-50 border border-amber-100">
              <span className="text-[10px] uppercase font-bold text-amber-600 block">Warm</span>
              <span className="text-base font-black text-amber-900">{statusBreakdown.WARM || 0}</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-600 block">Cold</span>
              <span className="text-base font-black text-slate-900">{statusBreakdown.COLD || 0}</span>
            </div>
            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-100">
              <span className="text-[10px] uppercase font-bold text-emerald-600 block">Converted</span>
              <span className="text-base font-black text-emerald-900">{statusBreakdown.CONVERTED || 0}</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-100 border border-slate-200">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Lost</span>
              <span className="text-base font-black text-slate-700">{statusBreakdown.LOST || 0}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* STRICTLY SEPARATE FEE SECTIONS */}
      {(canAccessAmigoFees || canAccessCollegeFees) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Section A: AMIGO Fee Management */}
          {canAccessAmigoFees ? (
            <Card className="border-rose-200/90 shadow-sm bg-gradient-to-b from-white to-rose-50/20">
              <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-rose-100">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                    <Wallet className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-900">
                      AMIGO Consultancy Fees
                    </CardTitle>
                    <p className="text-[11px] text-slate-500">
                      Direct agency & admission service revenue
                    </p>
                  </div>
                </div>
                <Link href="/fees/amigo">
                  <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold text-rose-600 hover:bg-rose-100/60">
                    Manage <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase block">
                      Total Fee
                    </span>
                    <span className="text-base font-extrabold text-slate-900 mt-1 block">
                      ₹{Number(fees.amigo?.totalFee || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 shadow-2xs">
                    <span className="text-[10px] font-semibold text-emerald-700 uppercase block">
                      Collected
                    </span>
                    <span className="text-base font-extrabold text-emerald-700 mt-1 block">
                      ₹{Number(fees.amigo?.paidAmount || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="p-3 bg-rose-50/60 rounded-xl border border-rose-200 shadow-2xs">
                    <span className="text-[10px] font-semibold text-rose-700 uppercase block">
                      Balance Due
                    </span>
                    <span className="text-base font-extrabold text-rose-700 mt-1 block">
                      ₹{Number(fees.amigo?.pendingAmount || 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-slate-200 bg-slate-50/50 flex flex-col justify-center items-center p-6 text-center">
              <Wallet className="h-8 w-8 text-slate-300 mb-2" />
              <span className="text-xs font-bold text-slate-500">AMIGO Fee Section Restricted</span>
              <span className="text-[11px] text-slate-400 mt-0.5">Contact Super Admin to request permission</span>
            </Card>
          )}

          {/* Section B: College Fee Management */}
          {canAccessCollegeFees ? (
            <Card className="border-indigo-200/90 shadow-sm bg-gradient-to-b from-white to-indigo-50/20">
              <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-indigo-100">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-900">
                      College Institutional Fees
                    </CardTitle>
                    <p className="text-[11px] text-slate-500">
                      Pass-through fees collected for academic institutions
                    </p>
                  </div>
                </div>
                <Link href="/fees/college">
                  <Button variant="ghost" size="sm" className="h-8 text-xs font-semibold text-indigo-600 hover:bg-indigo-100/60">
                    Manage <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
                    <span className="text-[10px] font-semibold text-slate-500 uppercase block">
                      Total Fee
                    </span>
                    <span className="text-base font-extrabold text-slate-900 mt-1 block">
                      ₹{Number(fees.college?.totalFee || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-200 shadow-2xs">
                    <span className="text-[10px] font-semibold text-indigo-700 uppercase block">
                      Remitted
                    </span>
                    <span className="text-base font-extrabold text-indigo-700 mt-1 block">
                      ₹{Number(fees.college?.paidAmount || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 shadow-2xs">
                    <span className="text-[10px] font-semibold text-amber-700 uppercase block">
                      Pending Remit
                    </span>
                    <span className="text-base font-extrabold text-amber-700 mt-1 block">
                      ₹{Number(fees.college?.pendingAmount || 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-slate-200 bg-slate-50/50 flex flex-col justify-center items-center p-6 text-center">
              <Building2 className="h-8 w-8 text-slate-300 mb-2" />
              <span className="text-xs font-bold text-slate-500">College Fee Section Restricted</span>
              <span className="text-[11px] text-slate-400 mt-0.5">Contact Super Admin to request permission</span>
            </Card>
          )}
        </div>
      )}

      {/* Notifications & Live Action Center */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Follow-ups & Reminders */}
        <Card className="shadow-xs">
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
          <CardContent className="pt-3">
            {reminders.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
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

        {/* Milestones, Entrance Exams & Pending Documents */}
        <div className="space-y-5">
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
                      <Link href={`/students/${std.id}`}>
                        <Button variant="outline" size="sm" className="h-6 px-2 text-[10px] font-semibold">
                          Verify Docs
                        </Button>
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Staff Lead Creation Performance Analytics */}
      <StaffPerformanceSection sector="EDUCATION" branch={effectiveBranch} />

      {/* Counsellor Performance Overview */}
      <Card className="shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-rose-600" />
            <CardTitle className="text-base font-bold text-slate-900">
              Counsellor Performance Overview
            </CardTitle>
          </div>
          <Link href="/leads">
            <span className="text-xs font-semibold text-rose-600 hover:underline">
              View All Leads
            </span>
          </Link>
        </CardHeader>
        <CardContent>
          {counsellors.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No counsellor activities recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Counsellor Name</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3 text-center">Enquiries</th>
                    <th className="py-2.5 px-3 text-center">Converted</th>
                    <th className="py-2.5 px-3 text-center">Students Assigned</th>
                    <th className="py-2.5 px-3 text-right">Conversion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {counsellors.map((c: any) => (
                    <tr key={c.id} className="hover:bg-slate-50/80">
                      <td className="py-3 px-3 font-semibold text-slate-800">
                        {c.name}
                      </td>
                      <td className="py-3 px-3 text-slate-500">
                        <Badge variant="purple" className="text-[10px]">{c.role}</Badge>
                      </td>
                      <td className="py-3 px-3 text-center text-slate-600 font-medium">
                        {c.totalEnquiries}
                      </td>
                      <td className="py-3 px-3 text-center font-semibold text-emerald-600">
                        {c.converted}
                      </td>
                      <td className="py-3 px-3 text-center text-slate-600">
                        {c.studentsCount}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700">
                          {c.conversionRate}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Link href="/students">
          <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
            <GraduationCap className="h-6 w-6 text-rose-600 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-slate-800">Students 360°</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Admissions & Profiles</span>
          </div>
        </Link>

        <Link href="/fees/structures">
          <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
            <FileSpreadsheet className="h-6 w-6 text-amber-600 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-slate-800">Fee Structure</span>
            <span className="text-[10px] text-slate-400 mt-0.5">College Database</span>
          </div>
        </Link>

        <Link href="/couriers">
          <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
            <Package className="h-6 w-6 text-indigo-600 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-slate-800">Couriers</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Dispatch Records</span>
          </div>
        </Link>

        <Link href="/visitors">
          <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
            <Building2 className="h-6 w-6 text-emerald-600 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-slate-800">Visitors</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Office Reception</span>
          </div>
        </Link>

        <Link href="/hr">
          <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
            <Users className="h-6 w-6 text-blue-600 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-slate-800">HR & Payroll</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Staff Attendance</span>
          </div>
        </Link>

        <Link href="/reports">
          <div className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-slate-200 hover:border-rose-300 hover:shadow-xs transition-all text-center group cursor-pointer">
            <BarChart3 className="h-6 w-6 text-purple-600 mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-slate-800">Analytics</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Audits & Reports</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
