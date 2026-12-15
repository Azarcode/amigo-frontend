'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ArrowRight, IndianRupee, Info } from 'lucide-react';
import { PaymentProofUpload } from './PaymentProofUpload';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { useRecordPayment, useUpdatePayment } from '../hooks/useStudents';
import { PaymentMethod, PaymentParty, StudentPayment } from '../types/student.types';
import {
  PAYMENT_PARTY_OPTIONS,
  getPaymentDirectionMeta,
  getPaymentDirectionValidationError,
} from '../utils/paymentDirection';

const paymentPartyEnum = z.enum(['STUDENT', 'AGENT', 'COLLEGE', 'AMIGO']);

const paymentSchema = z
  .object({
    amount: z.coerce.number().min(1, 'Amount must be greater than zero'),
    paymentMethod: z.enum(['UPI', 'BANK_TRANSFER', 'CASH', 'PAYMENT_GATEWAY', 'OTHER']),
    paymentFrom: paymentPartyEnum,
    paymentTo: paymentPartyEnum,
    paymentReference: z.string().optional(),
    paymentDate: z.string().optional(),
    receiptUrl: z.string().optional(),
    remarks: z.string().optional(),
  })
  .superRefine((values, ctx) => {
    const err = getPaymentDirectionValidationError(
      values.paymentFrom,
      values.paymentTo,
    );
    if (err) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: err,
        path: ['paymentTo'],
      });
    }
  });

type PaymentFormData = z.infer<typeof paymentSchema>;

export interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
  totalFee: number;
  remainingBalance: number;
  editingPayment?: StudentPayment | null;
}

export function RecordPaymentModal({
  isOpen,
  onClose,
  studentId,
  totalFee,
  remainingBalance,
  editingPayment,
}: RecordPaymentModalProps) {
  const toast = useToast();
  const recordPaymentMutation = useRecordPayment();
  const updatePaymentMutation = useUpdatePayment();
  const isEditing = Boolean(editingPayment);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: editingPayment
        ? editingPayment.amount
        : remainingBalance > 0
        ? remainingBalance
        : undefined,
      paymentMethod: editingPayment?.paymentMethod || 'UPI',
      paymentFrom: editingPayment?.paymentFrom || 'STUDENT',
      paymentTo: editingPayment?.paymentTo || 'AMIGO',
      paymentDate: editingPayment?.paymentDate
        ? new Date(editingPayment.paymentDate).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      paymentReference: editingPayment?.paymentReference || '',
      receiptUrl: editingPayment?.receiptUrl || '',
      remarks: editingPayment?.remarks || '',
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    reset({
      amount: editingPayment
        ? editingPayment.amount
        : remainingBalance > 0
        ? remainingBalance
        : undefined,
      paymentMethod: editingPayment?.paymentMethod || 'UPI',
      paymentFrom: editingPayment?.paymentFrom || 'STUDENT',
      paymentTo: editingPayment?.paymentTo || 'AMIGO',
      paymentDate: editingPayment?.paymentDate
        ? new Date(editingPayment.paymentDate).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      paymentReference: editingPayment?.paymentReference || '',
      receiptUrl: editingPayment?.receiptUrl || '',
      remarks: editingPayment?.remarks || '',
    });
  }, [isOpen, editingPayment, remainingBalance, reset]);

  const watchedFrom = watch('paymentFrom');
  const watchedTo = watch('paymentTo');
  const watchedReceiptUrl = watch('receiptUrl');

  useEffect(() => {
    if (getPaymentDirectionValidationError(watchedFrom, watchedTo)) {
      const nextValid = PAYMENT_PARTY_OPTIONS.find(
        (opt) => !getPaymentDirectionValidationError(watchedFrom, opt.value),
      );
      if (nextValid) {
        setValue('paymentTo', nextValid.value, { shouldValidate: true });
      }
    }
  }, [watchedFrom, watchedTo, setValue]);

  const directionMeta = getPaymentDirectionMeta(watchedFrom, watchedTo);
  const directionError = getPaymentDirectionValidationError(watchedFrom, watchedTo);

  const onSubmit = async (data: PaymentFormData) => {
    try {
      const payload = {
        amount: data.amount,
        paymentMethod: data.paymentMethod as PaymentMethod,
        paymentFrom: data.paymentFrom as PaymentParty,
        paymentTo: data.paymentTo as PaymentParty,
        paymentReference: data.paymentReference || undefined,
        paymentDate: data.paymentDate ? new Date(data.paymentDate).toISOString() : undefined,
        receiptUrl: data.receiptUrl || undefined,
        remarks: data.remarks || undefined,
      };

      if (editingPayment) {
        await updatePaymentMutation.mutateAsync({
          studentId,
          paymentId: editingPayment.id,
          dto: payload,
        });
        toast.success(
          `Payment (${data.paymentFrom} → ${data.paymentTo}) updated to ₹${data.amount.toLocaleString('en-IN')}`,
        );
      } else {
        await recordPaymentMutation.mutateAsync({
          id: studentId,
          dto: payload,
        });
        toast.success(
          `Payment (${data.paymentFrom} → ${data.paymentTo}) of ₹${data.amount.toLocaleString('en-IN')} recorded`,
        );
      }
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Payment Transaction' : 'Record Fee / Payment Transaction'}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        {/* Balance summary card */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-400 font-semibold uppercase text-[10px] block">
              Total Course Fee
            </span>
            <span className="font-bold text-slate-800 text-sm">
              ₹{totalFee.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="text-right">
            <span className="text-slate-400 font-semibold uppercase text-[10px] block">
              Remaining Balance
            </span>
            <span className="font-bold text-rose-600 text-sm">
              ₹{remainingBalance.toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Payment Direction: From -> To */}
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
              Payment Direction *
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 rounded-md">
              {directionMeta.categoryLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-start gap-2">
            <Select
              label="From *"
              error={errors.paymentFrom?.message}
              {...register('paymentFrom')}
            >
              {PAYMENT_PARTY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>

            <div className="hidden sm:flex items-center justify-center pt-7 text-slate-400">
              <ArrowRight className="h-4 w-4" />
            </div>

            <Select
              label="To *"
              error={errors.paymentTo?.message || directionError || undefined}
              {...register('paymentTo')}
            >
              {PAYMENT_PARTY_OPTIONS.map((opt) => {
                const invalid = Boolean(
                  getPaymentDirectionValidationError(watchedFrom, opt.value),
                );
                return (
                  <option key={opt.value} value={opt.value} disabled={invalid}>
                    {opt.label}
                    {invalid ? ' (Not allowed)' : ''}
                  </option>
                );
              })}
            </Select>
          </div>

          <div className="flex items-start gap-1.5 text-[11px] text-slate-600 pt-0.5">
            <Info className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>{directionMeta.summaryHint}</span>
          </div>
        </div>

        <Input
          label="Payment Amount (₹) *"
          type="number"
          min={1}
          placeholder="e.g. 25000"
          error={errors.amount?.message}
          {...register('amount')}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          <Select
            label="Payment Method *"
            options={[
              { label: 'UPI (GPay / PhonePe)', value: 'UPI' },
              { label: 'Bank Transfer (NEFT/RTGS)', value: 'BANK_TRANSFER' },
              { label: 'Cash', value: 'CASH' },
              { label: 'Online Payment Gateway', value: 'PAYMENT_GATEWAY' },
              { label: 'Other', value: 'OTHER' },
            ]}
            error={errors.paymentMethod?.message}
            {...register('paymentMethod')}
          />

          <Input
            label="Payment Date *"
            type="date"
            error={errors.paymentDate?.message}
            {...register('paymentDate')}
          />
        </div>

        <Input
          label="Transaction Reference / UTR (Optional)"
          placeholder="e.g. UPI-TXN-98472918"
          error={errors.paymentReference?.message}
          {...register('paymentReference')}
        />

        <PaymentProofUpload
          studentId={studentId}
          value={watchedReceiptUrl || ''}
          onChange={(key) => setValue('receiptUrl', key, { shouldDirty: true })}
          disabled={isSubmitting}
        />

        <Textarea
          label="Remarks (Optional)"
          placeholder="e.g. First semester tuition fee instalment, agent commission, or college transfer..."
          rows={2}
          error={errors.remarks?.message}
          {...register('remarks')}
        />

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            isLoading={isSubmitting}
            disabled={Boolean(directionError)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <IndianRupee className="h-3.5 w-3.5 mr-1" />
            {isEditing ? 'Save Changes' : 'Record Payment'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
