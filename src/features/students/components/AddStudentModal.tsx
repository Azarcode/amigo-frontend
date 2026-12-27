'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { UserPlus } from 'lucide-react';
import { Alert } from '@/components/common/Alert';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { useCreateStudent } from '../hooks/useStudents';

const manualStudentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Student name must be at least 2 characters'),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number')
    .regex(/^[\d+\s().-]+$/, 'Phone number contains invalid characters'),
});

type ManualStudentFormData = z.infer<typeof manualStudentSchema>;

export interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddStudentModal({ isOpen, onClose }: AddStudentModalProps) {
  const router = useRouter();
  const toast = useToast();
  const createStudentMutation = useCreateStudent();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ManualStudentFormData>({
    resolver: zodResolver(manualStudentSchema),
    defaultValues: {
      name: '',
      phone: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({ name: '', phone: '' });
      setErrorMsg(null);
    }
  }, [isOpen, reset]);

  const onSubmit = async (data: ManualStudentFormData) => {
    setErrorMsg(null);
    try {
      const created = await createStudentMutation.mutateAsync({
        name: data.name.trim(),
        phone: data.phone.trim(),
      });
      toast.success(`Student "${created.name}" (${created.studentId}) created`);
      onClose();
      router.push(`/students/${created.id}`);
    } catch (err) {
      const msg = getErrorMessage(err);
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manual Student Entry"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <p className="text-xs text-slate-500">
          Create a Student 360 record directly with name and phone number. You will be taken to the student&apos;s full profile immediately to add remaining details.
        </p>

        {errorMsg && (
          <Alert variant="error" title="Could not create student">
            {errorMsg}
          </Alert>
        )}

        <div className="space-y-3">
          <Input
            label="Student Name *"
            placeholder="Enter student's full name"
            autoFocus
            error={errors.name?.message}
            {...register('name')}
          />

          <Input
            label="Phone Number *"
            placeholder="e.g. +91 9876543210"
            error={errors.phone?.message}
            {...register('phone')}
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting || createStudentMutation.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            isLoading={isSubmitting || createStudentMutation.isPending}
            className="bg-slate-900 hover:bg-slate-800 text-white font-semibold"
          >
            <UserPlus className="h-4 w-4 mr-1.5" />
            Create Student
          </Button>
        </div>
      </form>
    </Modal>
  );
}
