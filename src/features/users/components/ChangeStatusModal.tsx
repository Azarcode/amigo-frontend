'use client';

import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { useToast } from '@/components/common/Toast';
import { SafeUser, UserStatus } from '@/features/auth/types/auth.types';
import { useChangeUserStatus } from '../hooks/useUsers';
import { getErrorMessage } from '@/lib/api/errors';
import { Alert } from '@/components/common/Alert';

export interface ChangeStatusModalProps {
  user: SafeUser | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ChangeStatusModal({
  user,
  isOpen,
  onClose,
}: ChangeStatusModalProps) {
  const toast = useToast();
  const [status, setStatus] = useState<UserStatus>(user?.status || 'ACTIVE');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const changeStatusMutation = useChangeUserStatus();

  React.useEffect(() => {
    if (user) {
      setStatus(user.status);
      setErrorMsg(null);
    }
  }, [user]);

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await changeStatusMutation.mutateAsync({
        id: user.id,
        dto: { status },
      });
      toast.success(`Account status updated for ${user.name} (${user.email})`);
      onClose();
    } catch (err) {
      setErrorMsg(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update User Account Status"
      description={`Change account status for ${user.name} (${user.email})`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

        <Select
          label="Account Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as UserStatus)}
          options={[
            { label: 'Active — Can log in and manage assigned leads', value: 'ACTIVE' },
            { label: 'Inactive — Account temporarily disabled', value: 'INACTIVE' },
            { label: 'Suspended — Access blocked by administrator', value: 'SUSPENDED' },
          ]}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="outline"
            type="button"
            onClick={onClose}
            disabled={changeStatusMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={changeStatusMutation.isPending}
          >
            {changeStatusMutation.isPending ? 'Saving...' : 'Save Status'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
