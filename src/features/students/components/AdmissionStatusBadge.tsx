import React from 'react';
import { cn } from '@/lib/utils';
import { AdmissionStatus } from '../types/student.types';

export const ADMISSION_STATUS_DETAILS: Record<
  AdmissionStatus,
  { label: string; step: number; pill: string; dot: string }
> = {
  LEAD_CONVERTED: {
    label: '1. Lead Converted',
    step: 1,
    pill: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
  },
  DOCUMENTS_PENDING: {
    label: '2. Docs Pending',
    step: 2,
    pill: 'bg-amber-50/80 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  DOCUMENTS_SUBMITTED: {
    label: '3. Docs Submitted',
    step: 3,
    pill: 'bg-blue-50/80 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
  },
  DOCUMENTS_VERIFIED: {
    label: '4. Docs Verified',
    step: 4,
    pill: 'bg-cyan-50/80 text-cyan-700 border-cyan-200',
    dot: 'bg-cyan-500',
  },
  COLLEGE_APPLICATION_SUBMITTED: {
    label: '5. Application Sent',
    step: 5,
    pill: 'bg-indigo-50/80 text-indigo-700 border-indigo-200',
    dot: 'bg-indigo-500',
  },
  APPLICATION_UNDER_REVIEW: {
    label: '6. Under Review',
    step: 6,
    pill: 'bg-purple-50/80 text-purple-700 border-purple-200',
    dot: 'bg-purple-500',
  },
  ADMISSION_CONFIRMED: {
    label: '7. Confirmed',
    step: 7,
    pill: 'bg-emerald-50/80 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  FEE_PAYMENT_PENDING: {
    label: '8. Fee Pending',
    step: 8,
    pill: 'bg-amber-50/80 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  FEE_PAYMENT_COMPLETED: {
    label: '9. Fee Paid',
    step: 9,
    pill: 'bg-emerald-50/80 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  ADMISSION_COMPLETED: {
    label: '10. Admission Complete',
    step: 10,
    pill: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold',
    dot: 'bg-emerald-600',
  },
  CANCELLED: {
    label: '11. Cancelled',
    step: 11,
    pill: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold',
    dot: 'bg-rose-500',
  },
};

export function AdmissionStatusBadge({
  status,
  showStep = false,
  size = 'sm',
  className,
}: {
  status: AdmissionStatus;
  showStep?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const detail = ADMISSION_STATUS_DETAILS[status] || {
    label: status,
    step: 0,
    pill: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  };

  const text = showStep ? detail.label : detail.label.replace(/^\d+\.\s*/, '');

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium border shadow-2xs shrink-0 select-none',
        size === 'md' ? 'px-3 py-1 text-xs sm:text-sm font-semibold' : 'px-2.5 py-0.5 text-xs font-medium',
        detail.pill,
        className,
      )}
    >
      <span className={cn('h-2 w-2 rounded-full shrink-0', detail.dot)} />
      {text}
    </span>
  );
}
