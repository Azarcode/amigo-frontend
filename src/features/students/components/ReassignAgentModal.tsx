'use client';

import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { UserCheck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { SearchableSelect } from '@/components/common/SearchableSelect';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { useUsers } from '@/features/users/hooks/useUsers';
import { getErrorMessage } from '@/lib/api/errors';
import { useReassignAgent } from '../hooks/useStudents';

const reassignSchema = z.object({
  agentId: z.string().optional(),
  remarks: z.string().optional(),
});

type ReassignFormData = z.infer<typeof reassignSchema>;

export interface ReassignAgentModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
  currentAgentId?: string | null;
}

export function ReassignAgentModal({
  isOpen,
  onClose,
  studentId,
  currentAgentId,
}: ReassignAgentModalProps) {
  const toast = useToast();
  const reassignMutation = useReassignAgent();
  const { data: usersData, isLoading: isLoadingUsers } = useUsers({ limit: 100 });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReassignFormData>({
    resolver: zodResolver(reassignSchema),
    defaultValues: {
      agentId: currentAgentId || '',
      remarks: '',
    },
  });

  const onSubmit = async (data: ReassignFormData) => {
    try {
      await reassignMutation.mutateAsync({
        id: studentId,
        dto: {
          agentId: data.agentId || null,
          remarks: data.remarks || undefined,
        },
      });
      toast.success('Assigned agent updated successfully');
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const agentOptions =
    usersData?.data
      .filter((u) => u.status === 'ACTIVE')
      .map((u) => ({
        label: u.name,
        value: u.id,
        subLabel: u.email,
        badge: u.role,
      })) || [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reassign Student Counselor / Agent"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Assigned Agent / Counselor
          </label>
          <Controller
            name="agentId"
            control={control}
            render={({ field }) => (
              <SearchableSelect
                options={agentOptions}
                value={field.value || ''}
                onChange={field.onChange}
                placeholder={isLoadingUsers ? 'Loading staff...' : 'Search and select counselor...'}
                allowUnassigned
                unassignedLabel="Unassigned (No counselor)"
                disabled={isLoadingUsers}
                error={errors.agentId?.message}
              />
            )}
          />
        </div>

        <Textarea
          label="Reassignment Reason / Note (Optional)"
          placeholder="e.g. Lead transferred due to region specialty..."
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
            <UserCheck className="h-3.5 w-3.5 mr-1" />
            Reassign Agent
          </Button>
        </div>
      </form>
    </Modal>
  );
}
