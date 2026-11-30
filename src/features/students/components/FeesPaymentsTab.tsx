'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle,
  Clock,
  CreditCard,
  Download,
  Eye,
  Filter,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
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
import { useCollegeFee, useFeeStructures } from '@/features/education/hooks/useEducation';
import { exportToCsv, formatDate } from '@/lib/utils';
import { DeletePaymentModal } from './DeletePaymentModal';
import { PaymentStatusBadge } from './PaymentStatusBadge';
import { PaymentProofViewerModal } from './PaymentProofViewerModal';
import { RecordPaymentModal } from './RecordPaymentModal';
import { DeadlineReminderModal } from '@/features/education/components/DeadlineReminderModal';
import { PaymentParty, Student, StudentPayment } from '../types/student.types';
import {
  PAYMENT_PARTY_BADGE_CLASS,
  PAYMENT_PARTY_LABELS,
  PAYMENT_PARTY_OPTIONS,
  getPaymentDirectionMeta,
  normalizePaymentParty,
} from '../utils/paymentDirection';

export interface FeesPaymentsTabProps {
  student: Student;
}

export function FeesPaymentsTab({ student }: FeesPaymentsTabProps) {
  const toast = useToast();
  const { isSuperAdmin, isPrivileged, canAccessCollegeFees } = useAuth();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isFeeDeadlineOpen, setIsFeeDeadlineOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<StudentPayment | null>(null);
  const [proofKeyToView, setProofKeyToView] = useState<string | null>(null);
  const [filterFrom, setFilterFrom] = useState<'ALL' | PaymentParty>('ALL');
  const [filterTo, setFilterTo] = useState<'ALL' | PaymentParty>('ALL');

  const { data: studentCollegeFee } = useCollegeFee(
    canAccessCollegeFees || isSuperAdmin ? student.id : '',
  );
  const { data: feeStructures } = useFeeStructures();
  const matchedCollegeStructure =
    (feeStructures || []).find((fs: any) => {
      const colMatch =
        student.collegePreferred &&
        fs.college?.name?.toLowerCase() === student.collegePreferred.trim().toLowerCase();
      if (!colMatch) return false;
      if (!student.courseSelected) return true;
      return fs.course?.name?.toLowerCase() === student.courseSelected.trim().toLowerCase();
    }) ||
    (feeStructures || []).find(
      (fs: any) =>
        student.collegePreferred &&
        fs.college?.name?.toLowerCase() === student.collegePreferred.trim().toLowerCase(),
    );

  const allPayments = useMemo(() => student.payments ?? [], [student.payments]);

  const filteredPayments = useMemo(() => {
    return allPayments.filter((p) => {
      const pFrom = normalizePaymentParty(p.paymentFrom, 'STUDENT');
      const pTo = normalizePaymentParty(p.paymentTo, 'AMIGO');
      if (filterFrom !== 'ALL' && pFrom !== filterFrom) return false;
      if (filterTo !== 'ALL' && pTo !== filterTo) return false;
      return true;
    });
  }, [allPayments, filterFrom, filterTo]);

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

  const isFiltered = filterFrom !== 'ALL' || filterTo !== 'ALL';

  const percentagePaid =
    student.totalFee > 0
      ? Math.min(100, Math.round((student.feePaid / student.totalFee) * 100))
      : 0;

  const handleExportPaymentsCsv = () => {
    if (filteredPayments.length === 0) {
      toast.error('No payment records available for the selected filter');
      return;
    }

    const exportRows = filteredPayments.map((p, index) => {
      const pFrom = normalizePaymentParty(p.paymentFrom, 'STUDENT');
      const pTo = normalizePaymentParty(p.paymentTo, 'AMIGO');
      const meta = getPaymentDirectionMeta(pFrom, pTo);
      return {
        'S.No': index + 1,
        'Student Name': student.name,
        'Payment Date': formatDate(p.paymentDate),
        'From': PAYMENT_PARTY_LABELS[pFrom],
        'To': PAYMENT_PARTY_LABELS[pTo],
        'Category': meta.categoryLabel,
        'Amount (INR)': p.amount,
        'Payment Method': p.paymentMethod,
        'Transaction Reference': p.paymentReference || '',
        'Recorded By': p.recordedBy?.name || 'System',
        'Payment Status': p.paymentStatus,
        'Remarks': p.remarks || '',
      };
    });

    exportToCsv(
      `${student.name.replace(/[^a-zA-Z0-9]/g, '_')}_payments_statement_${new Date().toISOString().slice(0, 10)}`,
      exportRows,
    );
    toast.success('Payment statement exported to CSV');
  };

  return (
    <div className="space-y-4">
      {/* Official Print Statement Header */}
      <div className="print-only mb-6 border-b-2 border-slate-900 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">AMIGOS CRM</h1>
            <p className="text-xs uppercase font-bold text-slate-600 tracking-wider">
              Student Tuition Fee Ledger &amp; Official Payment Statement
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">
              Date:{' '}
              {new Date().toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
            <p className="text-[11px] text-slate-500 font-medium">
              Admission Status: {student.admissionStatus}
            </p>
            {isFiltered && (
              <p className="text-[11px] text-slate-600 font-semibold">
                Filter: {filterFrom === 'ALL' ? 'Any From' : PAYMENT_PARTY_LABELS[filterFrom]} →{' '}
                {filterTo === 'ALL' ? 'Any To' : PAYMENT_PARTY_LABELS[filterTo]}
              </p>
            )}
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-slate-500">Student Name:</span>{' '}
            <strong className="text-slate-900 block">{student.name}</strong>
          </div>
          <div>
            <span className="text-slate-500">Course Selected:</span>{' '}
            <strong className="text-slate-900 block">
              {student.courseSelected || 'Not Selected'}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">Total Agreed Fee:</span>{' '}
            <strong className="text-slate-900 block">
              ₹{student.totalFee.toLocaleString('en-IN')}
            </strong>
          </div>
          <div>
            <span className="text-slate-500">Current Balance:</span>{' '}
            <strong className="text-rose-600 block">
              ₹{student.feeBalance.toLocaleString('en-IN')}
            </strong>
          </div>
        </div>
      </div>

      {/* KPI Financial Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="border border-slate-200 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                Final Payable Fee
              </span>
              <span className="text-lg font-bold text-slate-900 mt-0.5 block">
                ₹{student.totalFee.toLocaleString('en-IN')}
              </span>
              {(student.discountAmount ?? 0) > 0 && (
                <span className="text-[10px] text-amber-700 font-medium block mt-0.5">
                  Orig: ₹
                  {(student.originalFee && student.originalFee > 0
                    ? student.originalFee
                    : student.totalFee + (student.discountAmount || 0)
                  ).toLocaleString('en-IN')}{' '}
                  • Disc: -₹{(student.discountAmount || 0).toLocaleString('en-IN')}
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
              <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider block">
                Total Fee Paid
              </span>
              <span className="text-lg font-bold text-emerald-700 mt-0.5 block">
                ₹{student.feePaid.toLocaleString('en-IN')}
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
                ₹{student.feeBalance.toLocaleString('en-IN')}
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
                <PaymentStatusBadge status={student.feeStatus} />
              </div>
            </div>
            <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CreditCard className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Progress Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs space-y-1.5">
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
          <span>₹{student.feePaid.toLocaleString('en-IN')} collected from student</span>
          <span>₹{student.feeBalance.toLocaleString('en-IN')} remaining</span>
        </div>
      </div>

      {/* Institutional / College Fee Breakdown (Configured or Assigned) */}
      {(studentCollegeFee || matchedCollegeStructure) && (
        <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-200/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-900">
                  Institutional / College Fee Breakdown
                </h3>
                <p className="text-[11px] text-slate-500">
                  {studentCollegeFee?.collegeName ||
                    matchedCollegeStructure?.college?.name ||
                    student.collegePreferred}{' '}
                  •{' '}
                  {studentCollegeFee?.courseName ||
                    matchedCollegeStructure?.course?.name ||
                    student.courseSelected ||
                    'Course'}
                </p>
              </div>
            </div>
            <Badge variant={studentCollegeFee ? 'purple' : 'info'}>
              {studentCollegeFee
                ? `Institutional Total: ₹${Number(studentCollegeFee.totalCollegeFee || 0).toLocaleString('en-IN')}`
                : `Configured Schedule: ₹${Number(matchedCollegeStructure?.totalFee || 0).toLocaleString('en-IN')}`}
            </Badge>
          </div>

          {(() => {
            const src = studentCollegeFee || matchedCollegeStructure;
            const totalAmt = studentCollegeFee
              ? Number(studentCollegeFee.totalCollegeFee || 0)
              : Number(matchedCollegeStructure?.totalFee || 0);
            return (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="bg-white px-2.5 py-2 rounded-lg border border-indigo-100">
                  <span className="text-[10px] text-slate-500 block">Tuition Fee</span>
                  <strong className="text-slate-900">
                    ₹{Number(src?.tuitionFee || 0).toLocaleString('en-IN')}
                  </strong>
                </div>
                <div className="bg-white px-2.5 py-2 rounded-lg border border-indigo-100">
                  <span className="text-[10px] text-slate-500 block">Admission Fee</span>
                  <strong className="text-slate-900">
                    ₹{Number(src?.admissionFee || 0).toLocaleString('en-IN')}
                  </strong>
                </div>
                <div className="bg-white px-2.5 py-2 rounded-lg border border-indigo-100">
                  <span className="text-[10px] text-slate-500 block">University Fee</span>
                  <strong className="text-slate-900">
                    ₹{Number(src?.universityFee || 0).toLocaleString('en-IN')}
                  </strong>
                </div>
                <div className="bg-white px-2.5 py-2 rounded-lg border border-indigo-100">
                  <span className="text-[10px] text-slate-500 block">Eligibility Fee</span>
                  <strong className="text-slate-900">
                    ₹{Number(src?.eligibilityFee || 0).toLocaleString('en-IN')}
                  </strong>
                </div>
                <div className="bg-white px-2.5 py-2 rounded-lg border border-indigo-100">
                  <span className="text-[10px] text-slate-500 block">Registration Fee</span>
                  <strong className="text-slate-900">
                    ₹{Number(src?.registrationFee || 0).toLocaleString('en-IN')}
                  </strong>
                </div>
                <div className="bg-white px-2.5 py-2 rounded-lg border border-indigo-100">
                  <span className="text-[10px] text-slate-500 block">Exam Fee</span>
                  <strong className="text-slate-900">
                    ₹{Number(src?.examFee || 0).toLocaleString('en-IN')}
                  </strong>
                </div>
                <div className="bg-white px-2.5 py-2 rounded-lg border border-indigo-100">
                  <span className="text-[10px] text-slate-500 block">Other / Misc Fee</span>
                  <strong className="text-slate-900">
                    ₹{Number(src?.otherFee || 0).toLocaleString('en-IN')}
                  </strong>
                </div>
                <div className="bg-indigo-900 text-white px-2.5 py-2 rounded-lg">
                  <span className="text-[10px] text-indigo-200 block">
                    {studentCollegeFee ? 'College Balance' : 'Standard Package'}
                  </span>
                  <strong>
                    ₹
                    {(studentCollegeFee
                      ? Number(studentCollegeFee.collegeFeeBalance || 0)
                      : totalAmt
                    ).toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* Payment History Card, Category Flow Summary & Filters */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h3 className="text-xs font-bold text-slate-800">Fee Payment History</h3>
            <p className="text-[11px] text-slate-500">
              Directional ledger tracking money received, paid to agents, college payments, and AMIGO collections
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {allPayments.length > 0 && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={handleExportPaymentsCsv}
                  className="text-xs no-print cursor-pointer"
                  title="Export Payment History as CSV"
                >
                  <Download className="h-3.5 w-3.5 mr-1 text-slate-500" />
                  Export CSV
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => window.print()}
                  className="text-xs no-print cursor-pointer"
                  title="Print Fee Statement / Save as PDF"
                >
                  <Printer className="h-3.5 w-3.5 mr-1 text-slate-500" />
                  Print Statement
                </Button>
              </>
            )}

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

        {/* Category Summary Strip + From/To Filters */}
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

            <div className="flex flex-wrap items-center justify-between gap-2 no-print">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                  <Filter className="h-3.5 w-3.5 text-slate-400" />
                  Direction Filter:
                </span>

                <select
                  aria-label="Filter by Payment From"
                  value={filterFrom}
                  onChange={(e) => setFilterFrom(e.target.value as 'ALL' | PaymentParty)}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="ALL">From: All Categories</option>
                  {PAYMENT_PARTY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      From: {opt.label}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by Payment To"
                  value={filterTo}
                  onChange={(e) => setFilterTo(e.target.value as 'ALL' | PaymentParty)}
                  className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="ALL">To: All Categories</option>
                  {PAYMENT_PARTY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      To: {opt.label}
                    </option>
                  ))}
                </select>

                {isFiltered && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => {
                      setFilterFrom('ALL');
                      setFilterTo('ALL');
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
                setFilterFrom('ALL');
                setFilterTo('ALL');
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
                  const dirMeta = getPaymentDirectionMeta(pFrom, pTo);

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
                              {PAYMENT_PARTY_LABELS[pFrom]}
                            </span>
                            <ArrowRight className="h-3 w-3 text-slate-400 shrink-0" />
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-semibold ${PAYMENT_PARTY_BADGE_CLASS[pTo]}`}
                            >
                              {PAYMENT_PARTY_LABELS[pTo]}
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

      {isPaymentModalOpen && (
        <RecordPaymentModal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          studentId={student.id}
          totalFee={student.totalFee}
          remainingBalance={student.feeBalance}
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
