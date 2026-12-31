'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  Filter,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { DeadlineReminderModal } from '@/features/education/components/DeadlineReminderModal';
import { useFeeStructures } from '@/features/education/hooks/useEducation';
import { formatDate } from '@/lib/utils';
import {
  CollectionFilterCategory,
  FEE_YEAR_OPTIONS,
  PaymentMethod,
  PaymentParty,
  Student,
  StudentPayment,
} from '../types/student.types';
import { useStudentPayments } from '../hooks/useStudents';
import {
  calculateStructureTotalFee,
  findMatchingFeeStructure,
  getStructureAgentCollectionAmount,
  normalizeAdditionalCosts,
} from '../utils/feeStructure';
import {
  buildCollectionSummaryMeta,
  COLLECTION_FILTER_LABELS,
  COLLECTION_FILTER_OPTIONS,
  formatPaymentPartyLabel,
  matchesCollectionFilter,
  normalizePaymentParty,
  PAYMENT_CATEGORY_BADGE_CLASS,
  PAYMENT_CATEGORY_LABELS,
  PAYMENT_PARTY_BADGE_CLASS,
  PAYMENT_PARTY_OPTIONS,
  resolvePaymentCategory,
} from '../utils/paymentDirection';
import { DeletePaymentModal } from './DeletePaymentModal';
import { PaymentProofViewerModal } from './PaymentProofViewerModal';
import { PaymentStatusBadge } from './PaymentStatusBadge';
import { RecordPaymentModal } from './RecordPaymentModal';

export interface FeesPaymentsTabProps {
  student: Student;
}

const PAYMENT_METHOD_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: 'UPI', label: 'UPI' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'CASH', label: 'Cash' },
  { value: 'PAYMENT_GATEWAY', label: 'Payment Gateway' },
  { value: 'OTHER', label: 'Other' },
];

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  UPI: 'UPI',
  BANK_TRANSFER: 'Bank Transfer',
  CASH: 'Cash',
  PAYMENT_GATEWAY: 'Payment Gateway',
  OTHER: 'Other',
};

type PrintFieldKey =
  | 'studentName'
  | 'studentId'
  | 'college'
  | 'course'
  | 'totalFeeSummary'
  | 'paidBalanceSummary'
  | 'collegeFeeStructure'
  | 'paymentDate'
  | 'paymentCategory'
  | 'paymentFrom'
  | 'paymentFromName'
  | 'paymentTo'
  | 'paymentToName'
  | 'feeYear'
  | 'amount'
  | 'paymentMethod'
  | 'paymentReference'
  | 'recordedBy'
  | 'remarks'
  | 'paymentStatus';

const SUMMARY_PRINT_FIELDS: { key: PrintFieldKey; label: string }[] = [
  { key: 'studentName', label: 'Student Name' },
  { key: 'studentId', label: 'Student ID' },
  { key: 'college', label: 'College' },
  { key: 'course', label: 'Course' },
  { key: 'totalFeeSummary', label: 'Total Fee & Discount' },
  { key: 'paidBalanceSummary', label: 'Total Paid & Balance Due' },
  { key: 'collegeFeeStructure', label: 'College Fee Breakdown' },
];

const COLUMN_PRINT_FIELDS: { key: PrintFieldKey; label: string }[] = [
  { key: 'paymentDate', label: 'Payment Date' },
  { key: 'paymentCategory', label: 'Payment Category' },
  { key: 'paymentFrom', label: 'From' },
  { key: 'paymentFromName', label: 'From Account Name' },
  { key: 'paymentTo', label: 'To' },
  { key: 'paymentToName', label: 'To Account Name' },
  { key: 'feeYear', label: 'Which Year' },
  { key: 'amount', label: 'Payment Amount' },
  { key: 'paymentMethod', label: 'Payment Mode' },
  { key: 'paymentReference', label: 'Transaction Reference' },
  { key: 'recordedBy', label: 'Recorded By' },
  { key: 'remarks', label: 'Remarks' },
  { key: 'paymentStatus', label: 'Status' },
];

const ALL_PRINT_FIELD_KEYS: PrintFieldKey[] = [
  ...SUMMARY_PRINT_FIELDS.map((f) => f.key),
  ...COLUMN_PRINT_FIELDS.map((f) => f.key),
];

export function FeesPaymentsTab({ student }: FeesPaymentsTabProps) {
  const toast = useToast();
  const { isSuperAdmin, isPrivileged, hasFeature } = useAuth();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<StudentPayment | null>(null);
  const [isFeeDeadlineOpen, setIsFeeDeadlineOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<StudentPayment | null>(null);
  const [proofKeyToView, setProofKeyToView] = useState<string | null>(null);

  // Collection Category & Additional Filters
  const [selectedCollection, setSelectedCollection] =
    useState<CollectionFilterCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterPaymentMethod, setFilterPaymentMethod] = useState<PaymentMethod | 'ALL'>('ALL');
  const [filterFeeYear, setFilterFeeYear] = useState<string>('ALL');
  const [filterFroms, setFilterFroms] = useState<PaymentParty[]>([]);
  const [filterTos, setFilterTos] = useState<PaymentParty[]>([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Selectable-field & selectable-row Print / PDF Report state
  const [isPrintSelectOpen, setIsPrintSelectOpen] = useState(false);
  const [selectedPrintIds, setSelectedPrintIds] = useState<string[]>([]);
  const [selectedPrintFields, setSelectedPrintFields] = useState<PrintFieldKey[]>(
    ALL_PRINT_FIELD_KEYS,
  );

  const { data: feeStructures } = useFeeStructures();
  const matchedCollegeStructure = useMemo(
    () =>
      findMatchingFeeStructure(
        feeStructures,
        student.collegePreferred,
        student.courseSelected,
        student.academicYear,
      ),
    [feeStructures, student.collegePreferred, student.courseSelected, student.academicYear],
  );
  const matchedStructureTotalFee = calculateStructureTotalFee(matchedCollegeStructure);
  const matchedAdditionalCosts = normalizeAdditionalCosts(
    matchedCollegeStructure?.additionalCosts,
  );
  const agentEntitledAmount = getStructureAgentCollectionAmount(matchedCollegeStructure);

  const allPayments = useMemo(() => student.payments ?? [], [student.payments]);

  const hasLegacyOtherParty = useMemo(
    () =>
      allPayments.some(
        (p) => p.paymentFrom === 'OTHER' || p.paymentTo === 'OTHER',
      ),
    [allPayments],
  );

  const visiblePartyOptions = useMemo(
    () =>
      hasLegacyOtherParty
        ? PAYMENT_PARTY_OPTIONS
        : PAYMENT_PARTY_OPTIONS.filter((opt) => opt.value !== 'OTHER'),
    [hasLegacyOtherParty],
  );

  const allVisiblePartyValues = useMemo(
    () => visiblePartyOptions.map((opt) => opt.value),
    [visiblePartyOptions],
  );

  const discountAmount = Math.max(0, Number(student.discountAmount || 0));

  const grossTotalFee = useMemo(() => {
    if (matchedStructureTotalFee > 0 && (student.originalFee ?? 0) === 0 && student.totalFee === 0) {
      return matchedStructureTotalFee;
    }
    if ((student.originalFee ?? 0) > 0) {
      return Math.max(0, Number(student.originalFee || 0));
    }
    return Math.max(0, Number(student.totalFee || 0)) + discountAmount;
  }, [matchedStructureTotalFee, student.originalFee, student.totalFee, discountAmount]);

  const effectiveTotalFee = Math.max(0, grossTotalFee - discountAmount);

  const effectiveTotalPaid = useMemo(() => {
    if (allPayments.length === 0) return Math.max(0, Number(student.feePaid || 0));
    let paidTowardsFee = 0;
    let refundedToStudent = 0;
    for (const p of allPayments) {
      if (p.paymentStatus && p.paymentStatus !== 'PAID') continue;
      const from = normalizePaymentParty(p.paymentFrom, 'STUDENT');
      const to = normalizePaymentParty(p.paymentTo, 'AMIGO');
      if (from === to) continue;
      if (from === 'STUDENT') paidTowardsFee += Number(p.amount || 0);
      else if (to === 'STUDENT') refundedToStudent += Number(p.amount || 0);
    }
    return Math.max(0, paidTowardsFee - refundedToStudent);
  }, [allPayments, student.feePaid]);

  const effectiveBalanceDue = Math.max(0, grossTotalFee - discountAmount - effectiveTotalPaid);

  const effectiveFeeStatus = useMemo(() => {
    if (effectiveTotalFee > 0 && effectiveTotalPaid >= effectiveTotalFee) return 'PAID' as const;
    if (effectiveTotalPaid > 0) return 'PARTIALLY_PAID' as const;
    return 'PENDING' as const;
  }, [effectiveTotalFee, effectiveTotalPaid]);

  const paymentFilterParams = useMemo(
    () => ({
      ...(selectedCollection !== 'ALL' ? { collectionCategory: selectedCollection } : {}),
      ...(filterFroms.length > 0 ? { paymentFroms: filterFroms.join(',') } : {}),
      ...(filterTos.length > 0 ? { paymentTos: filterTos.join(',') } : {}),
      ...(filterPaymentMethod !== 'ALL' ? { paymentMethod: filterPaymentMethod } : {}),
      ...(filterFeeYear !== 'ALL' ? { feeYear: filterFeeYear } : {}),
      ...(filterStartDate ? { startDate: filterStartDate } : {}),
      ...(filterEndDate ? { endDate: filterEndDate } : {}),
      ...(searchQuery.trim() ? { search: searchQuery.trim() } : {}),
    }),
    [
      selectedCollection,
      filterFroms,
      filterTos,
      filterPaymentMethod,
      filterFeeYear,
      filterStartDate,
      filterEndDate,
      searchQuery,
    ],
  );

  const { data: backendPaymentsData } = useStudentPayments(student.id, {
    ...paymentFilterParams,
    page: currentPage,
    limit: pageSize,
  });

  const { data: backendPrintData } = useStudentPayments(
    student.id,
    {
      ...paymentFilterParams,
      page: 1,
      limit: 500,
    },
    { enabled: isPrintSelectOpen },
  );

  const yearFilterOptions = useMemo(
    () =>
      allPayments.some((p) => p.feeYear === 'Fifth Year')
        ? [...FEE_YEAR_OPTIONS]
        : FEE_YEAR_OPTIONS.filter((y) => y !== 'Fifth Year'),
    [allPayments],
  );

  const clientFilteredPayments = useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    const startMs = filterStartDate
      ? new Date(`${filterStartDate}T00:00:00`).getTime()
      : null;
    const endMs = filterEndDate
      ? new Date(`${filterEndDate}T23:59:59.999`).getTime()
      : null;

    return allPayments.filter((p) => {
      const pFrom = normalizePaymentParty(p.paymentFrom, 'STUDENT');
      const pTo = normalizePaymentParty(p.paymentTo, 'AMIGO');
      const pCategory = resolvePaymentCategory(pFrom, pTo, p.paymentCategory);

      if (!matchesCollectionFilter(pFrom, pTo, selectedCollection)) return false;
      if (filterFroms.length > 0 && !filterFroms.includes(pFrom)) return false;
      if (filterTos.length > 0 && !filterTos.includes(pTo)) return false;
      if (filterPaymentMethod !== 'ALL' && p.paymentMethod !== filterPaymentMethod) return false;
      if (filterFeeYear !== 'ALL' && (p.feeYear || '') !== filterFeeYear) return false;

      if (startMs !== null || endMs !== null) {
        const pTime = new Date(p.paymentDate).getTime();
        if (startMs !== null && pTime < startMs) return false;
        if (endMs !== null && pTime > endMs) return false;
      }

      if (normalizedSearch) {
        const haystack = [
          PAYMENT_CATEGORY_LABELS[pCategory],
          formatPaymentPartyLabel(pFrom, p.paymentFromName),
          formatPaymentPartyLabel(pTo, p.paymentToName),
          p.paymentFromName || '',
          p.paymentToName || '',
          p.paymentMethod,
          PAYMENT_METHOD_LABELS[p.paymentMethod],
          p.paymentReference || '',
          p.remarks || '',
          p.feeYear || '',
          p.recordedBy?.name || '',
          String(p.amount),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedSearch)) return false;
      }

      return true;
    });
  }, [
    allPayments,
    selectedCollection,
    filterFroms,
    filterTos,
    filterPaymentMethod,
    filterFeeYear,
    filterStartDate,
    filterEndDate,
    searchQuery,
  ]);

  const collectionCounts = useMemo(() => {
    if (backendPaymentsData?.collectionCounts) {
      return backendPaymentsData.collectionCounts;
    }
    const baseMatched = allPayments.filter((p) => {
      const pFrom = normalizePaymentParty(p.paymentFrom, 'STUDENT');
      const pTo = normalizePaymentParty(p.paymentTo, 'AMIGO');
      if (filterFroms.length > 0 && !filterFroms.includes(pFrom)) return false;
      if (filterTos.length > 0 && !filterTos.includes(pTo)) return false;
      if (filterPaymentMethod !== 'ALL' && p.paymentMethod !== filterPaymentMethod) return false;
      if (filterFeeYear !== 'ALL' && (p.feeYear || '') !== filterFeeYear) return false;
      return true;
    });
    return {
      ALL: baseMatched.length,
      STUDENT_COLLECTION: baseMatched.filter((p) =>
        matchesCollectionFilter(p.paymentFrom, p.paymentTo, 'STUDENT_COLLECTION'),
      ).length,
      COLLEGE_COLLECTION: baseMatched.filter((p) =>
        matchesCollectionFilter(p.paymentFrom, p.paymentTo, 'COLLEGE_COLLECTION'),
      ).length,
      AGENT_COLLECTION: baseMatched.filter((p) =>
        matchesCollectionFilter(p.paymentFrom, p.paymentTo, 'AGENT_COLLECTION'),
      ).length,
      AMIGO_COLLECTION: baseMatched.filter((p) =>
        matchesCollectionFilter(p.paymentFrom, p.paymentTo, 'AMIGO_COLLECTION'),
      ).length,
    };
  }, [
    backendPaymentsData?.collectionCounts,
    allPayments,
    filterFroms,
    filterTos,
    filterPaymentMethod,
    filterFeeYear,
  ]);

  const hasActiveFilters =
    selectedCollection !== 'ALL' ||
    searchQuery.trim().length > 0 ||
    filterStartDate.length > 0 ||
    filterEndDate.length > 0 ||
    filterPaymentMethod !== 'ALL' ||
    filterFeeYear !== 'ALL' ||
    filterFroms.length > 0 ||
    filterTos.length > 0;

  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedCollection,
    searchQuery,
    filterStartDate,
    filterEndDate,
    filterPaymentMethod,
    filterFeeYear,
    filterFroms,
    filterTos,
    pageSize,
  ]);

  const filteredPayments = backendPrintData?.payments ?? clientFilteredPayments;
  const totalMatchingCount = backendPaymentsData?.meta?.total ?? clientFilteredPayments.length;
  const totalPages = backendPaymentsData?.meta?.totalPages ?? Math.max(1, Math.ceil(clientFilteredPayments.length / pageSize));
  const safeCurrentPage = backendPaymentsData?.meta?.page ?? Math.min(currentPage, totalPages);

  const paginatedPayments = useMemo(() => {
    if (backendPaymentsData?.payments) {
      return backendPaymentsData.payments;
    }
    const start = (safeCurrentPage - 1) * pageSize;
    return clientFilteredPayments.slice(start, start + pageSize);
  }, [backendPaymentsData?.payments, clientFilteredPayments, safeCurrentPage, pageSize]);

  const categorySummary = useMemo(() => {
    if (backendPaymentsData?.summary) {
      return buildCollectionSummaryMeta(
        selectedCollection,
        {
          totalTransactions: backendPaymentsData.summary.totalTransactions,
          totalPaymentAmount: backendPaymentsData.summary.totalPaymentAmount,
          totalAmountReceived: backendPaymentsData.summary.totalAmountReceived,
          totalAmountPaid: backendPaymentsData.summary.totalAmountPaid,
        },
        {
          studentPayableFee: effectiveTotalFee,
          collegePayableFee: matchedStructureTotalFee > 0 ? matchedStructureTotalFee : effectiveTotalFee,
          agentEntitledAmount,
          overallStudentBalanceDue: effectiveBalanceDue,
        },
      );
    }

    let totalPaymentAmount = 0;
    let totalAmountReceived = 0;
    let totalAmountPaid = 0;
    for (const p of clientFilteredPayments) {
      if (p.paymentStatus && p.paymentStatus !== 'PAID') continue;
      const amount = Math.max(0, Number(p.amount || 0));
      const from = normalizePaymentParty(p.paymentFrom, 'STUDENT');
      const to = normalizePaymentParty(p.paymentTo, 'AMIGO');
      totalPaymentAmount += amount;
      if (selectedCollection === 'STUDENT_COLLECTION') {
        if (from === 'STUDENT') totalAmountReceived += amount;
        else totalAmountPaid += amount;
      } else if (selectedCollection === 'COLLEGE_COLLECTION') {
        if (to === 'COLLEGE') totalAmountPaid += amount;
        else totalAmountReceived += amount;
      } else if (selectedCollection === 'AGENT_COLLECTION') {
        if (to === 'AGENT') totalAmountReceived += amount;
        else totalAmountPaid += amount;
      } else if (selectedCollection === 'AMIGO_COLLECTION') {
        if (to === 'AMIGO') totalAmountReceived += amount;
        else totalAmountPaid += amount;
      } else {
        if (to === 'AMIGO') totalAmountReceived += amount;
        else if (to === 'COLLEGE' || from === 'AMIGO') totalAmountPaid += amount;
        else if (to === 'AGENT' || from === 'STUDENT') totalAmountReceived += amount;
        else totalAmountPaid += amount;
      }
    }

    return buildCollectionSummaryMeta(
      selectedCollection,
      {
        totalTransactions: clientFilteredPayments.length,
        totalPaymentAmount,
        totalAmountReceived,
        totalAmountPaid,
      },
      {
        studentPayableFee: effectiveTotalFee,
        collegePayableFee: matchedStructureTotalFee > 0 ? matchedStructureTotalFee : effectiveTotalFee,
        agentEntitledAmount,
        overallStudentBalanceDue: effectiveBalanceDue,
      },
    );
  }, [
    backendPaymentsData?.summary,
    clientFilteredPayments,
    selectedCollection,
    effectiveTotalFee,
    matchedStructureTotalFee,
    agentEntitledAmount,
    effectiveBalanceDue,
  ]);

  const hasDirectionFilter = filterFroms.length > 0 || filterTos.length > 0;

  const combinationSummary = useMemo(() => {
    if (backendPaymentsData?.combinationSummary) {
      return backendPaymentsData.combinationSummary;
    }
    const map = new Map<
      string,
      {
        key: string;
        from: PaymentParty;
        to: PaymentParty;
        fromLabel: string;
        toLabel: string;
        totalAmount: number;
        count: number;
      }
    >();
    let overallTotal = 0;
    let overallCount = 0;

    for (const p of clientFilteredPayments) {
      if (p.paymentStatus && p.paymentStatus !== 'PAID') continue;
      const from = normalizePaymentParty(p.paymentFrom, 'STUDENT');
      const to = normalizePaymentParty(p.paymentTo, 'AMIGO');
      const fromLabel = formatPaymentPartyLabel(from, p.paymentFromName);
      const toLabel = formatPaymentPartyLabel(to, p.paymentToName);
      const fromKey =
        from === 'OTHER' ? `${from}:${(p.paymentFromName || '').trim().toLowerCase()}` : from;
      const toKey =
        to === 'OTHER' ? `${to}:${(p.paymentToName || '').trim().toLowerCase()}` : to;
      const amount = Number(p.amount || 0);
      const key = `${fromKey}->${toKey}`;

      const existing = map.get(key);
      if (existing) {
        existing.totalAmount += amount;
        existing.count += 1;
      } else {
        map.set(key, {
          key,
          from,
          to,
          fromLabel,
          toLabel,
          totalAmount: amount,
          count: 1,
        });
      }
      overallTotal += amount;
      overallCount += 1;
    }

    return {
      rows: Array.from(map.values()),
      overallTotal,
      overallCount,
    };
  }, [backendPaymentsData?.combinationSummary, clientFilteredPayments]);

  const percentagePaid =
    effectiveTotalFee > 0
      ? Math.min(100, Math.round((effectiveTotalPaid / effectiveTotalFee) * 100))
      : 0;

  const resetAllFilters = () => {
    setSelectedCollection('ALL');
    setSearchQuery('');
    setFilterStartDate('');
    setFilterEndDate('');
    setFilterPaymentMethod('ALL');
    setFilterFeeYear('ALL');
    setFilterFroms([]);
    setFilterTos([]);
  };

  const toggleFilterFrom = (party: PaymentParty) => {
    setFilterFroms((prev) =>
      prev.includes(party) ? prev.filter((item) => item !== party) : [...prev, party],
    );
  };

  const toggleFilterTo = (party: PaymentParty) => {
    setFilterTos((prev) =>
      prev.includes(party) ? prev.filter((item) => item !== party) : [...prev, party],
    );
  };

  const availablePrintFieldKeys = useMemo(() => {
    if (matchedCollegeStructure) return ALL_PRINT_FIELD_KEYS;
    return ALL_PRINT_FIELD_KEYS.filter((k) => k !== 'collegeFeeStructure');
  }, [matchedCollegeStructure]);

  const handleOpenPrintSelector = () => {
    setSelectedPrintIds(filteredPayments.map((p) => p.id));
    setSelectedPrintFields(availablePrintFieldKeys);
    setIsPrintSelectOpen(true);
  };

  const togglePrintRow = (paymentId: string) => {
    setSelectedPrintIds((prev) =>
      prev.includes(paymentId)
        ? prev.filter((id) => id !== paymentId)
        : [...prev, paymentId],
    );
  };

  const togglePrintField = (fieldKey: PrintFieldKey) => {
    setSelectedPrintFields((prev) =>
      prev.includes(fieldKey)
        ? prev.filter((k) => k !== fieldKey)
        : [...prev, fieldKey],
    );
  };

  const hasPrintField = (fieldKey: PrintFieldKey) =>
    selectedPrintFields.includes(fieldKey);

  const selectedPrintPayments = useMemo(() => {
    const selectedSet = new Set(selectedPrintIds);
    return filteredPayments.filter((p) => selectedSet.has(p.id));
  }, [filteredPayments, selectedPrintIds]);

  const selectedPrintSubtotal = useMemo(
    () => selectedPrintPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
    [selectedPrintPayments],
  );

  const activePrintSummaryItems = useMemo(() => {
    const items: Array<{ label: string; value: React.ReactNode }> = [];
    if (selectedPrintFields.includes('studentName')) {
      items.push({ label: 'Student Name', value: <strong>{student.name}</strong> });
    }
    if (selectedPrintFields.includes('studentId')) {
      items.push({
        label: 'Student ID',
        value: <span className="font-mono font-bold">{student.studentId}</span>,
      });
    }
    if (selectedPrintFields.includes('college')) {
      items.push({
        label: 'College',
        value: student.collegePreferred || matchedCollegeStructure?.college?.name || '—',
      });
    }
    if (selectedPrintFields.includes('course')) {
      items.push({
        label: 'Course',
        value: student.courseSelected || matchedCollegeStructure?.course?.name || '—',
      });
    }
    if (selectedPrintFields.includes('totalFeeSummary')) {
      items.push({
        label:
          discountAmount > 0
            ? `Total Fee (After ₹${discountAmount.toLocaleString('en-IN')} Discount)`
            : 'Total Fee',
        value: <strong>₹{effectiveTotalFee.toLocaleString('en-IN')}</strong>,
      });
    }
    if (selectedPrintFields.includes('paidBalanceSummary')) {
      items.push({
        label: 'Total Paid / Balance Due',
        value: (
          <span className="font-bold">
            <span className="text-emerald-700">
              Paid: ₹{effectiveTotalPaid.toLocaleString('en-IN')}
            </span>
            {' | '}
            <span className="text-rose-700">
              Balance: ₹{effectiveBalanceDue.toLocaleString('en-IN')}
            </span>
          </span>
        ),
      });
    }
    return items;
  }, [
    selectedPrintFields,
    student,
    matchedCollegeStructure,
    discountAmount,
    effectiveTotalFee,
    effectiveTotalPaid,
    effectiveBalanceDue,
  ]);

  const activePrintColumns = useMemo(
    () => COLUMN_PRINT_FIELDS.filter((col) => selectedPrintFields.includes(col.key)),
    [selectedPrintFields],
  );

  const handlePrintSelected = () => {
    if (selectedPrintFields.length === 0) {
      toast.error('Please select at least one field to include in the PDF.');
      return;
    }
    if (activePrintColumns.length > 0 && selectedPrintPayments.length === 0 && filteredPayments.length > 0) {
      toast.error('Please select at least one payment record to print.');
      return;
    }
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Clean Print-Only Fee & Selected Payment Report */}
      <div className="print-only space-y-5">
        <div className="border-b-2 border-slate-900 pb-3 flex justify-between items-start">
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">
              AMIGO CRM — Fee &amp; Payment Report
            </h1>
            <p className="text-xs text-slate-600 font-semibold mt-0.5">
              Official Student Fee Statement
              {selectedCollection !== 'ALL'
                ? ` • ${COLLECTION_FILTER_LABELS[selectedCollection]}`
                : ''}
              {filterFeeYear !== 'ALL' ? ` • ${filterFeeYear}` : ''}
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">
              Printed:{' '}
              {new Date().toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
            {activePrintColumns.length > 0 && (
              <p className="text-[11px] text-slate-500">
                Selected Records: {selectedPrintPayments.length}
              </p>
            )}
          </div>
        </div>

        {/* Selected Student & Fee Summary Fields */}
        {activePrintSummaryItems.length > 0 && (
          <div className="border border-slate-300 rounded overflow-hidden">
            <table className="w-full text-xs border-collapse">
              <tbody>
                {Array.from({ length: Math.ceil(activePrintSummaryItems.length / 2) }).map(
                  (_, rowIdx) => {
                    const left = activePrintSummaryItems[rowIdx * 2];
                    const right = activePrintSummaryItems[rowIdx * 2 + 1];
                    return (
                      <tr key={rowIdx} className="border-b border-slate-200 last:border-b-0">
                        <td className="w-1/4 font-semibold text-slate-600 bg-slate-50 p-2.5 border-r border-slate-200">
                          {left.label}
                        </td>
                        <td
                          colSpan={right ? 1 : 3}
                          className="w-1/4 font-medium text-slate-900 p-2.5 border-r border-slate-200 last:border-r-0"
                        >
                          {left.value}
                        </td>
                        {right && (
                          <>
                            <td className="w-1/4 font-semibold text-slate-600 bg-slate-50 p-2.5 border-r border-slate-200">
                              {right.label}
                            </td>
                            <td className="w-1/4 font-medium text-slate-900 p-2.5">
                              {right.value}
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  },
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Selected College Fee Structure Breakdown */}
        {hasPrintField('collegeFeeStructure') && matchedCollegeStructure && (
          <div className="border border-slate-300 rounded overflow-hidden">
            <div className="bg-slate-100 px-3 py-2 border-b border-slate-300 flex items-center justify-between text-xs font-bold text-slate-800">
              <span>
                College Fee Breakdown —{' '}
                {matchedCollegeStructure.college?.name || student.collegePreferred} (
                {matchedCollegeStructure.course?.name || student.courseSelected})
              </span>
              <span>Total: ₹{matchedStructureTotalFee.toLocaleString('en-IN')}</span>
            </div>
            <table className="w-full text-xs border-collapse">
              <tbody>
                <tr className="border-b border-slate-200">
                  {(matchedCollegeStructure.yearlyFees || []).map((amt: number, idx: number) => (
                    <td key={idx} className="p-2 border-r border-slate-200 last:border-r-0">
                      <span className="text-[10px] text-slate-500 block">
                        {idx === 0 ? '1st' : idx === 1 ? '2nd' : idx === 2 ? '3rd' : `${idx + 1}th`} Year
                      </span>
                      <strong>₹{Number(amt || 0).toLocaleString('en-IN')}</strong>
                    </td>
                  ))}
                  {matchedAdditionalCosts.map((cost, idx) => (
                    <td key={`add-${idx}`} className="p-2 border-r border-slate-200 last:border-r-0">
                      <span className="text-[10px] text-slate-500 block">{cost.title}</span>
                      <strong>₹{cost.price.toLocaleString('en-IN')}</strong>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Selected Payment Records & Columns */}
        {activePrintColumns.length > 0 && selectedPrintPayments.length > 0 && (
          <div className="border border-slate-300 rounded overflow-hidden">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300 text-left">
                  <th className="p-2 border-r border-slate-200 font-semibold text-slate-700 w-9">
                    #
                  </th>
                  {activePrintColumns.map((col) => (
                    <th
                      key={col.key}
                      className={`p-2 border-r border-slate-200 last:border-r-0 font-semibold text-slate-700 ${
                        col.key === 'amount' ? 'text-right' : ''
                      }`}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {selectedPrintPayments.map((p, idx) => {
                  const pFrom = normalizePaymentParty(p.paymentFrom, 'STUDENT');
                  const pTo = normalizePaymentParty(p.paymentTo, 'AMIGO');
                  const pCategory = resolvePaymentCategory(pFrom, pTo, p.paymentCategory);

                  return (
                    <tr key={p.id} className="border-b border-slate-200">
                      <td className="p-2 border-r border-slate-200 text-slate-600">{idx + 1}</td>
                      {activePrintColumns.map((col) => {
                        let content: React.ReactNode = '—';
                        if (col.key === 'paymentDate') content = formatDate(p.paymentDate);
                        else if (col.key === 'paymentCategory')
                          content = PAYMENT_CATEGORY_LABELS[pCategory];
                        else if (col.key === 'paymentFrom')
                          content = formatPaymentPartyLabel(pFrom, p.paymentFromName);
                        else if (col.key === 'paymentFromName')
                          content = p.paymentFromName?.trim() || '—';
                        else if (col.key === 'paymentTo')
                          content = formatPaymentPartyLabel(pTo, p.paymentToName);
                        else if (col.key === 'paymentToName')
                          content = p.paymentToName?.trim() || '—';
                        else if (col.key === 'feeYear') content = p.feeYear || '—';
                        else if (col.key === 'amount')
                          content = `₹${Number(p.amount || 0).toLocaleString('en-IN')}`;
                        else if (col.key === 'paymentMethod')
                          content = PAYMENT_METHOD_LABELS[p.paymentMethod] || p.paymentMethod;
                        else if (col.key === 'paymentReference')
                          content = p.paymentReference || '—';
                        else if (col.key === 'recordedBy')
                          content = p.recordedBy?.name || 'System';
                        else if (col.key === 'remarks') content = p.remarks || '—';
                        else if (col.key === 'paymentStatus') content = p.paymentStatus;

                        return (
                          <td
                            key={`${p.id}-${col.key}`}
                            className={`p-2 border-r border-slate-200 last:border-r-0 ${
                              col.key === 'amount'
                                ? 'text-right font-bold font-mono text-slate-900'
                                : col.key === 'paymentReference'
                                  ? 'font-mono text-[11px]'
                                  : ''
                            }`}
                          >
                            {content}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                {hasPrintField('amount') && (
                  <tr className="bg-slate-50 font-bold">
                    <td
                      colSpan={activePrintColumns.length}
                      className="p-2 text-right border-r border-slate-200 text-slate-800"
                    >
                      Selected Total ({selectedPrintPayments.length}{' '}
                      {selectedPrintPayments.length === 1 ? 'record' : 'records'}):
                    </td>
                    <td className="p-2 text-right font-mono text-slate-900">
                      ₹{selectedPrintSubtotal.toLocaleString('en-IN')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Section 1: KPI Financial Overview Cards & Progress */}
      <div className="no-print space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card className="border border-slate-200 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Total Fee
                </span>
                <span className="text-xl font-bold text-slate-900 mt-1 block">
                  ₹{grossTotalFee.toLocaleString('en-IN')}
                </span>
                {discountAmount > 0 && (
                  <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
                    Payable: ₹{effectiveTotalFee.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-base">
                ₹
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-200 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider block">
                  Discount
                </span>
                <span className="text-xl font-bold text-amber-700 mt-1 block">
                  ₹{discountAmount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-sm">
                %
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-200 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider block">
                  Total Paid
                </span>
                <span className="text-xl font-bold text-emerald-700 mt-1 block">
                  ₹{effectiveTotalPaid.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-200 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-rose-500 uppercase tracking-wider block">
                  Balance Due
                </span>
                <span className="text-xl font-bold text-rose-700 mt-1 block">
                  ₹{effectiveBalanceDue.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Clock className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-200 shadow-2xs">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Payment Status
                </span>
                <div className="mt-1.5">
                  <PaymentStatusBadge status={effectiveFeeStatus} />
                </div>
              </div>
              <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <CreditCard className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment Progress Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Fee Payment Progress</span>
            <span className="font-bold text-indigo-600">{percentagePaid}% Paid</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
            <div
              className={`h-2.5 rounded-full transition-all duration-500 ${
                percentagePaid >= 100
                  ? 'bg-emerald-500'
                  : percentagePaid > 50
                    ? 'bg-indigo-600'
                    : 'bg-amber-500'
              }`}
              style={{ width: `${percentagePaid}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-slate-500 pt-0.5">
            <span>₹{effectiveTotalPaid.toLocaleString('en-IN')} paid</span>
            <span>₹{effectiveBalanceDue.toLocaleString('en-IN')} remaining</span>
          </div>
        </div>
      </div>

      {/* Section 2: Institutional / College Fee Breakdown (Configured) */}
      {matchedCollegeStructure && (
        <div className="no-print bg-indigo-50/40 p-5 rounded-xl border border-indigo-200/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <Building2 className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">College Fee Structure</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {matchedCollegeStructure.college?.name || student.collegePreferred} •{' '}
                  {matchedCollegeStructure.course?.name || student.courseSelected || 'Course'}
                  {matchedCollegeStructure.academicYear
                    ? ` • ${matchedCollegeStructure.academicYear}`
                    : ''}
                </p>
              </div>
            </div>
            <Badge variant="info">
              Total Course Fee: ₹{matchedStructureTotalFee.toLocaleString('en-IN')}
            </Badge>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
            {(matchedCollegeStructure.yearlyFees || []).map((amount: number, idx: number) => (
              <div
                key={idx}
                className="bg-white px-3.5 py-2.5 rounded-xl border border-indigo-100 shadow-2xs"
              >
                <span className="text-[11px] text-slate-500 block">
                  {idx === 0 ? '1st' : idx === 1 ? '2nd' : idx === 2 ? '3rd' : `${idx + 1}th`}{' '}
                  Year Fee
                </span>
                <strong className="text-sm text-slate-900 mt-0.5 block">
                  ₹{Number(amount || 0).toLocaleString('en-IN')}
                </strong>
              </div>
            ))}
            {matchedAdditionalCosts.map((cost, idx) => (
              <div
                key={`cost-${idx}`}
                className="bg-amber-50/70 px-3.5 py-2.5 rounded-xl border border-amber-200/70"
              >
                <span className="text-[11px] text-amber-700 block truncate" title={cost.title}>
                  {cost.title}
                </span>
                <strong className="text-sm text-amber-950 mt-0.5 block">
                  ₹{cost.price.toLocaleString('en-IN')}
                </strong>
              </div>
            ))}
            <div className="bg-indigo-900 text-white px-3.5 py-2.5 rounded-xl">
              <span className="text-[11px] text-indigo-200 block">Total Course Fee</span>
              <strong className="text-sm mt-0.5 block">
                ₹{matchedStructureTotalFee.toLocaleString('en-IN')}
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* Print / PDF Customization Panel (Selectable Fields & Selectable Records) */}
      {isPrintSelectOpen && (
        <div className="no-print bg-white rounded-xl border border-indigo-200 shadow-sm p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                Customize PDF / Print Report
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Choose which fee details and payment records to include ({selectedPrintFields.length}{' '}
                of {availablePrintFieldKeys.length} fields • {selectedPrintPayments.length} of{' '}
                {filteredPayments.length} records • Subtotal: ₹
                {selectedPrintSubtotal.toLocaleString('en-IN')})
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                type="button"
                size="sm"
                onClick={handlePrintSelected}
                disabled={selectedPrintFields.length === 0}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs px-4 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5 mr-1.5" />
                Generate PDF / Print ({selectedPrintPayments.length})
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsPrintSelectOpen(false)}
                className="text-xs text-slate-500 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Field Selection */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                1. Select Fields for PDF ({selectedPrintFields.length} /{' '}
                {availablePrintFieldKeys.length})
              </span>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => setSelectedPrintFields([...availablePrintFieldKeys])}
                  className="text-xs cursor-pointer"
                >
                  Select All Fields
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => setSelectedPrintFields([])}
                  className="text-xs cursor-pointer"
                >
                  Deselect All Fields
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-lg border border-slate-200 p-3 space-y-2">
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                  Student &amp; Fee Information
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SUMMARY_PRINT_FIELDS.filter(
                    (f) => f.key !== 'collegeFeeStructure' || Boolean(matchedCollegeStructure),
                  ).map((field) => (
                    <label
                      key={field.key}
                      className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={hasPrintField(field.key)}
                        onChange={() => togglePrintField(field.key)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>{field.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-lg border border-slate-200 p-3 space-y-2">
                <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block">
                  Transaction Table Columns
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {COLUMN_PRINT_FIELDS.map((field) => (
                    <label
                      key={field.key}
                      className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none"
                    >
                      <input
                        type="checkbox"
                        checked={hasPrintField(field.key)}
                        onChange={() => togglePrintField(field.key)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>{field.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Payment Row Selection */}
          {filteredPayments.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  2. Select Payment Records ({selectedPrintPayments.length} /{' '}
                  {filteredPayments.length})
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setSelectedPrintIds(filteredPayments.map((p) => p.id))}
                    className="text-xs cursor-pointer"
                  >
                    Select All Records
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setSelectedPrintIds([])}
                    className="text-xs cursor-pointer"
                  >
                    Deselect All Records
                  </Button>
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {filteredPayments.map((p) => {
                  const checked = selectedPrintIds.includes(p.id);
                  const pFrom = normalizePaymentParty(p.paymentFrom, 'STUDENT');
                  const pTo = normalizePaymentParty(p.paymentTo, 'AMIGO');
                  const pCategory = resolvePaymentCategory(pFrom, pTo, p.paymentCategory);
                  return (
                    <label
                      key={`print-${p.id}`}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs hover:bg-slate-50 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePrintRow(p.id)}
                          className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <span className="font-medium text-slate-700 whitespace-nowrap">
                          {formatDate(p.paymentDate)}
                        </span>
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold whitespace-nowrap ${PAYMENT_CATEGORY_BADGE_CLASS[pCategory]}`}
                        >
                          {PAYMENT_CATEGORY_LABELS[pCategory]}
                        </span>
                        <span className="text-slate-600 truncate">
                          {formatPaymentPartyLabel(pFrom, p.paymentFromName)}
                          {pFrom !== 'OTHER' && p.paymentFromName ? ` (${p.paymentFromName})` : ''}{' '}
                          → {formatPaymentPartyLabel(pTo, p.paymentToName)}
                          {pTo !== 'OTHER' && p.paymentToName ? ` (${p.paymentToName})` : ''}
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono truncate">
                          {p.paymentMethod}
                          {p.paymentReference ? ` (${p.paymentReference})` : ''}
                        </span>
                      </div>
                      <span className="font-bold font-mono text-emerald-700 shrink-0">
                        ₹{Number(p.amount || 0).toLocaleString('en-IN')}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Section 3: Payment History Card, Category Tabs, Summary, Filters & Table */}
      <div className="no-print bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Fee Payment History</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Category-based financial ledger with From/To account tracking and reporting
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenPrintSelector}
              className="text-xs no-print cursor-pointer"
              title="Customize fields and print PDF report"
            >
              <Printer className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
              Print / PDF Report
            </Button>

            {hasFeature('notifications') && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsFeeDeadlineOpen(true)}
                className="text-xs border-rose-200 text-rose-700 hover:bg-rose-50 no-print cursor-pointer"
              >
                <Clock className="h-3.5 w-3.5 mr-1.5" />
                Set Fee Deadline
              </Button>
            )}

            <Button
              size="sm"
              onClick={() => setIsPaymentModalOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs shadow-xs no-print cursor-pointer px-4"
            >
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Add Payment
            </Button>
          </div>
        </div>

        {/* Category Filter Tabs, Summary Cards & Multi-Criteria Filters */}
        {allPayments.length > 0 && (
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 space-y-5">
            {/* Collection Category Filter Tabs */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  Collection Category
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  {COLLECTION_FILTER_OPTIONS.find((c) => c.value === selectedCollection)?.hint}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {COLLECTION_FILTER_OPTIONS.map((col) => {
                  const active = selectedCollection === col.value;
                  const count = collectionCounts[col.value];
                  return (
                    <button
                      key={col.value}
                      type="button"
                      onClick={() => setSelectedCollection(col.value)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? col.value === 'ALL'
                            ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                            : 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {col.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category-Wise Dynamic Financial Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 text-xs">
              <div className="bg-white rounded-xl border border-slate-200/90 px-4 py-3">
                <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                  Transactions
                </span>
                <span className="text-base font-bold text-slate-900 mt-0.5 block">
                  {categorySummary.totalTransactions}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {COLLECTION_FILTER_LABELS[selectedCollection]}
                </span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/90 px-4 py-3">
                <span className="text-[10px] font-semibold uppercase text-indigo-600 block">
                  Total Payment Amount
                </span>
                <span className="text-base font-bold text-indigo-700 mt-0.5 block">
                  ₹{categorySummary.totalPaymentAmount.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">Paid transactions</span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/90 px-4 py-3">
                <span className="text-[10px] font-semibold uppercase text-emerald-600 block">
                  Total Amount Received
                </span>
                <span className="text-base font-bold text-emerald-700 mt-0.5 block">
                  ₹{categorySummary.totalAmountReceived.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 block truncate mt-0.5">
                  {categorySummary.receivedLabel}
                </span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/90 px-4 py-3">
                <span className="text-[10px] font-semibold uppercase text-amber-600 block">
                  Total Amount Paid
                </span>
                <span className="text-base font-bold text-amber-700 mt-0.5 block">
                  ₹{categorySummary.totalAmountPaid.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 block truncate mt-0.5">
                  {categorySummary.paidLabel}
                </span>
              </div>

              <div className="bg-white rounded-xl border border-slate-200/90 px-4 py-3">
                <span className="text-[10px] font-semibold uppercase text-rose-600 block">
                  Pending Amount
                </span>
                <span className="text-base font-bold text-rose-700 mt-0.5 block">
                  {categorySummary.relevantPendingAmount !== null
                    ? `₹${categorySummary.relevantPendingAmount.toLocaleString('en-IN')}`
                    : 'N/A'}
                </span>
                <span className="text-[10px] text-slate-400 block truncate mt-0.5">
                  {categorySummary.pendingLabel}
                </span>
              </div>
            </div>

            {/* Additional Filters: Search, Date Range, Payment Mode, Academic Year, From & To */}
            <div className="space-y-3.5 no-print">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Filter className="h-3.5 w-3.5 text-slate-400" />
                    Search &amp; Filters
                  </span>
                  {hasActiveFilters && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={resetAllFilters}
                      className="text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Reset All
                    </Button>
                  )}
                </div>

                <div className="text-xs font-medium text-slate-600">
                  Showing <strong>{totalMatchingCount}</strong> of{' '}
                  <strong>{allPayments.length}</strong>{' '}
                  {totalMatchingCount === 1 ? 'record' : 'records'}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div>
                  <label className="text-[11px] font-medium text-slate-500 block mb-1">
                    Search
                  </label>
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Account, ref, remarks..."
                      className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-500 block mb-1">
                    From Date
                  </label>
                  <input
                    type="date"
                    value={filterStartDate}
                    onChange={(e) => setFilterStartDate(e.target.value)}
                    aria-label="Start Date"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-500 block mb-1">
                    To Date
                  </label>
                  <input
                    type="date"
                    value={filterEndDate}
                    onChange={(e) => setFilterEndDate(e.target.value)}
                    aria-label="End Date"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-500 block mb-1">
                    Payment Mode
                  </label>
                  <select
                    value={filterPaymentMethod}
                    onChange={(e) =>
                      setFilterPaymentMethod(e.target.value as PaymentMethod | 'ALL')
                    }
                    aria-label="Payment Mode Filter"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
                  >
                    <option value="ALL">All Payment Modes</option>
                    {PAYMENT_METHOD_OPTIONS.map((mode) => (
                      <option key={mode.value} value={mode.value}>
                        {mode.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-medium text-slate-500 block mb-1">
                    Which Year
                  </label>
                  <select
                    value={filterFeeYear}
                    onChange={(e) => setFilterFeeYear(e.target.value)}
                    aria-label="Which Year Filter"
                    className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400"
                  >
                    <option value="ALL">All Years</option>
                    {yearFilterOptions.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-700">
                      From ({filterFroms.length === 0 ? 'All' : `${filterFroms.length} selected`})
                    </span>
                    <div className="flex items-center gap-2.5 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setFilterFroms([...allVisiblePartyValues])}
                        className="text-indigo-600 hover:underline cursor-pointer"
                      >
                        Select All
                      </button>
                      {filterFroms.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setFilterFroms([])}
                          className="text-rose-600 hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {visiblePartyOptions.map((opt) => {
                      const selected = filterFroms.includes(opt.value);
                      return (
                        <button
                          key={`s360-from-${opt.value}`}
                          type="button"
                          onClick={() => toggleFilterFrom(opt.value)}
                          aria-pressed={selected}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-700">
                      To ({filterTos.length === 0 ? 'All' : `${filterTos.length} selected`})
                    </span>
                    <div className="flex items-center gap-2.5 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setFilterTos([...allVisiblePartyValues])}
                        className="text-indigo-600 hover:underline cursor-pointer"
                      >
                        Select All
                      </button>
                      {filterTos.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setFilterTos([])}
                          className="text-rose-600 hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {visiblePartyOptions.map((opt) => {
                      const selected = filterTos.includes(opt.value);
                      return (
                        <button
                          key={`s360-to-${opt.value}`}
                          type="button"
                          onClick={() => toggleFilterTo(opt.value)}
                          aria-pressed={selected}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                            selected
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Automatic From -> To Combination Payment Summary */}
              {hasDirectionFilter && combinationSummary.rows.length > 0 && (
                <div className="bg-white rounded-xl border border-indigo-200/80 overflow-hidden">
                  <div className="px-4 py-2.5 bg-indigo-50/70 border-b border-indigo-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider">
                      Selected From → To Payment Summary
                    </span>
                    <span className="text-xs font-semibold text-indigo-700">
                      {combinationSummary.overallCount}{' '}
                      {combinationSummary.overallCount === 1 ? 'transaction' : 'transactions'}
                    </span>
                  </div>
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-semibold border-b border-slate-100">
                      <tr>
                        <th className="py-2.5 px-4">From</th>
                        <th className="py-2.5 px-4">To</th>
                        <th className="py-2.5 px-4 text-right">Total Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {combinationSummary.rows.map((row) => (
                        <tr key={row.key}>
                          <td className="py-2.5 px-4">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-semibold ${PAYMENT_PARTY_BADGE_CLASS[row.from]}`}
                            >
                              {row.fromLabel}
                            </span>
                          </td>
                          <td className="py-2.5 px-4">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-semibold ${PAYMENT_PARTY_BADGE_CLASS[row.to]}`}
                            >
                              {row.toLabel}
                            </span>
                          </td>
                          <td className="py-2.5 px-4 text-right font-bold font-mono text-slate-900">
                            ₹{row.totalAmount.toLocaleString('en-IN')}
                            <span className="text-[11px] font-sans font-normal text-slate-400 ml-1.5">
                              ({row.count})
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-50 border-t border-slate-200 font-bold">
                      <tr>
                        <td colSpan={2} className="py-2.5 px-4 text-slate-700">
                          Overall Matching Total
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono text-indigo-700">
                          ₹{combinationSummary.overallTotal.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {allPayments.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No payments recorded"
              description="Record student payments, college payments, agent collections, or AMIGO collections for this student."
              actionLabel="Record First Payment"
              onAction={() => setIsPaymentModalOpen(true)}
            />
          </div>
        ) : totalMatchingCount === 0 ? (
          <div className="p-10 text-center space-y-2.5">
            <p className="text-sm font-medium text-slate-600">
              No payment records match the selected category and filters.
            </p>
            <Button type="button" variant="outline" size="sm" onClick={resetAllFilters}>
              Clear All Filters
            </Button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10 px-3.5 py-3">#</TableHead>
                    <TableHead className="px-3.5 py-3">Payment Date</TableHead>
                    <TableHead className="px-3.5 py-3">Payment Category</TableHead>
                    <TableHead className="px-3.5 py-3">From &amp; Account</TableHead>
                    <TableHead className="px-3.5 py-3">To &amp; Account</TableHead>
                    <TableHead className="px-3.5 py-3">Which Year</TableHead>
                    <TableHead className="px-3.5 py-3">Amount</TableHead>
                    <TableHead className="px-3.5 py-3">Payment Mode</TableHead>
                    <TableHead className="px-3.5 py-3">Reference ID</TableHead>
                    <TableHead className="px-3.5 py-3">Recorded By</TableHead>
                    <TableHead className="px-3.5 py-3">Remarks</TableHead>
                    <TableHead className="px-3.5 py-3 text-right">Status</TableHead>
                    <TableHead className="px-3.5 py-3 text-right no-print">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedPayments.map((payment, index) => {
                    const pFrom = normalizePaymentParty(payment.paymentFrom, 'STUDENT');
                    const pTo = normalizePaymentParty(payment.paymentTo, 'AMIGO');
                    const pCategory = resolvePaymentCategory(
                      pFrom,
                      pTo,
                      payment.paymentCategory,
                    );
                    const rowNumber = (safeCurrentPage - 1) * pageSize + index + 1;

                    return (
                      <TableRow key={payment.id} className="hover:bg-slate-50/70">
                        <TableCell className="px-3.5 py-3.5 font-semibold text-xs text-slate-500">
                          {rowNumber}
                        </TableCell>
                        <TableCell className="px-3.5 py-3.5 font-medium text-slate-800 text-xs whitespace-nowrap">
                          {formatDate(payment.paymentDate)}
                        </TableCell>
                        <TableCell className="px-3.5 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${PAYMENT_CATEGORY_BADGE_CLASS[pCategory]}`}
                          >
                            {PAYMENT_CATEGORY_LABELS[pCategory]}
                          </span>
                        </TableCell>
                        <TableCell className="px-3.5 py-3.5 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <span
                              className={`inline-flex w-fit items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${PAYMENT_PARTY_BADGE_CLASS[pFrom]}`}
                            >
                              {formatPaymentPartyLabel(pFrom, payment.paymentFromName)}
                            </span>
                            {pFrom !== 'OTHER' && payment.paymentFromName && (
                              <span
                                className="text-[11px] text-slate-600 font-medium truncate max-w-[170px]"
                                title={payment.paymentFromName}
                              >
                                {payment.paymentFromName}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="px-3.5 py-3.5 whitespace-nowrap">
                          <div className="flex flex-col gap-1">
                            <span
                              className={`inline-flex w-fit items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold ${PAYMENT_PARTY_BADGE_CLASS[pTo]}`}
                            >
                              {formatPaymentPartyLabel(pTo, payment.paymentToName)}
                            </span>
                            {pTo !== 'OTHER' && payment.paymentToName && (
                              <span
                                className="text-[11px] text-slate-600 font-medium truncate max-w-[170px]"
                                title={payment.paymentToName}
                              >
                                {payment.paymentToName}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="px-3.5 py-3.5 whitespace-nowrap">
                          {payment.feeYear ? (
                            <Badge variant="info" size="sm">
                              {payment.feeYear}
                            </Badge>
                          ) : (
                            <span className="text-slate-400 text-xs">—</span>
                          )}
                        </TableCell>
                        <TableCell className="px-3.5 py-3.5 font-bold text-emerald-700 text-xs whitespace-nowrap">
                          ₹{payment.amount.toLocaleString('en-IN')}
                        </TableCell>
                        <TableCell className="px-3.5 py-3.5 whitespace-nowrap">
                          <Badge variant="default" size="sm">
                            {PAYMENT_METHOD_LABELS[payment.paymentMethod] || payment.paymentMethod}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-3.5 py-3.5 font-mono text-slate-600 text-[11px] whitespace-nowrap">
                          {payment.paymentReference || '—'}
                        </TableCell>
                        <TableCell className="px-3.5 py-3.5 text-slate-600 text-xs whitespace-nowrap">
                          {payment.recordedBy ? payment.recordedBy.name : 'System'}
                        </TableCell>
                        <TableCell
                          className="px-3.5 py-3.5 text-slate-500 italic max-w-[200px] truncate text-xs"
                          title={payment.remarks || ''}
                        >
                          {payment.remarks || '—'}
                        </TableCell>
                        <TableCell className="px-3.5 py-3.5 text-right">
                          <Badge
                            variant={payment.paymentStatus === 'PAID' ? 'success' : 'warning'}
                            size="sm"
                          >
                            {payment.paymentStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-3.5 py-3.5 text-right no-print">
                          <div className="inline-flex items-center justify-end gap-1">
                            {payment.receiptUrl && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                onClick={() => setProofKeyToView(payment.receiptUrl || null)}
                                className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 h-7 px-2 text-xs font-semibold cursor-pointer"
                                title="View Payment Proof"
                              >
                                <Eye className="h-3.5 w-3.5 mr-1" />
                                Proof
                              </Button>
                            )}
                            <Button
                              type="button"
                              variant="ghost"
                              size="xs"
                              onClick={() => setEditingPayment(payment)}
                              className="text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 h-7 px-2 text-xs font-semibold cursor-pointer"
                              title="Edit Payment"
                            >
                              <Pencil className="h-3.5 w-3.5 mr-1" />
                              Edit
                            </Button>
                            {(isSuperAdmin || isPrivileged) && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                onClick={() => setPaymentToDelete(payment)}
                                className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 h-7 px-2 text-xs font-semibold cursor-pointer"
                                title="Delete Fee Record"
                              >
                                <Trash2 className="h-3.5 w-3.5 mr-1" />
                                Delete
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Pagination Footer */}
            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/40 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-3">
                <span>
                  Showing{' '}
                  <strong>
                    {(safeCurrentPage - 1) * pageSize + 1}–
                    {Math.min(safeCurrentPage * pageSize, totalMatchingCount)}
                  </strong>{' '}
                  of <strong>{totalMatchingCount}</strong>
                </span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  aria-label="Rows per page"
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg"
                >
                  <option value={10}>10 / page</option>
                  <option value={25}>25 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  disabled={safeCurrentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="text-xs cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5 mr-0.5" />
                  Prev
                </Button>
                <span className="px-2 text-xs font-semibold text-slate-700">
                  Page {safeCurrentPage} of {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  disabled={safeCurrentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="text-xs cursor-pointer"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {(isPaymentModalOpen || !!editingPayment) && (
        <RecordPaymentModal
          isOpen={isPaymentModalOpen || !!editingPayment}
          onClose={() => {
            setIsPaymentModalOpen(false);
            setEditingPayment(null);
          }}
          studentId={student.id}
          student={student}
          matchedCollegeName={matchedCollegeStructure?.college?.name}
          totalFee={effectiveTotalFee}
          remainingBalance={effectiveBalanceDue}
          editingPayment={editingPayment}
          existingPayments={allPayments}
        />
      )}

      {paymentToDelete && (
        <DeletePaymentModal
          isOpen={!!paymentToDelete}
          onClose={() => setPaymentToDelete(null)}
          student={student}
          payment={paymentToDelete}
        />
      )}

      {isFeeDeadlineOpen && (
        <DeadlineReminderModal
          isOpen={isFeeDeadlineOpen}
          onClose={() => setIsFeeDeadlineOpen(false)}
          fixedStudent={{
            id: student.id,
            name: student.name,
            assignedToId: student.assignedAgentId,
          }}
          defaultTaskType="FEE_PAYMENT"
          defaultTitle={`Fee Payment Due: ${student.name}`}
        />
      )}

      <PaymentProofViewerModal
        proofKey={proofKeyToView}
        onClose={() => setProofKeyToView(null)}
      />
    </div>
  );
}
