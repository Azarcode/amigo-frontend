'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  GraduationCap,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  UserPlus,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Pagination } from '@/components/common/Pagination';
import { useAuth } from '@/components/providers/AuthProvider';
import { DocumentStatusCards } from '@/features/documents/components/DocumentStatusCards';
import { DocumentStatusTrackingTable } from '@/features/documents/components/DocumentStatusTrackingTable';
import { DocumentVerificationModal } from '@/features/documents/components/DocumentVerificationModal';
import { useDocumentStatusTracking } from '@/features/documents/hooks/useDocuments';
import { StudentStatusTrackingItem } from '@/features/documents/types/document.types';
import { getErrorMessage } from '@/lib/api/errors';
import { useBranchAccess } from '@/lib/constants/branches';

export default function StatusTrackingPage() {
  const { isAuthenticated, isLoading: authLoading, activeSector, setActiveSector } = useAuth();
  const { accessibleBranches } = useBranchAccess();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [cardFilter, setCardFilter] = useState<string>('ALL');
  const [admissionStatus, setAdmissionStatus] = useState<string>('ALL');
  const [followUpFilter, setFollowUpFilter] = useState<string>('ALL');
  const [feeFilter, setFeeFilter] = useState<string>('ALL');
  const [docStatus, setDocStatus] = useState<string>('ALL');
  const [branchFilter, setBranchFilter] = useState('');

  // Verification modal target
  const [verificationTarget, setVerificationTarget] = useState<{
    student: StudentStatusTrackingItem;
    doc: any;
  } | null>(null);

  const availableBranches = accessibleBranches;

  // Compute query payload depending on filters
  const queryParams: any = {
    page,
    limit: 15,
    search: search.trim() || undefined,
    admissionStatus: admissionStatus !== 'ALL' ? admissionStatus : undefined,
    followUpStatus: followUpFilter !== 'ALL' ? followUpFilter : undefined,
    feeStatus: feeFilter !== 'ALL' ? feeFilter : undefined,
    docStatus: docStatus !== 'ALL' ? docStatus : undefined,
    branch: branchFilter || undefined,
  };

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useDocumentStatusTracking(queryParams, {
    enabled: isAuthenticated && !authLoading && activeSector === 'EDUCATION',
  });

  const hasActiveFilters = Boolean(
    search.trim() ||
      admissionStatus !== 'ALL' ||
      followUpFilter !== 'ALL' ||
      feeFilter !== 'ALL' ||
      docStatus !== 'ALL' ||
      branchFilter,
  );

  const handleResetAllFilters = () => {
    setCardFilter('ALL');
    setSearch('');
    setAdmissionStatus('ALL');
    setFollowUpFilter('ALL');
    setFeeFilter('ALL');
    setDocStatus('ALL');
    setBranchFilter('');
    setPage(1);
  };

  const kpis = data?.kpis || {
    totalStudents: 0,
    verifiedCount: 0,
    submittedCount: 0,
    pendingCount: 0,
    overdueFollowUpsCount: 0,
    feePendingCount: 0,
    confirmedAdmissionsCount: 0,
  };

  const handleSelectCardFilter = (filter: string) => {
    setCardFilter(filter);
    setPage(1);
    if (filter === 'OVERDUE_FOLLOWUPS') {
      setFollowUpFilter('OVERDUE');
      setDocStatus('ALL');
      setFeeFilter('ALL');
      setAdmissionStatus('ALL');
    } else if (filter === 'MISSING_DOCS') {
      setDocStatus('PENDING');
      setFollowUpFilter('ALL');
      setFeeFilter('ALL');
      setAdmissionStatus('ALL');
    } else if (filter === 'FEE_PENDING') {
      setFeeFilter('PENDING');
      setFollowUpFilter('ALL');
      setDocStatus('ALL');
      setAdmissionStatus('ALL');
    } else if (filter === 'CONFIRMED') {
      setAdmissionStatus('ADMISSION_CONFIRMED');
      setFollowUpFilter('ALL');
      setDocStatus('ALL');
      setFeeFilter('ALL');
    } else {
      // Reset all
      setFollowUpFilter('ALL');
      setDocStatus('ALL');
      setFeeFilter('ALL');
      setAdmissionStatus('ALL');
    }
  };

  const handleOpenVerify = (student: StudentStatusTrackingItem, doc: any) => {
    setVerificationTarget({
      student,
      doc: {
        id: doc.docId || doc.id,
        title: doc.name || doc.title,
        fileName: doc.fileName || doc.name,
        fileSize: doc.fileSize || 0,
        mimeType: doc.mimeType || 'application/octet-stream',
        verificationStatus: doc.verificationStatus,
        verificationNotes: doc.rejectionNotes || null,
        createdAt: doc.uploadedAt,
      },
    });
  };

  // Education sector boundary check
  if (activeSector === 'JOBS') {
    return (
      <div className="p-8 max-w-2xl mx-auto my-12 bg-white rounded-3xl border border-slate-200 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto">
          <GraduationCap className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-black text-slate-900 tracking-tight">
          Education Sector Only
        </h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
          Student Status Tracking is designed exclusively for the Education sector. Please switch to Education mode to monitor student admission progression, follow-ups, and document verification.
        </p>
        <Button
          onClick={() => setActiveSector('EDUCATION')}
          className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs"
        >
          Switch to Education Sector
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-rose-50 text-rose-600 rounded-xl border border-rose-100">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-slate-900 tracking-tight">
                  Student Status Tracking
                </h1>
                <Badge variant="info">Education Sector</Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Centralized monitoring of admission progression, follow-up deadlines, document checklists, and fee balances across all enrolled students.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/leads">
            <Button size="sm" variant="outline" className="text-xs font-semibold text-slate-700 border-slate-200 cursor-pointer">
              <UserPlus className="h-3.5 w-3.5 mr-1.5" />
              Enquiries / Leads
            </Button>
          </Link>
          <Link href="/students">
            <Button size="sm" variant="outline" className="text-xs font-semibold text-slate-700 border-slate-200 cursor-pointer">
              <Users className="h-3.5 w-3.5 mr-1.5" />
              Students
            </Button>
          </Link>
          <Link href="/documents">
            <Button size="sm" variant="outline" className="text-xs font-semibold text-slate-700 border-slate-200 cursor-pointer">
              <Settings className="h-3.5 w-3.5 mr-1.5" />
              Document Rules
            </Button>
          </Link>
          <Button
            size="sm"
            variant="outline"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="text-xs text-slate-700 border-slate-200 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Error State Alert */}
      {isError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-rose-800">
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-rose-900">Unable to load Student Status Tracking</p>
              <p className="mt-0.5 text-rose-700">
                {getErrorMessage(error) || 'Please check your session or backend connection and try again.'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="xs"
              variant="outline"
              onClick={() => refetch()}
              className="border-rose-300 text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Retry
            </Button>
            <Link href="/login">
              <Button size="xs" className="bg-rose-600 hover:bg-rose-700 text-white cursor-pointer">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* KPI Summary Cards */}
      <DocumentStatusCards
        kpis={kpis}
        selectedFilter={cardFilter}
        onSelectFilter={handleSelectCardFilter}
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search student, ID, phone, college..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:border-rose-400 w-56"
            />
          </div>

          {/* Admission Status Filter */}
          <select
            value={admissionStatus}
            onChange={(e) => {
              setAdmissionStatus(e.target.value);
              setCardFilter('CUSTOM');
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-rose-500 focus:outline-hidden"
          >
            <option value="ALL">All Admission Stages</option>
            <option value="LEAD_CONVERTED">1. Lead Converted</option>
            <option value="DOCUMENTS_PENDING">2. Documents Pending</option>
            <option value="DOCUMENTS_SUBMITTED">3. Documents Submitted</option>
            <option value="DOCUMENTS_VERIFIED">4. Documents Verified</option>
            <option value="COLLEGE_APPLICATION_SUBMITTED">5. College Application Submitted</option>
            <option value="APPLICATION_UNDER_REVIEW">6. Application Under Review</option>
            <option value="ADMISSION_CONFIRMED">7. Admission Confirmed</option>
            <option value="FEE_PAYMENT_PENDING">8. Fee Payment Pending</option>
            <option value="FEE_PAYMENT_COMPLETED">9. Fee Payment Completed</option>
            <option value="ADMISSION_COMPLETED">10. Admission Completed</option>
            <option value="CANCELLED">11. Cancelled</option>
          </select>

          {/* Document Status Filter */}
          <select
            value={docStatus}
            onChange={(e) => {
              setDocStatus(e.target.value);
              setCardFilter('CUSTOM');
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-rose-500 focus:outline-hidden"
          >
            <option value="ALL">All Documents</option>
            <option value="VERIFIED">Verified</option>
            <option value="SUBMITTED">Submitted (Awaiting Review)</option>
            <option value="PENDING">Missing / Pending</option>
            <option value="REJECTED">Rejected</option>
          </select>

          {/* Follow-up Filter */}
          <select
            value={followUpFilter}
            onChange={(e) => {
              setFollowUpFilter(e.target.value);
              setCardFilter('CUSTOM');
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-rose-500 focus:outline-hidden"
          >
            <option value="ALL">All Follow-ups</option>
            <option value="OVERDUE">Overdue Follow-ups</option>
            <option value="UPCOMING">Upcoming Follow-ups</option>
            <option value="NONE">No Follow-up Set</option>
          </select>

          {/* Fee Balance Filter */}
          <select
            value={feeFilter}
            onChange={(e) => {
              setFeeFilter(e.target.value);
              setCardFilter('CUSTOM');
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-rose-500 focus:outline-hidden"
          >
            <option value="ALL">All Fee Balances</option>
            <option value="PENDING">Fee Payment Due</option>
            <option value="PAID">Fully Paid</option>
          </select>

          {/* Branch Dropdown Filter */}
          <select
            value={branchFilter}
            onChange={(e) => {
              setBranchFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-rose-500 focus:outline-hidden"
          >
            <option value="">All Branches</option>
            {availableBranches.map((br) => (
              <option key={br} value={br}>
                {br}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <Button
              size="xs"
              variant="ghost"
              onClick={handleResetAllFilters}
              className="text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Reset
            </Button>
          )}
        </div>

        <div className="text-xs text-slate-500 shrink-0">
          Showing <strong className="text-slate-900 tabular-nums">{data?.meta?.total || 0}</strong> student(s)
        </div>
      </div>

      {/* Centralized Status Tracking Table */}
      {isLoading ? (
        <div className="py-16 flex justify-center bg-white rounded-2xl border border-slate-200">
          <LoadingSpinner size="lg" message="Loading student status tracking records..." />
        </div>
      ) : (
        <div className="space-y-3">
          <DocumentStatusTrackingTable
            students={data?.data || []}
            onVerifyDocument={handleOpenVerify}
            hasActiveFilters={hasActiveFilters}
            totalCohortCount={kpis.totalStudents}
            onResetFilters={handleResetAllFilters}
          />

          {data?.meta && data.meta.totalPages > 1 && (
            <Pagination
              page={data.meta.page}
              limit={data.meta.limit}
              total={data.meta.total}
              totalPages={data.meta.totalPages}
              onPageChange={(p) => setPage(p)}
            />
          )}
        </div>
      )}

      {/* Verification Modal */}
      {verificationTarget && (
        <DocumentVerificationModal
          isOpen={true}
          onClose={() => {
            setVerificationTarget(null);
            refetch();
          }}
          studentId={verificationTarget.student.id}
          studentName={verificationTarget.student.name}
          document={verificationTarget.doc}
        />
      )}
    </div>
  );
}
