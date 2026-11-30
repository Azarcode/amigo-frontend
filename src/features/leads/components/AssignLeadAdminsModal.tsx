'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { AdminAssignmentManager } from '@/components/common/AdminAssignmentManager';
import { SearchableSelect } from '@/components/common/SearchableSelect';
import { useToast } from '@/components/common/Toast';
import { useUsers } from '@/features/users/hooks/useUsers';
import { useUpdateLead } from '../hooks/useLeads';
import { getErrorMessage } from '@/lib/api/errors';

export interface AssignLeadAdminsModalProps {
  isOpen: boolean;
  onClose: () => void;
  leadId: string;
  leadTitle: string;
  initialCalledById?: string | null;
  initialAdminIds?: string[];
}

export function AssignLeadAdminsModal({
  isOpen,
  onClose,
  leadId,
  leadTitle,
  initialCalledById = '',
  initialAdminIds = [],
}: AssignLeadAdminsModalProps) {
  const toast = useToast();
  const [selectedCalledById, setSelectedCalledById] = useState<string>(initialCalledById || '');
  const [selectedAdminIds, setSelectedAdminIds] = useState<string[]>(initialAdminIds);
  const { data: usersData, isLoading: isLoadingUsers } = useUsers({ limit: 100 });
  const updateLeadMutation = useUpdateLead();

  useEffect(() => {
    setSelectedCalledById(initialCalledById || '');
    setSelectedAdminIds(initialAdminIds);
  }, [initialCalledById, initialAdminIds, isOpen]);

  const staffOptions = useMemo(
    () =>
      (usersData?.data || [])
        .filter((u) => u.status === 'ACTIVE')
        .map((u) => ({
          label: u.name,
          value: u.id,
          subLabel: u.email,
          badge: u.role,
        })),
    [usersData],
  );

  const handleSave = async () => {
    try {
      await updateLeadMutation.mutateAsync({
        id: leadId,
        dto: {
          calledById: selectedCalledById || '',
          adminIds: selectedAdminIds,
        },
      });
      toast.success('Lead assignment and collaborators updated');
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Assign Staff & Collaborators"
      maxWidth="lg"
    >
      <div className="space-y-4">
        <p className="text-xs text-slate-600">
          Assign or reassign the primary staff member and supervising collaborators for{' '}
          <strong className="text-slate-900">{leadTitle}</strong>.
        </p>

        <SearchableSelect
          label="Primary Assigned Staff / Counselor"
          options={staffOptions}
          value={selectedCalledById}
          onChange={setSelectedCalledById}
          allowUnassigned
          unassignedLabel="Unassigned"
          isLoading={isLoadingUsers}
          placeholder="Search staff by name or role..."
        />

        <div className="pt-3 border-t border-slate-100">
          <AdminAssignmentManager
            assignedAdminIds={selectedAdminIds}
            onChange={setSelectedAdminIds}
            users={usersData?.data || []}
            isLoading={isLoadingUsers}
            disabled={updateLeadMutation.isPending}
            label="Collaborators & Supervising Admins"
            helperText="Selected team members share monitoring and collaboration access over this lead."
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={updateLeadMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            isLoading={updateLeadMutation.isPending}
          >
            Save Assignment
          </Button>
        </div>
      </div>
    </Modal>
  );
}
