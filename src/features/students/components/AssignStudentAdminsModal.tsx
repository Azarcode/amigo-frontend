'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { AdminAssignmentManager } from '@/components/common/AdminAssignmentManager';
import { useToast } from '@/components/common/Toast';
import { useUsers } from '@/features/users/hooks/useUsers';
import { useReassignStudentAdmins } from '../hooks/useStudents';
import { getErrorMessage } from '@/lib/api/errors';

export interface AssignStudentAdminsModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
  studentTitle: string;
  initialAdminIds?: string[];
}

export function AssignStudentAdminsModal({
  isOpen,
  onClose,
  studentId,
  studentTitle,
  initialAdminIds = [],
}: AssignStudentAdminsModalProps) {
  const toast = useToast();
  const [selectedAdminIds, setSelectedAdminIds] = useState<string[]>(initialAdminIds);
  const { data: usersData, isLoading: isLoadingUsers } = useUsers({ limit: 100 });
  const reassignMutation = useReassignStudentAdmins();

  useEffect(() => {
    setSelectedAdminIds(initialAdminIds);
  }, [initialAdminIds, isOpen]);

  const handleSave = async () => {
    try {
      await reassignMutation.mutateAsync({
        id: studentId,
        adminIds: selectedAdminIds,
      });
      toast.success('Managing admins assigned successfully');
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Assign Managing Admins & Supervisors"
      maxWidth="lg"
    >
      <div className="space-y-5">
        <p className="text-sm text-slate-600">
          Assign one or more administrators, managers, or supervisors to oversee and monitor{' '}
          <strong className="text-slate-900">{studentTitle}</strong>.
        </p>

        <AdminAssignmentManager
          assignedAdminIds={selectedAdminIds}
          onChange={setSelectedAdminIds}
          users={usersData?.data || []}
          isLoading={isLoadingUsers}
          disabled={reassignMutation.isPending}
          label="Managing Administrators & Supervisors"
          helperText="Assigned administrators will have oversight and receive status notifications for this student. You can search to add or click remove on any individual admin."
        />

        <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={reassignMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            isLoading={reassignMutation.isPending}
          >
            Save Assignments
          </Button>
        </div>
      </div>
    </Modal>
  );
}
