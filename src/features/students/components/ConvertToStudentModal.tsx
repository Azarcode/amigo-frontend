'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { Lead } from '@/features/leads/types/lead.types';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/utils';
import { useConvertLead } from '../hooks/useStudents';
import { Student } from '../types/student.types';

export interface ConvertToStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead;
}

function formatRoleLabel(role?: string | null): string {
  switch ((role || '').toUpperCase()) {
    case 'SUPER_ADMIN':
      return 'Super Admin';
    case 'ADMIN':
      return 'Admin';
    case 'MANAGER':
      return 'Manager';
    case 'AGENT':
      return 'Agent';
    case 'STAFF':
    default:
      return 'Staff';
  }
}

export function ConvertToStudentModal({
  isOpen,
  onClose,
  lead,
}: ConvertToStudentModalProps) {
  const router = useRouter();
  const toast = useToast();
  const { user: currentUser } = useAuth();
  const convertMutation = useConvertLead();
  const [convertedStudent, setConvertedStudent] = useState<Student | null>(null);

  const isAlreadyConverted =
    Boolean(convertedStudent) || lead.leadStatus === 'CONVERTED' || Boolean(lead.student);

  const activeStudentId = convertedStudent?.id || lead.student?.id;

  const convertedByUser =
    convertedStudent?.convertedBy ||
    lead.student?.convertedBy ||
    (convertedStudent ? currentUser : null);

  const convertedAtValue =
    convertedStudent?.convertedAt ||
    lead.student?.convertedAt ||
    convertedStudent?.createdAt ||
    null;

  const isConvertedByMe = Boolean(
    currentUser?.id &&
      ((convertedByUser && convertedByUser.id === currentUser.id) ||
        (convertedStudent && !convertedStudent.convertedById)),
  );

  const convertedByName = convertedByUser?.name || currentUser?.name || 'Staff User';
  const convertedByRoleLabel = formatRoleLabel(convertedByUser?.role || currentUser?.role);

  const handleConfirmConversion = async () => {
    if (convertMutation.isPending || isAlreadyConverted) return;
    try {
      const student = await convertMutation.mutateAsync({
        leadId: lead.id,
      });
      setConvertedStudent(student);
      toast.success('Student successfully converted!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleViewStudent = () => {
    onClose();
    if (activeStudentId) {
      router.push(`/students/${activeStudentId}`);
    } else {
      router.push('/students');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isAlreadyConverted ? 'Student Conversion Complete' : 'Convert to Student'}
      maxWidth="sm"
    >
      {isAlreadyConverted ? (
        <div className="space-y-4 py-1">
          <div className="flex flex-col items-center text-center space-y-2.5">
            <div className="h-11 w-11 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">
                Student successfully converted!
              </h3>
              <p className="text-xs font-medium text-emerald-700">
                {isConvertedByMe
                  ? 'Student 360 was successfully created by you.'
                  : `Student 360 was converted by ${convertedByName} (${convertedByRoleLabel}).`}
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs space-y-1.5 text-slate-600">
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Converted by:</span>
              <span className="font-semibold text-slate-900">{convertedByName}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Role:</span>
              <span className="font-semibold text-slate-900">{convertedByRoleLabel}</span>
            </div>
            {convertedAtValue && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Converted on:</span>
                <span className="font-semibold text-slate-900">
                  {formatDateTime(convertedAtValue)}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              size="sm"
              onClick={handleViewStudent}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-xs"
            >
              <span>View Student 360</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4 py-1">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="space-y-1 pt-0.5">
              <p className="text-sm font-semibold text-slate-900">
                Convert this lead into a student?
              </p>
              <p className="text-xs text-slate-500 leading-relaxed">
                All saved lead details, qualifications, college/course preferences, and staff ownership for{' '}
                <strong className="text-slate-700">{lead.studentName}</strong> will be carried into Student 360.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={convertMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleConfirmConversion}
              disabled={convertMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs"
            >
              {convertMutation.isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                  Converting...
                </>
              ) : (
                'Confirm Conversion'
              )}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
