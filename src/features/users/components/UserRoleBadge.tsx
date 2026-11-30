import React from 'react';
import { Badge } from '@/components/common/Badge';
import { Role } from '@/features/auth/types/auth.types';

export function UserRoleBadge({ role }: { role: Role }) {
  const map: Record<Role, { label: string; variant: 'purple' | 'info' | 'success' | 'orange' | 'danger' }> = {
    SUPER_ADMIN: { label: 'Super Admin', variant: 'danger' },
    ADMIN: { label: 'Admin', variant: 'purple' },
    MANAGER: { label: 'Manager', variant: 'info' },
    STAFF: { label: 'Staff', variant: 'success' },
    AGENT: { label: 'Agent', variant: 'orange' },
  };

  const current = map[role] || { label: role, variant: 'info' };

  return <Badge variant={current.variant}>{current.label}</Badge>;
}
