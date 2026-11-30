'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Download,
  Eye,
  FileSpreadsheet,
  Lock,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  Wallet,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { Pagination } from '@/components/common/Pagination';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { StudentCandidateSelect } from '@/components/common/StudentCandidateSelect';
import {
  useAmigoFees,
  useDeleteAmigoPayment,
  useRecordAmigoPayment,
} from '@/features/education/hooks/useEducation';
import { educationApi } from '@/features/education/api/education.api';
import { formatDate } from '@/lib/utils';
import { useBranchAccess } from '@/lib/constants/branches';
import { PaymentProofUpload } from '@/features/students/components/PaymentProofUpload';
import { PaymentProofViewerModal } from '@/features/students/components/PaymentProofViewerModal';

export default function AmigoFeeManagementPage() {
  const { user, isSuperAdmin, canAccessAmigoFees, activeSector } = useAuth();
  const { isSuperAdmin: isBranchSuperAdmin, accessibleBranches } = useBranchAccess();
  const toast = useToast();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');

  // Payment recording modal
  const [activeFee, setActiveFee] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentReceiptUrl, setPaymentReceiptUrl] = useState('');
  const [paymentRemarks, setPaymentRemarks] = useState('');
  const [proofKeyToView, setProofKeyToView] = useState<string | null>(null);

  // Statement modal
  const [statementFee, setStatementFee] = useState<any>(null);

  // Setup fee modal
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [setupStudentId, setSetupStudentId] = useState('');
  const [setupStudentError, setSetupStudentError] = useState('');
  const [setupConsultancyFee, setSetupConsultancyFee] = useState('');
  const [setupAdmissionFee, setSetupAdmissionFee] = useState('');
  const [setupDueDate, setSetupDueDate] = useState('');
  const [setupRemarks, setSetupRemarks] = useState('');

  const { data, isLoading, refetch, isRefetching } = useAmigoFees({
    page,
    limit: 10,
    search: search || undefined,
    status: statusFilter || undefined,
    branch: branchFilter || undefined,
  });

  const recordPaymentMutation = useRecordAmigoPayment();
  const deleteAmigoPaymentMutation = useDeleteAmigoPayment();
  const [paymentToDelete, setPaymentToDelete] = useState<any>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const handleConfirmDeletePayment = async () => {
    if (!paymentToDelete) return;
    if (!deleteReason.trim()) {
      setDeleteError('Reason is required for financial audit tracking');
      return;
    }

    try {
      await deleteAmigoPaymentMutation.mutateAsync({
        paymentId: paymentToDelete.id,
        reason: deleteReason.trim(),
      });
      toast.success(`Payment of ₹${paymentToDelete.amount?.toLocaleString()} successfully deleted`);
      if (statementFee) {
        setStatementFee((prev: any) => {
          if (!prev) return null;
          const updatedPayments = (prev.payments || []).filter((p: any) => p.id !== paymentToDelete.id);
          const newPaid = updatedPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
          const newPending = Math.max(0, (prev.totalFee || 0) - newPaid);
          return {
            ...prev,
            paidAmount: newPaid,
            pendingAmount: newPending,
            payments: updatedPayments,
          };
        });
      }
      setPaymentToDelete(null);
      setDeleteReason('');
      setDeleteError('');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete payment');
    }
  };

  // Guard access
  if (!canAccessAmigoFees && !isSuperAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4 border border-rose-200">
          <Lock className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
        <p className="text-sm text-slate-500 max-w-md mt-1 mb-6">
          You do not have authorization to access the AMIGO Consultancy Fee Management module.
          Permissions are governed by the Super Administrator.
        </p>
        <Link href="/">
          <Button variant="outline" size="sm">
            Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const feesList = data?.data || [];
  const totals = data?.totals || { totalConsultancyFee: 0, totalCollected: 0, totalPending: 0 };
  const meta = data?.meta || { total: 0, page: 1, limit: 10, totalPages: 1 };

  const handleOpenPayment = (fee: any) => {
    setActiveFee(fee);
    setPaymentAmount(fee.pendingAmount > 0 ? String(fee.pendingAmount) : '');
    setPaymentMethod('CASH');
    setPaymentReference('');
    setPaymentReceiptUrl('');
    setPaymentRemarks('');
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFee || !paymentAmount) return;

    try {
      await recordPaymentMutation.mutateAsync({
        studentId: activeFee.studentId,
        data: {
          amount: Number(paymentAmount),
          paymentMethod,
          paymentReference: paymentReference || undefined,
          receiptUrl: paymentReceiptUrl || undefined,
          remarks: paymentRemarks || undefined,
        },
      });
      toast.success('AMIGO Consultancy fee payment recorded successfully');
      setActiveFee(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to record payment');
    }
  };

  const handleOpenSetup = () => {
    setSetupStudentId('');
    setSetupStudentError('');
    setSetupConsultancyFee('');
    setSetupAdmissionFee('');
    setSetupDueDate('');
    setSetupRemarks('');
    setIsSetupOpen(true);
  };

  const handleSaveSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupStudentId) {
      setSetupStudentError('Please select a student or candidate');
      return;
    }
    if (!setupConsultancyFee) return;

    try {
      await educationApi.setAmigoFeeStructure(setupStudentId, {
        consultancyFee: Number(setupConsultancyFee),
        admissionServiceFee: Number(setupAdmissionFee || 0),
        dueDate: setupDueDate || undefined,
        remarks: setupRemarks || undefined,
      });
      toast.success('AMIGO fee structure configured successfully');
      setIsSetupOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save fee structure');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              AMIGO Fee Management
            </h1>
            <Badge variant="success">Agency Revenue</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track student consultancy charges, admission service charges, receipts, installments, and balance reconciliations.
          </p>
        </div>

        <div className="flex items-center gap-2.5 no-print">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="h-9 text-xs font-semibold"
          >
            <Printer className="h-4 w-4 mr-1.5" />
            Print / PDF
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="h-9 text-xs font-semibold"
          >
            <RefreshCw className={`h-4 w-4 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          <Button
            size="sm"
            onClick={handleOpenSetup}
            className="h-9 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-xs"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Set Student Fee
          </Button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="shadow-xs border-slate-200">
          <CardContent className="p-4 sm:p-5">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Total Consultancy Booked
            </span>
            <span className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5 block">
              ₹{Number(totals.totalConsultancyFee || 0).toLocaleString()}
            </span>
            <span className="text-xs text-slate-400 mt-1 block">Total fee payable to AMIGO</span>
          </CardContent>
        </Card>

        <Card className="shadow-xs border-emerald-200 bg-emerald-50/20">
          <CardContent className="p-4 sm:p-5">
            <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider block">
              Total Fee Collected
            </span>
            <span className="text-2xl sm:text-3xl font-black text-emerald-700 mt-1.5 block">
              ₹{Number(totals.totalCollected || 0).toLocaleString()}
            </span>
            <span className="text-xs text-emerald-600/80 mt-1 block">Successfully deposited</span>
          </CardContent>
        </Card>

        <Card className="shadow-xs border-rose-200 bg-rose-50/20">
          <CardContent className="p-4 sm:p-5">
            <span className="text-xs font-semibold text-rose-700 uppercase tracking-wider block">
              Pending Balance
            </span>
            <span className="text-2xl sm:text-3xl font-black text-rose-700 mt-1.5 block">
              ₹{Number(totals.totalPending || 0).toLocaleString()}
            </span>
            <span className="text-xs text-rose-600/80 mt-1 block">Outstanding receivables</span>
          </CardContent>
        </Card>
      </div>

      {/* Filter Toolbar */}
      <Card className="no-print shadow-2xs">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search student name, phone, or registration ID..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              {(isBranchSuperAdmin || accessibleBranches.length > 1) && (
                <select
                  value={branchFilter}
                  onChange={(e) => {
                    setBranchFilter(e.target.value);
                    setPage(1);
                  }}
                  className="py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none"
                >
                  <option value="">All Branches</option>
                  {accessibleBranches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none"
              >
                <option value="">All Payment Statuses</option>
                <option value="PAID">Fully Paid</option>
                <option value="PARTIALLY_PAID">Partially Paid</option>
                <option value="PENDING">Pending Payment</option>
              </select>

              {(search || statusFilter || branchFilter) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('');
                    setBranchFilter('');
                    setPage(1);
                  }}
                  className="text-xs text-rose-600 font-medium"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AMIGO Fee Records Table */}
      <Card className="shadow-xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : feesList.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <Wallet className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600">No AMIGO fee records found</p>
              <p className="text-xs text-slate-400 mt-1">Configure student consultancy fees to start collecting.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 w-12 text-center">#</th>
                    <th className="py-3 px-4">Student Details</th>
                    <th className="py-3 px-4">Consultancy Fee</th>
                    <th className="py-3 px-4">Admission Fee</th>
                    <th className="py-3 px-4">Total Fee</th>
                    <th className="py-3 px-4 text-emerald-700">Paid</th>
                    <th className="py-3 px-4 text-rose-700">Due Balance</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right no-print">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {feesList.map((f: any, idx: number) => {
                    const serial = (page - 1) * 10 + idx + 1;
                    const isPaid = f.paymentStatus === 'PAID';

                    return (
                      <tr key={f.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 text-center font-bold text-slate-400">
                          {serial}
                        </td>
                        <td className="py-3.5 px-4">
                          <Link href={`/students/${f.studentId}`} className="font-bold text-slate-900 hover:text-rose-600">
                            {f.student?.name || '—'}
                          </Link>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {f.student?.phone} • {f.student?.courseSelected || '—'}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-700">
                          ₹{Number(f.consultancyFee || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">
                          ₹{Number(f.admissionServiceFee || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          ₹{Number(f.totalFee || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-emerald-700">
                          ₹{Number(f.paidAmount || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-rose-700">
                          ₹{Number(f.pendingAmount || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isPaid
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : f.paidAmount > 0
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {f.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right no-print">
                          <div className="flex items-center justify-end gap-1.5">
                            {f.pendingAmount > 0 && (
                              <Button
                                size="sm"
                                onClick={() => handleOpenPayment(f)}
                                className="h-8 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
                              >
                                Record Payment
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setStatementFee(f)}
                              className="h-8 px-2 text-xs text-slate-700 hover:bg-slate-100"
                              title="View AMIGO Fee Statement & Receipts"
                            >
                              <Receipt className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {meta.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 no-print">
              <Pagination
                page={meta.page}
                limit={meta.limit}
                total={meta.total}
                totalPages={meta.totalPages}
                onPageChange={(p) => setPage(p)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Record Payment Installment Modal */}
      {activeFee && (
        <Modal
          isOpen={!!activeFee}
          onClose={() => setActiveFee(null)}
          title={`Collect AMIGO Fee: ${activeFee.student?.name}`}
        >
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-xl flex justify-between items-center text-xs">
              <span className="font-semibold text-rose-800">Remaining Balance:</span>
              <span className="font-bold text-rose-900 text-sm">₹{activeFee.pendingAmount?.toLocaleString()}</span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Collection Amount (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                max={activeFee.pendingAmount}
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="Enter amount collected..."
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Payment Method *
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800"
                >
                  <option value="CASH">Cash</option>
                  <option value="UPI">UPI / GPay / PhonePe</option>
                  <option value="BANK_TRANSFER">Bank Transfer / NEFT</option>
                  <option value="PAYMENT_GATEWAY">Payment Gateway</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Reference / UTR / Txn ID
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="Optional reference ID..."
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>

            <PaymentProofUpload
              studentId={activeFee.studentId}
              value={paymentReceiptUrl}
              onChange={setPaymentReceiptUrl}
              disabled={recordPaymentMutation.isPending}
            />

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Remarks / Receipt Notes
              </label>
              <textarea
                rows={2}
                value={paymentRemarks}
                onChange={(e) => setPaymentRemarks(e.target.value)}
                placeholder="e.g. 1st installment paid at Kozhikode office..."
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setActiveFee(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={recordPaymentMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                {recordPaymentMutation.isPending ? 'Processing...' : 'Confirm Collection & Generate Receipt'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Student AMIGO Statement Modal */}
      {statementFee && (
        <Modal
          isOpen={!!statementFee}
          onClose={() => setStatementFee(null)}
          title={`AMIGO Fee Statement: ${statementFee.student?.name}`}
        >
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Student:</span>
                <span className="font-bold text-slate-900">{statementFee.student?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Course / Demanded:</span>
                <span className="font-medium text-slate-800">{statementFee.student?.courseSelected || '—'}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <span className="text-slate-500">Total AMIGO Fee:</span>
                <span className="font-bold text-slate-900">₹{statementFee.totalFee?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Paid:</span>
                <span className="font-bold text-emerald-700">₹{statementFee.paidAmount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Balance Outstanding:</span>
                <span className="font-bold text-rose-700">₹{statementFee.pendingAmount?.toLocaleString()}</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Receipts & Payment History
              </h4>
              {statementFee.payments?.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 border border-dashed rounded-xl">
                  No payment collections recorded yet.
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {statementFee.payments?.map((p: any) => (
                    <div key={p.id} className="p-3 bg-white rounded-xl border border-slate-200 text-xs flex justify-between items-center">
                      <div>
                        <span className="font-bold text-slate-900 block">{p.receiptNumber}</span>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {formatDate(p.paymentDate)} • via {p.paymentMethod}
                          {p.paymentReference && ` (Ref: ${p.paymentReference})`}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-extrabold text-emerald-700">
                          ₹{p.amount?.toLocaleString()}
                        </span>
                        {p.receiptUrl && (
                          <button
                            type="button"
                            onClick={() => setProofKeyToView(p.receiptUrl)}
                            className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                            title="View Payment Proof"
                          >
                            <Eye className="h-3 w-3" />
                            Proof
                          </button>
                        )}
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentToDelete(p);
                              setDeleteReason('');
                              setDeleteError('');
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                            title="Delete / Reverse AMIGO Payment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button size="sm" variant="outline" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5 mr-1.5" />
                Print Statement
              </Button>
              <Button size="sm" onClick={() => setStatementFee(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      <PaymentProofViewerModal
        proofKey={proofKeyToView}
        title="AMIGO Fee Payment Proof"
        onClose={() => setProofKeyToView(null)}
      />

      {/* Delete AMIGO Payment Modal */}
      {paymentToDelete && (
        <Modal
          isOpen={!!paymentToDelete}
          onClose={() => setPaymentToDelete(null)}
          title="Delete & Reverse AMIGO Consultancy Payment"
          size="sm"
        >
          <div className="space-y-4">
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900">
              <p className="font-bold">Audit & Ledger Reversal</p>
              <p className="mt-1 text-[11px] text-rose-800 leading-relaxed">
                Reversing this payment will recalculate the student's AMIGO fee ledger and pending balance in real-time.
              </p>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Receipt Number:</span>
                <span className="font-bold text-slate-800">{paymentToDelete.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount:</span>
                <span className="font-bold text-rose-600 text-sm">₹{paymentToDelete.amount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date & Method:</span>
                <span className="text-slate-700">{formatDate(paymentToDelete.paymentDate)} • {paymentToDelete.paymentMethod}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Reason for Reversal <span className="text-rose-500">*</span>
              </label>
              <Textarea
                value={deleteReason}
                onChange={(e) => {
                  setDeleteReason(e.target.value);
                  if (deleteError) setDeleteError('');
                }}
                placeholder="Enter mandatory reason for payment deletion (audit logged)..."
                rows={3}
                className="text-xs"
                error={deleteError}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setPaymentToDelete(null)}
                disabled={deleteAmigoPaymentMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={handleConfirmDeletePayment}
                disabled={!deleteReason.trim() || deleteAmigoPaymentMutation.isPending}
                isLoading={deleteAmigoPaymentMutation.isPending}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Confirm Reversal
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Setup / Configure Fee Modal */}
      {isSetupOpen && (
        <Modal
          isOpen={isSetupOpen}
          onClose={() => setIsSetupOpen(false)}
          title="Configure Student AMIGO Consultancy Fee"
        >
          <form onSubmit={handleSaveSetup} className="space-y-4">
            <StudentCandidateSelect
              selectedId={setupStudentId}
              onSelect={(record) => {
                setSetupStudentId(record ? record.id : '');
                setSetupStudentError('');
              }}
              defaultSector={activeSector === 'JOBS' ? 'JOBS' : 'EDUCATION'}
              allowSectorSwitch={true}
              label="Select Student / Candidate"
              required={true}
              error={setupStudentError}
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Consultancy Fee (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={setupConsultancyFee}
                  onChange={(e) => setSetupConsultancyFee(e.target.value)}
                  placeholder="e.g. 25000"
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Admission Service Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={setupAdmissionFee}
                  onChange={(e) => setSetupAdmissionFee(e.target.value)}
                  placeholder="e.g. 5000"
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Fee Due Date
              </label>
              <input
                type="date"
                value={setupDueDate}
                onChange={(e) => setSetupDueDate(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Remarks
              </label>
              <textarea
                rows={2}
                value={setupRemarks}
                onChange={(e) => setSetupRemarks(e.target.value)}
                placeholder="Optional fee terms or installment agreement..."
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsSetupOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-rose-600 hover:bg-rose-700 text-white font-semibold">
                Save AMIGO Fee Structure
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
