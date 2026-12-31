import type {
  CollectionFilterCategory,
  PaymentCategory,
  PaymentParty,
  Student,
  StudentPayment,
} from '../types/student.types';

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

export const PAYMENT_CATEGORY_OPTIONS: {
  value: PaymentCategory;
  label: string;
}[] = [
  { value: 'STUDENT_PAYMENT', label: 'Student Payment' },
  { value: 'COLLEGE_PAYMENT', label: 'College Payment' },
  { value: 'AGENT_COLLECTION', label: 'Agent Collection' },
  { value: 'AMIGO_COLLECTION', label: 'Amigo Collection' },
];

export const PAYMENT_CATEGORY_LABELS: Record<PaymentCategory, string> = {
  STUDENT_PAYMENT: 'Student Payment',
  COLLEGE_PAYMENT: 'College Payment',
  AGENT_COLLECTION: 'Agent Collection',
  AMIGO_COLLECTION: 'Amigo Collection',
};

export const PAYMENT_CATEGORY_BADGE_CLASS: Record<PaymentCategory, string> = {
  STUDENT_PAYMENT: 'bg-sky-50 text-sky-700 border-sky-200/90',
  COLLEGE_PAYMENT: 'bg-indigo-50 text-indigo-700 border-indigo-200/90',
  AGENT_COLLECTION: 'bg-amber-50 text-amber-800 border-amber-200/90',
  AMIGO_COLLECTION: 'bg-emerald-50 text-emerald-700 border-emerald-200/90',
};

export const PAYMENT_CATEGORY_CONFIG: Record<
  PaymentCategory,
  {
    label: string;
    fromOptions: PaymentParty[];
    toOptions: PaymentParty[];
    defaultFrom: PaymentParty;
    defaultTo: PaymentParty;
  }
> = {
  STUDENT_PAYMENT: {
    label: 'Student Payment',
    fromOptions: ['STUDENT', 'COLLEGE', 'AGENT', 'AMIGO'],
    toOptions: ['STUDENT', 'COLLEGE', 'AGENT', 'AMIGO'],
    defaultFrom: 'STUDENT',
    defaultTo: 'AMIGO',
  },
  AMIGO_COLLECTION: {
    label: 'Amigo Collection',
    fromOptions: ['STUDENT', 'AMIGO', 'AGENT'],
    toOptions: ['STUDENT', 'AMIGO', 'AGENT'],
    defaultFrom: 'STUDENT',
    defaultTo: 'AMIGO',
  },
  COLLEGE_PAYMENT: {
    label: 'College Payment',
    fromOptions: ['AMIGO', 'STUDENT', 'AGENT', 'COLLEGE'],
    toOptions: ['AMIGO', 'STUDENT', 'AGENT', 'COLLEGE'],
    defaultFrom: 'AMIGO',
    defaultTo: 'COLLEGE',
  },
  AGENT_COLLECTION: {
    label: 'Agent Collection',
    fromOptions: ['STUDENT', 'AGENT', 'AMIGO'],
    toOptions: ['STUDENT', 'AGENT', 'AMIGO'],
    defaultFrom: 'STUDENT',
    defaultTo: 'AGENT',
  },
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

export function resolveEntityAccountName(
  party: PaymentParty,
  student?: Student | null,
  matchedCollegeName?: string | null,
): string {
  if (!student) return '';
  if (party === 'STUDENT') {
    return student.name?.trim() || '';
  }
  if (party === 'COLLEGE') {
    return student.collegePreferred?.trim() || matchedCollegeName?.trim() || '';
  }
  if (party === 'AGENT') {
    const leadAgent =
      student.lead?.referralType === 'AGENT'
        ? student.lead.referralPerson?.name?.trim()
        : '';
    const directAgent =
      student.referredByAgent?.name?.trim() ||
      student.referredByAgentName?.trim() ||
      '';
    const assignedUserAgent =
      student.assignedAgent?.role === 'AGENT'
        ? student.assignedAgent.name?.trim()
        : '';
    return leadAgent || directAgent || assignedUserAgent || '';
  }
  if (party === 'AMIGO') {
    const branch = student.branch?.trim();
    return branch ? `AMIGO - ${branch}` : 'AMIGO';
  }
  return '';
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

export function resolvePaymentCategory(
  from: PaymentParty,
  to: PaymentParty,
  explicitCategory?: PaymentCategory | string | null,
): PaymentCategory {
  if (
    explicitCategory === 'STUDENT_PAYMENT' ||
    explicitCategory === 'COLLEGE_PAYMENT' ||
    explicitCategory === 'AGENT_COLLECTION' ||
    explicitCategory === 'AMIGO_COLLECTION'
  ) {
    return explicitCategory;
  }
  if (from === 'STUDENT' && to === 'AMIGO') {
    return 'AMIGO_COLLECTION';
  }
  if ((from === 'STUDENT' && to === 'AGENT') || (from === 'AMIGO' && to === 'AGENT')) {
    return 'AGENT_COLLECTION';
  }
  if (from === 'AGENT' && to === 'AMIGO') {
    return 'AMIGO_COLLECTION';
  }
  if ((from !== 'STUDENT' && to === 'COLLEGE') || from === 'COLLEGE') {
    return 'COLLEGE_PAYMENT';
  }
  return 'STUDENT_PAYMENT';
}

export function getPaymentCategoryDirectionError(
  category: PaymentCategory,
  from: PaymentParty,
  to: PaymentParty,
): string | null {
  const cfg = PAYMENT_CATEGORY_CONFIG[category];
  if (!cfg.fromOptions.includes(from)) {
    return `From (${PAYMENT_PARTY_LABELS[from]}) is not allowed under ${cfg.label}.`;
  }
  if (!cfg.toOptions.includes(to)) {
    return `To (${PAYMENT_PARTY_LABELS[to]}) is not allowed under ${cfg.label}.`;
  }
  if (from === to) {
    return `Same-party transfer (${PAYMENT_PARTY_LABELS[from]} → ${PAYMENT_PARTY_LABELS[to]}) is not valid.`;
  }
  return null;
}

export function getPaymentDirectionValidationError(
  from: PaymentParty,
  to: PaymentParty,
): string | null {
  if (from === to && from !== 'OTHER') {
    return `Same-party transfer (${PAYMENT_PARTY_LABELS[from]} → ${PAYMENT_PARTY_LABELS[to]}) is not valid in a student payment ledger.`;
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
  category?: PaymentCategory | null,
): {
  categoryLabel: string;
  summaryHint: string;
  affectsStudentBalance: 'CREDIT' | 'REFUND' | 'NONE';
} {
  const resolvedCategory = resolvePaymentCategory(from, to, category);
  const categoryLabel = PAYMENT_CATEGORY_LABELS[resolvedCategory];

  if (from === 'STUDENT' && to !== 'STUDENT') {
    return {
      categoryLabel,
      summaryHint: `Paid by Student to ${formatPaymentPartyLabel(to, toName)} • Credits student fee paid`,
      affectsStudentBalance: 'CREDIT',
    };
  }
  if (to === 'STUDENT' && from !== 'STUDENT') {
    return {
      categoryLabel,
      summaryHint: `Refunded/Paid by ${formatPaymentPartyLabel(from, fromName)} to Student • Adjusts net fee paid`,
      affectsStudentBalance: 'REFUND',
    };
  }
  if (to === 'COLLEGE') {
    return {
      categoryLabel,
      summaryHint: `Remitted by ${formatPaymentPartyLabel(from, fromName)} to College • Tracked under ${categoryLabel}`,
      affectsStudentBalance: 'NONE',
    };
  }
  if (to === 'AGENT') {
    return {
      categoryLabel,
      summaryHint: `Collected/Paid to Agent from ${formatPaymentPartyLabel(from, fromName)} • Tracked under ${categoryLabel}`,
      affectsStudentBalance: 'NONE',
    };
  }
  if (to === 'AMIGO') {
    return {
      categoryLabel,
      summaryHint: `Received by AMIGO from ${formatPaymentPartyLabel(from, fromName)} • Tracked under ${categoryLabel}`,
      affectsStudentBalance: 'NONE',
    };
  }
  return {
    categoryLabel,
    summaryHint: `${formatPaymentPartyLabel(from, fromName)} → ${formatPaymentPartyLabel(to, toName)}`,
    affectsStudentBalance: 'NONE',
  };
}

export interface CategorySummaryMetrics {
  totalTransactions: number;
  totalPaymentAmount: number;
  totalAmountReceived: number;
  receivedLabel: string;
  totalAmountPaid: number;
  paidLabel: string;
  relevantPendingAmount: number | null;
  pendingLabel: string;
}

export const COLLECTION_FILTER_OPTIONS: {
  value: CollectionFilterCategory;
  label: string;
  hint: string;
}[] = [
  { value: 'ALL', label: 'All Collections', hint: 'All From → To transactions' },
  {
    value: 'STUDENT_COLLECTION',
    label: 'Student Collection',
    hint: 'Student → College, Student → Agent, Agent → AMIGO, Agent → College, Student → AMIGO',
  },
  {
    value: 'COLLEGE_COLLECTION',
    label: 'College Collection',
    hint: 'AMIGO → College, Student → College, Agent → College',
  },
  {
    value: 'AGENT_COLLECTION',
    label: 'Agent Collection',
    hint: 'Student → Agent, AMIGO → Agent',
  },
  {
    value: 'AMIGO_COLLECTION',
    label: 'Amigo Collection',
    hint: 'Student → AMIGO, Agent → AMIGO',
  },
];

export const COLLECTION_FILTER_LABELS: Record<CollectionFilterCategory, string> = {
  ALL: 'All Collections',
  STUDENT_COLLECTION: 'Student Collection',
  COLLEGE_COLLECTION: 'College Collection',
  AGENT_COLLECTION: 'Agent Collection',
  AMIGO_COLLECTION: 'Amigo Collection',
};

export const COLLECTION_FILTER_PAIRS: Record<
  Exclude<CollectionFilterCategory, 'ALL'>,
  ReadonlyArray<readonly [PaymentParty, PaymentParty]>
> = {
  STUDENT_COLLECTION: [
    ['STUDENT', 'COLLEGE'],
    ['STUDENT', 'AGENT'],
    ['AGENT', 'AMIGO'],
    ['AGENT', 'COLLEGE'],
    ['STUDENT', 'AMIGO'],
  ],
  COLLEGE_COLLECTION: [
    ['AMIGO', 'COLLEGE'],
    ['STUDENT', 'COLLEGE'],
    ['AGENT', 'COLLEGE'],
  ],
  AGENT_COLLECTION: [
    ['STUDENT', 'AGENT'],
    ['AMIGO', 'AGENT'],
  ],
  AMIGO_COLLECTION: [
    ['STUDENT', 'AMIGO'],
    ['AGENT', 'AMIGO'],
  ],
};

export function matchesCollectionFilter(
  from: PaymentParty | string | null | undefined,
  to: PaymentParty | string | null | undefined,
  collectionCategory: CollectionFilterCategory,
): boolean {
  if (!collectionCategory || collectionCategory === 'ALL') {
    return true;
  }
  const normFrom = normalizePaymentParty(from, 'STUDENT');
  const normTo = normalizePaymentParty(to, 'AMIGO');
  const pairs = COLLECTION_FILTER_PAIRS[collectionCategory];
  return pairs.some(([expectedFrom, expectedTo]) => expectedFrom === normFrom && expectedTo === normTo);
}

export function buildCollectionSummaryMeta(
  selectedCollection: CollectionFilterCategory,
  metrics: {
    totalTransactions: number;
    totalPaymentAmount: number;
    totalAmountReceived: number;
    totalAmountPaid: number;
  },
  targets: {
    studentPayableFee: number;
    collegePayableFee: number;
    agentEntitledAmount: number;
    overallStudentBalanceDue: number;
  },
): CategorySummaryMetrics {
  const { totalTransactions, totalPaymentAmount, totalAmountReceived, totalAmountPaid } =
    metrics;

  if (selectedCollection === 'STUDENT_COLLECTION') {
    const netStudentPaid = Math.max(0, totalAmountReceived - totalAmountPaid);
    return {
      totalTransactions,
      totalPaymentAmount,
      totalAmountReceived,
      receivedLabel: 'From Student',
      totalAmountPaid,
      paidLabel: 'From Agent / Other',
      relevantPendingAmount:
        targets.studentPayableFee > 0
          ? Math.max(0, targets.studentPayableFee - netStudentPaid)
          : null,
      pendingLabel: 'Student Fee Pending',
    };
  }

  if (selectedCollection === 'COLLEGE_COLLECTION') {
    const netCollegePaid = Math.max(0, totalAmountPaid - totalAmountReceived);
    return {
      totalTransactions,
      totalPaymentAmount,
      totalAmountReceived,
      receivedLabel: 'From College / Other',
      totalAmountPaid,
      paidLabel: 'Paid To College',
      relevantPendingAmount:
        targets.collegePayableFee > 0
          ? Math.max(0, targets.collegePayableFee - netCollegePaid)
          : null,
      pendingLabel: 'College Payment Pending',
    };
  }

  if (selectedCollection === 'AGENT_COLLECTION') {
    const netAgentCollected = Math.max(0, totalAmountReceived - totalAmountPaid);
    return {
      totalTransactions,
      totalPaymentAmount,
      totalAmountReceived,
      receivedLabel: 'Collected by Agent',
      totalAmountPaid,
      paidLabel: 'Remitted / Paid Out',
      relevantPendingAmount:
        targets.agentEntitledAmount > 0
          ? Math.max(0, targets.agentEntitledAmount - netAgentCollected)
          : null,
      pendingLabel: 'Agent Collection Pending',
    };
  }

  if (selectedCollection === 'AMIGO_COLLECTION') {
    const netAmigoCollected = Math.max(0, totalAmountReceived - totalAmountPaid);
    return {
      totalTransactions,
      totalPaymentAmount,
      totalAmountReceived,
      receivedLabel: 'Received by AMIGO',
      totalAmountPaid,
      paidLabel: 'Paid Out by AMIGO',
      relevantPendingAmount:
        targets.studentPayableFee > 0
          ? Math.max(0, targets.studentPayableFee - netAmigoCollected)
          : null,
      pendingLabel: 'Remaining vs Payable Fee',
    };
  }

  return {
    totalTransactions,
    totalPaymentAmount,
    totalAmountReceived,
    receivedLabel: 'Total Received',
    totalAmountPaid,
    paidLabel: 'Total Paid Out',
    relevantPendingAmount: targets.overallStudentBalanceDue,
    pendingLabel: 'Student Balance Due',
  };
}

export function calculateCategoryPaymentSummary(
  payments: StudentPayment[],
  selectedCategory: PaymentCategory | 'ALL',
  targets: {
    studentPayableFee: number;
    collegePayableFee: number;
    agentEntitledAmount: number;
    overallStudentBalanceDue: number;
  },
): CategorySummaryMetrics {
  const paidRows = payments.filter(
    (p) => !p.paymentStatus || p.paymentStatus === 'PAID',
  );

  let totalPaymentAmount = 0;
  let totalAmountReceived = 0;
  let totalAmountPaid = 0;

  for (const p of paidRows) {
    const amount = Math.max(0, Number(p.amount || 0));
    const from = normalizePaymentParty(p.paymentFrom, 'STUDENT');
    const to = normalizePaymentParty(p.paymentTo, 'AMIGO');
    totalPaymentAmount += amount;

    if (selectedCategory === 'STUDENT_PAYMENT') {
      if (from === 'STUDENT') totalAmountReceived += amount;
      else totalAmountPaid += amount;
    } else if (selectedCategory === 'COLLEGE_PAYMENT') {
      if (to === 'COLLEGE') totalAmountPaid += amount;
      else totalAmountReceived += amount;
    } else if (selectedCategory === 'AGENT_COLLECTION') {
      if (to === 'AGENT') totalAmountReceived += amount;
      else totalAmountPaid += amount;
    } else if (selectedCategory === 'AMIGO_COLLECTION') {
      if (to === 'AMIGO') totalAmountReceived += amount;
      else totalAmountPaid += amount;
    } else {
      // ALL: disjoint partition so Total Received + Total Paid === Total Payment Amount
      if (to === 'AMIGO') {
        totalAmountReceived += amount;
      } else if (to === 'COLLEGE' || from === 'AMIGO') {
        totalAmountPaid += amount;
      } else if (to === 'AGENT' || from === 'STUDENT') {
        totalAmountReceived += amount;
      } else {
        totalAmountPaid += amount;
      }
    }
  }

  if (selectedCategory === 'STUDENT_PAYMENT') {
    const netStudentPaid = Math.max(0, totalAmountReceived - totalAmountPaid);
    return {
      totalTransactions: payments.length,
      totalPaymentAmount,
      totalAmountReceived,
      receivedLabel: 'Received (From Student)',
      totalAmountPaid,
      paidLabel: 'Paid / Refunded',
      relevantPendingAmount:
        targets.studentPayableFee > 0
          ? Math.max(0, targets.studentPayableFee - netStudentPaid)
          : null,
      pendingLabel: 'Student Fee Pending',
    };
  }

  if (selectedCategory === 'COLLEGE_PAYMENT') {
    const netCollegePaid = Math.max(0, totalAmountPaid - totalAmountReceived);
    return {
      totalTransactions: payments.length,
      totalPaymentAmount,
      totalAmountReceived,
      receivedLabel: 'Received (From College / Other)',
      totalAmountPaid,
      paidLabel: 'Paid (To College)',
      relevantPendingAmount:
        targets.collegePayableFee > 0
          ? Math.max(0, targets.collegePayableFee - netCollegePaid)
          : null,
      pendingLabel: 'College Payment Pending',
    };
  }

  if (selectedCategory === 'AGENT_COLLECTION') {
    const netAgentCollected = Math.max(0, totalAmountReceived - totalAmountPaid);
    return {
      totalTransactions: payments.length,
      totalPaymentAmount,
      totalAmountReceived,
      receivedLabel: 'Collected by Agent',
      totalAmountPaid,
      paidLabel: 'Remitted / Paid Out',
      relevantPendingAmount:
        targets.agentEntitledAmount > 0
          ? Math.max(0, targets.agentEntitledAmount - netAgentCollected)
          : null,
      pendingLabel: 'Agent Collection Pending',
    };
  }

  if (selectedCategory === 'AMIGO_COLLECTION') {
    const netAmigoCollected = Math.max(0, totalAmountReceived - totalAmountPaid);
    return {
      totalTransactions: payments.length,
      totalPaymentAmount,
      totalAmountReceived,
      receivedLabel: 'Received by AMIGO',
      totalAmountPaid,
      paidLabel: 'Paid Out by AMIGO',
      relevantPendingAmount:
        targets.studentPayableFee > 0
          ? Math.max(0, targets.studentPayableFee - netAmigoCollected)
          : null,
      pendingLabel: 'Remaining vs Payable Fee',
    };
  }

  return {
    totalTransactions: payments.length,
    totalPaymentAmount,
    totalAmountReceived,
    receivedLabel: 'Total Received',
    totalAmountPaid,
    paidLabel: 'Total Paid Out',
    relevantPendingAmount: targets.overallStudentBalanceDue,
    pendingLabel: 'Student Balance Due',
  };
}
