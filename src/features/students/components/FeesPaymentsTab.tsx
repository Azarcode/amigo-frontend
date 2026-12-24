'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle,
  Clock,
  CreditCard,
  Eye,
  Filter,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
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
import { useFeeStructures } from '@/features/education/hooks/useEducation';
import { formatDate } from '@/lib/utils';
import { DeletePaymentModal } from './DeletePaymentModal';
import { PaymentStatusBadge } from './PaymentStatusBadge';
import { PaymentProofViewerModal } from './PaymentProofViewerModal';
import { RecordPaymentModal } from './RecordPaymentModal';
import { DeadlineReminderModal } from '@/features/education/components/DeadlineReminderModal';
import { PaymentParty, Student, StudentPayment } from '../types/student.types';
import {
  PAYMENT_PARTY_BADGE_CLASS,
  PAYMENT_PARTY_OPTIONS,
  formatPaymentPartyLabel,
  getPaymentDirectionMeta,
  normalizePaymentParty,
} from '../utils/paymentDirection';
import {
  calculateStructureTotalFee,
  findMatchingFeeStructure,
} from '../utils/feeStructure';

export interface FeesPaymentsTabProps {
  student: Student;
}

const ALL_PARTY_VALUES = PAYMENT_PARTY_OPTIONS.map((opt) => opt.value);

export function FeesPaymentsTab({ student }: FeesPaymentsTabProps) {
  const toast = useToast();
  const { isSuperAdmin, isPrivileged, hasFeature } = useAuth();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<StudentPayment | null>(null);
  const [isFeeDeadlineOpen, setIsFeeDeadlineOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<StudentPayment | null>(null);
  const [proofKeyToView, setProofKeyToView] = useState<string | null>(null);

  // Multiple selection filters for From and To
  const [filterFroms, setFilterFroms] = useState<PaymentParty[]>([]);
  const [filterTos, setFilterTos] = useState<PaymentParty[]>([]);

  // Selectable-row Print Report state
  const [isPrintSelectOpen, setIsPrintSelectOpen] = useState(false);
  const [selectedPrintIds, setSelectedPrintIds] = useState<string[]>([]);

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

  const allPayments = useMemo(() => student.payments ?? [], [student.payments]);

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

  const filteredPayments = useMemo(() => {
    return allPayments.filter((p) => {
      const pFrom = normalizePaymentParty(p.paymentFrom, 'STUDENT');
      const pTo = normalizePaymentParty(p.paymentTo, 'AMIGO');
      if (filterFroms.length > 0 && !filterFroms.includes(pFrom)) return false;
      if (filterTos.length > 0 && !filterTos.includes(pTo)) return false;
      return true;
    });
  }, [allPayments, filterFroms, filterTos]);

  const directionSummary = useMemo(() => {
    const sumBy = (pred: (from: PaymentParty, to: PaymentParty) => boolean) =>
      allPayments
        .filter((p) =>
          pred(
            normalizePaymentParty(p.paymentFrom, 'STUDENT'),
            normalizePaymentParty(p.paymentTo, 'AMIGO'),
          ),
        )
        .reduce((sum, p) => sum + p.amount, 0);

    return {
      receivedFromStudent: sumBy((from) => from === 'STUDENT'),
      amigoCollections: sumBy((_, to) => to === 'AMIGO'),
      paidToCollege: sumBy((_, to) => to === 'COLLEGE'),
      paidToAgent: sumBy((_, to) => to === 'AGENT'),
      filteredTotal: filteredPayments.reduce((sum, p) => sum + p.amount, 0),
    };
  }, [allPayments, filteredPayments]);

  const isFiltered = filterFroms.length > 0 || filterTos.length > 0;

  const combinationSummary = useMemo(() => {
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

    for (const p of filteredPayments) {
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
  }, [filteredPayments]);

  const percentagePaid =
    effectiveTotalFee > 0
      ? Math.min(100, Math.round((effectiveTotalPaid / effectiveTotalFee) * 100))
      : 0;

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

  const handleOpenPrintSelector = () => {
    const initialIds = filteredPayments.map((p) => p.id);
    setSelectedPrintIds(initialIds);
    setIsPrintSelectOpen(true);
  };

  const togglePrintRow = (paymentId: string) => {
    setSelectedPrintIds((prev) =>
      prev.includes(paymentId)
        ? prev.filter((id) => id !== paymentId)
        : [...prev, paymentId],
    );
  };

  const selectedPrintPayments = useMemo(() => {
    const selectedSet = new Set(selectedPrintIds);
    return filteredPayments.filter((p) => selectedSet.has(p.id));
  }, [filteredPayments, selectedPrintIds]);

  const selectedPrintSubtotal = useMemo(
    () => selectedPrintPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
    [selectedPrintPayments],
  );

  const handlePrintSelected = () => {
    if (selectedPrintPayments.length === 0) {
      toast.error('Please select at least one payment record to print.');
      return;
    }
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Clean Print-Only Fee & Selected Payment Report */}
      <div className="print-only space-y-4">
        <div className="border-b-2 border-slate-900 pb-3 flex justify-between items-start">
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">
              AMIGO CRM — Fee &amp; Payment Report
            </h1>
            <p className="text-xs text-slate-600 font-semibold mt-0.5">
              Official Student Fee Payment Statement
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
            <p className="text-[11px] text-slate-500">
              Selected Records: {selectedPrintPayments.length}
            </p>
          </div>
        </div>

        {/* Student & Fee Details */}
        <div className="border border-slate-300 rounded overflow-hidden">
          <table className="w-full text-xs border-collapse">
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50 p-2 border-r border-slate-200">
                  Student Name
                </td>
                <td className="w-1/4 font-bold text-slate-900 p-2 border-r border-slate-200">
                  {student.name}
                </td>
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50 p-2 border-r border-slate-200">
                  Student ID
                </td>
                <td className="w-1/4 font-mono font-bold text-slate-900 p-2">
                  {student.studentId}
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50 p-2 border-r border-slate-200">
                  College
                </td>
                <td className="font-medium text-slate-900 p-2 border-r border-slate-200">
                  {student.collegePreferred || matchedCollegeStructure?.college?.name || '—'}
                </td>
                <td className="font-semibold text-slate-600 bg-slate-50 p-2 border-r border-slate-200">
                  Course
                </td>
                <td className="font-medium text-slate-900 p-2">
                  {student.courseSelected || matchedCollegeStructure?.course?.name || '—'}
                </td>
              </tr>
              <tr>
                <td className="font-semibold text-slate-600 bg-slate-50 p-2 border-r border-slate-200">
                  Total Fee {discountAmount > 0 ? `(After ₹${discountAmount.toLocaleString('en-IN')} Discount)` : ''}
                </td>
                <td className="font-bold text-slate-900 p-2 border-r border-slate-200">
                  ₹{effectiveTotalFee.toLocaleString('en-IN')}
                </td>
                <td className="font-semibold text-slate-600 bg-slate-50 p-2 border-r border-slate-200">
                  Total Paid / Balance Due
                </td>
                <td className="font-bold p-2">
                  <span className="text-emerald-700">
                    Paid: ₹{effectiveTotalPaid.toLocaleString('en-IN')}
                  </span>
                  {' | '}
                  <span className="text-rose-700">
                    Balance: ₹{effectiveBalanceDue.toLocaleString('en-IN')}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Selected Payment Records */}
        <div className="border border-slate-300 rounded overflow-hidden">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-left">
                <th className="p-2 border-r border-slate-200 font-semibold text-slate-700 w-10">
                  #
                </th>
                <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">
                  Payment Date
                </th>
                <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">
                  Direction
                </th>
                <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">
                  Payment Mode
                </th>
                <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">
                  Transaction Reference
                </th>
                <th className="p-2 font-semibold text-slate-700 text-right">
                  Payment Amount
                </th>
              </tr>
            </thead>
            <tbody>
              {selectedPrintPayments.map((p, idx) => {
                const pFrom = normalizePaymentParty(p.paymentFrom, 'STUDENT');
                const pTo = normalizePaymentParty(p.paymentTo, 'AMIGO');
                return (
                  <tr key={p.id} className="border-b border-slate-200">
                    <td className="p-2 border-r border-slate-200 text-slate-600">
                      {idx + 1}
                    </td>
                    <td className="p-2 border-r border-slate-200">
                      {formatDate(p.paymentDate)}
                    </td>
                    <td className="p-2 border-r border-slate-200">
                      {formatPaymentPartyLabel(pFrom, p.paymentFromName)} →{' '}
                      {formatPaymentPartyLabel(pTo, p.paymentToName)}
                    </td>
                    <td className="p-2 border-r border-slate-200">{p.paymentMethod}</td>
                    <td className="p-2 border-r border-slate-200 font-mono text-[11px]">
                      {p.paymentReference || '—'}
                    </td>
                    <td className="p-2 text-right font-bold font-mono text-slate-900">
                      ₹{Number(p.amount || 0).toLocaleString('en-IN')}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-slate-50 font-bold">
                <td colSpan={5} className="p-2 text-right border-r border-slate-200 text-slate-800">
                  Selected Total ({selectedPrintPayments.length}{' '}
                  {selectedPrintPayments.length === 1 ? 'record' : 'records'}):
                </td>
                <td className="p-2 text-right font-mono text-slate-900">
                  ₹{selectedPrintSubtotal.toLocaleString('en-IN')}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* KPI Financial Overview Cards */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <Card className="border border-slate-200 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                Total Fee
              </span>
              <span className="text-lg font-bold text-slate-900 mt-0.5 block">
                ₹{grossTotalFee.toLocaleString('en-IN')}
              </span>
              {discountAmount > 0 && (
                <span className="text-[10px] text-slate-500 font-medium block mt-0.5">
                  Payable: ₹{effectiveTotalFee.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-base">
              ₹
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider block">
                Discount
              </span>
              <span className="text-lg font-bold text-amber-700 mt-0.5 block">
                ₹{discountAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center font-bold text-sm">
              %
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider block">
                Total Paid
              </span>
              <span className="text-lg font-bold text-emerald-700 mt-0.5 block">
                ₹{effectiveTotalPaid.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-rose-500 uppercase tracking-wider block">
                Balance Due
              </span>
              <span className="text-lg font-bold text-rose-700 mt-0.5 block">
                ₹{effectiveBalanceDue.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <Clock className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                Payment Status
              </span>
              <div className="mt-1">
                <PaymentStatusBadge status={effectiveFeeStatus} />
              </div>
            </div>
            <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CreditCard className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Progress Bar */}
      <div className="no-print bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700">Fee Payment Progress</span>
          <span className="font-bold text-indigo-600">{percentagePaid}% Paid</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div
            className={`h-2 rounded-full transition-all duration-500 ${
              percentagePaid >= 100
                ? 'bg-emerald-500'
                : percentagePaid > 50
                  ? 'bg-indigo-600'
                  : 'bg-amber-500'
            }`}
            style={{ width: `${percentagePaid}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] text-slate-400 pt-0.5">
          <span>₹{effectiveTotalPaid.toLocaleString('en-IN')} paid</span>
          <span>₹{effectiveBalanceDue.toLocaleString('en-IN')} remaining</span>
        </div>
      </div>

      {/* Institutional / College Fee Breakdown (Configured) */}
      {matchedCollegeStructure && (
        <div className="no-print bg-indigo-50/50 p-4 rounded-xl border border-indigo-200/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">
                  College Fee Structure
                </h3>
                <p className="text-[11px] text-slate-500">
                  {matchedCollegeStructure.college?.name || student.collegePreferred}{' '}
                  •{' '}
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

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
            {(matchedCollegeStructure.yearlyFees || []).map((amount: number, idx: number) => (
              <div key={idx} className="bg-white px-2.5 py-2 rounded-lg border border-indigo-100">
                <span className="text-[10px] text-slate-500 block">
                  {idx === 0 ? '1st' : idx === 1 ? '2nd' : idx === 2 ? '3rd' : `${idx + 1}th`} Year Fee
                </span>
                <strong className="text-slate-900">
                  ₹{Number(amount || 0).toLocaleString('en-IN')}
                </strong>
              </div>
            ))}
            <div className="bg-indigo-900 text-white px-2.5 py-2 rounded-lg">
              <span className="text-[10px] text-indigo-200 block">Total Course Fee</span>
              <strong>
                ₹{matchedStructureTotalFee.toLocaleString('en-IN')}
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* Print Row Selection Panel */}
      {isPrintSelectOpen && (
        <div className="no-print bg-white rounded-xl border border-indigo-200 shadow-xs p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
            <div>
              <h4 className="text-xs font-bold text-slate-900">
                Select Payment Rows for Print Report
              </h4>
              <p className="text-[11px] text-slate-500">
                Selected {selectedPrintPayments.length} of {filteredPayments.length} payment{' '}
                {filteredPayments.length === 1 ? 'record' : 'records'} • Subtotal: ₹
                {selectedPrintSubtotal.toLocaleString('en-IN')}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setSelectedPrintIds(filteredPayments.map((p) => p.id))}
                className="text-xs cursor-pointer"
              >
                Select All
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setSelectedPrintIds([])}
                className="text-xs cursor-pointer"
              >
                Deselect All
              </Button>
              <Button
                type="button"
                size="xs"
                onClick={handlePrintSelected}
                disabled={selectedPrintPayments.length === 0}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5 mr-1" />
                Print Selected ({selectedPrintPayments.length})
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setIsPrintSelectOpen(false)}
                className="text-xs text-slate-500 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
            {filteredPayments.map((p) => {
              const checked = selectedPrintIds.includes(p.id);
              const pFrom = normalizePaymentParty(p.paymentFrom, 'STUDENT');
              const pTo = normalizePaymentParty(p.paymentTo, 'AMIGO');
              return (
                <label
                  key={`print-${p.id}`}
                  className="flex items-center justify-between gap-3 px-3 py-2 text-xs hover:bg-slate-50 cursor-pointer"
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
                    <span className="text-slate-600 truncate">
                      {formatPaymentPartyLabel(pFrom, p.paymentFromName)} →{' '}
                      {formatPaymentPartyLabel(pTo, p.paymentToName)}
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

      {/* Payment History Card, Category Flow Summary & Multi-Select Filters */}
      <div className="no-print bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h3 className="text-xs font-bold text-slate-800">Fee Payment History</h3>
            <p className="text-[11px] text-slate-500">
              Directional ledger tracking money received, paid to agents, college payments, and AMIGO collections
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {allPayments.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleOpenPrintSelector}
                className="text-xs no-print cursor-pointer"
                title="Select payment rows and print report"
              >
                <Printer className="h-3.5 w-3.5 mr-1 text-slate-500" />
                Print Report
              </Button>
            )}

            {hasFeature('notifications') && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setIsFeeDeadlineOpen(true)}
                className="text-xs border-rose-200 text-rose-700 hover:bg-rose-50 no-print cursor-pointer"
              >
                <Clock className="h-3.5 w-3.5 mr-1" />
                Set Fee Deadline
              </Button>
            )}

            <Button
              size="xs"
              onClick={() => setIsPaymentModalOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs shadow-xs no-print cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Record Payment
            </Button>
          </div>
        </div>

        {/* Category Summary Strip + Multi-Select From/To Filters */}
        {allPayments.length > 0 && (
          <div className="p-3.5 border-b border-slate-100 bg-slate-50/50 space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="bg-white rounded-lg border border-slate-200/80 px-3 py-2">
                <span className="text-[10px] font-semibold uppercase text-sky-600 block">
                  From Student
                </span>
                <span className="text-sm font-bold text-slate-900">
                  ₹{directionSummary.receivedFromStudent.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="bg-white rounded-lg border border-slate-200/80 px-3 py-2">
                <span className="text-[10px] font-semibold uppercase text-emerald-600 block">
                  AMIGO Collections
                </span>
                <span className="text-sm font-bold text-emerald-700">
                  ₹{directionSummary.amigoCollections.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="bg-white rounded-lg border border-slate-200/80 px-3 py-2">
                <span className="text-[10px] font-semibold uppercase text-indigo-600 block">
                  College Payments
                </span>
                <span className="text-sm font-bold text-indigo-700">
                  ₹{directionSummary.paidToCollege.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="bg-white rounded-lg border border-slate-200/80 px-3 py-2">
                <span className="text-[10px] font-semibold uppercase text-amber-600 block">
                  Paid to Agents
                </span>
                <span className="text-sm font-bold text-amber-700">
                  ₹{directionSummary.paidToAgent.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 no-print">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                    <Filter className="h-3.5 w-3.5 text-slate-400" />
                    Direction Filters (Multiple Selection):
                  </span>
                  {isFiltered && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        setFilterFroms([]);
                        setFilterTos([]);
                      }}
                      className="text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Reset
                    </Button>
                  )}
                </div>

                <div className="text-[11px] font-medium text-slate-600">
                  Showing <strong>{filteredPayments.length}</strong> of{' '}
                  <strong>{allPayments.length}</strong>{' '}
                  {filteredPayments.length === 1 ? 'record' : 'records'}
                  {isFiltered && (
                    <span className="ml-2 font-bold text-indigo-700">
                      (Filtered Total: ₹{directionSummary.filteredTotal.toLocaleString('en-IN')})
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                <div className="bg-white rounded-lg border border-slate-200 p-2.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-semibold text-slate-600">
                      From ({filterFroms.length === 0 ? 'All' : `${filterFroms.length} selected`})
                    </span>
                    <div className="flex items-center gap-2 text-[10px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setFilterFroms([...ALL_PARTY_VALUES])}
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
                  <div className="flex flex-wrap gap-1.5">
                    {PAYMENT_PARTY_OPTIONS.map((opt) => {
                      const selected = filterFroms.includes(opt.value);
                      return (
                        <button
                          key={`s360-from-${opt.value}`}
                          type="button"
                          onClick={() => toggleFilterFrom(opt.value)}
                          aria-pressed={selected}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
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

                <div className="bg-white rounded-lg border border-slate-200 p-2.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-semibold text-slate-600">
                      To ({filterTos.length === 0 ? 'All' : `${filterTos.length} selected`})
                    </span>
                    <div className="flex items-center gap-2 text-[10px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setFilterTos([...ALL_PARTY_VALUES])}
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
                  <div className="flex flex-wrap gap-1.5">
                    {PAYMENT_PARTY_OPTIONS.map((opt) => {
                      const selected = filterTos.includes(opt.value);
                      return (
                        <button
                          key={`s360-to-${opt.value}`}
                          type="button"
                          onClick={() => toggleFilterTo(opt.value)}
                          aria-pressed={selected}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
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
              {isFiltered && combinationSummary.rows.length > 0 && (
                <div className="bg-white rounded-lg border border-indigo-200/80 overflow-hidden">
                  <div className="px-3 py-2 bg-indigo-50/70 border-b border-indigo-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider">
                      Selected From → To Payment Summary
                    </span>
                    <span className="text-[11px] font-semibold text-indigo-700">
                      {combinationSummary.overallCount}{' '}
                      {combinationSummary.overallCount === 1 ? 'transaction' : 'transactions'}
                    </span>
                  </div>
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-semibold border-b border-slate-100">
                      <tr>
                        <th className="py-2 px-3">From</th>
                        <th className="py-2 px-3">To</th>
                        <th className="py-2 px-3 text-right">Total Payment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {combinationSummary.rows.map((row) => (
                        <tr key={row.key}>
                          <td className="py-2 px-3">
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${PAYMENT_PARTY_BADGE_CLASS[row.from]}`}
                            >
                              {row.fromLabel}
                            </span>
                          </td>
                          <td className="py-2 px-3">
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${PAYMENT_PARTY_BADGE_CLASS[row.to]}`}
                            >
                              {row.toLabel}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-right font-bold font-mono text-slate-900">
                            ₹{row.totalAmount.toLocaleString('en-IN')}
                            <span className="text-[10px] font-sans font-normal text-slate-400 ml-1.5">
                              ({row.count})
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-slate-50 border-t border-slate-200 font-bold">
                      <tr>
                        <td colSpan={2} className="py-2 px-3 text-slate-700">
                          Overall Matching Total
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-indigo-700">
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
          <div className="p-6">
            <EmptyState
              title="No payments recorded"
              description="Record fee deposits, agent payouts, or college remittances for this student."
              actionLabel="Record First Payment"
              onAction={() => setIsPaymentModalOpen(true)}
            />
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-xs font-medium text-slate-600">
              No payment records match the selected From / To filter.
            </p>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => {
                setFilterFroms([]);
                setFilterTos([]);
              }}
            >
              Clear Direction Filters
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>Payment Date</TableHead>
                  <TableHead>Direction (From → To)</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Reference ID</TableHead>
                  <TableHead>Recorded By</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead className="text-right">Status</TableHead>
                  <TableHead className="text-right no-print">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment, index) => {
                  const pFrom = normalizePaymentParty(payment.paymentFrom, 'STUDENT');
                  const pTo = normalizePaymentParty(payment.paymentTo, 'AMIGO');
                  const dirMeta = getPaymentDirectionMeta(
                    pFrom,
                    pTo,
                    payment.paymentFromName,
                    payment.paymentToName,
                  );

                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="font-semibold text-xs text-slate-500">
                        {index + 1}
                      </TableCell>
                      <TableCell className="font-medium text-slate-800 text-[11px] whitespace-nowrap">
                        {formatDate(payment.paymentDate)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-0.5">
                          <div className="inline-flex items-center gap-1 flex-nowrap">
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${PAYMENT_PARTY_BADGE_CLASS[pFrom]}`}
                            >
                              {formatPaymentPartyLabel(pFrom, payment.paymentFromName)}
                            </span>
                            <ArrowRight className="h-3 w-3 text-slate-400 shrink-0" />
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${PAYMENT_PARTY_BADGE_CLASS[pTo]}`}
                            >
                              {formatPaymentPartyLabel(pTo, payment.paymentToName)}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {dirMeta.categoryLabel}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="font-bold text-emerald-700 text-xs whitespace-nowrap">
                        ₹{payment.amount.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell>
                        <Badge variant="default" size="sm">
                          {payment.paymentMethod}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-slate-600 text-[11px]">
                        {payment.paymentReference || '—'}
                      </TableCell>
                      <TableCell className="text-slate-600 text-[11px]">
                        {payment.recordedBy ? payment.recordedBy.name : 'System'}
                      </TableCell>
                      <TableCell className="text-slate-500 italic max-w-xs truncate text-[11px]">
                        {payment.remarks || '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant={payment.paymentStatus === 'PAID' ? 'success' : 'warning'}
                          size="sm"
                        >
                          {payment.paymentStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right no-print">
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
                              title="Delete / Reverse Payment"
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
        title="Payment Proof Receipt"
        onClose={() => setProofKeyToView(null)}
      />
    </div>
  );
}
