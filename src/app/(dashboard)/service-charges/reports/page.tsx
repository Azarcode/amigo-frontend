'use client';

import React, { useMemo, useState } from 'react';
import {
  Download,
  Printer,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Modal } from '@/components/common/Modal';
import { Skeleton } from '@/components/common/Skeleton';
import { useColleges, useCourses } from '@/features/education/hooks/useEducation';
import {
  ScErrorState,
  ScRefreshingBadge,
  ScReportsSkeleton,
} from '@/features/service-charges/components/ServiceChargeSkeletons';
import {
  StudentServiceChargeSection,
  type ServiceChargeStudentTarget,
} from '@/features/service-charges/components/StudentServiceChargeSection';
import {
  useScReports,
  useSelectableScAgents,
} from '@/features/service-charges/hooks/useServiceCharges';
import { useStudent } from '@/features/students/hooks/useStudents';
import { getErrorMessage } from '@/lib/api/errors';
import { useBranchAccess } from '@/lib/constants/branches';
import { exportToCsv } from '@/lib/utils';

type ReportFocus = 'ALL' | 'R1' | 'R2' | 'R3' | 'R4' | 'R5' | 'R6';

export default function ScReportsPage() {
  const { accessibleBranches } = useBranchAccess();
  const { data: collegesData, isLoading: isLoadingColleges } = useColleges({ limit: 500 });
  const { data: coursesList = [], isLoading: isLoadingCourses } = useCourses();
  const { data: agents = [], isLoading: isLoadingAgents } = useSelectableScAgents();

  const colleges = useMemo(() => collegesData?.data || [], [collegesData?.data]);

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [branch, setBranch] = useState('');
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [agentId, setAgentId] = useState('');
  const [admissionType, setAdmissionType] = useState<'ALL' | 'DIRECT' | 'AGENT'>('ALL');
  const [search, setSearch] = useState('');
  const [reportFocus, setReportFocus] = useState<ReportFocus>('ALL');
  const [isManageScOpen, setIsManageScOpen] = useState(false);
  const [managedStudentSummary, setManagedStudentSummary] =
    useState<ServiceChargeStudentTarget | null>(null);

  const { data: managedStudentDetail } = useStudent(managedStudentSummary?.id || '', {
    enabled: isManageScOpen && Boolean(managedStudentSummary?.id),
  });

  const activeManagedStudent: ServiceChargeStudentTarget | null = useMemo(() => {
    if (!managedStudentSummary) return null;
    if (managedStudentDetail && managedStudentDetail.id === managedStudentSummary.id) {
      return managedStudentDetail;
    }
    return managedStudentSummary;
  }, [managedStudentSummary, managedStudentDetail]);

  const openManageStudentSc = (studentTarget: ServiceChargeStudentTarget) => {
    setManagedStudentSummary(studentTarget);
    setIsManageScOpen(true);
  };

  const queryParams = useMemo(
    () => ({
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      branch: branch || undefined,
      college: college || undefined,
      course: course || undefined,
      agentId: agentId || undefined,
      admissionType,
      search: search.trim() || undefined,
    }),
    [startDate, endDate, branch, college, course, agentId, admissionType, search],
  );

  const {
    data: reports,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useScReports(queryParams);

  const courseOptions = useMemo(() => {
    const names = new Set<string>();
    for (const c of coursesList) {
      if (c.name) names.add(c.name);
    }
    return Array.from(names).sort();
  }, [coursesList]);

  const resetFilters = () => {
    setStartDate('');
    setEndDate('');
    setBranch('');
    setCollege('');
    setCourse('');
    setAgentId('');
    setAdmissionType('ALL');
    setSearch('');
  };

  const handleExport = (target: ReportFocus) => {
    if (!reports) return;
    const dateStamp = new Date().toISOString().slice(0, 10);

    if (target === 'R1') {
      exportToCsv(
        `Amigo_College_SC_Report_${dateStamp}`,
        reports.report1CollegeSc.map((r) => ({
          'College Name': r.collegeName,
          'Course Name': r.courseName,
          'Total Students': r.totalStudents,
          'Total SC Offered': r.totalScOffered,
          'Total SC Collected': r.totalScCollected,
          'Total SC Balance': r.totalScBalance,
        })),
      );
      return;
    }

    if (target === 'R2') {
      exportToCsv(
        `Amigo_Agent_SC_Report_${dateStamp}`,
        reports.report2AgentSc.map((r) => ({
          'Agent Name': r.agentName,
          'Total Students': r.totalStudents,
          'Total Agent SC Offered': r.totalAgentScOffered,
          'Total Agent SC Paid': r.totalAgentScPaid,
          'Total Agent SC Balance': r.totalAgentScBalance,
        })),
      );
      return;
    }

    if (target === 'R3') {
      exportToCsv(`Amigo_AMIGO_SC_Report_${dateStamp}`, [
        {
          'Total College SC Offered': reports.report3AmigoSc.totalCollegeScOffered,
          'Total Agent SC Offered': reports.report3AmigoSc.totalAgentScOffered,
          'Total Expected AMIGO SC': reports.report3AmigoSc.totalExpectedAmigoSc,
          'Total Actual AMIGO SC Collected': reports.report3AmigoSc.totalActualAmigoScCollected,
          'Total AMIGO SC Pending': reports.report3AmigoSc.totalAmigoScPending,
          'Total Admissions': reports.report3AmigoSc.totalAdmissions,
        },
      ]);
      return;
    }

    if (target === 'R5') {
      exportToCsv(
        `Amigo_Direct_Admission_SC_Report_${dateStamp}`,
        reports.report5DirectAdmissions.map((r) => ({
          'Student Name': r.studentName,
          'Student ID': r.studentId,
          Branch: r.branch,
          College: r.collegeName,
          Course: r.courseName,
          'College SC Offered': r.collegeScOffered,
          'College SC Collected': r.collegeScCollected,
          'College SC Balance': r.collegeScBalance,
          'AMIGO SC Expected': r.amigoSc,
          'Actual AMIGO SC Collected': r.actualAmigoScCollected,
          'AMIGO SC Pending': r.amigoScPending,
        })),
      );
      return;
    }

    if (target === 'R6') {
      exportToCsv(
        `Amigo_Agent_Admission_SC_Report_${dateStamp}`,
        reports.report6AgentAdmissions.map((r) => ({
          'Student Name': r.studentName,
          'Student ID': r.studentId,
          Branch: r.branch,
          'Agent Name': r.agentName,
          College: r.collegeName,
          Course: r.courseName,
          'College SC Offered': r.collegeScOffered,
          'Agent SC Offered': r.agentScOffered,
          'Agent SC Paid': r.agentScPaid,
          'Agent SC Balance': r.agentScBalance,
          'AMIGO SC Expected': r.amigoSc,
          'Actual AMIGO SC Collected': r.actualAmigoScCollected,
          'AMIGO SC Pending': r.amigoScPending,
        })),
      );
      return;
    }

    // Default ('ALL' or 'R4'): Student-Wise comprehensive SC export
    exportToCsv(
      `Amigo_SC_Master_Report_${dateStamp}`,
      reports.report4StudentWise.map((r) => ({
        'Student Name': r.studentName,
        'Student ID': r.studentId,
        Branch: r.branch,
        'Admission Type': r.admissionType,
        Agent: r.agentName,
        College: r.collegeName,
        Course: r.courseName,
        'College SC Offered': r.collegeScOffered,
        'College SC Collected': r.collegeScCollected,
        'College SC Balance': r.collegeScBalance,
        'Agent SC Offered': r.agentScOffered,
        'Agent SC Paid': r.agentScPaid,
        'Agent SC Balance': r.agentScBalance,
        'Expected AMIGO SC': r.expectedAmigoSc,
        'Actual AMIGO SC Collected': r.actualAmigoScCollected,
        'AMIGO SC Pending': r.amigoScPending,
      })),
    );
  };

  const showSection = (code: Exclude<ReportFocus, 'ALL'>) =>
    reportFocus === 'ALL' || reportFocus === code;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Service Charge Reports
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Comprehensive College SC, Agent SC, AMIGO margin, and student-level Service Charge analytics.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isFetching && !isLoading && <ScRefreshingBadge label="Updating reports..." />}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleExport(reportFocus)}
            disabled={!reports}
            className="h-9 text-xs font-semibold cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 mr-1.5 text-emerald-600" />
            Export Excel (CSV)
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            disabled={!reports}
            className="h-9 text-xs font-semibold cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 mr-1.5 text-slate-600" />
            Print Report
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="shadow-xs no-print">
        <CardContent className="p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                From Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                To Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Branch
              </label>
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="">All Branches</option>
                {accessibleBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Admission Type
              </label>
              <select
                value={admissionType}
                onChange={(e) => setAdmissionType(e.target.value as 'ALL' | 'DIRECT' | 'AGENT')}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="ALL">All Types</option>
                <option value="DIRECT">Direct Admission</option>
                <option value="AGENT">Agent Admission</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                College
              </label>
              {isLoadingColleges ? (
                <Skeleton className="h-9 w-full rounded-xl" />
              ) : (
                <select
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white"
                >
                  <option value="">All Colleges</option>
                  {colleges.map((c: any) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Course
              </label>
              {isLoadingCourses ? (
                <Skeleton className="h-9 w-full rounded-xl" />
              ) : (
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white"
                >
                  <option value="">All Courses</option>
                  {courseOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Agent
              </label>
              {isLoadingAgents ? (
                <Skeleton className="h-9 w-full rounded-xl" />
              ) : (
                <select
                  value={agentId}
                  onChange={(e) => setAgentId(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white"
                >
                  <option value="">All Agents</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Student Name / ID
              </label>
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search student..."
                  className="w-full h-9 pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'ALL', label: 'All 6 Reports' },
                  { id: 'R1', label: '1. College SC' },
                  { id: 'R2', label: '2. Agent SC' },
                  { id: 'R3', label: '3. AMIGO SC' },
                  { id: 'R4', label: '4. Student-Wise SC' },
                  { id: 'R5', label: '5. Direct Admissions' },
                  { id: 'R6', label: '6. Agent Admissions' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReportFocus(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                    reportFocus === tab.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={resetFilters}
              className="text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" />
              Reset Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <ScReportsSkeleton focus={reportFocus} />
      ) : isError ? (
        <ScErrorState
          title="Unable to load Service Charge Reports"
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      ) : !reports ? (
        <ScReportsSkeleton focus={reportFocus} />
      ) : (
        <div
          className={`space-y-6 transition-opacity duration-150 ${
            isFetching ? 'opacity-65' : 'opacity-100'
          }`}
        >
          {/* REPORT 1 — COLLEGE SC REPORT */}
          {showSection('R1') && (
            <Card className="shadow-xs overflow-hidden">
              <CardHeader className="py-3 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-slate-900">
                  Report 1 — College SC Report
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => handleExport('R1')}
                  className="no-print text-xs text-emerald-700 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Export
                </Button>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50/60 text-slate-600 uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4">College Name</th>
                      <th className="py-2.5 px-4">Course Name</th>
                      <th className="py-2.5 px-4 text-right">Total Students</th>
                      <th className="py-2.5 px-4 text-right">Total SC Offered</th>
                      <th className="py-2.5 px-4 text-right">Total SC Collected</th>
                      <th className="py-2.5 px-4 text-right">Total SC Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reports.report1CollegeSc.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          No College SC records matching selected filters
                        </td>
                      </tr>
                    ) : (
                      reports.report1CollegeSc.map((row, idx) => (
                        <tr key={`${row.collegeName}-${row.courseName}-${idx}`} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-semibold text-slate-900">{row.collegeName}</td>
                          <td className="py-3 px-4 text-slate-700">{row.courseName}</td>
                          <td className="py-3 px-4 text-right font-mono">{row.totalStudents}</td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900">
                            ₹{row.totalScOffered.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-700">
                            ₹{row.totalScCollected.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-rose-700">
                            ₹{row.totalScBalance.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          {/* REPORT 2 — AGENT SC REPORT */}
          {showSection('R2') && (
            <Card className="shadow-xs overflow-hidden">
              <CardHeader className="py-3 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-slate-900">
                  Report 2 — Agent SC Report
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => handleExport('R2')}
                  className="no-print text-xs text-emerald-700 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Export
                </Button>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50/60 text-slate-600 uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4">Agent Name</th>
                      <th className="py-2.5 px-4 text-right">Total Students</th>
                      <th className="py-2.5 px-4 text-right">Total Agent SC Offered</th>
                      <th className="py-2.5 px-4 text-right">Total Agent SC Paid</th>
                      <th className="py-2.5 px-4 text-right">Total Agent SC Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reports.report2AgentSc.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-400">
                          No Agent SC records matching selected filters
                        </td>
                      </tr>
                    ) : (
                      reports.report2AgentSc.map((row, idx) => (
                        <tr key={`${row.agentName}-${idx}`} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-semibold text-slate-900">{row.agentName}</td>
                          <td className="py-3 px-4 text-right font-mono">{row.totalStudents}</td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900">
                            ₹{row.totalAgentScOffered.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-700">
                            ₹{row.totalAgentScPaid.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-amber-700">
                            ₹{row.totalAgentScBalance.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          {/* REPORT 3 — AMIGO SC REPORT */}
          {showSection('R3') && (
            <Card className="shadow-xs overflow-hidden">
              <CardHeader className="py-3 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-bold text-slate-900">
                    Report 3 — AMIGO SC Report
                  </CardTitle>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Expected AMIGO SC represents projected margin (College SC Offered − Agent SC Offered). Actual AMIGO SC Collected reflects net received cash (College SC Collected − Agent SC Paid).
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => handleExport('R3')}
                  className="no-print text-xs text-emerald-700 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Export
                </Button>
              </CardHeader>
              <CardContent className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                    <span className="text-[10px] uppercase font-semibold text-slate-500 block">
                      Total College SC Offered
                    </span>
                    <strong className="text-base font-bold font-mono text-slate-900 mt-1 block">
                      ₹{reports.report3AmigoSc.totalCollegeScOffered.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
                    <span className="text-[10px] uppercase font-semibold text-amber-700 block">
                      Total Agent SC Offered
                    </span>
                    <strong className="text-base font-bold font-mono text-amber-800 mt-1 block">
                      ₹{reports.report3AmigoSc.totalAgentScOffered.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/60">
                    <span className="text-[10px] uppercase font-semibold text-indigo-700 block">
                      Total Expected AMIGO SC
                    </span>
                    <strong className="text-base font-bold font-mono text-indigo-900 mt-1 block">
                      ₹{reports.report3AmigoSc.totalExpectedAmigoSc.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/60">
                    <span className="text-[10px] uppercase font-semibold text-emerald-700 block">
                      Total Actual AMIGO SC Collected
                    </span>
                    <strong className="text-base font-bold font-mono text-emerald-800 mt-1 block">
                      ₹{reports.report3AmigoSc.totalActualAmigoScCollected.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50/60">
                    <span className="text-[10px] uppercase font-semibold text-rose-700 block">
                      Total AMIGO SC Pending
                    </span>
                    <strong className="text-base font-bold font-mono text-rose-800 mt-1 block">
                      ₹{reports.report3AmigoSc.totalAmigoScPending.toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* REPORT 4 — STUDENT-WISE SC REPORT */}
          {showSection('R4') && (
            <Card className="shadow-xs overflow-hidden">
              <CardHeader className="py-3 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-slate-900">
                  Report 4 — Student-Wise SC Report ({reports.report4StudentWise.length})
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => handleExport('R4')}
                  className="no-print text-xs text-emerald-700 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Export
                </Button>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50/60 text-slate-600 uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Student</th>
                      <th className="py-2.5 px-3">Type / Agent</th>
                      <th className="py-2.5 px-3">College &amp; Course</th>
                      <th className="py-2.5 px-3 text-right">College SC (Off / Coll / Bal)</th>
                      <th className="py-2.5 px-3 text-right">Agent SC (Off / Paid / Bal)</th>
                      <th className="py-2.5 px-3 text-right">AMIGO SC (Exp / Act / Pend)</th>
                      <th className="py-2.5 px-3 text-right no-print">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reports.report4StudentWise.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          No student SC records matching selected filters
                        </td>
                      </tr>
                    ) : (
                      reports.report4StudentWise.map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50/60">
                          <td className="py-3 px-3">
                            <div className="font-semibold text-slate-900">{row.studentName}</div>
                            <div className="text-[11px] font-mono text-slate-500">
                              {row.studentId} • {row.branch}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <Badge
                              variant={row.admissionType === 'AGENT' ? 'purple' : 'info'}
                              size="sm"
                            >
                              {row.admissionType === 'AGENT' ? 'Agent' : 'Direct'}
                            </Badge>
                            {row.admissionType === 'AGENT' && (
                              <div className="text-[11px] text-slate-700 font-medium mt-1">
                                {row.agentName}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-medium text-slate-900">{row.collegeName}</div>
                            <div className="text-[11px] text-slate-500">{row.courseName}</div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                            <div>₹{row.collegeScOffered.toLocaleString('en-IN')}</div>
                            <div className="text-[11px] text-emerald-700">
                              Coll: ₹{row.collegeScCollected.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[11px] text-rose-700 font-semibold">
                              Bal: ₹{row.collegeScBalance.toLocaleString('en-IN')}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                            <div>₹{row.agentScOffered.toLocaleString('en-IN')}</div>
                            <div className="text-[11px] text-emerald-700">
                              Paid: ₹{row.agentScPaid.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[11px] text-amber-700 font-semibold">
                              Bal: ₹{row.agentScBalance.toLocaleString('en-IN')}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono whitespace-nowrap">
                            <div className="font-bold text-indigo-800">
                              Exp: ₹{row.expectedAmigoSc.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[11px] text-emerald-700">
                              Act: ₹{row.actualAmigoScCollected.toLocaleString('en-IN')}
                            </div>
                            <div className="text-[11px] text-rose-700">
                              Pend: ₹{row.amigoScPending.toLocaleString('en-IN')}
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right no-print">
                            <button
                              type="button"
                              onClick={() =>
                                openManageStudentSc({
                                  id: row.studentRecordId,
                                  studentId: row.studentId,
                                  name: row.studentName,
                                  collegePreferred: row.collegeName,
                                  courseSelected: row.courseName,
                                  referredByAgentId: row.agentId,
                                  referredByAgentName: row.agentName !== '—' ? row.agentName : null,
                                })
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                            >
                              <SlidersHorizontal className="h-3 w-3" />
                              Manage SC
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          {/* REPORT 5 — DIRECT ADMISSION REPORT */}
          {showSection('R5') && (
            <Card className="shadow-xs overflow-hidden">
              <CardHeader className="py-3 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-slate-900">
                  Report 5 — Direct Admission Report ({reports.report5DirectAdmissions.length})
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => handleExport('R5')}
                  className="no-print text-xs text-emerald-700 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Export
                </Button>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50/60 text-slate-600 uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4">Student Name</th>
                      <th className="py-2.5 px-4">College</th>
                      <th className="py-2.5 px-4">Course</th>
                      <th className="py-2.5 px-4 text-right">College SC Offered</th>
                      <th className="py-2.5 px-4 text-right">College SC Collected</th>
                      <th className="py-2.5 px-4 text-right">College SC Balance</th>
                      <th className="py-2.5 px-4 text-right">AMIGO SC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reports.report5DirectAdmissions.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          No Direct Admission SC records matching selected filters
                        </td>
                      </tr>
                    ) : (
                      reports.report5DirectAdmissions.map((row) => (
                        <tr key={row.studentRecordId} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            {row.studentName}
                            <span className="ml-1.5 text-[10px] font-mono text-slate-400">
                              {row.studentId}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-700">{row.collegeName}</td>
                          <td className="py-3 px-4 text-slate-700">{row.courseName}</td>
                          <td className="py-3 px-4 text-right font-mono">
                            ₹{row.collegeScOffered.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-emerald-700">
                            ₹{row.collegeScCollected.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-rose-700">
                            ₹{row.collegeScBalance.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-indigo-800">
                            ₹{row.amigoSc.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}

          {/* REPORT 6 — AGENT ADMISSION REPORT */}
          {showSection('R6') && (
            <Card className="shadow-xs overflow-hidden">
              <CardHeader className="py-3 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-slate-900">
                  Report 6 — Agent Admission Report ({reports.report6AgentAdmissions.length})
                </CardTitle>
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => handleExport('R6')}
                  className="no-print text-xs text-emerald-700 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Export
                </Button>
              </CardHeader>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50/60 text-slate-600 uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-4">Student Name</th>
                      <th className="py-2.5 px-4">Agent Name</th>
                      <th className="py-2.5 px-4">College</th>
                      <th className="py-2.5 px-4">Course</th>
                      <th className="py-2.5 px-4 text-right">College SC Offered</th>
                      <th className="py-2.5 px-4 text-right">Agent SC Offered</th>
                      <th className="py-2.5 px-4 text-right">Agent SC Paid</th>
                      <th className="py-2.5 px-4 text-right">Agent SC Balance</th>
                      <th className="py-2.5 px-4 text-right">AMIGO SC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {reports.report6AgentAdmissions.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-slate-400">
                          No Agent Admission SC records matching selected filters
                        </td>
                      </tr>
                    ) : (
                      reports.report6AgentAdmissions.map((row) => (
                        <tr key={row.studentRecordId} className="hover:bg-slate-50/60">
                          <td className="py-3 px-4 font-semibold text-slate-900">
                            {row.studentName}
                            <span className="ml-1.5 text-[10px] font-mono text-slate-400">
                              {row.studentId}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-medium text-indigo-800">{row.agentName}</td>
                          <td className="py-3 px-4 text-slate-700">{row.collegeName}</td>
                          <td className="py-3 px-4 text-slate-700">{row.courseName}</td>
                          <td className="py-3 px-4 text-right font-mono">
                            ₹{row.collegeScOffered.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono">
                            ₹{row.agentScOffered.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-emerald-700">
                            ₹{row.agentScPaid.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-amber-700">
                            ₹{row.agentScBalance.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-indigo-800">
                            ₹{row.amigoSc.toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <Modal
        isOpen={isManageScOpen && Boolean(activeManagedStudent)}
        onClose={() => {
          setIsManageScOpen(false);
          setManagedStudentSummary(null);
        }}
        title={
          activeManagedStudent
            ? `Service Charge Management — ${activeManagedStudent.name} (${activeManagedStudent.studentId})`
            : 'Service Charge Management'
        }
        maxWidth="2xl"
      >
        {activeManagedStudent && (
          <StudentServiceChargeSection student={activeManagedStudent} />
        )}
      </Modal>
    </div>
  );
}
