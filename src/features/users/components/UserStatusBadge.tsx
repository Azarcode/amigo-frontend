import React from 'react';
import { Badge } from '@/components/common/Badge';
import { UserStatus } from '@/features/auth/types/auth.types';

export function UserStatusBadge({ status }: { status: UserStatus }) {
  const map: Record<UserStatus, { label: string; variant: 'success' | 'default' | 'danger' }> = {
    ACTIVE: { label: 'Active', variant: 'success' },
    INACTIVE: { label: 'Inactive', variant: 'default' },
    SUSPENDED: { label: 'Suspended', variant: 'danger' },
  };

  const current = map[status] || { label: status, variant: 'default' };

  return <Badge variant={current.variant}>{current.label}</Badge>;
}
