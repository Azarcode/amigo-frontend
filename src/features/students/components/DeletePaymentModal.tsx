'use client';

import React from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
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

  if (!payment) return null;

  const paymentFrom = normalizePaymentParty(payment.paymentFrom, 'STUDENT');
  const paymentTo = normalizePaymentParty(payment.paymentTo, 'AMIGO');
  const directionMeta = getPaymentDirectionMeta(
    paymentFrom,
    paymentTo,
    payment.paymentFromName,
    payment.paymentToName,
    payment.paymentCategory,
  );

  const currentPaid = student.feePaid || 0;
  const newPaid =
    directionMeta.affectsStudentBalance === 'CREDIT'
      ? Math.max(0, currentPaid - payment.amount)
      : directionMeta.affectsStudentBalance === 'REFUND'
        ? currentPaid + payment.amount
        : currentPaid;
  const newBalance = Math.max(0, student.totalFee - newPaid);

  const handleConfirmDelete = async () => {
    try {
      await deletePaymentMutation.mutateAsync({
        studentId: student.id,
        paymentId: payment.id,
      });

      toast.success(
        `Fee payment of ₹${payment.amount.toLocaleString('en-IN')} deleted successfully.`,
      );
      onClose();
      onSuccess?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirm Delete" size="sm">
      <div className="space-y-4">
        <p className="text-xs text-slate-700 leading-relaxed">
          Are you sure you want to delete the selected fee record for{' '}
          <strong className="text-slate-900">
            {student.name} ({student.studentId})
          </strong>
          ?
        </p>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2 text-xs">
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Category</span>
            <span className="font-semibold text-slate-800">{directionMeta.categoryLabel}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Direction</span>
            <span className="font-semibold text-slate-800">
              {formatPaymentPartyLabel(paymentFrom, payment.paymentFromName)} →{' '}
              {formatPaymentPartyLabel(paymentTo, payment.paymentToName)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Payment Date</span>
            <span className="font-semibold text-slate-800">
              {formatDate(payment.paymentDate)}
            </span>
          </div>
          {payment.feeYear && (
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Which Year</span>
              <span className="font-semibold text-slate-800">{payment.feeYear}</span>
            </div>
          )}
          <div className="flex justify-between items-center pt-1.5 border-t border-slate-200">
            <span className="font-semibold text-slate-700">Amount</span>
            <span className="font-bold text-rose-600 text-sm">
              ₹{payment.amount.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between items-center text-[11px] text-slate-500">
            <span>Updated Balance After Delete</span>
            <span className="font-semibold text-slate-700">
              ₹{newBalance.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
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
            type="button"
            variant="danger"
            size="sm"
            onClick={handleConfirmDelete}
            disabled={deletePaymentMutation.isPending}
            isLoading={deletePaymentMutation.isPending}
            className="cursor-pointer font-semibold"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1.5" />
            Confirm Delete
          </Button>
        </div>
      </div>
    </Modal>
  );
}
