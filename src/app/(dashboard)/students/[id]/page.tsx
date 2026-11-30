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
  Printer,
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
import { useDeleteStudent, useReassignStudentAdmins, useStudent } from '@/features/students/hooks/useStudents';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';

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
      {/* ======================================================== */}
      {/* DEDICATED PRINT DOSSIER: CLEAN TABLE STRUCTURE          */}
      {/* ======================================================== */}
      <div className="print-only print-student-dossier space-y-4">
        {/* Document Header */}
        <div className="border-b-2 border-slate-900 pb-3 mb-4 flex justify-between items-start">
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">
              AMIGOS OVERSEAS EDUCATION CRM
            </h1>
            <p className="text-xs uppercase font-bold text-slate-600 tracking-wider">
              Student Admission File & Comprehensive Academic Dossier
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">
              Printed: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-[11px] text-slate-500 font-semibold">Stage: {student.admissionStatus}</p>
          </div>
        </div>

        {/* 1. Personal & Contact Information Table */}
        <div className="overflow-hidden border border-slate-300 rounded">
          <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
            1. Personal & Contact Information
          </div>
          <table className="w-full text-xs border-collapse">
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Student Name</td>
                <td className="w-1/4 font-bold text-slate-900 p-2 border-r border-slate-200">{student.name}</td>
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Gender</td>
                <td className="w-1/4 p-2 text-slate-800">{student.gender || '—'}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Primary Phone</td>
                <td className="p-2 font-medium text-slate-900 border-r border-slate-200">{student.phone}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Alternate Phone</td>
                <td className="p-2 text-slate-800">{student.alternatePhone || '—'}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Email Address</td>
                <td className="p-2 text-slate-800 border-r border-slate-200">{student.email || '—'}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Date of Birth</td>
                <td className="p-2 text-slate-800">{student.dob ? formatDate(student.dob) : '—'}</td>
              </tr>
              <tr>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">City / Place</td>
                <td className="p-2 text-slate-800 border-r border-slate-200">{student.studentPlace || '—'}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Residential Address</td>
                <td className="p-2 text-slate-800">{student.address || '—'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 2. Academic Program & Preferences Table */}
        <div className="overflow-hidden border border-slate-300 rounded">
          <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
            2. Academic Preferences & Enrollment Lifecycle
          </div>
          <table className="w-full text-xs border-collapse">
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Selected Course</td>
                <td className="w-1/4 font-bold text-slate-900 p-2 border-r border-slate-200">{student.courseSelected || '—'}</td>
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Preferred College / Univ</td>
                <td className="w-1/4 p-2 text-slate-800">{student.collegePreferred || '—'}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Highest Qualification</td>
                <td className="p-2 text-slate-800 border-r border-slate-200">{student.educationalQualification || '—'}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Study Mode</td>
                <td className="p-2 text-slate-800">{student.studyMode || '—'}</td>
              </tr>
              <tr>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Enrollment Date</td>
                <td className="p-2 text-slate-800 border-r border-slate-200">{formatDate(student.admissionDate)}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Current Admission Stage</td>
                <td className="p-2 font-bold text-indigo-900">{student.admissionStatus}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 3. Parent / Guardian & CRM Allocations */}
        <div className="overflow-hidden border border-slate-300 rounded">
          <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
            3. Parent / Guardian & Staff Allocation
          </div>
          <table className="w-full text-xs border-collapse">
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Father&apos;s Name</td>
                <td className="w-1/4 p-2 text-slate-800 border-r border-slate-200">{student.fatherName || '—'}</td>
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Mother&apos;s Name</td>
                <td className="w-1/4 p-2 text-slate-800">{student.motherName || '—'}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Parent Phone</td>
                <td className="p-2 text-slate-800 border-r border-slate-200">{student.parentPhone || '—'}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Assigned Counselor</td>
                <td className="p-2 font-medium text-slate-900">{student.assignedAgent?.name || 'Unassigned'}</td>
              </tr>
              <tr>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Supervising Admins</td>
                <td colSpan={3} className="p-2 text-slate-800">
                  {student.assignedAdmins && student.assignedAdmins.length > 0
                    ? student.assignedAdmins.map((a) => a.name).join(', ')
                    : 'None assigned'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 4. Tuition Fees & Financial Summary */}
        <div className="overflow-hidden border border-slate-300 rounded">
          <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
            4. Tuition Fees & Financial Overview
          </div>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-left">
                <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">Total Course Fee</th>
                <th className="p-2 border-r border-slate-200 font-semibold text-emerald-800">Total Fee Paid</th>
                <th className="p-2 border-r border-slate-200 font-semibold text-rose-800">Balance Due</th>
                <th className="p-2 font-semibold text-slate-700">Payment Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="p-2 font-bold text-slate-900 border-r border-slate-200">₹{student.totalFee.toLocaleString('en-IN')}</td>
                <td className="p-2 font-bold text-emerald-700 border-r border-slate-200">₹{student.feePaid.toLocaleString('en-IN')}</td>
                <td className="p-2 font-bold text-rose-700 border-r border-slate-200">₹{student.feeBalance.toLocaleString('en-IN')}</td>
                <td className="p-2 font-semibold text-slate-800">{student.feeStatus}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 5. Payment Transaction Ledger Table (if any) */}
        {student.payments && student.payments.length > 0 && (
          <div className="overflow-hidden border border-slate-300 rounded">
            <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
              5. Payment Transactions Ledger
            </div>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-2 border-r border-slate-200 w-12 font-semibold text-slate-600"># S.No</th>
                  <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">Date</th>
                  <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">Amount (INR)</th>
                  <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">Payment Method</th>
                  <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">Transaction Reference</th>
                  <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">Recorded By</th>
                  <th className="p-2 font-semibold text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {student.payments.map((p, idx) => (
                  <tr key={p.id} className="border-b border-slate-200">
                    <td className="p-2 border-r border-slate-200 text-slate-600 font-medium">{idx + 1}</td>
                    <td className="p-2 border-r border-slate-200">{formatDate(p.paymentDate)}</td>
                    <td className="p-2 border-r border-slate-200 font-bold text-slate-900">₹{p.amount.toLocaleString('en-IN')}</td>
                    <td className="p-2 border-r border-slate-200">{p.paymentMethod}</td>
                    <td className="p-2 border-r border-slate-200 font-mono text-[11px]">{p.paymentReference || '—'}</td>
                    <td className="p-2 border-r border-slate-200">{p.recordedBy?.name || 'System'}</td>
                    <td className="p-2 font-medium">{p.paymentStatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 6. Remarks and Special Instructions */}
        {student.remarks && (
          <div className="overflow-hidden border border-slate-300 rounded">
            <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
              6. Counselor Remarks & Special Notes
            </div>
            <div className="p-3 text-xs text-slate-800 bg-white leading-relaxed whitespace-pre-wrap">
              {student.remarks}
            </div>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* INTERACTIVE DASHBOARD VIEW (HIDDEN ON PRINT)             */}
      {/* ======================================================== */}
      <div className="no-print space-y-6">
        {/* Top Back Navigation & Quick Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            href="/students"
            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to All Students
          </Link>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="text-sm font-medium h-10 px-4 rounded-xl cursor-pointer"
              title="Print Student Dossier / Save as PDF"
            >
              <Printer className="h-4 w-4 mr-1.5 text-slate-600" />
              Print / PDF
            </Button>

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
        <Card className="border border-slate-200/80 shadow-sm">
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
              </div>

              {/* Assignments Summary Boxes */}
              <div className="flex items-center gap-3 flex-wrap">
                {/* Assigned Counselor */}
                <div className="bg-slate-50/80 px-3 py-2 rounded-lg border border-slate-200/80 flex items-center gap-2.5 min-w-[150px]">
                  <div className="h-8 w-8 rounded-md bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                    {student.assignedAgent ? student.assignedAgent.name.charAt(0) : '?'}
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                      Counselor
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
        <EntityRemindersCard
          studentId={student.id}
          entityName={student.name}
          sector="EDUCATION"
          defaultAssignedToId={student.assignedAgentId}
          defaultTaskType="DOCUMENT_SUBMISSION"
        />

        {/* Horizontal Tabs Navigation */}
        <div className="flex border-b border-slate-200 bg-white px-3 rounded-2xl shadow-sm overflow-x-auto gap-1">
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
        <div>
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

      {isPaymentModalOpen && (
        <RecordPaymentModal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          studentId={student.id}
          totalFee={student.totalFee}
          remainingBalance={student.feeBalance}
        />
      )}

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
