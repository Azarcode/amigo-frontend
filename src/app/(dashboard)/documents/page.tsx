'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck,
  FileText,
  Filter,
  GraduationCap,
  Layers,
  Link as LinkIcon,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Pagination } from '@/components/common/Pagination';
import { useAuth } from '@/components/providers/AuthProvider';
import { DocumentConfigList } from '@/features/documents/components/DocumentConfigList';
import { DocumentStatusCards } from '@/features/documents/components/DocumentStatusCards';
import { DocumentStatusTrackingTable } from '@/features/documents/components/DocumentStatusTrackingTable';
import { DocumentVerificationModal } from '@/features/documents/components/DocumentVerificationModal';
import { useDocumentStatusTracking } from '@/features/documents/hooks/useDocuments';
import { StudentStatusTrackingItem } from '@/features/documents/types/document.types';

export default function DocumentsManagementPage() {
  const { isPrivileged, isSuperAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<'tracking' | 'configuration'>('configuration');

  // Tracking Filters
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [branchFilter, setBranchFilter] = useState('');

  // Document Verification Modal
  const [verificationTarget, setVerificationTarget] = useState<{
    student: StudentStatusTrackingItem;
    doc: any;
  } | null>(null);

  const { data: trackingData, isLoading: isLoadingTracking, refetch } =
    useDocumentStatusTracking({
      page,
      limit: 15,
      search: search || undefined,
      docStatus: statusFilter === 'ALL' ? undefined : (statusFilter as any),
      branch: branchFilter || undefined,
    });

  const kpis = trackingData?.kpis || {
    totalStudents: 0,
    verifiedCount: 0,
    submittedCount: 0,
    pendingCount: 0,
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

  return (
    <div className="space-y-4 pb-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-rose-50 text-rose-600 rounded-xl border border-rose-100">
              <FileCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight">
                Document Management & Configuration
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure student document requirements, manage verification pipelines, and track submissions.
              </p>
            </div>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('configuration')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'configuration'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Document Requirements (Admin)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tracking')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'tracking'
                ? 'bg-white text-rose-600 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            <span>Status Tracking Overview</span>
          </button>
        </div>
      </div>

      {/* TAB 1: Document Configuration (Admin) */}
      {activeTab === 'configuration' && (
        <div className="space-y-5">
          <div className="p-4 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-3xl text-white shadow-md relative overflow-hidden">
            <div className="relative z-10 max-w-2xl space-y-2">
              <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider bg-rose-500/20 px-2.5 py-1 rounded-full border border-rose-400/30">
                Admin Document Rules Engine
              </span>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Customizable Document Requirements Checklist
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Define mandatory and optional certificates, photo IDs, and marksheets for Education and Job Recruitment. Changes reflect instantly on student upload links and Student 360 dossiers.
              </p>
            </div>
          </div>

          <DocumentConfigList />
        </div>
      )}

      {/* TAB 2: Status Tracking Overview */}
      {activeTab === 'tracking' && (
        <div className="space-y-5">
          {/* Top KPIs */}
          <DocumentStatusCards
            kpis={kpis}
            selectedFilter={statusFilter}
            onSelectFilter={(filter) => {
              setStatusFilter(filter);
              setPage(1);
            }}
          />

          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search student, ID, or course..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:border-rose-400 w-52 sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs focus:border-rose-500 focus:outline-hidden"
              >
                <option value="ALL">All Submission Stages</option>
                <option value="VERIFIED">Fully Verified</option>
                <option value="SUBMITTED">Awaiting Review</option>
                <option value="PENDING">Missing Required</option>
              </select>

              <Button
                size="xs"
                variant="outline"
                onClick={() => refetch()}
                className="h-8 text-xs text-slate-600 hover:text-slate-900 border-slate-200"
              >
                <RefreshCw className="h-3 w-3 mr-1" />
                Refresh
              </Button>
            </div>

            <Link href="/status-tracking">
              <Button size="xs" variant="outline" className="text-xs font-semibold text-rose-600 hover:bg-rose-50 border-rose-200">
                Dedicated Status Tracking Page
                <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </Link>
          </div>

          {/* Student Status Tracking Table */}
          {isLoadingTracking ? (
            <div className="py-20 flex justify-center bg-white rounded-2xl border border-slate-200">
              <LoadingSpinner size="lg" message="Loading student document tracking records..." />
            </div>
          ) : (
            <div className="space-y-4">
              <DocumentStatusTrackingTable
                students={trackingData?.data || []}
                onVerifyDocument={handleOpenVerify}
              />

              {trackingData?.meta && trackingData.meta.totalPages > 1 && (
                <Pagination
                  page={trackingData.meta.page}
                  limit={trackingData.meta.limit}
                  total={trackingData.meta.total}
                  totalPages={trackingData.meta.totalPages}
                  onPageChange={(p) => setPage(p)}
                />
              )}
            </div>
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
