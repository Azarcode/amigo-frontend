import React from 'react';
import { Badge } from '@/components/common/Badge';
import { CandidateStatus } from '../types/candidate.types';

export interface CandidateStatusBadgeProps {
  status: CandidateStatus;
  size?: 'sm' | 'md';
}

const CANDIDATE_STATUS_CONFIG: Record<
  CandidateStatus,
  {
    label: string;
    variant: 'default' | 'success' | 'warning' | 'danger' | 'info';
    className?: string;
  }
> = {
  REGISTERED: {
    label: 'Registered',
    variant: 'default',
    className: 'bg-slate-100 text-slate-700 border-slate-300',
  },
  PROFILE_REVIEWED: {
    label: 'Profile Reviewed',
    variant: 'info',
    className: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  SHORTLISTED: {
    label: 'Shortlisted',
    variant: 'info',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  INTERVIEW_SCHEDULED: {
    label: 'Interview Scheduled',
    variant: 'warning',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  INTERVIEW_COMPLETED: {
    label: 'Interview Completed',
    variant: 'info',
    className: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  },
  SELECTED: {
    label: 'Selected',
    variant: 'success',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold',
  },
  OFFER_RELEASED: {
    label: 'Offer Released',
    variant: 'success',
    className: 'bg-teal-50 text-teal-700 border-teal-200 font-semibold',
  },
  JOINED: {
    label: 'Joined Company',
    variant: 'success',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold',
  },
  REJECTED: {
    label: 'Rejected',
    variant: 'danger',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export function CandidateStatusBadge({ status, size = 'sm' }: CandidateStatusBadgeProps) {
  const config = CANDIDATE_STATUS_CONFIG[status] || {
    label: status,
    variant: 'default',
    className: '',
  };

  return (
    <Badge
      variant={config.variant}
      size={size}
      className={`border ${config.className}`}
    >
      {config.label}
    </Badge>
  );
}
