'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Activity,
  ArrowLeft,
  Clock,
  CreditCard,
  Edit2,
  FileText,
  IndianRupee,
  Phone,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { AdmissionStatusBadge } from '@/features/students/components/AdmissionStatusBadge';
import { AssignStudentAdminsModal } from '@/features/students/components/AssignStudentAdminsModal';
import { BasicDetailsTab } from '@/features/students/components/BasicDetailsTab';
import { DocumentsTab } from '@/features/students/components/DocumentsTab';
import { EditStudentModal } from '@/features/students/components/EditStudentModal';
import { FeesPaymentsTab } from '@/features/students/components/FeesPaymentsTab';
import { PaymentStatusBadge } from '@/features/students/components/PaymentStatusBadge';
import { RecordPaymentModal } from '@/features/students/components/RecordPaymentModal';
import { StatusTrackingTab } from '@/features/students/components/StatusTrackingTab';
import { ActivityTab } from '@/features/students/components/ActivityTab';
import { UpdateStatusModal } from '@/features/students/components/UpdateStatusModal';
import { EntityRemindersCard } from '@/features/education/components/EntityRemindersCard';
import { useFeeStructures } from '@/features/education/hooks/useEducation';
import { useDeleteStudent, useReassignStudentAdmins, useStudent } from '@/features/students/hooks/useStudents';
import { calculateStructureTotalFee, findMatchingFeeStructure } from '@/features/students/utils/feeStructure';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/utils';

export default function StudentDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { isPrivileged } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<'basic' | 'documents' | 'fees' | 'status' | 'activity'>('basic');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isAssignAdminsModalOpen, setIsAssignAdminsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const { data: student, isLoading, isError } = useStudent(params.id);
  const { data: feeStructures } = useFeeStructures();
  const reassignAdminsMutation = useReassignStudentAdmins();
  const deleteStudentMutation = useDeleteStudent();

  const handleConfirmDelete = async () => {
    if (!student) return;
    try {
      await deleteStudentMutation.mutateAsync(student.id);
      toast.success(`Student ${student.name} (${student.studentId}) deleted successfully`);
      setIsDeleteModalOpen(false);
      router.push('/students');
    } catch (err: any) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRemoveSingleAdmin = async (adminId: string, adminName: string) => {
    if (!student) return;
    const currentAdminIds = student.assignedAdmins?.map((a) => a.id) || [];
    const nextAdminIds = currentAdminIds.filter((id) => id !== adminId);
    try {
      await reassignAdminsMutation.mutateAsync({
        id: student.id,
        adminIds: nextAdminIds,
      });
      toast.success(`Removed ${adminName} from student managers`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" message="Loading student profile..." />;
  }

  if (isError || !student) {
    return (
      <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
        <p className="text-xs text-rose-600 font-medium">
          Student profile not found or you are not authorized to view this record.
        </p>
        <Link href="/students" className="inline-block mt-3 text-xs text-indigo-600 font-semibold underline">
          Return to Students Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="space-y-6">
        {/* Top Back Navigation & Quick Actions */}
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            href="/students"
            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to All Students
          </Link>

          <div className="flex items-center gap-2.5 flex-wrap">

            {isPrivileged && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAssignAdminsModalOpen(true)}
                className="text-sm font-medium h-10 px-4 rounded-xl"
              >
                <ShieldCheck className="h-4 w-4 mr-1.5 text-slate-600" />
                Assign Admins
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditModalOpen(true)}
              className="text-sm font-medium h-10 px-4 rounded-xl"
            >
              <Edit2 className="h-4 w-4 mr-1.5 text-slate-600" />
              Edit Profile
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsStatusModalOpen(true)}
              className="text-sm font-medium h-10 px-4 rounded-xl"
            >
              <RefreshCw className="h-4 w-4 mr-1.5 text-indigo-600" />
              Update Stage
            </Button>

            <Button
              size="sm"
              onClick={() => setIsPaymentModalOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold h-10 px-4 rounded-xl shadow-xs"
            >
              <IndianRupee className="h-4 w-4 mr-1.5" />
              Record Payment
            </Button>

            {isPrivileged && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsDeleteModalOpen(true)}
                className="text-sm font-semibold h-10 px-4 rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 cursor-pointer"
                title="Delete Student"
              >
                <Trash2 className="h-4 w-4 mr-1.5" />
                Delete
              </Button>
            )}
          </div>
        </div>

        {/* Main Profile Header Banner */}
        <Card className="no-print border border-slate-200/80 shadow-sm">
          <CardContent className="p-6 sm:p-7">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    {student.name}
                  </h1>
                  <AdmissionStatusBadge status={student.admissionStatus} size="md" />
                  <PaymentStatusBadge status={student.feeStatus} />
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap pt-0.5">
                  <span className="flex items-center gap-1 font-semibold text-slate-800">
                    <Phone className="h-3 w-3 text-indigo-600" />
                    {student.phone}
                  </span>
                  {student.email && (
                    <span>{student.email}</span>
                  )}
                  <span>
                    Course: <strong className="text-slate-700 font-medium">{student.courseSelected || 'Not selected'}</strong>
                  </span>
                  <span>
                    College: <strong className="text-slate-700 font-medium">{student.collegePreferred || 'Not specified'}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap pt-1 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                    Created By:{' '}
                    {student.createdBy ? (
                      <>
                        {student.createdBy.name} (
                        {student.createdBy.role === 'SUPER_ADMIN'
                          ? 'Super Admin'
                          : student.createdBy.role.charAt(0) +
                            student.createdBy.role.slice(1).toLowerCase()}
                        )
                      </>
                    ) : (
                      'Unavailable'
                    )}
                  </span>
                  <span className="text-slate-400">
                    Created on {formatDateTime(student.createdByAt || student.createdAt)}
                  </span>
                </div>
              </div>

              {/* Assignments Summary Boxes */}
              <div className="flex items-center gap-3 flex-wrap">
                {/* Assigned Staff */}
                <div className="bg-slate-50/80 px-3 py-2 rounded-lg border border-slate-200/80 flex items-center gap-2.5 min-w-[150px]">
                  <div className="h-8 w-8 rounded-md bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                    {student.assignedAgent ? student.assignedAgent.name.charAt(0) : '?'}
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                      Assigned Staff
                    </span>
                    <span className="text-xs font-semibold text-slate-800 truncate block max-w-[120px]">
                      {student.assignedAgent ? student.assignedAgent.name : 'Unassigned'}
                    </span>
                  </div>
                </div>

                {/* Managing Admins */}
                <div className="flex flex-col gap-1.5 bg-slate-50/80 p-2.5 sm:p-3 rounded-xl border border-slate-200/80 min-w-[210px]">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-indigo-600" />
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                        Managing Admins ({student.assignedAdmins?.length || 0})
                      </span>
                    </div>
                    {isPrivileged && (
                      <button
                        type="button"
                        onClick={() => setIsAssignAdminsModalOpen(true)}
                        className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                      >
                        + Manage
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                    {student.assignedAdmins && student.assignedAdmins.length > 0 ? (
                      student.assignedAdmins.map((item) => (
                        <span
                          key={item.id}
                          className="inline-flex items-center gap-1.5 bg-white border border-slate-200/90 hover:border-slate-300 text-slate-800 pl-2 pr-1.5 py-0.5 rounded-lg text-xs font-medium shadow-2xs transition-colors"
                          title={item.email}
                        >
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                            {item.name.charAt(0).toUpperCase()}
                          </span>
                          <span className="truncate max-w-[120px]">{item.name}</span>
                          {isPrivileged && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSingleAdmin(item.id, item.name)}
                              disabled={reassignAdminsMutation.isPending}
                              className="p-0.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title={`Remove ${item.name}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </span>
                      ))
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400 italic text-xs">None assigned</span>
                        {isPrivileged && (
                          <button
                            type="button"
                            onClick={() => setIsAssignAdminsModalOpen(true)}
                            className="text-xs text-indigo-600 hover:underline font-medium cursor-pointer"
                          >
                            Assign now
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Student Deadline Reminders */}
        <div className="no-print">
          <EntityRemindersCard
            studentId={student.id}
            entityName={student.name}
            sector="EDUCATION"
            defaultAssignedToId={student.assignedAgentId}
            defaultTaskType="DOCUMENT_SUBMISSION"
          />
        </div>

        {/* Horizontal Tabs Navigation */}
        <div className="no-print flex border-b border-slate-200 bg-white px-3 rounded-2xl shadow-sm overflow-x-auto gap-1">
          <button
            onClick={() => setActiveTab('basic')}
            className={`flex items-center gap-2 py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'basic'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="h-4 w-4" />
            Basic Details
          </button>

          <button
            onClick={() => setActiveTab('documents')}
            className={`flex items-center gap-2 py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'documents'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="h-4 w-4" />
            Documents ({student.documents?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab('fees')}
            className={`flex items-center gap-2 py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'fees'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <CreditCard className="h-4 w-4" />
            Fees & Payments
          </button>

          <button
            onClick={() => setActiveTab('status')}
            className={`flex items-center gap-2 py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'status'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="h-4 w-4" />
            Status Tracking
          </button>

          <button
            onClick={() => setActiveTab('activity')}
            className={`flex items-center gap-2 py-3.5 px-4 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'activity'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Activity className="h-4 w-4" />
            Activity & Follow-ups ({student.activities?.length || 0})
          </button>
        </div>

        {/* Tab Panels */}
        <div className={activeTab === 'fees' ? '' : 'no-print'}>
          {activeTab === 'basic' && <BasicDetailsTab student={student} />}
          {activeTab === 'documents' && (
            <DocumentsTab
              studentId={student.id}
              studentName={student.name}
              studentPhone={student.phone}
              courseSelected={student.courseSelected}
              documents={student.documents || []}
            />
          )}
          {activeTab === 'fees' && <FeesPaymentsTab student={student} />}
          {activeTab === 'status' && <StatusTrackingTab student={student} />}
          {activeTab === 'activity' && <ActivityTab student={student} />}
        </div>
      </div>

      {/* Assign Admins Modal */}
      {isPrivileged && (
        <AssignStudentAdminsModal
          isOpen={isAssignAdminsModalOpen}
          onClose={() => setIsAssignAdminsModalOpen(false)}
          studentId={student.id}
          studentTitle={student.name}
          initialAdminIds={student.assignedAdmins?.map((a) => a.id) || []}
        />
      )}

      {/* Active Modals */}
      {isEditModalOpen && (
        <EditStudentModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          student={student}
        />
      )}

      {isStatusModalOpen && (
        <UpdateStatusModal
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          studentId={student.id}
          currentStatus={student.admissionStatus}
        />
      )}

      {isPaymentModalOpen && (() => {
        const matchedStructure = findMatchingFeeStructure(
          feeStructures,
          student.collegePreferred,
          student.courseSelected,
          student.academicYear,
        );
        const structureTotal = calculateStructureTotalFee(matchedStructure);
        const discount = Math.max(0, Number(student.discountAmount || 0));
        const gross =
          structureTotal > 0 && (student.originalFee ?? 0) === 0 && student.totalFee === 0
            ? structureTotal
            : (student.originalFee ?? 0) > 0
              ? Number(student.originalFee || 0)
              : Number(student.totalFee || 0) + discount;
        const effectiveTotal = Math.max(0, gross - discount);
        const remaining = Math.max(0, effectiveTotal - Number(student.feePaid || 0));

        return (
          <RecordPaymentModal
            isOpen={isPaymentModalOpen}
            onClose={() => setIsPaymentModalOpen(false)}
            studentId={student.id}
            student={student}
            matchedCollegeName={matchedStructure?.college?.name}
            totalFee={effectiveTotal}
            remainingBalance={remaining}
            existingPayments={student.payments || []}
          />
        );
      })()}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Student Record"
        message={
          student ? (
            <span>
              Are you sure you want to permanently delete student{' '}
              <strong className="text-slate-900">{student.name}</strong> (
              ID: {student.studentId})? This action cannot be undone.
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
