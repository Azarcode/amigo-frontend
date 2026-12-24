'use client';

import React, { useEffect, useMemo, useState } from 'react';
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
import { useRecordPaymentsBatch, useUpdatePayment } from '../hooks/useStudents';
import { PaymentMethod, PaymentParty, StudentPayment } from '../types/student.types';
import {
  formatPaymentPartyLabel,
  getCustomPartyNameValidationError,
  PAYMENT_PARTY_OPTIONS,
  getPaymentDirectionMeta,
  getPaymentDirectionValidationError,
  normalizePaymentParty,
} from '../utils/paymentDirection';

const paymentPartyEnum = z.enum(['STUDENT', 'AGENT', 'COLLEGE', 'AMIGO', 'OTHER']);

const paymentSchema = z.object({
  amount: z.coerce.number().min(1, 'Amount must be greater than zero'),
  paymentMethod: z.enum(['UPI', 'BANK_TRANSFER', 'CASH', 'PAYMENT_GATEWAY', 'OTHER']),
  paymentFrom: paymentPartyEnum,
  paymentTo: paymentPartyEnum,
  paymentFromName: z.string().optional(),
  paymentToName: z.string().optional(),
  paymentReference: z.string().optional(),
  paymentDate: z.string().optional(),
  receiptUrl: z.string().optional(),
  remarks: z.string().optional(),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

export interface RecordPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
  totalFee: number;
  remainingBalance: number;
  editingPayment?: StudentPayment | null;
  existingPayments?: StudentPayment[];
}

const ALL_PARTY_VALUES = PAYMENT_PARTY_OPTIONS.map((opt) => opt.value);

export function RecordPaymentModal({
  isOpen,
  onClose,
  studentId,
  totalFee,
  remainingBalance,
  editingPayment,
  existingPayments = [],
}: RecordPaymentModalProps) {
  const toast = useToast();
  const recordBatchMutation = useRecordPaymentsBatch();
  const updatePaymentMutation = useUpdatePayment();
  const isEditing = Boolean(editingPayment);

  const [selectedFroms, setSelectedFroms] = useState<PaymentParty[]>(['STUDENT']);
  const [selectedTos, setSelectedTos] = useState<PaymentParty[]>(['AMIGO']);
  const [combinationError, setCombinationError] = useState<string | null>(null);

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
      paymentFromName: editingPayment?.paymentFromName || '',
      paymentToName: editingPayment?.paymentToName || '',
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
    setSelectedFroms([editingPayment?.paymentFrom || 'STUDENT']);
    setSelectedTos([editingPayment?.paymentTo || 'AMIGO']);
    setCombinationError(null);
    reset({
      amount: editingPayment
        ? editingPayment.amount
        : remainingBalance > 0
          ? remainingBalance
          : undefined,
      paymentMethod: editingPayment?.paymentMethod || 'UPI',
      paymentFrom: editingPayment?.paymentFrom || 'STUDENT',
      paymentTo: editingPayment?.paymentTo || 'AMIGO',
      paymentFromName: editingPayment?.paymentFromName || '',
      paymentToName: editingPayment?.paymentToName || '',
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
  const watchedFromName = watch('paymentFromName') || '';
  const watchedToName = watch('paymentToName') || '';
  const watchedReceiptUrl = watch('receiptUrl');

  useEffect(() => {
    if (!isEditing) return;
    if (getPaymentDirectionValidationError(watchedFrom, watchedTo)) {
      const nextValid = PAYMENT_PARTY_OPTIONS.find(
        (opt) => !getPaymentDirectionValidationError(watchedFrom, opt.value),
      );
      if (nextValid) {
        setValue('paymentTo', nextValid.value, { shouldValidate: true });
      }
    }
  }, [isEditing, watchedFrom, watchedTo, setValue]);

  const { validCombinations, skippedReasons } = useMemo(() => {
    const combos: Array<{
      from: PaymentParty;
      to: PaymentParty;
      fromName: string;
      toName: string;
      label: string;
    }> = [];
    const skipped: string[] = [];
    const seen = new Set<string>();
    const cleanFromName = watchedFromName.trim();
    const cleanToName = watchedToName.trim();

    for (const from of selectedFroms) {
      for (const to of selectedTos) {
        const key = `${from}->${to}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const comboFromName = from === 'OTHER' ? cleanFromName : '';
        const comboToName = to === 'OTHER' ? cleanToName : '';
        const err = getPaymentDirectionValidationError(from, to);
        const label = `${formatPaymentPartyLabel(from, comboFromName)} → ${formatPaymentPartyLabel(to, comboToName)}`;

        if (err) {
          skipped.push(label);
        } else if (
          from === 'OTHER' &&
          to === 'OTHER' &&
          cleanFromName &&
          cleanToName &&
          cleanFromName.toLowerCase() === cleanToName.toLowerCase()
        ) {
          skipped.push(`${label} (same person)`);
        } else {
          combos.push({
            from,
            to,
            fromName: comboFromName,
            toName: comboToName,
            label,
          });
        }
      }
    }
    return { validCombinations: combos, skippedReasons: skipped };
  }, [selectedFroms, selectedTos, watchedFromName, watchedToName]);

  const singleDirectionMeta = getPaymentDirectionMeta(
    watchedFrom,
    watchedTo,
    watchedFromName,
    watchedToName,
  );
  const singleDirectionError = isEditing
    ? getPaymentDirectionValidationError(watchedFrom, watchedTo)
    : null;

  const toggleFromParty = (party: PaymentParty) => {
    setCombinationError(null);
    setSelectedFroms((prev) =>
      prev.includes(party) ? prev.filter((item) => item !== party) : [...prev, party],
    );
  };

  const toggleToParty = (party: PaymentParty) => {
    setCombinationError(null);
    setSelectedTos((prev) =>
      prev.includes(party) ? prev.filter((item) => item !== party) : [...prev, party],
    );
  };

  const onSubmit = async (data: PaymentFormData) => {
    if (isEditing && editingPayment) {
      const cleanFromName =
        data.paymentFrom === 'OTHER' ? data.paymentFromName?.trim() || '' : '';
      const cleanToName =
        data.paymentTo === 'OTHER' ? data.paymentToName?.trim() || '' : '';
      const editDirError =
        getPaymentDirectionValidationError(data.paymentFrom, data.paymentTo) ??
        getCustomPartyNameValidationError(
          data.paymentFrom,
          data.paymentTo,
          cleanFromName,
          cleanToName,
        );
      if (editDirError) {
        setCombinationError(editDirError);
        return;
      }

      try {
        await updatePaymentMutation.mutateAsync({
          studentId,
          paymentId: editingPayment.id,
          dto: {
            amount: data.amount,
            paymentMethod: data.paymentMethod as PaymentMethod,
            paymentFrom: data.paymentFrom as PaymentParty,
            paymentTo: data.paymentTo as PaymentParty,
            paymentFromName: cleanFromName,
            paymentToName: cleanToName,
            paymentReference: data.paymentReference || undefined,
            paymentDate: data.paymentDate ? new Date(data.paymentDate).toISOString() : undefined,
            receiptUrl: data.receiptUrl || undefined,
            remarks: data.remarks || undefined,
          },
        });
        toast.success(
          `Payment (${formatPaymentPartyLabel(data.paymentFrom, cleanFromName)} → ${formatPaymentPartyLabel(data.paymentTo, cleanToName)}) updated to ₹${data.amount.toLocaleString('en-IN')}`,
        );
        onClose();
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
      return;
    }

    if (selectedFroms.length === 0 || selectedTos.length === 0) {
      setCombinationError('Please select at least one From entity and one To entity.');
      return;
    }

    const cleanFromName = data.paymentFromName?.trim() || '';
    const cleanToName = data.paymentToName?.trim() || '';
    if (selectedFroms.includes('OTHER') && !cleanFromName) {
      setCombinationError('Please enter the person name for From (Other).');
      return;
    }
    if (selectedTos.includes('OTHER') && !cleanToName) {
      setCombinationError('Please enter the person name for To (Other).');
      return;
    }

    if (validCombinations.length === 0) {
      setCombinationError(
        'Selected combinations are not valid. Ensure From and To entities differ (or use different names for Other).',
      );
      return;
    }

    const targetDateKey = (
      data.paymentDate ? new Date(data.paymentDate) : new Date()
    )
      .toISOString()
      .slice(0, 10);
    const cleanRef = data.paymentReference?.trim() || null;

    const duplicateCombo = validCombinations.find((combo) =>
      existingPayments.some((existing) => {
        if (existing.paymentStatus !== 'PAID') return false;
        const existingDateKey = existing.paymentDate
          ? new Date(existing.paymentDate).toISOString().slice(0, 10)
          : '';
        return (
          existingDateKey === targetDateKey &&
          normalizePaymentParty(existing.paymentFrom, 'STUDENT') === combo.from &&
          normalizePaymentParty(existing.paymentTo, 'AMIGO') === combo.to &&
          (existing.paymentFromName?.trim().toLowerCase() || '') ===
            (combo.from === 'OTHER' ? combo.fromName.toLowerCase() : '') &&
          (existing.paymentToName?.trim().toLowerCase() || '') ===
            (combo.to === 'OTHER' ? combo.toName.toLowerCase() : '') &&
          Number(existing.amount) === Number(data.amount) &&
          existing.paymentMethod === data.paymentMethod &&
          (existing.paymentReference?.trim() || null) === cleanRef
        );
      }),
    );

    if (duplicateCombo) {
      setCombinationError(
        `Duplicate payment detected for ${duplicateCombo.label} (₹${data.amount.toLocaleString('en-IN')} on ${targetDateKey}).`,
      );
      return;
    }

    try {
      const created = await recordBatchMutation.mutateAsync({
        id: studentId,
        dto: {
          amount: data.amount,
          paymentMethod: data.paymentMethod as PaymentMethod,
          paymentFroms: selectedFroms,
          paymentTos: selectedTos,
          paymentFromName: selectedFroms.includes('OTHER') ? cleanFromName : undefined,
          paymentToName: selectedTos.includes('OTHER') ? cleanToName : undefined,
          paymentReference: cleanRef || undefined,
          paymentDate: data.paymentDate ? new Date(data.paymentDate).toISOString() : undefined,
          receiptUrl: data.receiptUrl || undefined,
          remarks: data.remarks || undefined,
        },
      });
      toast.success(
        `Recorded ${created.length} payment ${created.length === 1 ? 'entry' : 'entries'} of ₹${data.amount.toLocaleString('en-IN')}`,
      );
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
        {isEditing ? (
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                Payment Direction *
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 rounded-md">
                {singleDirectionMeta.categoryLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-start gap-2">
              <div className="space-y-2">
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
                {watchedFrom === 'OTHER' && (
                  <Input
                    label="From Person Name *"
                    placeholder="Enter person name"
                    {...register('paymentFromName')}
                  />
                )}
              </div>

              <div className="hidden sm:flex items-center justify-center pt-7 text-slate-400">
                <ArrowRight className="h-4 w-4" />
              </div>

              <div className="space-y-2">
                <Select
                  label="To *"
                  error={errors.paymentTo?.message || singleDirectionError || undefined}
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
                {watchedTo === 'OTHER' && (
                  <Input
                    label="To Person Name *"
                    placeholder="Enter person name"
                    {...register('paymentToName')}
                  />
                )}
              </div>
            </div>

            {combinationError && (
              <p className="text-[11px] font-medium text-rose-600">{combinationError}</p>
            )}

            <div className="flex items-start gap-1.5 text-[11px] text-slate-600 pt-0.5">
              <Info className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
              <span>{singleDirectionMeta.summaryHint}</span>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                Payment Direction (Multiple Selection) *
              </span>
              <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 rounded-md">
                {validCombinations.length}{' '}
                {validCombinations.length === 1 ? 'Combination' : 'Combinations'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* From Multi-select */}
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-700">From *</span>
                  <div className="flex items-center gap-2 text-[10px] font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setCombinationError(null);
                        setSelectedFroms([...ALL_PARTY_VALUES]);
                      }}
                      className="text-indigo-600 hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCombinationError(null);
                        setSelectedFroms([]);
                      }}
                      className="text-slate-500 hover:text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PAYMENT_PARTY_OPTIONS.map((opt) => {
                    const selected = selectedFroms.includes(opt.value);
                    return (
                      <button
                        key={`modal-from-${opt.value}`}
                        type="button"
                        onClick={() => toggleFromParty(opt.value)}
                        aria-pressed={selected}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {selectedFroms.includes('OTHER') && (
                  <Input
                    label="From Person Name *"
                    placeholder="Enter person name (From)"
                    {...register('paymentFromName', {
                      onChange: () => setCombinationError(null),
                    })}
                  />
                )}
              </div>

              {/* To Multi-select */}
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-700">To *</span>
                  <div className="flex items-center gap-2 text-[10px] font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setCombinationError(null);
                        setSelectedTos([...ALL_PARTY_VALUES]);
                      }}
                      className="text-indigo-600 hover:underline cursor-pointer"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCombinationError(null);
                        setSelectedTos([]);
                      }}
                      className="text-slate-500 hover:text-rose-600 hover:underline cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PAYMENT_PARTY_OPTIONS.map((opt) => {
                    const selected = selectedTos.includes(opt.value);
                    return (
                      <button
                        key={`modal-to-${opt.value}`}
                        type="button"
                        onClick={() => toggleToParty(opt.value)}
                        aria-pressed={selected}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {selectedTos.includes('OTHER') && (
                  <Input
                    label="To Person Name *"
                    placeholder="Enter person name (To)"
                    {...register('paymentToName', {
                      onChange: () => setCombinationError(null),
                    })}
                  />
                )}
              </div>
            </div>

            {validCombinations.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {validCombinations.map((combo) => (
                  <span
                    key={combo.label}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-semibold text-slate-700"
                  >
                    {combo.label}
                  </span>
                ))}
              </div>
            )}

            {skippedReasons.length > 0 && (
              <p className="text-[10px] text-amber-700">
                Skipped invalid combinations: {skippedReasons.join(', ')}
              </p>
            )}

            {combinationError && (
              <p className="text-[11px] font-medium text-rose-600">{combinationError}</p>
            )}
          </div>
        )}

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
          disabled={isSubmitting || recordBatchMutation.isPending}
        />

        <Textarea
          label="Payment Remarks"
          rows={2}
          placeholder="e.g. First installment, semester fee, or hostel advance..."
          error={errors.remarks?.message}
          {...register('remarks')}
        />

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting || recordBatchMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            isLoading={
              isSubmitting || recordBatchMutation.isPending || updatePaymentMutation.isPending
            }
            disabled={!isEditing && validCombinations.length === 0}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <IndianRupee className="h-3.5 w-3.5 mr-1" />
            {isEditing
              ? 'Save Payment Changes'
              : `Record Payment${validCombinations.length > 1 ? ` (${validCombinations.length})` : ''}`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
