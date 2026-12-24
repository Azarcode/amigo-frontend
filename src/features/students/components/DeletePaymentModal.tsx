'use client';

import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { formatDate } from '@/lib/utils';
import { useDeletePayment } from '../hooks/useStudents';
import { StudentPayment } from '../types/student.types';
import {
  formatPaymentPartyLabel,
  getPaymentDirectionMeta,
  normalizePaymentParty,
} from '../utils/paymentDirection';

export interface DeletePaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: {
    id: string;
    name: string;
    studentId: string;
    totalFee: number;
    feePaid: number;
    feeBalance: number;
  };
  payment: StudentPayment | null;
  onSuccess?: () => void;
}

export function DeletePaymentModal({
  isOpen,
  onClose,
  student,
  payment,
  onSuccess,
}: DeletePaymentModalProps) {
  const toast = useToast();
  const deletePaymentMutation = useDeletePayment();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!payment) return null;

  const paymentFrom = normalizePaymentParty(payment.paymentFrom, 'STUDENT');
  const paymentTo = normalizePaymentParty(payment.paymentTo, 'AMIGO');
  const directionMeta = getPaymentDirectionMeta(
    paymentFrom,
    paymentTo,
    payment.paymentFromName,
    payment.paymentToName,
  );

  const currentPaid = student.feePaid || 0;
  const currentBalance = student.feeBalance || 0;
  const newPaid =
    directionMeta.affectsStudentBalance === 'CREDIT'
      ? Math.max(0, currentPaid - payment.amount)
      : directionMeta.affectsStudentBalance === 'REFUND'
        ? currentPaid + payment.amount
        : currentPaid;
  const newBalance = Math.max(0, student.totalFee - newPaid);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('A valid reason is required for audit and financial reconciliation.');
      return;
    }

    try {
      await deletePaymentMutation.mutateAsync({
        studentId: student.id,
        paymentId: payment.id,
        reason: reason.trim(),
      });

      toast.success(
        `Payment of ₹${payment.amount.toLocaleString('en-IN')} successfully deleted. Balance updated to ₹${newBalance.toLocaleString('en-IN')}.`,
      );
      setReason('');
      setError('');
      onClose();
      onSuccess?.();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete payment');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete & Reverse Recorded Payment" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Warning Notice */}
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 text-xs text-rose-900">
          <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold">Financial Audit Protection Notice</p>
            <p className="leading-relaxed text-rose-800">
              Reversing this payment will automatically adjust the student's total collected fees, outstanding balance, and installment status. This action is permanently logged in the student activity audit trail.
            </p>
          </div>
        </div>

        {/* Student & Payment Summary */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5 text-xs">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200">
            <span className="text-slate-500 font-medium">Student:</span>
            <span className="font-bold text-slate-900">
              {student.name} ({student.studentId})
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div>
              <span className="text-slate-400 block">Payment Date</span>
              <span className="font-semibold text-slate-700">{formatDate(payment.paymentDate)}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Payment Method</span>
              <span className="font-semibold text-slate-700">{payment.paymentMethod}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Payment Direction</span>
              <span className="font-semibold text-slate-800">
                {formatPaymentPartyLabel(paymentFrom, payment.paymentFromName)} →{' '}
                {formatPaymentPartyLabel(paymentTo, payment.paymentToName)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block">Category</span>
              <span className="font-semibold text-slate-700">{directionMeta.categoryLabel}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Recorded By</span>
              <span className="font-semibold text-slate-700">{payment.recordedBy?.name || 'System'}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Transaction Reference</span>
              <span className="font-mono text-slate-700">{payment.paymentReference || 'None'}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
            <span className="font-bold text-slate-700">Payment Amount to Remove:</span>
            <span className="text-base font-black text-rose-600">
              ₹{payment.amount.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Financial Recalculation Preview */}
        <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2 text-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
            Impact on Student Ledger
          </span>

          <div className="flex items-center justify-between bg-slate-50 rounded-lg p-2">
            <div className="space-y-0.5">
              <span className="text-[11px] text-slate-500 block">Total Fee Collected</span>
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <span className="line-through text-slate-400">₹{currentPaid.toLocaleString('en-IN')}</span>
                <ArrowRight className="h-3 w-3 text-slate-400" />
                <span className="text-emerald-700">₹{newPaid.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="space-y-0.5 text-right">
              <span className="text-[11px] text-slate-500 block">Outstanding Balance</span>
              <div className="flex items-center justify-end gap-1.5 font-bold text-slate-800">
                <span className="line-through text-slate-400">₹{currentBalance.toLocaleString('en-IN')}</span>
                <ArrowRight className="h-3 w-3 text-slate-400" />
                <span className="text-rose-600">₹{newBalance.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Reason for Deletion */}
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1">
            Reason for Deletion / Reversal <span className="text-rose-500">*</span>
          </label>
          <Textarea
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError('');
            }}
            placeholder="Provide justification (e.g., duplicate entry, cheque dishonor, fee concession, student withdrawal)..."
            rows={3}
            className="text-xs"
            error={error}
          />
          <span className="text-[10px] text-slate-400 mt-1 block">
            Required for compliance and recorded under your account in audit logs.
          </span>
        </div>

        {/* Modal Actions */}
        <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={deletePaymentMutation.isPending}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            size="sm"
            disabled={!reason.trim() || deletePaymentMutation.isPending}
            isLoading={deletePaymentMutation.isPending}
            className="cursor-pointer font-bold"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1.5" />
            Confirm & Delete Payment
          </Button>
        </div>
      </form>
    </Modal>
  );
}
