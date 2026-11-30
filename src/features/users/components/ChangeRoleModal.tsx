'use client';

import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { useToast } from '@/components/common/Toast';
import { Role, SafeUser } from '@/features/auth/types/auth.types';
import { useChangeUserRole } from '../hooks/useUsers';
import { getErrorMessage } from '@/lib/api/errors';
import { Alert } from '@/components/common/Alert';

export interface ChangeRoleModalProps {
  user: SafeUser | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ChangeRoleModal({
  user,
  isOpen,
  onClose,
}: ChangeRoleModalProps) {
  const toast = useToast();
  const [role, setRole] = useState<Role>(user?.role || 'STAFF');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const changeRoleMutation = useChangeUserRole();

  React.useEffect(() => {
    if (user) {
      setRole(user.role);
      setErrorMsg(null);
    }
  }, [user]);

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      await changeRoleMutation.mutateAsync({
        id: user.id,
        dto: { role },
      });
      toast.success(`Role updated to ${role} for ${user.name}`);
      onClose();
    } catch (err) {
      setErrorMsg(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change User System Role"
      description={`Update role permissions for ${user.name} (${user.email}).`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

        <Select
          label="Assigned Role"
          value={role}
          onChange={(e) => setRole(e.target.value as Role)}
          options={[
            { label: 'ADMIN — Full system access & role management', value: 'ADMIN' },
            { label: 'MANAGER — Manage leads and staff assignments', value: 'MANAGER' },
            { label: 'STAFF — Handle assigned student leads', value: 'STAFF' },
            { label: 'AGENT — External outreach & lead follow-up', value: 'AGENT' },
          ]}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="outline"
            type="button"
            onClick={onClose}
            disabled={changeRoleMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={changeRoleMutation.isPending}
          >
            {changeRoleMutation.isPending ? 'Updating...' : 'Update Role'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
