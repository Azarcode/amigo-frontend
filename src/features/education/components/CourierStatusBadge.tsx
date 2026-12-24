'use client';

import React from 'react';
import { CourierStatus, MovementStatus } from '../types/courier.types';

export const COURIER_STATUS_META: Record<
  CourierStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  DRAFT: {
    label: 'Draft',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  },
  READY_TO_DISPATCH: {
    label: 'Ready to Dispatch',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
  },
  DISPATCHED: {
    label: 'Dispatched',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    dotClass: 'bg-purple-500',
  },
  IN_TRANSIT: {
    label: 'In Transit',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    dotClass: 'bg-orange-500',
  },
  DELIVERED: {
    label: 'Delivered',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    dotClass: 'bg-teal-500',
  },
  RECEIVED_CONFIRMED: {
    label: 'Received & Confirmed',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  DELIVERY_FAILED: {
    label: 'Delivery Failed',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
  },
  RETURNED: {
    label: 'Returned',
    badgeClass: 'bg-zinc-200 text-zinc-800 border-zinc-300',
    dotClass: 'bg-zinc-600',
  },
};

export const MOVEMENT_STATUS_META: Record<
  MovementStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  PENDING: {
    label: 'Pending',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  },
  DISPATCHED: {
    label: 'Dispatched',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
  },
  IN_TRANSIT: {
    label: 'In Transit',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    dotClass: 'bg-orange-500',
  },
  DELIVERED: {
    label: 'Delivered',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    dotClass: 'bg-teal-500',
  },
  RECEIVED_CONFIRMED: {
    label: 'Received & Confirmed',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  FAILED_RETURNED: {
    label: 'Failed / Returned',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    dotClass: 'bg-rose-500',
  },
};

export function CourierStatusBadge({ status }: { status: CourierStatus }) {
  const cfg = COURIER_STATUS_META[status] || {
    label: status,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-medium select-none shrink-0 ${cfg.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  );
}

export function MovementStatusBadge({ status }: { status: MovementStatus }) {
  const cfg = MOVEMENT_STATUS_META[status] || {
    label: status,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    dotClass: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-medium select-none shrink-0 ${cfg.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  );
}
