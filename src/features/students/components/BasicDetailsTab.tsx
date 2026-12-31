'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BadgePercent,
  Edit2,
  ExternalLink,
  GraduationCap,
  Home,
  IndianRupee,
  Lock,
  Phone,
  ShieldCheck,
  User,
  Users2,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate, formatDateTime } from '@/lib/utils';
import { useUpdateStudent } from '../hooks/useStudents';
import { Student } from '../types/student.types';
import { EditStudentModal } from './EditStudentModal';

export interface BasicDetailsTabProps {
  student: Student;
}

export function BasicDetailsTab({ student }: BasicDetailsTabProps) {
  const { user: currentUser, isSuperAdmin } = useAuth();
  const toast = useToast();
  const updateStudentMutation = useUpdateStudent();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);
  const [discountInput, setDiscountInput] = useState('');
  const [discountReasonInput, setDiscountReasonInput] = useState('');

  const originalFeeAmount =
    student.originalFee && student.originalFee > 0
      ? student.originalFee
      : student.discountAmount && student.discountAmount > 0
      ? student.totalFee + student.discountAmount
      : student.totalFee;
  const discountValue = Number(student.discountAmount || 0);
  const finalPayableAmount = Math.max(0, student.totalFee);

  const handleOpenDiscountModal = () => {
    setDiscountInput(String(discountValue));
    setDiscountReasonInput(student.discountReason || '');
    setIsDiscountModalOpen(true);
  };

  const handleSaveDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericDiscount = Number(discountInput || 0);
    if (numericDiscount < 0) {
      toast.error('Discount amount cannot be negative.');
      return;
    }
    if (numericDiscount > originalFeeAmount) {
      toast.error(`Discount cannot exceed original fee (₹${originalFeeAmount.toLocaleString('en-IN')}).`);
      return;
    }

    try {
      await updateStudentMutation.mutateAsync({
        id: student.id,
        dto: {
          originalFee: originalFeeAmount,
          discountAmount: numericDiscount,
          discountReason: discountReasonInput.trim() || undefined,
        },
      });
      toast.success('Student fee discount updated successfully');
      setIsDiscountModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner Quick Actions */}
      <div className="flex items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
        <div className="space-y-0.5">
          <h3 className="text-xs font-bold text-slate-800">Student Profile Overview</h3>
          <p className="text-[11px] text-slate-500">
            Enrolled on {formatDate(student.admissionDate)}
          </p>
          {student.convertedBy && (
            <p className="text-[11px] text-emerald-700 font-medium">
              {currentUser?.id && student.convertedBy.id === currentUser.id
                ? 'Student 360 was successfully created by you.'
                : `Student 360 was converted by ${student.convertedBy.name} (${
                    student.convertedBy.role === 'SUPER_ADMIN'
                      ? 'Super Admin'
                      : student.convertedBy.role.charAt(0) +
                        student.convertedBy.role.slice(1).toLowerCase()
                  }).`}{' '}
              <span className="text-slate-400 font-normal">
                • Converted on {formatDateTime(student.convertedAt)}
              </span>
            </p>
          )}
        </div>
        <Button
          size="xs"
          variant="outline"
          onClick={() => setIsEditModalOpen(true)}
          className="text-xs no-print"
        >
          <Edit2 className="h-3 w-3 mr-1 text-slate-600" />
          Edit Basic Details
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Personal Details */}
        <Card className="border border-slate-200">
          <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
            <User className="h-3.5 w-3.5 text-indigo-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">Personal Information</CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 text-xs space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Full Name</span>
                <span className="font-semibold text-slate-900">{student.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Gender</span>
                <span className="font-medium text-slate-900">{student.gender || '—'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Primary Phone</span>
                <span className="font-semibold text-slate-900 flex items-center gap-1 mt-0.5">
                  <Phone className="h-3 w-3 text-indigo-600" />
                  {student.phone}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Alternate Phone</span>
                <span className="text-slate-800">{student.alternatePhone || '—'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Email Address</span>
                <span className="text-slate-800 break-all">{student.email || '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Date of Birth</span>
                <span className="text-slate-800">{student.dob ? formatDate(student.dob) : '—'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">City / Place</span>
                <span className="text-slate-800">{student.studentPlace || '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Full Address</span>
                <span className="text-slate-800 text-[11px] leading-relaxed">{student.address || '—'}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Academic Details */}
        <Card className="border border-slate-200">
          <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
            <GraduationCap className="h-3.5 w-3.5 text-indigo-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">Academic & Admission</CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 text-xs space-y-2.5">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Course Selected</span>
              <span className="font-semibold text-slate-900">{student.courseSelected || '—'}</span>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Preferred College / Institution</span>
              <span className="font-medium text-slate-800">{student.collegePreferred || '—'}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Study Mode</span>
                <span className="font-medium text-slate-800">{student.studyMode || '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Admission Date</span>
                <span className="text-slate-800">{formatDate(student.admissionDate)}</span>
              </div>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Educational Qualification</span>
              <span className="text-slate-800">{student.educationalQualification || '—'}</span>
            </div>

            {student.remarks && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">General Remarks</span>
                <p className="text-slate-700 italic bg-slate-50 p-2 rounded border border-slate-100 mt-0.5 text-[11px]">
                  &ldquo;{student.remarks}&rdquo;
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Parent / Guardian Information */}
        <Card className="border border-slate-200">
          <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
            <Users2 className="h-3.5 w-3.5 text-indigo-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">Parent / Guardian Information</CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 text-xs space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Father&apos;s Name</span>
                <span className="font-medium text-slate-800">{student.fatherName || '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Mother&apos;s Name</span>
                <span className="font-medium text-slate-800">{student.motherName || '—'}</span>
              </div>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Parent / Guardian Phone</span>
              <span className="font-medium text-slate-800">{student.parentPhone || '—'}</span>
            </div>
          </CardContent>
        </Card>

        {/* Origin & Assignments */}
        <Card className="border border-slate-200">
          <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
            <Home className="h-3.5 w-3.5 text-indigo-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">Assignments & Origin</CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 text-xs space-y-2.5">
            {student.lead ? (
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/80 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                    Enquiry: {student.lead.studentName}
                  </span>
                  <Link
                    href={`/leads/${student.lead.id}`}
                    className="text-indigo-600 font-semibold hover:underline inline-flex items-center gap-1 text-[11px]"
                  >
                    View Original Lead <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
                <div className="text-slate-600">
                  <span className="block font-medium text-slate-800">{student.lead.studentName}</span>
                  <span className="text-[10px] text-slate-400">{student.lead.phoneNumber}</span>
                </div>
              </div>
            ) : (
              <p className="text-slate-400 italic text-[11px]">Enrolled directly without lead conversion.</p>
            )}

            <div className="pt-2 border-t border-slate-100 space-y-2">
              {(student.referredByAgent?.name || student.referredByAgentName) && (
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">Referred By</span>
                  <Link
                    href="/referrals"
                    className="font-semibold text-indigo-700 hover:underline"
                  >
                    {student.referredByAgent?.name || student.referredByAgentName}
                  </Link>
                </div>
              )}

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Created By</span>
                {student.createdBy ? (
                  <div className="space-y-0.5">
                    <span className="font-semibold text-slate-900 block">
                      {student.createdBy.name} (
                      {student.createdBy.role === 'SUPER_ADMIN'
                        ? 'Super Admin'
                        : student.createdBy.role.charAt(0) +
                          student.createdBy.role.slice(1).toLowerCase()}
                      )
                    </span>
                    <span className="text-[10px] text-slate-400 block">
                      {formatDateTime(student.createdByAt || student.createdAt)}
                    </span>
                  </div>
                ) : (
                  <span className="text-slate-400 italic text-[11px]">Unavailable</span>
                )}
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Assigned Staff</span>
                <span className="font-semibold text-slate-800">
                  {student.assignedAgent
                    ? `${student.assignedAgent.name} (${
                        student.assignedAgent.role === 'SUPER_ADMIN'
                          ? 'Super Admin'
                          : student.assignedAgent.role.charAt(0) +
                            student.assignedAgent.role.slice(1).toLowerCase()
                      })`
                    : 'Unassigned'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3 text-indigo-600" />
                  Assigned Managing Admins
                </span>
                <div className="flex items-center gap-1.5 flex-wrap mt-1">
                  {student.assignedAdmins && student.assignedAdmins.length > 0 ? (
                    student.assignedAdmins.map((a) => (
                      <span
                        key={a.id}
                        className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-medium"
                      >
                        {a.name} ({a.email})
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400 italic text-[11px]">No managing admins assigned</span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {isEditModalOpen && (
        <EditStudentModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          student={student}
        />
      )}

      {/* Dedicated Fee & Discount Section in Student Basic Details */}
      <Card className="border border-slate-200">
        <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center justify-between bg-slate-50/40">
          <div className="flex items-center gap-2">
            <BadgePercent className="h-3.5 w-3.5 text-rose-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Fee &amp; Discount Management
            </CardTitle>
          </div>
          {isSuperAdmin ? (
            <Button
              size="xs"
              variant="outline"
              onClick={handleOpenDiscountModal}
              className="text-xs text-rose-700 border-rose-200 hover:bg-rose-50 no-print cursor-pointer"
            >
              <BadgePercent className="h-3 w-3 mr-1" />
              {discountValue > 0 ? 'Modify Discount' : 'Apply Discount'}
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
              <Lock className="h-2.5 w-2.5" />
              Super Admin Only
            </span>
          )}
        </CardHeader>
        <CardContent className="p-3.5 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
              <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                Original Fee Amount
              </span>
              <span className="text-sm font-bold font-mono text-slate-900 mt-0.5 block">
                ₹{originalFeeAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80">
              <span className="text-[10px] font-semibold uppercase text-amber-700 block">
                Discount Amount
              </span>
              <span className="text-sm font-bold font-mono text-amber-800 mt-0.5 block">
                - ₹{discountValue.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
              <span className="text-[10px] font-semibold uppercase text-emerald-700 block">
                Final Payable Amount
              </span>
              <span className="text-sm font-bold font-mono text-emerald-800 mt-0.5 block">
                ₹{finalPayableAmount.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {(discountValue > 0 || student.discountReason || student.discountAppliedBy) && (
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/70 text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-slate-700">Audit Note:</span>{' '}
                {student.discountReason || 'Discount applied by Super Admin'}
              </div>
              {student.discountAppliedBy && (
                <div className="text-slate-500">
                  By <strong className="text-slate-700">{student.discountAppliedBy.name}</strong>
                  {student.discountAppliedAt ? ` • ${formatDateTime(student.discountAppliedAt)}` : ''}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Super Admin Discount Modal */}
      {isSuperAdmin && isDiscountModalOpen && (
        <Modal
          isOpen={isDiscountModalOpen}
          onClose={() => setIsDiscountModalOpen(false)}
          title={`Manage Fee Discount: ${student.name}`}
          size="md"
        >
          <form onSubmit={handleSaveDiscount} className="space-y-3">
            <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-500 block">Original Fee</span>
                <strong className="font-mono text-slate-900">
                  ₹{originalFeeAmount.toLocaleString('en-IN')}
                </strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-amber-700 block">Discount</span>
                <strong className="font-mono text-amber-700">
                  - ₹{Math.max(0, Number(discountInput || 0)).toLocaleString('en-IN')}
                </strong>
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-emerald-700 block">Final Payable</span>
                <strong className="font-mono text-emerald-700">
                  ₹{Math.max(0, originalFeeAmount - Math.max(0, Number(discountInput || 0))).toLocaleString('en-IN')}
                </strong>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Discount Amount (₹) *
              </label>
              <div className="relative">
                <IndianRupee className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min={0}
                  max={originalFeeAmount}
                  step="any"
                  required
                  value={discountInput}
                  onChange={(e) => setDiscountInput(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-slate-300 bg-white font-mono focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Discount Reason / Authorization Note
              </label>
              <textarea
                rows={2}
                value={discountReasonInput}
                onChange={(e) => setDiscountReasonInput(e.target.value)}
                placeholder="e.g. Merit scholarship, sibling concession, early bird waiver..."
                className="w-full p-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDiscountModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                isLoading={updateStudentMutation.isPending}
                disabled={updateStudentMutation.isPending}
                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Save Discount
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
