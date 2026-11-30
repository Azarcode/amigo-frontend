'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  Eye,
  FileCheck,
  FileText,
  Handshake,
  Link as LinkIcon,
  MessageCircle,
  Phone,
  PhoneCall,
  Receipt,
  Send,
  Sparkles,
  User,
  Wallet,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { useToast } from '@/components/common/Toast';
import { AdmissionStatusBadge } from '@/features/students/components/AdmissionStatusBadge';
import { AdmissionStatus } from '@/features/students/types/student.types';
import { formatDate, formatDateTime } from '@/lib/utils';
import { StudentStatusTrackingItem } from '../types/document.types';
import { GenerateUploadLinkModal } from './GenerateUploadLinkModal';

interface DocumentStatusTrackingTableProps {
  students: StudentStatusTrackingItem[];
  onVerifyDocument?: (student: StudentStatusTrackingItem, doc: any) => void;
  hasActiveFilters?: boolean;
  totalCohortCount?: number;
  onResetFilters?: () => void;
}

type ExpandedTab = 'ALL' | 'OVERVIEW' | 'FEES' | 'DOCUMENTS' | 'HISTORY';

const PIPELINE_STAGES: { key: string; short: string; step: number }[] = [
  { key: 'LEAD_CONVERTED', short: 'Converted', step: 1 },
  { key: 'DOCUMENTS_PENDING', short: 'Docs Pend.', step: 2 },
  { key: 'DOCUMENTS_SUBMITTED', short: 'Docs Subm.', step: 3 },
  { key: 'DOCUMENTS_VERIFIED', short: 'Docs Ver.', step: 4 },
  { key: 'COLLEGE_APPLICATION_SUBMITTED', short: 'App Sent', step: 5 },
  { key: 'APPLICATION_UNDER_REVIEW', short: 'Review', step: 6 },
  { key: 'ADMISSION_CONFIRMED', short: 'Confirmed', step: 7 },
  { key: 'FEE_PAYMENT_PENDING', short: 'Fee Pend.', step: 8 },
  { key: 'FEE_PAYMENT_COMPLETED', short: 'Fee Paid', step: 9 },
  { key: 'ADMISSION_COMPLETED', short: 'Completed', step: 10 },
  { key: 'CANCELLED', short: 'Cancelled', step: 11 },
];

export function DocumentStatusTrackingTable({
  students,
  onVerifyDocument,
  hasActiveFilters = false,
  totalCohortCount = 0,
  onResetFilters,
}: DocumentStatusTrackingTableProps) {
  const toast = useToast();
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [expandedTabs, setExpandedTabs] = useState<Record<string, ExpandedTab>>({});
  const [selectedStudentForLink, setSelectedStudentForLink] =
    useState<StudentStatusTrackingItem | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedStudentId((prev) => (prev === id ? null : id));
    if (!expandedTabs[id]) {
      setExpandedTabs((prev) => ({ ...prev, [id]: 'ALL' }));
    }
  };

  const setTab = (studentId: string, tab: ExpandedTab) => {
    setExpandedTabs((prev) => ({ ...prev, [studentId]: tab }));
  };

  const copyDirectLink = (token: string) => {
    if (typeof window !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/upload/${token}`);
      toast.success('Short document upload link copied to clipboard!');
    }
  };

  const shareViaWhatsApp = (student: StudentStatusTrackingItem, token: string) => {
    if (typeof window !== 'undefined') {
      const url = `${window.location.origin}/upload/${token}`;
      const text = encodeURIComponent(
        `Hello ${student.name},\n\nPlease submit your required admission documents via our secure student portal:\n${url}\n\nThank you, Amigos Admissions.`,
      );
      const cleanPhone = student.phone.replace(/[^0-9]/g, '');
      const waUrl = cleanPhone
        ? `https://wa.me/${cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`}?text=${text}`
        : `https://wa.me/?text=${text}`;
      window.open(waUrl, '_blank');
    }
  };

  const getAdmissionStatusBadge = (status: string) => (
    <AdmissionStatusBadge status={status as AdmissionStatus} showStep={true} size="sm" />
  );

  const getLeadStatusBadge = (leadStatus?: string) => {
    if (!leadStatus) return null;
    switch (leadStatus) {
      case 'HOT':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">HOT</span>;
      case 'WARM':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700">WARM</span>;
      case 'COLD':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">COLD</span>;
      case 'CONVERTED':
      case 'ADMISSION_CONFIRMED':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700">ENROLLED</span>;
      default:
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600">{leadStatus}</span>;
    }
  };

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        <div className="px-3.5 py-2 bg-slate-50/90 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
          <span className="flex items-center gap-1.5 font-medium">
            <Eye className="h-3.5 w-3.5 text-rose-600 shrink-0" />
            <span>
              <strong>Admin Guide:</strong> Click any student row or press <strong>Check</strong> on the right to inspect their 11-stage horizontal pipeline, verify documents, review follow-ups, and check fees.
            </span>
          </span>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/80 text-xs">
              <TableHead className="w-8"></TableHead>
              <TableHead className="font-bold text-slate-700">Student & Contact</TableHead>
              <TableHead className="font-bold text-slate-700">Academic Target</TableHead>
              <TableHead className="font-bold text-slate-700">Admission & Enquiry</TableHead>
              <TableHead className="font-bold text-slate-700">Follow-up Tracker</TableHead>
              <TableHead className="font-bold text-slate-700">Documents</TableHead>
              <TableHead className="font-bold text-slate-700">Fees / Balance</TableHead>
              <TableHead className="font-bold text-slate-700">Pending Issues</TableHead>
              <TableHead className="font-bold text-slate-700 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-10 px-4">
                  <div className="max-w-md mx-auto space-y-2.5">
                    <div className="text-sm font-bold text-slate-800">
                      {hasActiveFilters || totalCohortCount > 0
                        ? 'No students match your current filters'
                        : 'No enrolled students to track yet'}
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {hasActiveFilters || totalCohortCount > 0
                        ? 'Try clearing or adjusting your stage, document, follow-up, or branch filters.'
                        : 'Once you convert an Education enquiry into an enrolled student, their 11-stage admission progress, documents, follow-ups, and fees appear here automatically.'}
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-1">
                      {(hasActiveFilters || totalCohortCount > 0) && onResetFilters ? (
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={onResetFilters}
                          className="text-xs font-semibold cursor-pointer"
                        >
                          Clear All Filters
                        </Button>
                      ) : (
                        <>
                          <Link href="/leads">
                            <Button size="xs" className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer">
                              Convert Lead to Student
                            </Button>
                          </Link>
                          <Link href="/students">
                            <Button size="xs" variant="outline" className="text-xs font-semibold cursor-pointer">
                              View Students Directory
                            </Button>
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => {
                const isExpanded = expandedStudentId === student.id;
                const currentTab = expandedTabs[student.id] || 'OVERVIEW';
                const stats = student.stats;
                const lead = student.lead;
                const fin = student.financials;
                const alerts = student.pendingActionAlerts;

                return (
                  <React.Fragment key={student.id}>
                    <TableRow
                      className={`cursor-pointer transition-colors hover:bg-slate-50/60 ${
                        isExpanded ? 'bg-indigo-50/20' : ''
                      }`}
                      onClick={() => toggleExpand(student.id)}
                    >
                      {/* Expand Toggle */}
                      <TableCell className="w-8 pr-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => toggleExpand(student.id)}
                          className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4 text-rose-600" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </button>
                      </TableCell>

                      {/* Student info */}
                      <TableCell>
                        <div className="flex flex-col">
                          <Link
                            href={`/students/${student.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="font-bold text-xs sm:text-sm text-slate-900 hover:text-rose-600 transition-colors"
                          >
                            {student.name}
                          </Link>
                          <span className="text-[11px] font-mono text-slate-500">
                            {student.studentId}
                          </span>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-600 mt-0.5">
                            <Phone className="h-3 w-3 text-slate-400" />
                            <span>{student.phone}</span>
                            {student.branch && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] bg-slate-100 text-slate-600">
                                {student.branch}
                              </span>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* Academic Target */}
                      <TableCell>
                        <div className="flex flex-col text-xs max-w-[160px]">
                          <span className="font-semibold text-slate-800 truncate" title={student.course}>
                            {student.course}
                          </span>
                          <span className="text-[11px] text-slate-500 truncate" title={student.college}>
                            {student.college}
                          </span>
                        </div>
                      </TableCell>

                      {/* Admission & Enquiry Status */}
                      <TableCell>
                        <div className="flex flex-col gap-1 items-start">
                          {getAdmissionStatusBadge(student.admissionStatus)}
                          {lead?.leadStatus && (
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] text-slate-400">Lead:</span>
                              {getLeadStatusBadge(lead.leadStatus)}
                            </div>
                          )}
                        </div>
                      </TableCell>

                      {/* Follow-up Tracker */}
                      <TableCell>
                        <div className="flex flex-col text-xs max-w-[150px]">
                          {lead?.nextFollowUp ? (
                            <div>
                              <div className="flex items-center gap-1">
                                {lead.isFollowUpOverdue ? (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">
                                    <AlertCircle className="h-2.5 w-2.5" />
                                    Overdue
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                                    <Clock className="h-2.5 w-2.5" />
                                    Scheduled
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-slate-700 font-medium block mt-0.5">
                                {formatDateTime(lead.nextFollowUp)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[11px] italic">
                              No follow-up set
                            </span>
                          )}
                          <span className="text-[10px] text-slate-500 truncate mt-0.5">
                            Staff: {lead?.calledBy?.name || student.assignedAgent?.name || 'Unassigned'}
                          </span>
                        </div>
                      </TableCell>

                      {/* Documents Progress */}
                      <TableCell>
                        <div className="w-28 space-y-1">
                          <div className="flex justify-between text-[11px] font-medium text-slate-600">
                            <span>
                              {stats.verifiedRequired}/{stats.totalRequired}
                            </span>
                            <span className="text-[10px] font-bold text-slate-400">
                              {stats.completionPercent}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                stats.verifiedRequired >= stats.totalRequired
                                  ? 'bg-emerald-500'
                                  : stats.rejectedRequired > 0
                                    ? 'bg-rose-500'
                                    : stats.uploadedRequired > 0
                                      ? 'bg-amber-500'
                                      : 'bg-slate-300'
                              }`}
                              style={{ width: `${Math.min(100, stats.completionPercent)}%` }}
                            />
                          </div>
                          <span className="text-[10px] text-slate-500 block truncate">
                            {student.statusCategory === 'VERIFIED'
                              ? 'Fully Verified'
                              : student.statusCategory === 'REJECTED'
                                ? 'Needs Re-upload'
                                : student.statusCategory === 'SUBMITTED'
                                  ? 'Awaiting Review'
                                  : `${stats.missingRequired} Missing`}
                          </span>
                        </div>
                      </TableCell>

                      {/* Fees / Balance */}
                      <TableCell>
                        <div className="flex flex-col text-xs">
                          <span className="font-bold text-slate-900 font-mono">
                            ₹{fin.totalFee.toLocaleString('en-IN')}
                          </span>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {fin.feeBalance > 0 ? (
                              <span className="text-[10px] font-semibold text-rose-600 font-mono">
                                Due: ₹{fin.feeBalance.toLocaleString('en-IN')}
                              </span>
                            ) : (
                              <span className="text-[10px] font-semibold text-emerald-600">
                                Fully Paid
                              </span>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      {/* Pending Issues */}
                      <TableCell>
                        <div className="flex flex-col gap-1 items-start max-w-[140px]">
                          {alerts.issuesList.length === 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="h-3 w-3" />
                              On Track
                            </span>
                          ) : (
                            alerts.issuesList.slice(0, 2).map((issue, idx) => (
                              <span
                                key={idx}
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold truncate max-w-full ${
                                  issue.includes('Overdue') || issue.includes('Rejected')
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                    : issue.includes('Missing')
                                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                      : 'bg-purple-50 text-purple-700 border border-purple-200'
                                }`}
                              >
                                <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
                                <span className="truncate">{issue}</span>
                              </span>
                            ))
                          )}
                          {alerts.issuesList.length > 2 && (
                            <span className="text-[10px] text-slate-400">
                              +{alerts.issuesList.length - 2} more
                            </span>
                          )}
                        </div>
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Primary Admin Check / Inspect Toggle */}
                          <Button
                            size="xs"
                            variant={isExpanded ? 'primary' : 'outline'}
                            onClick={() => toggleExpand(student.id)}
                            className={`h-7 px-2.5 text-xs font-semibold cursor-pointer ${
                              isExpanded
                                ? 'bg-slate-900 text-white'
                                : 'text-indigo-700 border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100'
                            }`}
                            title="Check stage, documents, follow-ups & fees"
                          >
                            <Eye className="h-3 w-3 mr-1" />
                            {isExpanded ? 'Hide' : 'Check'}
                          </Button>

                          {/* Generate / Share upload link button */}
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => setSelectedStudentForLink(student)}
                            className="h-7 px-2 text-xs font-semibold text-slate-700 hover:text-rose-600 border-slate-200 cursor-pointer"
                            title="Generate/Share Short Upload Link"
                          >
                            <LinkIcon className="h-3 w-3 mr-1" />
                            Link
                          </Button>

                          {/* Quick WhatsApp Share if token exists */}
                          {student.activeUploadToken && (
                            <Button
                              size="xs"
                              onClick={() =>
                                shareViaWhatsApp(student, student.activeUploadToken!)
                              }
                              className="h-7 w-7 p-0 bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                              title="Send Short Portal Link via WhatsApp"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                            </Button>
                          )}

                          {/* 360 Profile Link */}
                          <Link href={`/students/${student.id}`}>
                            <Button
                              size="xs"
                              variant="outline"
                              className="h-7 w-7 p-0 rounded-lg text-slate-600 hover:text-rose-600 hover:border-rose-300 cursor-pointer"
                              title="View Student 360 Profile"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>

                    {/* EXPANDED HORIZONTAL CENTRALIZED INSPECTION PANEL */}
                    {isExpanded && (
                      <TableRow className="bg-slate-50/80 border-b border-slate-200">
                        <TableCell colSpan={9} className="p-3.5 sm:p-4">
                          <div className="space-y-3">
                            {/* Horizontal 11-Stage Pipeline Strip */}
                            <div className="p-2.5 bg-white rounded-xl border border-slate-200/90 space-y-1.5">
                              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                <span>11-Stage Admission Progress ({student.name})</span>
                                <span className="text-slate-700">
                                  Current: {student.admissionStatus.replace(/_/g, ' ')}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                                {PIPELINE_STAGES.map((st) => {
                                  const activeStage = PIPELINE_STAGES.find((p) => p.key === student.admissionStatus);
                                  const activeStep = activeStage?.step || 1;
                                  const isCancel = st.key === 'CANCELLED';
                                  const isCancelledNow = student.admissionStatus === 'CANCELLED';
                                  const isCurr = st.key === student.admissionStatus;
                                  const isDone = !isCancelledNow && !isCancel && st.step < activeStep;
                                  return (
                                    <div
                                      key={st.key}
                                      className={`flex-1 min-w-[78px] px-2 py-1.5 rounded-lg border text-center transition-all ${
                                        isCurr && isCancel
                                          ? 'bg-rose-600 text-white border-rose-600 font-bold'
                                          : isCurr
                                          ? 'bg-indigo-600 text-white border-indigo-600 font-bold shadow-2xs'
                                          : isDone
                                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold'
                                          : 'bg-slate-50 text-slate-400 border-slate-200/80'
                                      }`}
                                    >
                                      <div className="text-[10px] leading-tight">
                                        {st.step}. {st.short}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Navigation Tabs Header */}
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setTab(student.id, 'ALL')}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    currentTab === 'ALL'
                                      ? 'bg-white text-rose-600 shadow-2xs border border-slate-200'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  Horizontal Summary
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setTab(student.id, 'OVERVIEW')}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    currentTab === 'OVERVIEW'
                                      ? 'bg-white text-rose-600 shadow-2xs border border-slate-200'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  Admission &amp; Follow-ups
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setTab(student.id, 'FEES')}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    currentTab === 'FEES'
                                      ? 'bg-white text-rose-600 shadow-2xs border border-slate-200'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  Fees &amp; Payments (₹)
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setTab(student.id, 'DOCUMENTS')}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    currentTab === 'DOCUMENTS'
                                      ? 'bg-white text-rose-600 shadow-2xs border border-slate-200'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  Documents ({stats.uploadedRequired}/{stats.totalRequired})
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setTab(student.id, 'HISTORY')}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                    currentTab === 'HISTORY'
                                      ? 'bg-white text-rose-600 shadow-2xs border border-slate-200'
                                      : 'text-slate-600 hover:text-slate-900'
                                  }`}
                                >
                                  Activity &amp; History
                                </button>
                              </div>

                              <Link
                                href={`/students/${student.id}`}
                                className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1"
                              >
                                Open Full 360° Profile →
                              </Link>
                            </div>

                            {/* DEFAULT TAB: HORIZONTAL SUMMARY (All Pillars Side-by-Side) */}
                            {currentTab === 'ALL' && (
                              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                                {/* Col 1: Admission & Follow-up */}
                                <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1.5 text-xs">
                                  <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                                    1. Follow-up &amp; Counsellor
                                  </span>
                                  <div className="flex justify-between py-0.5 border-b border-slate-100">
                                    <span className="text-slate-500">Counsellor:</span>
                                    <span className="font-semibold text-slate-800">
                                      {lead?.calledBy?.name || student.assignedAgent?.name || 'Unassigned'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between py-0.5 border-b border-slate-100">
                                    <span className="text-slate-500">Next Follow-up:</span>
                                    <span className={`font-bold ${lead?.isFollowUpOverdue ? 'text-rose-600' : 'text-slate-800'}`}>
                                      {lead?.nextFollowUp ? formatDateTime(lead.nextFollowUp) : 'Not Scheduled'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between py-0.5 border-b border-slate-100">
                                    <span className="text-slate-500">Lead Status:</span>
                                    <span className="font-semibold text-slate-800">
                                      {lead?.leadStatus || 'Direct Admission'}
                                    </span>
                                  </div>
                                  <div className="p-2 bg-slate-50 rounded-lg border border-slate-100 text-[11px] text-slate-600 mt-1">
                                    {lead?.feedback || lead?.remarks || 'No notes recorded yet.'}
                                  </div>
                                </div>

                                {/* Col 2: Documents Checklist (Interactive) */}
                                <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 text-xs">
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                                      2. Documents ({stats.verifiedRequired}/{stats.totalRequired} Verified)
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => setSelectedStudentForLink(student)}
                                      className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                                    >
                                      + Upload Link
                                    </button>
                                  </div>
                                  {student.requiredDetails.length === 0 ? (
                                    <p className="text-[11px] text-slate-400">No document rules configured.</p>
                                  ) : (
                                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                                      {student.requiredDetails.map((req) => (
                                        <div
                                          key={req.id}
                                          className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-slate-50 border border-slate-100"
                                        >
                                          <span className="font-medium text-slate-800 truncate text-[11px]" title={req.name}>
                                            {req.name}
                                          </span>
                                          <div className="flex items-center gap-1.5 shrink-0">
                                            {req.verificationStatus === 'VERIFIED' ? (
                                              <Badge variant="success" size="sm">Verified</Badge>
                                            ) : req.verificationStatus === 'REJECTED' ? (
                                              <Badge variant="danger" size="sm">Rejected</Badge>
                                            ) : req.isUploaded ? (
                                              <Badge variant="warning" size="sm">Uploaded</Badge>
                                            ) : (
                                              <Badge variant="default" size="sm">Missing</Badge>
                                            )}
                                            {req.isUploaded && onVerifyDocument && (
                                              <button
                                                type="button"
                                                onClick={() => onVerifyDocument(student, req)}
                                                className="text-[10px] font-bold text-indigo-600 hover:underline cursor-pointer"
                                              >
                                                Verify
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                {/* Col 3: Fees & Quick Check Actions */}
                                <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 text-xs">
                                  <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                                    3. Fee Status &amp; Actions
                                  </span>
                                  <div className="grid grid-cols-3 gap-1.5 text-center p-2 rounded-lg bg-slate-50 border border-slate-100">
                                    <div>
                                      <span className="text-[10px] text-slate-500 block">Payable</span>
                                      <strong className="font-mono text-slate-900">₹{fin.totalFee.toLocaleString('en-IN')}</strong>
                                    </div>
                                    <div>
                                      <span className="text-[10px] text-emerald-700 block">Paid</span>
                                      <strong className="font-mono text-emerald-700">₹{fin.feePaid.toLocaleString('en-IN')}</strong>
                                    </div>
                                    <div>
                                      <span className="text-[10px] text-rose-600 block">Balance</span>
                                      <strong className="font-mono text-rose-600">₹{fin.feeBalance.toLocaleString('en-IN')}</strong>
                                    </div>
                                  </div>
                                  <div className="flex flex-wrap gap-1.5 pt-1">
                                    <Button
                                      size="xs"
                                      variant="outline"
                                      onClick={() => setTab(student.id, 'DOCUMENTS')}
                                      className="text-[11px] cursor-pointer"
                                    >
                                      All Documents
                                    </Button>
                                    <Button
                                      size="xs"
                                      variant="outline"
                                      onClick={() => setTab(student.id, 'HISTORY')}
                                      className="text-[11px] cursor-pointer"
                                    >
                                      Full History
                                    </Button>
                                    <Link href={`/students/${student.id}`}>
                                      <Button size="xs" className="bg-rose-600 hover:bg-rose-700 text-white text-[11px] cursor-pointer">
                                        Open 360° File
                                      </Button>
                                    </Link>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* TAB 1: ADMISSION & FOLLOW-UPS */}
                            {currentTab === 'OVERVIEW' && (
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1.5 text-xs">
                                  <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                                    Enquiry & Lead Details
                                  </span>
                                  <div className="flex justify-between py-0.5 border-b border-slate-100">
                                    <span className="text-slate-500">Lead Status:</span>
                                    <span className="font-semibold text-slate-800">
                                      {lead?.leadStatus || 'Enrolled'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between py-0.5 border-b border-slate-100">
                                    <span className="text-slate-500">Source:</span>
                                    <span className="font-semibold text-slate-800">
                                      {lead?.source || 'Direct Enrolment'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between py-0.5 border-b border-slate-100">
                                    <span className="text-slate-500">Assigned Counsellor:</span>
                                    <span className="font-semibold text-slate-800">
                                      {lead?.calledBy?.name || student.assignedAgent?.name || 'Unassigned'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between py-0.5">
                                    <span className="text-slate-500">Enrolled Since:</span>
                                    <span className="font-semibold text-slate-800">
                                      {formatDate(student.createdAt)}
                                    </span>
                                  </div>
                                </div>

                                <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1.5 text-xs">
                                  <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                                    Follow-up Schedule
                                  </span>
                                  <div className="flex justify-between py-0.5 border-b border-slate-100">
                                    <span className="text-slate-500">Next Follow-up:</span>
                                    <span className={`font-bold ${lead?.isFollowUpOverdue ? 'text-rose-600' : 'text-slate-800'}`}>
                                      {lead?.nextFollowUp ? formatDateTime(lead.nextFollowUp) : 'Not Scheduled'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between py-0.5 border-b border-slate-100">
                                    <span className="text-slate-500">Previous Follow-up:</span>
                                    <span className="font-medium text-slate-700">
                                      {lead?.previousFollowUp ? formatDateTime(lead.previousFollowUp) : 'None'}
                                    </span>
                                  </div>
                                  <div className="flex justify-between py-0.5">
                                    <span className="text-slate-500">Admission Status:</span>
                                    <span className="font-bold text-indigo-700">
                                      {student.admissionStatus.replace(/_/g, ' ')}
                                    </span>
                                  </div>
                                </div>

                                <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-1.5 text-xs">
                                  <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                                    Feedback & Notes
                                  </span>
                                  <div className="p-2 bg-slate-50 rounded-lg border border-slate-100 min-h-[50px] text-slate-700 text-[11px]">
                                    {lead?.feedback || lead?.remarks || 'No notes or feedback recorded yet.'}
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* TAB 2: FEES & PAYMENTS */}
                            {currentTab === 'FEES' && (
                              <div className="space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                                  <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Agreed Fee</span>
                                    <span className="text-lg font-black text-slate-900 font-mono mt-0.5 block">
                                      ₹{fin.totalFee.toLocaleString('en-IN')}
                                    </span>
                                  </div>

                                  <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Total Paid Amount</span>
                                    <span className="text-lg font-black text-emerald-600 font-mono mt-0.5 block">
                                      ₹{fin.feePaid.toLocaleString('en-IN')}
                                    </span>
                                  </div>

                                  <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Pending Balance</span>
                                    <span className={`text-lg font-black font-mono mt-0.5 block ${fin.feeBalance > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                                      ₹{fin.feeBalance.toLocaleString('en-IN')}
                                    </span>
                                  </div>

                                  <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase block">Payment Status</span>
                                    <span className="text-sm font-bold text-slate-800 mt-1 block">
                                      {fin.feeStatus}
                                    </span>
                                    {fin.dueDate && (
                                      <span className="text-[10px] text-slate-400 block mt-0.5">
                                        Due: {formatDate(fin.dueDate)}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {fin.lastPayment && (
                                  <div className="p-2.5 bg-emerald-50/60 rounded-xl border border-emerald-200 flex flex-wrap items-center justify-between text-xs">
                                    <div className="flex items-center gap-2">
                                      <Receipt className="h-4 w-4 text-emerald-600" />
                                      <span className="font-semibold text-emerald-950">
                                        Last Recorded Payment: ₹{fin.lastPayment.amount.toLocaleString('en-IN')} ({fin.lastPayment.paymentMethod})
                                      </span>
                                      <span className="text-emerald-700 text-[11px]">
                                        on {formatDate(fin.lastPayment.paymentDate)}
                                      </span>
                                    </div>
                                    <span className="font-mono text-[11px] text-emerald-800">
                                      Receipt #{fin.lastPayment.receiptNumber}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* TAB 3: DOCUMENTS & SHORT UPLOAD LINK */}
                            {currentTab === 'DOCUMENTS' && (
                              <div className="space-y-3">
                                {/* Upload link bar */}
                                <div className="p-3 bg-white rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                                  <div className="flex items-center gap-2">
                                    <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
                                      <LinkIcon className="h-4 w-4" />
                                    </div>
                                    <div>
                                      <span className="font-bold text-slate-800 block">
                                        Personalized Student Upload Link
                                      </span>
                                      {student.activeUploadToken ? (
                                        <span className="text-[11px] font-mono text-slate-500">
                                          {typeof window !== 'undefined' ? `${window.location.origin}/upload/${student.activeUploadToken}` : `/upload/${student.activeUploadToken}`}
                                        </span>
                                      ) : (
                                        <span className="text-[11px] text-slate-400">
                                          No active upload link created for this student yet.
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    {student.activeUploadToken && (
                                      <>
                                        <Button
                                          size="xs"
                                          variant="outline"
                                          onClick={() => copyDirectLink(student.activeUploadToken!)}
                                          className="h-8 text-xs font-semibold"
                                        >
                                          <Copy className="h-3.5 w-3.5 mr-1" />
                                          Copy Short Link
                                        </Button>

                                        <Button
                                          size="xs"
                                          onClick={() => shareViaWhatsApp(student, student.activeUploadToken!)}
                                          className="h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                                        >
                                          <MessageCircle className="h-3.5 w-3.5 mr-1" />
                                          WhatsApp
                                        </Button>
                                      </>
                                    )}

                                    <Button
                                      size="xs"
                                      variant="accent"
                                      onClick={() => setSelectedStudentForLink(student)}
                                      className="h-8 text-xs font-semibold"
                                    >
                                      Generate / Refresh Link
                                    </Button>
                                  </div>
                                </div>

                                {/* Checklist Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                  {student.requiredDetails.map((req) => (
                                    <div
                                      key={req.id}
                                      className={`p-3 rounded-xl border text-xs flex flex-col justify-between ${
                                        req.verificationStatus === 'VERIFIED'
                                          ? 'bg-emerald-50/50 border-emerald-200'
                                          : req.verificationStatus === 'REJECTED'
                                            ? 'bg-rose-50/50 border-rose-200'
                                            : req.isUploaded
                                              ? 'bg-amber-50/50 border-amber-200'
                                              : 'bg-white border-slate-200'
                                      }`}
                                    >
                                      <div>
                                        <div className="flex items-start justify-between gap-1.5">
                                          <span className="font-bold text-slate-800 leading-snug">
                                            {req.name}
                                          </span>
                                          {req.verificationStatus === 'VERIFIED' ? (
                                            <Badge variant="success" size="sm">
                                              Verified
                                            </Badge>
                                          ) : req.verificationStatus === 'REJECTED' ? (
                                            <Badge variant="danger" size="sm">
                                              Rejected
                                            </Badge>
                                          ) : req.isUploaded ? (
                                            <Badge variant="warning" size="sm">
                                              Review
                                            </Badge>
                                          ) : (
                                            <Badge variant="default" size="sm">
                                              Missing
                                            </Badge>
                                          )}
                                        </div>
                                        <span className="text-[10px] text-slate-400 block mt-0.5">
                                          Category: {req.category || 'General'}
                                        </span>
                                      </div>

                                      <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                                        {req.isUploaded ? (
                                          <span className="text-slate-500 font-mono truncate max-w-[140px]">
                                            {req.fileName}
                                          </span>
                                        ) : (
                                          <span className="text-rose-500 font-medium">
                                            Not Uploaded
                                          </span>
                                        )}

                                        {req.isUploaded && onVerifyDocument && (
                                          <Button
                                            size="xs"
                                            variant="outline"
                                            className="h-6 text-[10px] px-1.5"
                                            onClick={() => onVerifyDocument(student, req)}
                                          >
                                            Review
                                          </Button>
                                        )}
                                      </div>

                                      {req.rejectionNotes && (
                                        <div className="mt-1.5 p-1.5 bg-rose-100/60 rounded text-[10px] text-rose-800">
                                          Note: {req.rejectionNotes}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* TAB 4: ACTIVITY & STATUS PROGRESSION */}
                            {currentTab === 'HISTORY' && (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                                {/* Recent Activities */}
                                <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2">
                                  <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                                    Recent Activity Log
                                  </span>
                                  {student.recentActivities && student.recentActivities.length > 0 ? (
                                    <div className="space-y-2">
                                      {student.recentActivities.map((act) => (
                                        <div key={act.id} className="p-2 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                                          <div className="flex items-center justify-between">
                                            <span className="font-bold text-slate-800">{act.action}</span>
                                            <span className="text-[10px] text-slate-400">{formatDateTime(act.createdAt)}</span>
                                          </div>
                                          <p className="text-slate-600 text-[11px] mt-0.5">{act.description}</p>
                                          {act.performedBy && (
                                            <span className="text-[10px] text-slate-400 block mt-1">
                                              By: {act.performedBy.name}
                                            </span>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-slate-400 italic text-[11px]">No activity history logged yet.</p>
                                  )}
                                </div>

                                {/* Status Transitions */}
                                <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2">
                                  <span className="font-bold text-slate-700 uppercase tracking-wider text-[10px] block">
                                    Status Transition Progression
                                  </span>
                                  {student.statusHistory && student.statusHistory.length > 0 ? (
                                    <div className="space-y-2">
                                      {student.statusHistory.map((hist) => (
                                        <div key={hist.id} className="p-2 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                                          <div className="flex items-center justify-between">
                                            <span className="font-semibold text-slate-700">
                                              {hist.fromStatus.replace(/_/g, ' ')} → <span className="font-bold text-indigo-700">{hist.toStatus.replace(/_/g, ' ')}</span>
                                            </span>
                                            <span className="text-[10px] text-slate-400">{formatDateTime(hist.createdAt)}</span>
                                          </div>
                                          {hist.remarks && (
                                            <p className="text-slate-500 text-[11px] mt-0.5 italic">{hist.remarks}</p>
                                          )}
                                          {hist.changedBy && (
                                            <span className="text-[10px] text-slate-400 block mt-0.5">
                                              Staff: {hist.changedBy.name}
                                            </span>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-slate-400 italic text-[11px]">No status transitions recorded yet.</p>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Shareable Link Modal */}
      {selectedStudentForLink && (
        <GenerateUploadLinkModal
          isOpen={!!selectedStudentForLink}
          onClose={() => setSelectedStudentForLink(null)}
          studentId={selectedStudentForLink.id}
          studentName={selectedStudentForLink.name}
          studentPhone={selectedStudentForLink.phone}
        />
      )}
    </>
  );
}
