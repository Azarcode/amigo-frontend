'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { useUpdateStudentStatus } from '../hooks/useStudents';
import { AdmissionStatus } from '../types/student.types';

const statusSchema = z.object({
  status: z.enum([
    'LEAD_CONVERTED',
    'DOCUMENTS_PENDING',
    'DOCUMENTS_SUBMITTED',
    'DOCUMENTS_VERIFIED',
    'COLLEGE_APPLICATION_SUBMITTED',
    'APPLICATION_UNDER_REVIEW',
    'ADMISSION_CONFIRMED',
    'FEE_PAYMENT_PENDING',
    'FEE_PAYMENT_COMPLETED',
    'ADMISSION_COMPLETED',
    'CANCELLED',
  ]),
  remarks: z.string().optional(),
});

type StatusFormData = z.infer<typeof statusSchema>;

export interface UpdateStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
  currentStatus: AdmissionStatus;
}

export function UpdateStatusModal({
  isOpen,
  onClose,
  studentId,
  currentStatus,
}: UpdateStatusModalProps) {
  const toast = useToast();
  const updateStatusMutation = useUpdateStudentStatus();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StatusFormData>({
    resolver: zodResolver(statusSchema),
    defaultValues: {
      status: currentStatus,
      remarks: '',
    },
  });

  const onSubmit = async (data: StatusFormData) => {
    try {
      await updateStatusMutation.mutateAsync({
        id: studentId,
        dto: {
          status: data.status as AdmissionStatus,
          remarks: data.remarks || undefined,
        },
      });
      toast.success('Admission status updated successfully');
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const statusOptions: { label: string; value: AdmissionStatus }[] = [
    { label: 'Stage 1: Lead Converted', value: 'LEAD_CONVERTED' },
    { label: 'Stage 2: Documents Pending', value: 'DOCUMENTS_PENDING' },
    { label: 'Stage 3: Documents Submitted', value: 'DOCUMENTS_SUBMITTED' },
    { label: 'Stage 4: Documents Verified', value: 'DOCUMENTS_VERIFIED' },
    { label: 'Stage 5: College Application Submitted', value: 'COLLEGE_APPLICATION_SUBMITTED' },
    { label: 'Stage 6: Application Under Review', value: 'APPLICATION_UNDER_REVIEW' },
    { label: 'Stage 7: Admission Confirmed', value: 'ADMISSION_CONFIRMED' },
    { label: 'Stage 8: Fee Payment Pending', value: 'FEE_PAYMENT_PENDING' },
    { label: 'Stage 9: Fee Payment Completed', value: 'FEE_PAYMENT_COMPLETED' },
    { label: 'Stage 10: Admission Process Completed', value: 'ADMISSION_COMPLETED' },
    { label: 'Stage 11: Cancelled', value: 'CANCELLED' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Student Admission Status"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <Select
          label="New Admission Stage *"
          options={statusOptions}
          error={errors.status?.message}
          {...register('status')}
        />

        <Textarea
          label="Remarks / Transition Notes (Optional)"
          placeholder="e.g. All documents verified by admissions team..."
          error={errors.remarks?.message}
          rows={3}
          {...register('remarks')}
        />

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            isLoading={isSubmitting}
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            Update Stage
          </Button>
        </div>
      </form>
    </Modal>
  );
}
