'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import {
  DailyWorkStatus,
  WorkTaskPriority,
  WorkTaskStatus,
} from '../types/daily-work.types';

export function WorkStatusBadge({ status }: { status: DailyWorkStatus }) {
  const styles: Record<DailyWorkStatus, { label: string; cls: string }> = {
    COMPLETED: {
      label: 'Completed',
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    PARTIALLY_COMPLETED: {
      label: 'Partially Completed',
      cls: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    PENDING: {
      label: 'Pending',
      cls: 'bg-slate-100 text-slate-700 border-slate-200',
    },
  };
  const item = styles[status] ?? styles.PENDING;
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap',
        item.cls,
      )}
    >
      {item.label}
    </span>
  );
}

export function TaskPriorityBadge({ priority }: { priority: WorkTaskPriority }) {
  const styles: Record<WorkTaskPriority, { label: string; cls: string }> = {
    LOW: {
      label: 'Low',
      cls: 'bg-slate-100 text-slate-700 border-slate-200',
    },
    MEDIUM: {
      label: 'Medium',
      cls: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    HIGH: {
      label: 'High',
      cls: 'bg-rose-50 text-rose-700 border-rose-200',
    },
  };
  const item = styles[priority] ?? styles.MEDIUM;
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap',
        item.cls,
      )}
    >
      {item.label}
    </span>
  );
}

export function TaskStatusBadge({ status }: { status: WorkTaskStatus }) {
  const styles: Record<WorkTaskStatus, { label: string; cls: string }> = {
    ASSIGNED: {
      label: 'Assigned',
      cls: 'bg-blue-50 text-blue-700 border-blue-200',
    },
    IN_PROGRESS: {
      label: 'In Progress',
      cls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    COMPLETED: {
      label: 'Completed',
      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    OVERDUE: {
      label: 'Overdue',
      cls: 'bg-rose-50 text-rose-700 border-rose-300',
    },
  };
  const item = styles[status] ?? styles.ASSIGNED;
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap',
        item.cls,
      )}
    >
      {item.label}
    </span>
  );
}
