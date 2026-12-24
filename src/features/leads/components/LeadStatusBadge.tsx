import React from 'react';
import { cn } from '@/lib/utils';
import { LeadStatus } from '../types/lead.types';

export function LeadStatusBadge({
  status,
  size = 'sm',
  className,
}: {
  status: LeadStatus;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const config: Record<
    LeadStatus,
    { label: string; pill: string; dot: string }
  > = {
    NEW: {
      label: 'New',
      pill: 'bg-purple-50/80 text-purple-700 border-purple-200',
      dot: 'bg-purple-500',
    },
    CONTACTED: {
      label: 'Contacted',
      pill: 'bg-blue-50/80 text-blue-700 border-blue-200',
      dot: 'bg-blue-500',
    },
    COUNSELLING_DONE: {
      label: 'Counselling Done',
      pill: 'bg-indigo-50/80 text-indigo-700 border-indigo-200',
      dot: 'bg-indigo-500',
    },
    PARENT_CONTACTED: {
      label: 'Parent Contacted',
      pill: 'bg-violet-50/80 text-violet-700 border-violet-200',
      dot: 'bg-violet-500',
    },
    INTERESTED: {
      label: 'Interested',
      pill: 'bg-emerald-50/80 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500',
    },
    COLLEGE_VISIT_PLANNED: {
      label: 'College Visit Planned',
      pill: 'bg-amber-50/80 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    },
    APPLICATION_STARTED: {
      label: 'Application Started',
      pill: 'bg-orange-50/80 text-orange-700 border-orange-200',
      dot: 'bg-orange-500',
    },
    ADMISSION_PROCESSING: {
      label: 'Admission Processing',
      pill: 'bg-amber-50/80 text-amber-700 border-amber-200',
      dot: 'bg-amber-600',
    },
    ADMISSION_CONFIRMED: {
      label: 'Admission Confirmed',
      pill: 'bg-emerald-50/80 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-600',
    },
    NOT_INTERESTED: {
      label: 'Not Interested',
      pill: 'bg-slate-100/80 text-slate-600 border-slate-200',
      dot: 'bg-slate-400',
    },
    HOT: {
      label: 'Hot',
      pill: 'bg-rose-50/80 text-rose-700 border-rose-200',
      dot: 'bg-rose-500',
    },
    WARM: {
      label: 'Warm',
      pill: 'bg-amber-50/80 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    },
    COLD: {
      label: 'Cold',
      pill: 'bg-slate-100/80 text-slate-600 border-slate-200',
      dot: 'bg-slate-400',
    },
    FOLLOW_UP: {
      label: 'Follow Up',
      pill: 'bg-indigo-50/80 text-indigo-700 border-indigo-200',
      dot: 'bg-indigo-500',
    },
    CONVERTED: {
      label: 'Converted',
      pill: 'bg-emerald-50/80 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500',
    },
    LOST: {
      label: 'Lost',
      pill: 'bg-zinc-100 text-zinc-600 border-zinc-200',
      dot: 'bg-zinc-400',
    },
  };

  const item = config[status] || {
    label: status,
    pill: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium border shadow-2xs shrink-0 select-none',
        size === 'md' ? 'px-3 py-1 text-xs sm:text-sm font-semibold' : 'px-2.5 py-0.5 text-xs font-medium',
        item.pill,
        className,
      )}
    >
      <span className={cn('h-2 w-2 rounded-full shrink-0', item.dot)} />
      {item.label}
    </span>
  );
}
