'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Download, GraduationCap, Printer, UserPlus } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Pagination } from '@/components/common/Pagination';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useToast } from '@/components/common/Toast';
import { studentsApi } from '@/features/students/api/students.api';
import { AddStudentModal } from '@/features/students/components/AddStudentModal';
import { StudentFilters } from '@/features/students/components/StudentFilters';
import { StudentTable } from '@/features/students/components/StudentTable';
import { useDeleteStudent, useStudents } from '@/features/students/hooks/useStudents';
import { QueryStudentsParams, Student } from '@/features/students/types/student.types';
import { getErrorMessage } from '@/lib/api/errors';
import { exportToCsv, formatDate } from '@/lib/utils';

export default function StudentsPage() {
  const toast = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [filters, setFilters] = useState<QueryStudentsParams>({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const { data, isLoading, isError, error, refetch } = useStudents(filters);
  const deleteStudentMutation = useDeleteStudent();

  const handleConfirmDelete = async () => {
    if (!studentToDelete) return;
    try {
      await deleteStudentMutation.mutateAsync(studentToDelete.id);
      toast.success(
        `Student ${studentToDelete.name} (${studentToDelete.studentId}) deleted successfully`,
      );
      setStudentToDelete(null);
    } catch (err: any) {
      toast.error(getErrorMessage(err));
      setStudentToDelete(null);
    }
  };

  const handleFilterChange = (newFilters: Partial<QueryStudentsParams>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters({
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      search: undefined,
      admissionStatus: undefined,
      feeStatus: undefined,
      assignedAgentId: undefined,
      collegePreferred: undefined,
      courseSelected: undefined,
      studyMode: undefined,
      academicYear: undefined,
      feeYear: undefined,
      branch: undefined,
    });
  };

  const handleSortChange = (field: NonNullable<QueryStudentsParams['sortBy']>) => {
    setFilters((prev) => {
      const isSameField = prev.sortBy === field;
      const newOrder = isSameField && prev.sortOrder === 'asc' ? 'desc' : 'asc';
      return {
        ...prev,
        sortBy: field,
        sortOrder: newOrder,
        page: 1,
      };
    });
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      // 1. Fetch first batch of records
      const firstBatch = await studentsApi.getStudents({
        ...filters,
        page: 1,
        limit: 5000,
      });

      if (!firstBatch?.data || firstBatch.data.length === 0) {
        toast.error('No students available to export matching current filters');
        return;
      }

      let allRecords = [...firstBatch.data];

      // 2. If records span across multiple pages, fetch remaining pages
      if (firstBatch.meta.totalPages > 1) {
        const remainingPagePromises = [];
        for (let p = 2; p <= firstBatch.meta.totalPages; p++) {
          remainingPagePromises.push(
            studentsApi.getStudents({
              ...filters,
              page: p,
              limit: 5000,
            }),
          );
        }
        const remainingBatches = await Promise.all(remainingPagePromises);
        for (const batch of remainingBatches) {
          if (batch?.data) {
            allRecords = allRecords.concat(batch.data);
          }
        }
      }

      const exportRows = allRecords.map((student, index) => ({
        'S.No': index + 1,
        'Full Name': student.name,
        'Phone Number': student.phone,
        'Alternate Phone': student.alternatePhone || '',
        'Email Address': student.email || '',
        'Selected Course': student.courseSelected || '',
        'Preferred College': student.collegePreferred || '',
        'Study Mode': student.studyMode || '',
        'Educational Qualification': student.educationalQualification || '',
        'Address / City': [student.studentPlace, student.address].filter(Boolean).join(', ') || '',
        'Father Name': student.fatherName || '',
        'Parent Phone': student.parentPhone || '',
        'Assigned Counselor / Agent': student.assignedAgent?.name || 'Unassigned',
        'Supervising Admins': student.assignedAdmins?.map((a) => a.name).join('; ') || 'None',
        'Admission Stage': student.admissionStatus.replace(/_/g, ' '),
        'Fee Payment Status': student.feeStatus,
        'Total Fee (INR)': student.totalFee,
        'Fee Paid (INR)': student.feePaid,
        'Fee Balance (INR)': student.feeBalance,
        'Admission Date': formatDate(student.admissionDate),
        'Conversion Date': formatDate(student.convertedAt),
        'Remarks': student.remarks || '',
      }));

      exportToCsv(`students_export_${new Date().toISOString().slice(0, 10)}`, exportRows);
      toast.success(`Successfully exported ${exportRows.length} students to CSV`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Official Print Header */}
      <div className="print-only mb-6 border-b-2 border-slate-900 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">AMIGOS CRM</h1>
            <p className="text-xs uppercase font-bold text-slate-600 tracking-wider">
              Enrolled Students Directory & Admission Status Report
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">
              Printed: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-[11px] text-slate-500">Total Enrolled Records: {data?.meta.total || 0}</p>
          </div>
        </div>
      </div>

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Enrolled Students
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage student profiles, documents, fee installments, and 10-stage admission lifecycles
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            disabled={isLoading || !data?.data?.length}
            className="h-10 px-4 text-sm font-medium rounded-xl cursor-pointer"
            title="Print Students Report / Save as PDF"
          >
            <Printer className="h-4 w-4 mr-1.5 text-slate-500" />
            Print Report
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={isLoading || isExporting || !data?.data?.length}
            isLoading={isExporting}
            className="h-10 px-4 text-sm font-medium rounded-xl"
          >
            <Download className="h-4 w-4 mr-1.5 text-slate-500" />
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </Button>

          <Link href="/leads">
            <Button
              variant="outline"
              size="sm"
              className="h-10 px-4 text-sm font-medium rounded-xl border-rose-200 text-rose-700 hover:bg-rose-50"
            >
              <GraduationCap className="h-4 w-4 mr-1.5" />
              Convert from Leads
            </Button>
          </Link>

          <Button
            type="button"
            size="sm"
            onClick={() => setIsAddModalOpen(true)}
            className="h-10 px-4 text-sm font-semibold rounded-xl shadow-xs bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
          >
            <UserPlus className="h-4 w-4 mr-1.5" />
            Add Student
          </Button>
        </div>
      </div>

      {/* Filter Component */}
      <div className="no-print">
        <StudentFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
        />
      </div>

      {/* Main Content Area */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <TableSkeleton rows={8} cols={8} />
          ) : isError ? (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-xl text-center space-y-3 text-xs">
              <p className="text-sm font-medium">{getErrorMessage(error)}</p>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                Retry Loading
              </Button>
            </div>
          ) : data ? (
            <div className="space-y-0">
              <StudentTable
                students={data.data}
                currentPage={data.meta.page}
                pageSize={data.meta.limit}
                onSortChange={handleSortChange}
                currentSortBy={filters.sortBy}
                currentSortOrder={filters.sortOrder}
                onDeleteStudent={(student) => setStudentToDelete(student)}
              />

              <Pagination
                page={data.meta.page}
                limit={data.meta.limit}
                total={data.meta.total}
                totalPages={data.meta.totalPages}
                onPageChange={(page) => handleFilterChange({ page })}
                onLimitChange={(limit) => handleFilterChange({ limit, page: 1 })}
              />
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Manual Entry Modal */}
      <AddStudentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!studentToDelete}
        onClose={() => setStudentToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Enrolled Student"
        message={
          studentToDelete ? (
            <span>
              Are you sure you want to permanently delete student{' '}
              <strong className="text-slate-900">{studentToDelete.name}</strong> (
              ID: {studentToDelete.studentId})? This action will remove academic profile details,
              documents, and uncollected fee schedules. It cannot be undone.
            </span>
          ) : null
        }
        confirmText="Permanently Delete"
        variant="danger"
        isLoading={deleteStudentMutation.isPending}
      />
    </div>
  );
}
