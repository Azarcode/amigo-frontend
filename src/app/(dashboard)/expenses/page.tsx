'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Building,
  Calendar,
  CheckCircle2,
  DollarSign,
  FileText,
  Filter,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  Tag,
  Trash2,
  Wallet,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { useDeleteExpense, useExpenses } from '@/features/education/hooks/useEducation';
import { educationApi } from '@/features/education/api/education.api';
import { HEAD_OFFICE_BRANCH, useBranchAccess } from '@/lib/constants/branches';
import { formatDate } from '@/lib/utils';

const EXPENSE_CATEGORIES = [
  { value: 'OFFICE', label: 'Office Utilities & Supplies' },
  { value: 'BRANCH', label: 'Branch Maintenance & Rent' },
  { value: 'MARKETING', label: 'Marketing & Advertisements' },
  { value: 'STAFF_WELFARE', label: 'Staff Welfare & Refreshments' },
  { value: 'TRAVEL', label: 'Travel & Conveyance' },
  { value: 'COMMISSION', label: 'Agent Sub-Commissions' },
  { value: 'OTHER', label: 'Miscellaneous' },
];

export default function ExpensesPage() {
  const { isPrivileged } = useAuth();
  const { isSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();
  const toast = useToast();

  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');

  // Add expense modal
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmittingExpense, setIsSubmittingExpense] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('OFFICE');
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0]);
  const [branch, setBranch] = useState(defaultBranch);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [description, setDescription] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [expenseToDelete, setExpenseToDelete] = useState<any>(null);

  const deleteExpenseMutation = useDeleteExpense();
  const { data: expenses, isLoading, refetch, isRefetching } = useExpenses({
    category: categoryFilter || undefined,
    status: statusFilter || undefined,
    branch: branchFilter || undefined,
  });

  const expenseList = Array.isArray(expenses) ? expenses : [];

  // Summary Metrics
  const totalAmount = expenseList.reduce((sum, e) => sum + (e.amount || 0), 0);
  const pendingCount = expenseList.filter((e) => e.status === 'PENDING').length;
  const approvedTotal = expenseList
    .filter((e) => e.status === 'APPROVED')
    .reduce((sum, e) => sum + (e.amount || 0), 0);
  const marketingTotal = expenseList
    .filter((e) => e.category === 'MARKETING')
    .reduce((sum, e) => sum + (e.amount || 0), 0);

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    setIsSubmittingExpense(true);
    try {
      await educationApi.createExpense({
        title: title.trim(),
        category,
        amount: Number(amount),
        expenseDate: new Date(expenseDate).toISOString(),
        branch: branch.trim() || undefined,
        paymentMethod,
        description: description.trim() || undefined,
        receiptUrl: receiptUrl.trim() || undefined,
      });
      toast.success('Expense voucher logged successfully');
      setIsAddOpen(false);
      setTitle('');
      setAmount('');
      setDescription('');
      setReceiptUrl('');
      refetch();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to record expense');
    } finally {
      setIsSubmittingExpense(false);
    }
  };

  const handleApproveStatus = async (id: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      await educationApi.approveExpense(id, status);
      toast.success(`Expense voucher marked as ${status}`);
      refetch();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update approval status');
    }
  };

  const handleDeleteExpense = (expense: any) => {
    setExpenseToDelete(expense);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Receipt className="h-6 w-6 text-rose-600" />
            Office & Operational Expense Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Log branch expenses, marketing campaign budgets, petty cash disbursements, and approval workflows.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="text-xs"
          >
            <Printer className="h-3.5 w-3.5 mr-1 text-slate-600" />
            Print Expense Log
          </Button>
          <Button
            size="sm"
            onClick={() => setIsAddOpen(true)}
            className="bg-rose-600 hover:bg-rose-700 text-white text-xs shadow-xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Record Expense
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 no-print">
        <Card className="border border-slate-200/80 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Total Expenses
              </p>
              <h3 className="text-xl font-bold text-slate-900 mt-0.5 font-mono">
                ₹{totalAmount.toLocaleString('en-IN')}
              </h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
              <Wallet className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-emerald-200/80 bg-emerald-50/20 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-emerald-700 uppercase tracking-wider">
                Approved Total
              </p>
              <h3 className="text-xl font-bold text-emerald-900 mt-0.5 font-mono">
                ₹{approvedTotal.toLocaleString('en-IN')}
              </h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-amber-200/80 bg-amber-50/20 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-amber-700 uppercase tracking-wider">
                Pending Approvals
              </p>
              <h3 className="text-xl font-bold text-amber-900 mt-0.5">
                {pendingCount} vouchers
              </h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700">
              <AlertCircle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-indigo-200/80 bg-indigo-50/20 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-indigo-700 uppercase tracking-wider">
                Marketing Spend
              </p>
              <h3 className="text-xl font-bold text-indigo-900 mt-0.5 font-mono">
                ₹{marketingTotal.toLocaleString('en-IN')}
              </h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700">
              <Tag className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card className="border border-slate-200/80 shadow-2xs no-print">
        <CardContent className="p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-700"
            >
              <option value="">All Categories</option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-700"
            >
              <option value="">All Approval Statuses</option>
              <option value="PENDING">Pending Review</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>

            {(isSuperAdmin || accessibleBranches.length > 1) ? (
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-700"
              >
                <option value="">All Branches</option>
                {accessibleBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            ) : (
              <Badge variant="default" size="sm">
                {defaultBranch}
              </Badge>
            )}
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Showing {expenseList.length} vouchers
          </div>
        </CardContent>
      </Card>

      {/* Expenses Table */}
      <Card className="border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Expense Title</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Branch</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Payment Mode</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 px-3">Approval</th>
                <th className="py-2.5 px-3 text-right no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center">
                    <LoadingSpinner />
                  </td>
                </tr>
              ) : expenseList.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400 text-xs">
                    No expense vouchers recorded. Click &quot;Record Expense&quot; to add one.
                  </td>
                </tr>
              ) : (
                expenseList.map((e, idx) => (
                  <tr key={e.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900">{e.title}</div>
                      {e.description && (
                        <div className="text-[11px] text-slate-500 truncate max-w-[220px]">
                          {e.description}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge variant="default" size="sm">
                        {e.category.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {e.branch || HEAD_OFFICE_BRANCH}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-700">
                      {formatDate(e.expenseDate)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-mono text-[11px] text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                        {e.paymentMethod}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 text-sm">
                      ₹{e.amount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge
                        variant={
                          e.status === 'APPROVED'
                            ? 'success'
                            : e.status === 'REJECTED'
                            ? 'danger'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {e.status}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 text-right no-print">
                      <div className="flex items-center justify-end gap-1">
                        {isPrivileged && e.status === 'PENDING' && (
                          <>
                            <Button
                              size="xs"
                              onClick={() => handleApproveStatus(e.id, 'APPROVED')}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] h-6 px-2"
                            >
                              Approve
                            </Button>
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => handleApproveStatus(e.id, 'REJECTED')}
                              className="text-rose-600 border-rose-200 text-[11px] h-6 px-2"
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        {isPrivileged && (
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => handleDeleteExpense(e)}
                            className="h-6 px-1.5 text-rose-600 hover:bg-rose-50"
                            title="Delete Expense Voucher"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Record Expense Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Record Operational Expense"
        size="md"
      >
        <form onSubmit={handleCreateExpense} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Expense Title / Purpose *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. October Internet Bill / Newspaper Ad Campaign"
              className="w-full text-xs p-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Amount (₹) *
              </label>
              <input
                type="number"
                required
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="2500"
                className="w-full text-xs p-2 rounded-lg border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Branch
              </label>
              <select
                value={branch}
                disabled={!isSuperAdmin && accessibleBranches.length <= 1}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
              >
                {accessibleBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="UPI">UPI</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Receipt / Invoice URL (Optional)
            </label>
            <input
              type="url"
              value={receiptUrl}
              onChange={(e) => setReceiptUrl(e.target.value)}
              placeholder="https://..."
              className="w-full text-xs p-2 rounded-lg border border-slate-300"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description / Notes
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Vendor details, bill number, justification..."
              className="w-full text-xs p-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAddOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isSubmittingExpense}
              disabled={isSubmittingExpense}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Submit Voucher
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Expense Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!expenseToDelete}
        onClose={() => setExpenseToDelete(null)}
        onConfirm={async () => {
          if (!expenseToDelete) return;
          try {
            await deleteExpenseMutation.mutateAsync(expenseToDelete.id);
            toast.success('Expense voucher deleted successfully');
            setExpenseToDelete(null);
            refetch();
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete expense voucher');
          }
        }}
        title="Delete Expense Voucher"
        message={
          expenseToDelete ? (
            <span>
              Are you sure you want to delete expense voucher{' '}
              <strong className="text-slate-900">{expenseToDelete.title}</strong> for{' '}
              <strong>₹{expenseToDelete.amount?.toLocaleString('en-IN')}</strong>?
            </span>
          ) : null
        }
        confirmText="Delete Voucher"
        variant="danger"
        isLoading={deleteExpenseMutation.isPending}
      />
    </div>
  );
}
