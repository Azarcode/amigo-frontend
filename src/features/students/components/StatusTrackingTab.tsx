'use client';

import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  History,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/common/Table';
import { useAuth } from '@/components/providers/AuthProvider';
import { formatDateTime } from '@/lib/utils';
import { AdmissionStatus, Student } from '../types/student.types';
import { ADMISSION_STATUS_DETAILS, AdmissionStatusBadge } from './AdmissionStatusBadge';
import { ReassignAgentModal } from './ReassignAgentModal';
import { UpdateStatusModal } from './UpdateStatusModal';

export interface StatusTrackingTabProps {
  student: Student;
}

const STAGES: { key: AdmissionStatus; title: string; subtitle: string }[] = [
  { key: 'LEAD_CONVERTED', title: 'Lead Converted', subtitle: 'Profile created from lead' },
  { key: 'DOCUMENTS_PENDING', title: 'Documents Pending', subtitle: 'Awaiting student certs' },
  { key: 'DOCUMENTS_SUBMITTED', title: 'Documents Submitted', subtitle: 'Uploaded to R2 storage' },
  { key: 'DOCUMENTS_VERIFIED', title: 'Documents Verified', subtitle: 'Checked & authenticated' },
  { key: 'COLLEGE_APPLICATION_SUBMITTED', title: 'College Application Sent', subtitle: 'Sent to institution' },
  { key: 'APPLICATION_UNDER_REVIEW', title: 'Application Under Review', subtitle: 'College reviewing file' },
  { key: 'ADMISSION_CONFIRMED', title: 'Admission Confirmed', subtitle: 'Offer letter issued' },
  { key: 'FEE_PAYMENT_PENDING', title: 'Fee Payment Pending', subtitle: 'Pending tuition fees' },
  { key: 'FEE_PAYMENT_COMPLETED', title: 'Fee Payment Completed', subtitle: 'Tuition fully cleared' },
  { key: 'ADMISSION_COMPLETED', title: 'Admission Completed', subtitle: 'Enrolled successfully' },
  { key: 'CANCELLED', title: 'Admission Cancelled', subtitle: 'Admission cancelled / withdrawn' },
];

export function StatusTrackingTab({ student }: StatusTrackingTabProps) {
  const { isPrivileged } = useAuth();
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isReassignModalOpen, setIsReassignModalOpen] = useState(false);

  const isCancelled = student.admissionStatus === 'CANCELLED';
  const currentStep = isCancelled ? 11 : (ADMISSION_STATUS_DETAILS[student.admissionStatus]?.step || 1);

  return (
    <div className="space-y-4">
      {/* Top Banner and Quick Stage Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-slate-800">11-Stage Admission Lifecycle</h3>
            <AdmissionStatusBadge status={student.admissionStatus} size="sm" />
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {isCancelled ? 'Step 11 of 11 (Cancelled)' : `Step ${currentStep} of 11`} • Assigned Agent:{' '}
            <strong className="text-slate-700 font-medium">
              {student.assignedAgent ? student.assignedAgent.name : 'Unassigned'}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-2 no-print">
          {isPrivileged && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => setIsReassignModalOpen(true)}
              className="text-xs"
            >
              <UserCheck className="h-3 w-3 mr-1 text-slate-600" />
              Reassign Counselor
            </Button>
          )}

          <Button
            size="xs"
            onClick={() => setIsStatusModalOpen(true)}
            className="text-xs shadow-xs"
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            Update Stage
          </Button>
        </div>
      </div>

      {/* 11-Stage Horizontal Stepper View */}
      <Card className="border border-slate-200 shadow-2xs overflow-hidden">
        <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-2.5 px-4">
          <CardTitle className="text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-indigo-600" />
            Horizontal Admission Pipeline (Stages 1–11)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3.5 sm:p-4 space-y-3">
          {isCancelled && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              <p className="font-bold text-rose-900">Stage 11: This admission has been marked as CANCELLED</p>
              <p className="mt-0.5 text-[11px] text-rose-700">
                Cancelled admissions are excluded from active admission counts and conversions. You can restore or change the stage anytime via &ldquo;Update Stage&rdquo;.
              </p>
            </div>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {STAGES.map((stage, index) => {
              const stageStep = index + 1;
              const isCancelStage = stage.key === 'CANCELLED';
              const isCompleted = !isCancelled && !isCancelStage && stageStep < currentStep;
              const isCurrent =
                (isCancelled && isCancelStage) || (!isCancelled && !isCancelStage && stageStep === currentStep);

              return (
                <div
                  key={stage.key}
                  className={`rounded-xl border p-2.5 transition-all flex flex-col justify-between gap-1.5 ${
                    isCurrent && isCancelStage
                      ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-500/15'
                      : isCurrent
                      ? 'bg-indigo-50/80 border-indigo-400 ring-2 ring-indigo-500/15'
                      : isCompleted
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : 'bg-slate-50/60 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold shrink-0 ${
                        isCurrent && isCancelStage
                          ? 'bg-rose-600 text-white'
                          : isCompleted
                          ? 'bg-emerald-600 text-white'
                          : isCurrent
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white text-slate-500 border border-slate-300'
                      }`}
                    >
                      {isCompleted ? <Check className="h-3.5 w-3.5" /> : stageStep}
                    </div>
                    {isCurrent && (
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                          isCancelStage
                            ? 'bg-rose-600 text-white'
                            : 'bg-indigo-600 text-white'
                        }`}
                      >
                        Current
                      </span>
                    )}
                    {isCompleted && (
                      <span className="text-[10px] text-emerald-700 font-semibold flex items-center gap-0.5">
                        <CheckCircle2 className="h-3 w-3" /> Done
                      </span>
                    )}
                  </div>

                  <div>
                    <div
                      className={`text-xs font-bold leading-snug ${
                        isCurrent && isCancelStage
                          ? 'text-rose-900'
                          : isCurrent
                          ? 'text-indigo-900'
                          : isCompleted
                          ? 'text-slate-900'
                          : 'text-slate-500'
                      }`}
                    >
                      {stage.title}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">
                      {stage.subtitle}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Status History Audit Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex items-center gap-2">
          <History className="h-3.5 w-3.5 text-indigo-600" />
          <div>
            <h3 className="text-xs font-bold text-slate-800">Status History & Audit Trail</h3>
            <p className="text-[11px] text-slate-500">
              Chronological audit of status transitions and recorded remarks
            </p>
          </div>
        </div>

        {(!student.statusHistory || student.statusHistory.length === 0) ? (
          <div className="p-5 text-center text-xs text-slate-400">
            No status changes recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-14"># S.No</TableHead>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Previous Stage</TableHead>
                  <TableHead>New Stage</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead className="text-right">Changed By</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {student.statusHistory.map((history, index) => (
                  <TableRow key={history.id}>
                    <TableCell className="font-semibold text-xs text-slate-500">
                      {index + 1}
                    </TableCell>
                    <TableCell className="font-medium text-slate-700 whitespace-nowrap text-[11px]">
                      {formatDateTime(history.createdAt)}
                    </TableCell>
                    <TableCell>
                      <AdmissionStatusBadge status={history.fromStatus} size="sm" />
                    </TableCell>
                    <TableCell>
                      <AdmissionStatusBadge status={history.toStatus} size="sm" />
                    </TableCell>
                    <TableCell className="text-slate-600 italic text-[11px]">
                      {history.remarks || '—'}
                    </TableCell>
                    <TableCell className="text-right font-medium text-slate-700 text-[11px]">
                      {history.changedBy ? history.changedBy.name : 'System'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {isStatusModalOpen && (
        <UpdateStatusModal
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          studentId={student.id}
          currentStatus={student.admissionStatus}
        />
      )}

      {isReassignModalOpen && (
        <ReassignAgentModal
          isOpen={isReassignModalOpen}
          onClose={() => setIsReassignModalOpen(false)}
          studentId={student.id}
          currentAgentId={student.assignedAgentId}
        />
      )}
    </div>
  );
}
