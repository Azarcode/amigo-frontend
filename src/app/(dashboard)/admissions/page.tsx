'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  Filter,
  GraduationCap,
  Layers,
  Printer,
  RefreshCw,
  Search,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { Pagination } from '@/components/common/Pagination';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { useAcademicYears, useAdmissions, useUpdateAdmissionStatus } from '@/features/education/hooks/useEducation';
import { useBranchAccess } from '@/lib/constants/branches';
import { formatDate } from '@/lib/utils';

const ADMISSION_STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'LEAD_CONVERTED', label: '1. Lead Converted' },
  { value: 'DOCUMENTS_PENDING', label: '2. Documents Pending' },
  { value: 'DOCUMENTS_SUBMITTED', label: '3. Documents Submitted' },
  { value: 'DOCUMENTS_VERIFIED', label: '4. Documents Verified' },
  { value: 'COLLEGE_APPLICATION_SUBMITTED', label: '5. College Application Submitted' },
  { value: 'APPLICATION_UNDER_REVIEW', label: '6. Application Under Review' },
  { value: 'ADMISSION_CONFIRMED', label: '7. Admission Confirmed' },
  { value: 'FEE_PAYMENT_PENDING', label: '8. Fee Payment Pending' },
  { value: 'FEE_PAYMENT_COMPLETED', label: '9. Fee Payment Completed' },
  { value: 'ADMISSION_COMPLETED', label: '10. Admission Completed' },
  { value: 'CANCELLED', label: '11. Cancelled' },
];

export default function AdmissionsPage() {
  const { isPrivileged } = useAuth();
  const { isSuperAdmin, accessibleBranches } = useBranchAccess();
  const toast = useToast();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const { academicYears } = useAcademicYears(selectedYear ? [selectedYear] : undefined);

  // Status update modal state
  const [activeStudent, setActiveStudent] = useState<any>(null);
  const [newStatus, setNewStatus] = useState('');
  const [remarks, setRemarks] = useState('');

  const { data, isLoading, refetch, isRefetching } = useAdmissions({
    page,
    limit: 10,
    search: search || undefined,
    status: selectedStatus || undefined,
    academicYear: selectedYear || undefined,
    branch: selectedBranch || undefined,
  });

  const updateStatusMutation = useUpdateAdmissionStatus();

  const handleOpenStatusModal = (student: any) => {
    setActiveStudent(student);
    setNewStatus(student.admissionStatus);
    setRemarks('');
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudent || !newStatus) return;

    try {
      await updateStatusMutation.mutateAsync({
        studentId: activeStudent.id,
        status: newStatus,
        remarks: remarks || undefined,
      });
      toast.success('Admission status updated successfully');
      setActiveStudent(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update admission status');
    }
  };

  const students = data?.data || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 10, totalPages: 1 };

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Admissions Management
            </h1>
            <Badge variant="purple">Education</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track college application submissions, confirmations, transfers, and admission statuses.
          </p>
        </div>

        <div className="flex items-center gap-2.5 no-print">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="h-9 text-xs font-semibold"
          >
            <Printer className="h-4 w-4 mr-1.5" />
            Print / PDF
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="h-9 text-xs font-semibold"
          >
            <RefreshCw className={`h-4 w-4 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          <Link href="/students">
            <Button size="sm" className="h-9 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-xs">
              <UserCheck className="h-4 w-4 mr-1.5" />
              All Students 360°
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card className="no-print shadow-2xs">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by student name, phone number, or student ID..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              {(isSuperAdmin || accessibleBranches.length > 1) && (
                <select
                  value={selectedBranch}
                  onChange={(e) => {
                    setSelectedBranch(e.target.value);
                    setPage(1);
                  }}
                  className="py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none"
                >
                  <option value="">All Branches</option>
                  {accessibleBranches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setPage(1);
                }}
                className="py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none"
              >
                <option value="">All Admission Statuses</option>
                {ADMISSION_STATUS_OPTIONS.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(e.target.value);
                  setPage(1);
                }}
                className="py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none"
              >
                <option value="">All Academic Years</option>
                {academicYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              {(search || selectedStatus || selectedYear || selectedBranch) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setSelectedStatus('');
                    setSelectedYear('');
                    setSelectedBranch('');
                    setPage(1);
                  }}
                  className="text-xs text-rose-600 font-medium"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Admissions Table */}
      <Card className="shadow-xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : students.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <Layers className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600">No student admissions found</p>
              <p className="text-xs text-slate-400 mt-1">Convert an enquiry into an admission to begin tracking.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 w-12 text-center">#</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">Course & College</th>
                    <th className="py-3 px-4">Admission Date</th>
                    <th className="py-3 px-4 text-center">Admission Status</th>
                    <th className="py-3 px-4">Fee Summary</th>
                    <th className="py-3 px-4 text-right no-print">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((student: any, idx: number) => {
                    const serial = (page - 1) * 10 + idx + 1;
                    const isConfirmed = student.admissionStatus === 'ADMISSION_CONFIRMED' || student.admissionStatus === 'ADMISSION_COMPLETED';

                    return (
                      <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 text-center font-bold text-slate-400">
                          {serial}
                        </td>
                        <td className="py-3.5 px-4">
                          <Link href={`/students/${student.id}`} className="font-bold text-slate-900 hover:text-rose-600 transition-colors">
                            {student.name}
                          </Link>
                          <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-1.5">
                            <span>{student.phone}</span>
                            {student.branch && (
                              <span className="text-slate-400">• Branch: {student.branch}</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-800 block">
                            {student.courseSelected || '—'}
                          </span>
                          <span className="text-[11px] text-slate-500 mt-0.5 block">
                            {student.collegePreferred || 'Direct Admission'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {formatDate(student.admissionDate)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              isConfirmed
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : student.admissionStatus === 'CANCELLED'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : student.admissionStatus === 'DOCUMENTS_PENDING'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {student.admissionStatus.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="text-[11px]">
                            <span className="font-semibold text-slate-800">Paid: ₹{student.feePaid?.toLocaleString() || 0}</span>
                            <span className="text-slate-400"> / Due: ₹{student.feeBalance?.toLocaleString() || 0}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right no-print">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenStatusModal(student)}
                              className="h-8 px-2.5 text-xs text-rose-600 hover:bg-rose-50 font-semibold"
                            >
                              Update Status
                            </Button>
                            <Link href={`/students/${student.id}`}>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2 text-xs text-slate-700 hover:bg-slate-100"
                                title="Open Student File 360°"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </Button>
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 no-print">
              <Pagination
                page={meta.page}
                limit={meta.limit}
                total={meta.total}
                totalPages={meta.totalPages}
                onPageChange={(p) => setPage(p)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Update Admission Status Modal */}
      {activeStudent && (
        <Modal
          isOpen={!!activeStudent}
          onClose={() => setActiveStudent(null)}
          title={`Update Admission Status: ${activeStudent.name}`}
        >
          <form onSubmit={handleUpdateStatus} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Current Status
              </label>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs font-bold text-slate-700">
                {activeStudent.admissionStatus.replace(/_/g, ' ')}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                New Admission Status *
              </label>
              <select
                required
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              >
                {ADMISSION_STATUS_OPTIONS.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Remarks / Staff Notes
              </label>
              <textarea
                rows={3}
                placeholder="Enter college confirmation number, submission date, or cancellation reason..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActiveStudent(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={updateStatusMutation.isPending}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold"
              >
                {updateStatusMutation.isPending ? 'Updating...' : 'Save Status Update'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
