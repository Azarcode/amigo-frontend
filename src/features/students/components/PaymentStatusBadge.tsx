import React from 'react';
import { Badge } from '@/components/common/Badge';
import { PaymentStatus } from '../types/student.types';

export function PaymentStatusBadge({
  status,
  size = 'sm',
}: {
  status: PaymentStatus;
  size?: 'sm' | 'md';
}) {
  const map: Record<PaymentStatus, { label: string; variant: 'success' | 'warning' | 'danger' | 'default' }> = {
    PAID: { label: 'Fully Paid', variant: 'success' },
    PARTIALLY_PAID: { label: 'Partially Paid', variant: 'warning' },
    PENDING: { label: 'Pending', variant: 'danger' },
    FAILED: { label: 'Failed', variant: 'danger' },
    REFUNDED: { label: 'Refunded', variant: 'default' },
  };

  const current = map[status] || { label: status, variant: 'default' };

  return <Badge variant={current.variant} size={size}>{current.label}</Badge>;
}
