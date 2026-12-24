import type { PaymentParty } from '../types/student.types';

export const PAYMENT_PARTY_OPTIONS: {
  value: PaymentParty;
  label: string;
}[] = [
  { value: 'STUDENT', label: 'Student' },
  { value: 'AGENT', label: 'Agent' },
  { value: 'COLLEGE', label: 'College' },
  { value: 'AMIGO', label: 'AMIGO' },
  { value: 'OTHER', label: 'Other' },
];

export const PAYMENT_PARTY_LABELS: Record<PaymentParty, string> = {
  STUDENT: 'Student',
  AGENT: 'Agent',
  COLLEGE: 'College',
  AMIGO: 'AMIGO',
  OTHER: 'Other',
};

export const PAYMENT_PARTY_BADGE_CLASS: Record<PaymentParty, string> = {
  STUDENT: 'bg-sky-50 text-sky-700 border-sky-200/80',
  AGENT: 'bg-amber-50 text-amber-800 border-amber-200/80',
  COLLEGE: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  AMIGO: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  OTHER: 'bg-violet-50 text-violet-700 border-violet-200/80',
};

export function formatPaymentPartyLabel(
  party: PaymentParty,
  customName?: string | null,
): string {
  if (party === 'OTHER') {
    const trimmed = customName?.trim();
    return trimmed ? `${trimmed} (Other)` : PAYMENT_PARTY_LABELS.OTHER;
  }
  return PAYMENT_PARTY_LABELS[party];
}

export function normalizePaymentParty(
  value: PaymentParty | string | undefined | null,
  fallback: PaymentParty,
): PaymentParty {
  if (
    value === 'STUDENT' ||
    value === 'AGENT' ||
    value === 'COLLEGE' ||
    value === 'AMIGO' ||
    value === 'OTHER'
  ) {
    return value;
  }
  return fallback;
}

export function getPaymentDirectionValidationError(
  from: PaymentParty,
  to: PaymentParty,
): string | null {
  if (from === to && from !== 'OTHER') {
    return `Same-party transfer (${PAYMENT_PARTY_LABELS[from]} → ${PAYMENT_PARTY_LABELS[to]}) is not valid in a student payment ledger.`;
  }
  if (from === 'COLLEGE' && to === 'AGENT') {
    return 'Direct College to Agent transfers are not valid in a student payment ledger.';
  }
  return null;
}

export function getCustomPartyNameValidationError(
  from: PaymentParty,
  to: PaymentParty,
  fromName?: string | null,
  toName?: string | null,
): string | null {
  const cleanFrom = fromName?.trim() || '';
  const cleanTo = toName?.trim() || '';

  if (from === 'OTHER' && !cleanFrom) {
    return 'Please enter the person name for From (Other).';
  }
  if (to === 'OTHER' && !cleanTo) {
    return 'Please enter the person name for To (Other).';
  }
  if (
    from === 'OTHER' &&
    to === 'OTHER' &&
    cleanFrom.toLowerCase() === cleanTo.toLowerCase()
  ) {
    return 'From and To person names must be different when both are set to Other.';
  }
  return null;
}

export function getPaymentDirectionMeta(
  from: PaymentParty,
  to: PaymentParty,
  fromName?: string | null,
  toName?: string | null,
): {
  categoryLabel: string;
  summaryHint: string;
  affectsStudentBalance: 'CREDIT' | 'REFUND' | 'NONE';
} {
  if (from === 'STUDENT' && to === 'AMIGO') {
    return {
      categoryLabel: 'AMIGO Collection',
      summaryHint: 'Fee collected by AMIGO from Student • Credits student fee paid',
      affectsStudentBalance: 'CREDIT',
    };
  }
  if (from === 'STUDENT' && to === 'COLLEGE') {
    return {
      categoryLabel: 'Direct College Fee',
      summaryHint: 'Paid by Student directly to College • Credits student fee paid',
      affectsStudentBalance: 'CREDIT',
    };
  }
  if (from === 'STUDENT' && to === 'AGENT') {
    return {
      categoryLabel: 'Collected via Agent',
      summaryHint: 'Received by Agent from Student • Credits student fee paid',
      affectsStudentBalance: 'CREDIT',
    };
  }
  if (from === 'AMIGO' && to === 'COLLEGE') {
    return {
      categoryLabel: 'College Payment',
      summaryHint: 'Remitted by AMIGO to College • Tracked as college payout',
      affectsStudentBalance: 'NONE',
    };
  }
  if (from === 'AMIGO' && to === 'AGENT') {
    return {
      categoryLabel: 'Agent Payout',
      summaryHint: 'Paid by AMIGO to Agent • Tracked as agent payout/commission',
      affectsStudentBalance: 'NONE',
    };
  }
  if (from === 'AMIGO' && to === 'STUDENT') {
    return {
      categoryLabel: 'Student Refund',
      summaryHint: 'Refunded by AMIGO to Student • Adjusts net fee paid',
      affectsStudentBalance: 'REFUND',
    };
  }
  if (from === 'COLLEGE' && to === 'STUDENT') {
    return {
      categoryLabel: 'College Refund',
      summaryHint: 'Refunded by College to Student • Adjusts net fee paid',
      affectsStudentBalance: 'REFUND',
    };
  }
  if (from === 'COLLEGE' && to === 'AMIGO') {
    return {
      categoryLabel: 'College Settlement',
      summaryHint: 'Received by AMIGO from College • Tracked in AMIGO collections',
      affectsStudentBalance: 'NONE',
    };
  }
  if (from === 'AGENT' && to === 'AMIGO') {
    return {
      categoryLabel: 'Agent Remittance',
      summaryHint: 'Forwarded by Agent to AMIGO • Tracked in AMIGO collections',
      affectsStudentBalance: 'NONE',
    };
  }
  if (from === 'AGENT' && to === 'COLLEGE') {
    return {
      categoryLabel: 'Agent → College Transfer',
      summaryHint: 'Forwarded by Agent to College • Tracked in college payments',
      affectsStudentBalance: 'NONE',
    };
  }
  if (from === 'AGENT' && to === 'STUDENT') {
    return {
      categoryLabel: 'Agent Refund',
      summaryHint: 'Refunded by Agent to Student • Adjusts net fee paid',
      affectsStudentBalance: 'REFUND',
    };
  }
  if (from === 'STUDENT' && to === 'STUDENT') {
    return {
      categoryLabel: 'Student → Student Transfer',
      summaryHint: 'Internal student transfer/adjustment • Does not double-count net fee paid',
      affectsStudentBalance: 'NONE',
    };
  }
  if (from === 'COLLEGE' && to === 'COLLEGE') {
    return {
      categoryLabel: 'College → College Transfer',
      summaryHint: 'Inter-college / institutional transfer • Tracked in ledger without altering student fee paid',
      affectsStudentBalance: 'NONE',
    };
  }
  return {
    categoryLabel: `${formatPaymentPartyLabel(from, fromName)} → ${formatPaymentPartyLabel(to, toName)}`,
    summaryHint:
      from === 'OTHER' || to === 'OTHER'
        ? `Custom individual transfer (${formatPaymentPartyLabel(from, fromName)} → ${formatPaymentPartyLabel(to, toName)})`
        : 'Custom directional transfer',
    affectsStudentBalance:
      from === 'STUDENT' ? 'CREDIT' : to === 'STUDENT' ? 'REFUND' : 'NONE',
  };
}
