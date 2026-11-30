'use client';

import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Building,
  DollarSign,
  FileSpreadsheet,
  Filter,
  GraduationCap,
  PieChart,
  Printer,
  Receipt,
  RefreshCw,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/components/providers/AuthProvider';
import { useEducationReports } from '@/features/education/hooks/useEducation';
import { PaymentParty } from '@/features/students/types/student.types';
import {
  PAYMENT_PARTY_LABELS,
  PAYMENT_PARTY_OPTIONS,
  normalizePaymentParty,
} from '@/features/students/utils/paymentDirection';
import { useBranchAccess } from '@/lib/constants/branches';

export default function ReportsAndAnalyticsPage() {
  const { isPrivileged, canAccessAmigoFees, canAccessCollegeFees } = useAuth();
  const { isSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();

  const [selectedBranch, setSelectedBranch] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedPaymentFrom, setSelectedPaymentFrom] = useState<'ALL' | PaymentParty>('ALL');
  const [selectedPaymentTo, setSelectedPaymentTo] = useState<'ALL' | PaymentParty>('ALL');
  const [dateRangePreset, setDateRangePreset] = useState<'30D' | '90D' | '6M' | '1Y' | 'ALL'>('6M');

  // Compute date boundaries based on preset
  const dateFilters = useMemo(() => {
    if (dateRangePreset === 'ALL') return {};
    const now = new Date();
    const startDate = new Date();
    if (dateRangePreset === '30D') {
      startDate.setDate(now.getDate() - 30);
    } else if (dateRangePreset === '90D') {
      startDate.setDate(now.getDate() - 90);
    } else if (dateRangePreset === '6M') {
      startDate.setMonth(now.getMonth() - 6);
    } else if (dateRangePreset === '1Y') {
      startDate.setFullYear(now.getFullYear() - 1);
    }
    return {
      startDate: startDate.toISOString(),
      endDate: now.toISOString(),
    };
  }, [dateRangePreset]);

  const effectiveBranch =
    isSuperAdmin || accessibleBranches.length > 1
      ? selectedBranch !== 'ALL'
        ? selectedBranch
        : undefined
      : defaultBranch;

  const { data: reports, isLoading, refetch, isRefetching } = useEducationReports({
    branch: effectiveBranch,
    academicYear: selectedYear !== 'ALL' ? selectedYear : undefined,
    paymentFrom: selectedPaymentFrom !== 'ALL' ? selectedPaymentFrom : undefined,
    paymentTo: selectedPaymentTo !== 'ALL' ? selectedPaymentTo : undefined,
    startDate: dateFilters.startDate,
    endDate: dateFilters.endDate,
  });

  const handleExportCSV = () => {
    if (!reports) return;

    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'AMIGOS EDUCATION CONSULTANCY CRM - ANALYTICS DOSSIER\n';
    csvContent += `Generated At,${new Date().toISOString()}\n`;
    csvContent += `Branch Filter,${selectedBranch}\n`;
    csvContent += `Academic Year Filter,${selectedYear}\n\n`;

    // 1. Monthly Trends
    csvContent += '1. MONTHLY ENQUIRIES & ADMISSIONS TIMELINE\n';
    csvContent += 'Month,Enquiries,Converted,Admissions,Confirmed Admissions,AMIGO Fees Collected,College Fees Collected\n';
    (reports.monthlyTrends || []).forEach((t: any) => {
      csvContent += `"${t.label}",${t.enquiries},${t.converted},${t.admissions},${t.confirmed},${t.amigoCollected},${t.collegeCollected}\n`;
    });
    csvContent += '\n';

    // 2. Enquiries by Status
    csvContent += '2. ENQUIRIES STATUS BREAKDOWN\nStatus,Count\n';
    (reports.enquiries?.byStatus || []).forEach((item: any) => {
      csvContent += `"${item.leadStatus}",${item._count?.id || 0}\n`;
    });
    csvContent += '\n';

    // 3. Course Comparison
    csvContent += '3. COURSE DEMAND VS ADMISSIONS\nCourse,Enquiries Demanded,Admissions,Conversion Rate (%)\n';
    (reports.courseComparison || []).forEach((c: any) => {
      csvContent += `"${c.course}",${c.enquiries},${c.admissions},${c.conversionRate}%\n`;
    });
    csvContent += '\n';

    // 4. Counsellor Performance
    csvContent += '4. COUNSELLOR PERFORMANCE\nName,Role,Total Enquiries,Converted,Students Assigned,Conversion Rate (%)\n';
    (reports.counsellorPerformance || []).forEach((c: any) => {
      csvContent += `"${c.name}","${c.role}",${c.enquiries},${c.converted},${c.admissionsCount},${c.conversionRate}%\n`;
    });
    csvContent += '\n';

    // 5. AMIGO Fees Summary
    if (reports.amigoFeeSummary) {
      csvContent += '5. AMIGO SERVICE FEES SUMMARY\n';
      csvContent += `Total Expected,₹${reports.amigoFeeSummary.totalExpected}\n`;
      csvContent += `Total Collected,₹${reports.amigoFeeSummary.totalCollected}\n`;
      csvContent += `Total Outstanding,₹${reports.amigoFeeSummary.totalPending}\n\n`;
    }

    // 6. College Fees Summary
    if (reports.collegeFeeSummary) {
      csvContent += '6. COLLEGE INSTITUTIONAL FEES SUMMARY\n';
      csvContent += `Total Expected,₹${reports.collegeFeeSummary.totalExpected}\n`;
      csvContent += `Total Remitted,₹${reports.collegeFeeSummary.totalCollected}\n`;
      csvContent += `Pending Remittance,₹${reports.collegeFeeSummary.totalPending}\n\n`;
    }

    // 7. Student Discounts Summary
    if (reports.discountSummary) {
      csvContent += '7. STUDENT FEE & DISCOUNT AUDIT SUMMARY\n';
      csvContent += `Discounted Students,${reports.discountSummary.discountedStudentsCount}\n`;
      csvContent += `Original Course Fees Total,₹${reports.discountSummary.totalOriginalFee}\n`;
      csvContent += `Total Discounts Granted,₹${reports.discountSummary.totalDiscountGranted}\n`;
      csvContent += `Final Payable Total,₹${reports.discountSummary.totalPayableFee}\n\n`;
    }

    // 8. Student Payment Direction Breakdown
    if (reports.paymentDirectionSummary) {
      csvContent += '8. STUDENT PAYMENT DIRECTION SUMMARY\n';
      csvContent += `From,To,Transactions,Total Amount\n`;
      (reports.paymentDirectionSummary.breakdown || []).forEach((b: any) => {
        const fromLabel = PAYMENT_PARTY_LABELS[normalizePaymentParty(b.paymentFrom, 'STUDENT')];
        const toLabel = PAYMENT_PARTY_LABELS[normalizePaymentParty(b.paymentTo, 'AMIGO')];
        csvContent += `"${fromLabel}","${toLabel}",${b.count},₹${b.totalAmount}\n`;
      });
      csvContent += '\n';
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `amigos_analytics_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalExpenses = (reports?.expenses || []).reduce(
    (sum: number, e: any) => sum + (e._sum?.amount || 0),
    0,
  );
  const totalAmigoCollected = reports?.amigoFeeSummary?.totalCollected || 0;
  const netOperatingProfit = totalAmigoCollected - totalExpenses;

  // Compute Max Values for Relative Chart Scaling
  const monthlyTrends = reports?.monthlyTrends || [];
  const maxMonthlyEnquiries = Math.max(1, ...monthlyTrends.map((t: any) => t.enquiries));
  const maxMonthlyAdmissions = Math.max(1, ...monthlyTrends.map((t: any) => Math.max(t.admissions, t.enquiries)));
  const maxMonthlyFee = Math.max(
    1,
    ...monthlyTrends.map((t: any) => Math.max(t.amigoCollected || 0, t.collegeCollected || 0)),
  );

  const statusList = reports?.enquiries?.byStatus || [];
  const totalStatusCount = statusList.reduce((acc: number, item: any) => acc + (item._count?.id || 0), 0);

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-rose-600" />
            Executive Reports & Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time business trends, admissions funnels, standalone fee statements, and counsellor benchmarks.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="text-xs h-9"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="text-xs h-9 text-slate-700 font-medium"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 mr-1.5 text-emerald-600" />
            Export CSV
          </Button>
          <Button
            size="sm"
            onClick={() => window.print()}
            className="bg-rose-600 hover:bg-rose-700 text-white text-xs h-9 shadow-xs font-semibold cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 mr-1.5" />
            Print / Save PDF
          </Button>
        </div>
      </div>

      {/* Filter Control Bar */}
      <Card className="no-print shadow-2xs border-slate-200">
        <CardContent className="p-3.5 sm:p-4">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider">
              <Filter className="h-4 w-4 text-rose-600" />
              <span>Analytics Filters</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 flex-1">
              {/* Branch Selector */}
              <div>
                {(isSuperAdmin || accessibleBranches.length > 1) ? (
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
                  <div className="w-full py-1.5 px-3 text-xs rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-700 truncate">
                    {defaultBranch}
                  </div>
                )}
              </div>

              {/* Academic Year Selector */}
              <div>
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
              </div>

              {/* Payment From Filter */}
              <div>
                <select
                  aria-label="Filter Payment From"
                  value={selectedPaymentFrom}
                  onChange={(e) => setSelectedPaymentFrom(e.target.value as 'ALL' | PaymentParty)}
                  className="w-full py-1.5 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="ALL">Payment From: All</option>
                  {PAYMENT_PARTY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      From: {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Payment To Filter */}
              <div>
                <select
                  aria-label="Filter Payment To"
                  value={selectedPaymentTo}
                  onChange={(e) => setSelectedPaymentTo(e.target.value as 'ALL' | PaymentParty)}
                  className="w-full py-1.5 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="ALL">Payment To: All</option>
                  {PAYMENT_PARTY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      To: {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Presets */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {(['30D', '90D', '6M', '1Y', 'ALL'] as const).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDateRangePreset(preset)}
                    className={`flex-1 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                      dateRangePreset === preset
                        ? 'bg-white text-rose-600 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {(selectedBranch !== 'ALL' ||
              selectedYear !== 'ALL' ||
              selectedPaymentFrom !== 'ALL' ||
              selectedPaymentTo !== 'ALL' ||
              dateRangePreset !== '6M') && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedBranch('ALL');
                  setSelectedYear('ALL');
                  setSelectedPaymentFrom('ALL');
                  setSelectedPaymentTo('ALL');
                  setDateRangePreset('6M');
                }}
                className="text-xs text-rose-600 font-semibold h-8 px-2"
              >
                Reset
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="py-24 text-center">
          <LoadingSpinner />
        </div>
      ) : !reports ? (
        <Card className="p-12 text-center text-slate-400 text-sm">
          Unable to generate reports. Please retry.
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Printable Report Title Banner */}
          <div className="print-only border-b-2 border-slate-900 pb-3 mb-4">
            <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">
              Amigos Education Consultancy — Executive Analytics Dossier
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Generated on {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
          </div>

          {/* Section 1: Top Financial & P&L Cards */}
          {(canAccessAmigoFees || isPrivileged) && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <Card className="border border-emerald-200/90 bg-emerald-50/20 shadow-2xs">
                <CardHeader className="pb-1">
                  <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider flex items-center justify-between">
                    <span>AMIGO Revenue (Collected)</span>
                    <Wallet className="h-4 w-4 text-emerald-600" />
                  </span>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-950 font-mono">
                    ₹{totalAmigoCollected.toLocaleString('en-IN')}
                  </div>
                  <p className="text-[11px] text-emerald-700 mt-1">
                    Pending Collection: ₹{(reports.amigoFeeSummary?.totalPending || 0).toLocaleString('en-IN')}
                  </p>
                </CardContent>
              </Card>

              <Card className="border border-rose-200/90 bg-rose-50/20 shadow-2xs">
                <CardHeader className="pb-1">
                  <span className="text-[11px] font-bold text-rose-800 uppercase tracking-wider flex items-center justify-between">
                    <span>Total Operating Expenses</span>
                    <Receipt className="h-4 w-4 text-rose-600" />
                  </span>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl sm:text-3xl font-black text-rose-950 font-mono">
                    ₹{totalExpenses.toLocaleString('en-IN')}
                  </div>
                  <p className="text-[11px] text-rose-700 mt-1">
                    {reports.expenses?.length || 0} cost heads recorded in period
                  </p>
                </CardContent>
              </Card>

              <Card className="border border-indigo-200/90 bg-indigo-50/20 shadow-2xs">
                <CardHeader className="pb-1">
                  <span className="text-[11px] font-bold text-indigo-800 uppercase tracking-wider flex items-center justify-between">
                    <span>Net Consultancy Margin (P&L)</span>
                    <TrendingUp className="h-4 w-4 text-indigo-600" />
                  </span>
                </CardHeader>
                <CardContent>
                  <div
                    className={`text-2xl sm:text-3xl font-black font-mono ${
                      netOperatingProfit >= 0 ? 'text-indigo-950' : 'text-rose-700'
                    }`}
                  >
                    ₹{netOperatingProfit.toLocaleString('en-IN')}
                  </div>
                  <p className="text-[11px] text-indigo-700 mt-1">
                    {netOperatingProfit >= 0 ? 'Net Operating Surplus' : 'Net Operating Deficit'}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Section 2: Charts Row 1 - Enquiries Over Time & Status Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Enquiries Over Time (Monthly Trend) */}
            <Card className="shadow-xs">
              <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-rose-600" />
                  <CardTitle className="text-sm font-bold text-slate-900">
                    Enquiries Over Time
                  </CardTitle>
                </div>
                <Badge variant="purple" className="text-[10px]">Monthly Volume</Badge>
              </CardHeader>
              <CardContent className="pt-4">
                {monthlyTrends.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    No timeline data recorded.
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="h-44 flex items-end justify-between gap-2 pt-6 pb-2 border-b border-slate-200">
                      {monthlyTrends.map((t: any) => {
                        const heightPct = Math.max(8, Math.round((t.enquiries / maxMonthlyEnquiries) * 100));
                        return (
                          <div key={t.month} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                            <span className="text-[10px] font-bold text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity">
                              {t.enquiries}
                            </span>
                            <div
                              style={{ height: `${heightPct}%` }}
                              className="w-full max-w-[36px] bg-rose-500 rounded-t-lg hover:bg-rose-600 transition-all cursor-pointer relative"
                              title={`${t.label}: ${t.enquiries} enquiries (${t.converted} converted)`}
                            />
                            <span className="text-[10px] font-semibold text-slate-500 truncate max-w-[48px] text-center">
                              {t.label.split(' ')[0]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Baseline: 0</span>
                      <span>Peak: {maxMonthlyEnquiries} inquiries/mo</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Chart 2: Enquiry Status Distribution */}
            <Card className="shadow-xs">
              <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <PieChart className="h-4 w-4 text-rose-600" />
                  <CardTitle className="text-sm font-bold text-slate-900">
                    Enquiry Status Distribution
                  </CardTitle>
                </div>
                <span className="text-xs text-slate-500 font-semibold">
                  Total: {totalStatusCount}
                </span>
              </CardHeader>
              <CardContent className="pt-4">
                {statusList.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    No status distribution data available.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Visual Progress Distribution Stack */}
                    <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                      {statusList.map((item: any) => {
                        const count = item._count?.id || 0;
                        const pct = totalStatusCount > 0 ? (count / totalStatusCount) * 100 : 0;
                        const colorMap: Record<string, string> = {
                          HOT: 'bg-rose-500',
                          WARM: 'bg-amber-500',
                          NEW: 'bg-blue-500',
                          COLD: 'bg-slate-400',
                          CONVERTED: 'bg-emerald-500',
                          LOST: 'bg-slate-700',
                        };
                        const bg = colorMap[item.leadStatus] || 'bg-rose-300';
                        return (
                          <div
                            key={item.leadStatus}
                            style={{ width: `${pct}%` }}
                            className={`${bg} h-full transition-all`}
                            title={`${item.leadStatus}: ${count} (${Math.round(pct)}%)`}
                          />
                        );
                      })}
                    </div>

                    {/* Status rows */}
                    <div className="grid grid-cols-2 gap-2 text-xs pt-2">
                      {statusList.map((item: any) => {
                        const count = item._count?.id || 0;
                        const pct = totalStatusCount > 0 ? Math.round((count / totalStatusCount) * 100) : 0;
                        return (
                          <div
                            key={item.leadStatus}
                            className="p-2 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between"
                          >
                            <span className="font-semibold text-slate-700">
                              {item.leadStatus}
                            </span>
                            <div className="flex items-center gap-1.5 font-mono">
                              <span className="font-bold text-slate-900">{count}</span>
                              <span className="text-[10px] text-slate-500">({pct}%)</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Section 3: Charts Row 2 - Admissions / Conversion Trends & Fee Collections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 3: Admissions & Conversion Trajectory */}
            <Card className="shadow-xs">
              <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-emerald-600" />
                  <CardTitle className="text-sm font-bold text-slate-900">
                    Admissions & Conversion Trajectory
                  </CardTitle>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="flex items-center gap-1 text-rose-600">
                    <span className="h-2 w-2 rounded-full bg-rose-500" /> Enquiries
                  </span>
                  <span className="flex items-center gap-1 text-emerald-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> Admissions
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {monthlyTrends.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    No conversion trend data recorded.
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="h-48 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-slate-200">
                      {monthlyTrends.map((t: any) => {
                        const enqHeight = Math.max(6, Math.round((t.enquiries / maxMonthlyAdmissions) * 100));
                        const admHeight = Math.max(6, Math.round((t.admissions / maxMonthlyAdmissions) * 100));
                        return (
                          <div key={t.month} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                            <div className="flex items-end gap-1 w-full justify-center h-full">
                              <div
                                style={{ height: `${enqHeight}%` }}
                                className="w-1/2 max-w-[14px] bg-rose-400 hover:bg-rose-500 rounded-t transition-all"
                                title={`Enquiries: ${t.enquiries}`}
                              />
                              <div
                                style={{ height: `${admHeight}%` }}
                                className="w-1/2 max-w-[14px] bg-emerald-500 hover:bg-emerald-600 rounded-t transition-all"
                                title={`Admissions: ${t.admissions}`}
                              />
                            </div>
                            <span className="text-[10px] font-semibold text-slate-500 truncate max-w-[48px] text-center">
                              {t.label.split(' ')[0]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Baseline: 0</span>
                      <span>Peak Month: {maxMonthlyAdmissions} candidates</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Chart 4: Fee Collection Trends (AMIGO vs College) */}
            <Card className="shadow-xs">
              <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-emerald-600" />
                  <CardTitle className="text-sm font-bold text-slate-900">
                    Fee Collection Trends (Monthly)
                  </CardTitle>
                </div>
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="flex items-center gap-1 text-emerald-700">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> AMIGO
                  </span>
                  <span className="flex items-center gap-1 text-indigo-700">
                    <span className="h-2 w-2 rounded-full bg-indigo-500" /> College
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {monthlyTrends.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    No fee payment collections recorded in this period.
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="h-48 flex items-end justify-between gap-3 pt-6 pb-2 border-b border-slate-200">
                      {monthlyTrends.map((t: any) => {
                        const amigoH = Math.max(4, Math.round((t.amigoCollected / maxMonthlyFee) * 100));
                        const collegeH = Math.max(4, Math.round((t.collegeCollected / maxMonthlyFee) * 100));
                        return (
                          <div key={t.month} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                            <div className="flex items-end gap-1 w-full justify-center h-full">
                              <div
                                style={{ height: `${amigoH}%` }}
                                className="w-1/2 max-w-[14px] bg-emerald-500 hover:bg-emerald-600 rounded-t transition-all"
                                title={`AMIGO: ₹${t.amigoCollected.toLocaleString('en-IN')}`}
                              />
                              <div
                                style={{ height: `${collegeH}%` }}
                                className="w-1/2 max-w-[14px] bg-indigo-500 hover:bg-indigo-600 rounded-t transition-all"
                                title={`College: ₹${t.collegeCollected.toLocaleString('en-IN')}`}
                              />
                            </div>
                            <span className="text-[10px] font-semibold text-slate-500 truncate max-w-[48px] text-center">
                              {t.label.split(' ')[0]}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Baseline: ₹0</span>
                      <span>Peak Collections: ₹{maxMonthlyFee.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Section 4: Chart 5 - Pending Fees Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* AMIGO Fee Balances */}
            {canAccessAmigoFees && reports.amigoFeeSummary && (
              <Card className="border border-slate-200/90 shadow-2xs">
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-emerald-600" />
                    <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      AMIGO Consultancy Fees Breakdown
                    </CardTitle>
                  </div>
                  <Badge variant="success" size="sm">Internal Revenue</Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                    <div>
                      <div className="text-[10px] uppercase font-semibold text-slate-500">Invoiced</div>
                      <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                        ₹{Number(reports.amigoFeeSummary.totalExpected || 0).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-semibold text-emerald-700">Collected</div>
                      <div className="text-sm font-bold font-mono text-emerald-700 mt-0.5">
                        ₹{Number(reports.amigoFeeSummary.totalCollected || 0).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-semibold text-rose-700">Outstanding</div>
                      <div className="text-sm font-bold font-mono text-rose-700 mt-0.5">
                        ₹{Number(reports.amigoFeeSummary.totalPending || 0).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  {/* Relative Recovery Bar */}
                  {reports.amigoFeeSummary.totalExpected > 0 && (
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                        <span>Recovery Rate</span>
                        <span className="font-bold text-emerald-700">
                          {Math.round((reports.amigoFeeSummary.totalCollected / reports.amigoFeeSummary.totalExpected) * 100)}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          style={{
                            width: `${Math.min(
                              100,
                              (reports.amigoFeeSummary.totalCollected / reports.amigoFeeSummary.totalExpected) * 100,
                            )}%`,
                          }}
                          className="h-full bg-emerald-500 rounded-full"
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* College Institutional Fee Balances */}
            {canAccessCollegeFees && reports.collegeFeeSummary && (
              <Card className="border border-slate-200/90 shadow-2xs">
                <CardHeader className="pb-2 flex flex-row items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-indigo-600" />
                    <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      College Institutional Fees Breakdown
                    </CardTitle>
                  </div>
                  <Badge variant="info" size="sm">Pass-through Institutional</Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100 text-center">
                    <div>
                      <div className="text-[10px] uppercase font-semibold text-slate-500">Invoiced</div>
                      <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                        ₹{Number(reports.collegeFeeSummary.totalExpected || 0).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-semibold text-indigo-700">Remitted</div>
                      <div className="text-sm font-bold font-mono text-indigo-700 mt-0.5">
                        ₹{Number(reports.collegeFeeSummary.totalCollected || 0).toLocaleString('en-IN')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-semibold text-amber-700">Pending Remit</div>
                      <div className="text-sm font-bold font-mono text-amber-700 mt-0.5">
                        ₹{Number(reports.collegeFeeSummary.totalPending || 0).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>

                  {/* Relative Remittance Bar */}
                  {reports.collegeFeeSummary.totalExpected > 0 && (
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                        <span>Remittance Rate</span>
                        <span className="font-bold text-indigo-700">
                          {Math.round((reports.collegeFeeSummary.totalCollected / reports.collegeFeeSummary.totalExpected) * 100)}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          style={{
                            width: `${Math.min(
                              100,
                              (reports.collegeFeeSummary.totalCollected / reports.collegeFeeSummary.totalExpected) * 100,
                            )}%`,
                          }}
                          className="h-full bg-indigo-500 rounded-full"
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Student Fee & Discount Financial Audit Summary */}
          {reports.discountSummary && (
            <Card className="border border-slate-200/90 shadow-2xs">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-rose-600" />
                  <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Student Fee &amp; Super Admin Discount Summary
                  </CardTitle>
                </div>
                <Badge variant="purple" size="sm">
                  {reports.discountSummary.discountedStudentsCount || 0} Discounted Admissions
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-center">
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-slate-500">Original Fees</div>
                    <div className="text-sm font-bold font-mono text-slate-900 mt-0.5">
                      ₹{Number(reports.discountSummary.totalOriginalFee || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-amber-700">Discounts Granted</div>
                    <div className="text-sm font-bold font-mono text-amber-700 mt-0.5">
                      - ₹{Number(reports.discountSummary.totalDiscountGranted || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-indigo-700">Final Payable</div>
                    <div className="text-sm font-bold font-mono text-indigo-700 mt-0.5">
                      ₹{Number(reports.discountSummary.totalPayableFee || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-emerald-700">Collected</div>
                    <div className="text-sm font-bold font-mono text-emerald-700 mt-0.5">
                      ₹{Number(reports.discountSummary.totalFeeCollected || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Student Payment Direction Summary */}
          {reports.paymentDirectionSummary && (
            <Card className="border border-slate-200/90 shadow-2xs">
              <CardHeader className="pb-2 flex flex-row items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-emerald-600" />
                  <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Student Payment Direction &amp; Category Summary
                  </CardTitle>
                </div>
                <Badge variant="info" size="sm">
                  {reports.paymentDirectionSummary.totalCount || 0} Transactions • ₹
                  {Number(reports.paymentDirectionSummary.totalAmount || 0).toLocaleString('en-IN')}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-center">
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-sky-700">From Student</div>
                    <div className="text-sm font-bold font-mono text-sky-800 mt-0.5">
                      ₹{Number(reports.paymentDirectionSummary.receivedFromStudent || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-emerald-700">AMIGO Collections</div>
                    <div className="text-sm font-bold font-mono text-emerald-800 mt-0.5">
                      ₹{Number(reports.paymentDirectionSummary.amigoCollections || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-indigo-700">College Payments</div>
                    <div className="text-sm font-bold font-mono text-indigo-800 mt-0.5">
                      ₹{Number(reports.paymentDirectionSummary.paidToCollege || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold text-amber-700">Paid to Agents</div>
                    <div className="text-sm font-bold font-mono text-amber-800 mt-0.5">
                      ₹{Number(reports.paymentDirectionSummary.paidToAgent || 0).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {(reports.paymentDirectionSummary.breakdown || []).length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {reports.paymentDirectionSummary.breakdown.map((item: any) => {
                      const fromLabel =
                        PAYMENT_PARTY_LABELS[normalizePaymentParty(item.paymentFrom, 'STUDENT')];
                      const toLabel =
                        PAYMENT_PARTY_LABELS[normalizePaymentParty(item.paymentTo, 'AMIGO')];
                      return (
                        <div
                          key={`${item.paymentFrom}-${item.paymentTo}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <span className="font-semibold text-slate-800">
                            {fromLabel} → {toLabel}
                          </span>
                          <span className="font-mono font-bold text-emerald-700">
                            ₹{Number(item.totalAmount || 0).toLocaleString('en-IN')}
                          </span>
                          <span className="text-[10px] text-slate-400">({item.count})</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Section 5: Chart 6 - Course-wise Demand & Confirmed Admissions */}
          <Card className="shadow-xs">
            <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-rose-600" />
                <CardTitle className="text-sm font-bold text-slate-900">
                  Course-wise Enquiries & Admissions Demand
                </CardTitle>
              </div>
              <span className="text-xs text-slate-500">
                Comparative Conversion Rate
              </span>
            </CardHeader>
            <CardContent className="pt-3">
              {(!reports.courseComparison || reports.courseComparison.length === 0) ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No course demand metrics available.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Course Name</th>
                        <th className="py-2.5 px-3 text-center">Enquiries Demanded</th>
                        <th className="py-2.5 px-3 text-center">Confirmed Admissions</th>
                        <th className="py-2.5 px-3">Visual Demand Stack</th>
                        <th className="py-2.5 px-3 text-right">Conversion Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reports.courseComparison.map((c: any) => {
                        const total = c.enquiries + c.admissions;
                        return (
                          <tr key={c.course} className="hover:bg-slate-50/70">
                            <td className="py-3 px-3 font-bold text-slate-800">
                              {c.course}
                            </td>
                            <td className="py-3 px-3 text-center font-semibold text-rose-600 font-mono">
                              {c.enquiries}
                            </td>
                            <td className="py-3 px-3 text-center font-semibold text-emerald-600 font-mono">
                              {c.admissions}
                            </td>
                            <td className="py-3 px-3 w-48">
                              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex">
                                <div
                                  style={{ width: `${total > 0 ? (c.enquiries / total) * 100 : 0}%` }}
                                  className="bg-rose-400 h-full"
                                  title={`Enquiries: ${c.enquiries}`}
                                />
                                <div
                                  style={{ width: `${total > 0 ? (c.admissions / total) * 100 : 0}%` }}
                                  className="bg-emerald-500 h-full"
                                  title={`Admissions: ${c.admissions}`}
                                />
                              </div>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700">
                                {c.conversionRate}%
                              </span>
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

          {/* Section 6: Chart 7 - Counsellor Performance Benchmarks */}
          <Card className="shadow-xs">
            <CardHeader className="pb-3 border-b border-slate-100 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-rose-600" />
                <CardTitle className="text-sm font-bold text-slate-900">
                  Counsellor Performance Benchmarks
                </CardTitle>
              </div>
              <Badge variant="purple" className="text-[10px]">Staff Accountability</Badge>
            </CardHeader>
            <CardContent className="pt-3">
              {(!reports.counsellorPerformance || reports.counsellorPerformance.length === 0) ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  No counsellor activity recorded in this date range.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Counsellor</th>
                        <th className="py-2.5 px-3">Role</th>
                        <th className="py-2.5 px-3 text-center">Assigned Enquiries</th>
                        <th className="py-2.5 px-3 text-center">Converted</th>
                        <th className="py-2.5 px-3 text-center">Admissions Handled</th>
                        <th className="py-2.5 px-3 text-right">Conversion Ratio</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reports.counsellorPerformance.map((c: any) => (
                        <tr key={c.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-3 font-semibold text-slate-900">
                            {c.name}
                          </td>
                          <td className="py-3 px-3 text-slate-500">
                            <Badge variant="purple" className="text-[10px]">{c.role}</Badge>
                          </td>
                          <td className="py-3 px-3 text-center text-slate-700 font-mono font-medium">
                            {c.enquiries}
                          </td>
                          <td className="py-3 px-3 text-center text-emerald-600 font-mono font-bold">
                            {c.converted}
                          </td>
                          <td className="py-3 px-3 text-center text-slate-600 font-mono">
                            {c.admissionsCount}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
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
        </div>
      )}
    </div>
  );
}
