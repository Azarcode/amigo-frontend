'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ArrowRight, IndianRupee, Info, Layers, Receipt, Wallet } from 'lucide-react';
import { PaymentProofUpload } from './PaymentProofUpload';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { useRecordPayment, useUpdatePayment } from '../hooks/useStudents';
import {
  FEE_YEAR_OPTIONS,
  FeeYear,
  PaymentCategory,
  PaymentMethod,
  PaymentParty,
  Student,
  StudentPayment,
} from '../types/student.types';
import {
  formatPaymentPartyLabel,
  getCustomPartyNameValidationError,
  getPaymentCategoryDirectionError,
  getPaymentDirectionMeta,
  getPaymentDirectionValidationError,
  normalizePaymentParty,
  PAYMENT_CATEGORY_BADGE_CLASS,
  PAYMENT_CATEGORY_CONFIG,
  PAYMENT_CATEGORY_LABELS,
  PAYMENT_CATEGORY_OPTIONS,
  PAYMENT_PARTY_LABELS,
  resolveEntityAccountName,
  resolvePaymentCategory,
} from '../utils/paymentDirection';

const paymentCategoryEnum = z.enum([
  'STUDENT_PAYMENT',
  'COLLEGE_PAYMENT',
  'AGENT_COLLECTION',
  'AMIGO_COLLECTION',
]);
const paymentPartyEnum = z.enum(['STUDENT', 'AGENT', 'COLLEGE', 'AMIGO', 'OTHER']);
const feeYearEnum = z.enum([
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
  'Fifth Year',
]);

const paymentSchema = z.object({
  amount: z.coerce.number().min(1, 'Amount must be greater than zero'),
  paymentMethod: z.enum(['UPI', 'BANK_TRANSFER', 'CASH', 'PAYMENT_GATEWAY', 'OTHER']),
  feeYear: feeYearEnum,
  paymentCategory: paymentCategoryEnum,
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
  student?: Student | null;
  matchedCollegeName?: string | null;
  totalFee: number;
  remainingBalance: number;
  editingPayment?: StudentPayment | null;
  existingPayments?: StudentPayment[];
}

function getInitialAccountName(
  editingPayment: StudentPayment | null | undefined,
  savedName: string | null | undefined,
  party: PaymentParty,
  student: Student | null | undefined,
  matchedCollegeName: string | null | undefined,
): string {
  if (editingPayment) {
    if (savedName !== undefined && savedName !== null) {
      return savedName;
    }
    if (editingPayment.paymentCategory) {
      return '';
    }
    return resolveEntityAccountName(party, student, matchedCollegeName);
  }
  return resolveEntityAccountName(party, student, matchedCollegeName);
}

export function RecordPaymentModal({
  isOpen,
  onClose,
  studentId,
  student,
  matchedCollegeName,
  totalFee,
  remainingBalance,
  editingPayment,
  existingPayments = [],
}: RecordPaymentModalProps) {
  const toast = useToast();
  const recordPaymentMutation = useRecordPayment();
  const updatePaymentMutation = useUpdatePayment();
  const isEditing = Boolean(editingPayment);
  const [directionError, setDirectionError] = useState<string | null>(null);
  const lastResetKeyRef = useRef<string>('closed');

  const initialFrom = editingPayment
    ? normalizePaymentParty(editingPayment.paymentFrom, 'STUDENT')
    : 'STUDENT';
  const initialTo = editingPayment
    ? normalizePaymentParty(editingPayment.paymentTo, 'AMIGO')
    : 'AMIGO';
  const initialCategory: PaymentCategory = editingPayment
    ? resolvePaymentCategory(initialFrom, initialTo, editingPayment.paymentCategory)
    : 'STUDENT_PAYMENT';
  const initialFromName = getInitialAccountName(
    editingPayment,
    editingPayment?.paymentFromName,
    initialFrom,
    student,
    matchedCollegeName,
  );
  const initialToName = getInitialAccountName(
    editingPayment,
    editingPayment?.paymentToName,
    initialTo,
    student,
    matchedCollegeName,
  );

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
      feeYear: (editingPayment?.feeYear as FeeYear) || 'First Year',
      paymentCategory: initialCategory,
      paymentFrom: initialFrom,
      paymentTo: initialTo,
      paymentFromName: initialFromName,
      paymentToName: initialToName,
      paymentDate: editingPayment?.paymentDate
        ? new Date(editingPayment.paymentDate).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      paymentReference: editingPayment?.paymentReference || '',
      receiptUrl: editingPayment?.receiptUrl || '',
      remarks: editingPayment?.remarks || '',
    },
  });

  useEffect(() => {
    if (!isOpen) {
      lastResetKeyRef.current = 'closed';
      return;
    }
    const openKey = `${editingPayment?.id ?? 'new'}:${editingPayment?.updatedAt ?? ''}`;
    if (lastResetKeyRef.current === openKey) return;
    lastResetKeyRef.current = openKey;

    const nextFrom = editingPayment
      ? normalizePaymentParty(editingPayment.paymentFrom, 'STUDENT')
      : 'STUDENT';
    const nextTo = editingPayment
      ? normalizePaymentParty(editingPayment.paymentTo, 'AMIGO')
      : 'AMIGO';
    const nextCategory = editingPayment
      ? resolvePaymentCategory(nextFrom, nextTo, editingPayment.paymentCategory)
      : 'STUDENT_PAYMENT';
    const resolvedFromName = getInitialAccountName(
      editingPayment,
      editingPayment?.paymentFromName,
      nextFrom,
      student,
      matchedCollegeName,
    );
    const resolvedToName = getInitialAccountName(
      editingPayment,
      editingPayment?.paymentToName,
      nextTo,
      student,
      matchedCollegeName,
    );

    setDirectionError(null);
    reset({
      amount: editingPayment
        ? editingPayment.amount
        : remainingBalance > 0
          ? remainingBalance
          : undefined,
      paymentMethod: editingPayment?.paymentMethod || 'UPI',
      feeYear: (editingPayment?.feeYear as FeeYear) || 'First Year',
      paymentCategory: nextCategory,
      paymentFrom: nextFrom,
      paymentTo: nextTo,
      paymentFromName: resolvedFromName,
      paymentToName: resolvedToName,
      paymentDate: editingPayment?.paymentDate
        ? new Date(editingPayment.paymentDate).toISOString().split('T')[0]
        : new Date().toISOString().split('T')[0],
      paymentReference: editingPayment?.paymentReference || '',
      receiptUrl: editingPayment?.receiptUrl || '',
      remarks: editingPayment?.remarks || '',
    });
  }, [isOpen, editingPayment, remainingBalance, reset, student, matchedCollegeName]);

  const watchedCategory = watch('paymentCategory') || 'STUDENT_PAYMENT';
  const watchedFrom = watch('paymentFrom') || 'STUDENT';
  const watchedTo = watch('paymentTo') || 'AMIGO';
  const watchedFromName = watch('paymentFromName') || '';
  const watchedToName = watch('paymentToName') || '';
  const watchedReceiptUrl = watch('receiptUrl');

  const resolvedFromEntityAccount = resolveEntityAccountName(
    watchedFrom,
    student,
    matchedCollegeName,
  );
  const resolvedToEntityAccount = resolveEntityAccountName(
    watchedTo,
    student,
    matchedCollegeName,
  );

  const categoryConfig = PAYMENT_CATEGORY_CONFIG[watchedCategory];

  const fromOptions: PaymentParty[] =
    isEditing && editingPayment?.paymentFrom === 'OTHER' && !categoryConfig.fromOptions.includes('OTHER')
      ? [...categoryConfig.fromOptions, 'OTHER']
      : categoryConfig.fromOptions;

  const toOptions: PaymentParty[] =
    isEditing && editingPayment?.paymentTo === 'OTHER' && !categoryConfig.toOptions.includes('OTHER')
      ? [...categoryConfig.toOptions, 'OTHER']
      : categoryConfig.toOptions;

  const handleCategoryChange = (nextCategory: PaymentCategory) => {
    setDirectionError(null);
    setValue('paymentCategory', nextCategory, { shouldValidate: true, shouldDirty: true });

    const cfg = PAYMENT_CATEGORY_CONFIG[nextCategory];
    const currentFromValid = cfg.fromOptions.includes(watchedFrom);
    const currentToValid = cfg.toOptions.includes(watchedTo);

    if (!currentFromValid || !currentToValid || watchedFrom === watchedTo || !isEditing) {
      setValue('paymentFrom', cfg.defaultFrom, { shouldValidate: true, shouldDirty: true });
      setValue('paymentTo', cfg.defaultTo, { shouldValidate: true, shouldDirty: true });
      setValue(
        'paymentFromName',
        resolveEntityAccountName(cfg.defaultFrom, student, matchedCollegeName),
        { shouldDirty: true },
      );
      setValue(
        'paymentToName',
        resolveEntityAccountName(cfg.defaultTo, student, matchedCollegeName),
        { shouldDirty: true },
      );
    }
  };

  const handleFromChange = (nextFrom: PaymentParty) => {
    setDirectionError(null);
    setValue('paymentFrom', nextFrom, { shouldValidate: true, shouldDirty: true });
    setValue(
      'paymentFromName',
      resolveEntityAccountName(nextFrom, student, matchedCollegeName),
      { shouldDirty: true },
    );

    if (nextFrom === watchedTo && nextFrom !== 'OTHER') {
      const nextValidTo = toOptions.find((opt) => opt !== nextFrom);
      if (nextValidTo) {
        setValue('paymentTo', nextValidTo, { shouldValidate: true, shouldDirty: true });
        setValue(
          'paymentToName',
          resolveEntityAccountName(nextValidTo, student, matchedCollegeName),
          { shouldDirty: true },
        );
      }
    }
  };

  const handleToChange = (nextTo: PaymentParty) => {
    setDirectionError(null);
    setValue('paymentTo', nextTo, { shouldValidate: true, shouldDirty: true });
    setValue(
      'paymentToName',
      resolveEntityAccountName(nextTo, student, matchedCollegeName),
      { shouldDirty: true },
    );
  };

  const directionMeta = getPaymentDirectionMeta(
    watchedFrom,
    watchedTo,
    watchedFromName,
    watchedToName,
    watchedCategory,
  );

  const inlineDirectionError =
    directionError ||
    (watchedFrom === 'OTHER' || watchedTo === 'OTHER'
      ? getPaymentDirectionValidationError(watchedFrom, watchedTo)
      : getPaymentCategoryDirectionError(watchedCategory, watchedFrom, watchedTo));

  const onSubmit = async (data: PaymentFormData) => {
    const cleanFromName = data.paymentFromName?.trim() || '';
    const cleanToName = data.paymentToName?.trim() || '';

    const validationErr =
      (data.paymentFrom === 'OTHER' || data.paymentTo === 'OTHER'
        ? getPaymentDirectionValidationError(data.paymentFrom, data.paymentTo)
        : getPaymentCategoryDirectionError(
            data.paymentCategory,
            data.paymentFrom,
            data.paymentTo,
          )) ??
      getCustomPartyNameValidationError(
        data.paymentFrom,
        data.paymentTo,
        cleanFromName,
        cleanToName,
      );

    if (validationErr) {
      setDirectionError(validationErr);
      return;
    }

    if (isEditing && editingPayment) {
      try {
        await updatePaymentMutation.mutateAsync({
          studentId,
          paymentId: editingPayment.id,
          dto: {
            amount: data.amount,
            paymentMethod: data.paymentMethod as PaymentMethod,
            paymentCategory: data.paymentCategory as PaymentCategory,
            paymentFrom: data.paymentFrom as PaymentParty,
            paymentTo: data.paymentTo as PaymentParty,
            paymentFromName: cleanFromName,
            paymentToName: cleanToName,
            paymentReference: data.paymentReference || undefined,
            paymentDate: data.paymentDate ? new Date(data.paymentDate).toISOString() : undefined,
            feeYear: data.feeYear as FeeYear,
            receiptUrl: data.receiptUrl || undefined,
            remarks: data.remarks || undefined,
          },
        });
        toast.success(
          `${PAYMENT_CATEGORY_LABELS[data.paymentCategory]} (${formatPaymentPartyLabel(data.paymentFrom, cleanFromName)} → ${formatPaymentPartyLabel(data.paymentTo, cleanToName)}) updated to ₹${data.amount.toLocaleString('en-IN')}`,
        );
        onClose();
      } catch (err) {
        toast.error(getErrorMessage(err));
      }
      return;
    }

    const targetDateKey = (
      data.paymentDate ? new Date(data.paymentDate) : new Date()
    )
      .toISOString()
      .slice(0, 10);
    const cleanRef = data.paymentReference?.trim() || null;

    const duplicatePayment = existingPayments.find((existing) => {
      if (existing.paymentStatus !== 'PAID') return false;
      const existingDateKey = existing.paymentDate
        ? new Date(existing.paymentDate).toISOString().slice(0, 10)
        : '';
      return (
        existingDateKey === targetDateKey &&
        normalizePaymentParty(existing.paymentFrom, 'STUDENT') === data.paymentFrom &&
        normalizePaymentParty(existing.paymentTo, 'AMIGO') === data.paymentTo &&
        resolvePaymentCategory(
          normalizePaymentParty(existing.paymentFrom, 'STUDENT'),
          normalizePaymentParty(existing.paymentTo, 'AMIGO'),
          existing.paymentCategory,
        ) === data.paymentCategory &&
        Number(existing.amount) === Number(data.amount) &&
        existing.paymentMethod === data.paymentMethod &&
        (existing.paymentReference?.trim() || null) === cleanRef
      );
    });

    if (duplicatePayment) {
      setDirectionError(
        `Duplicate payment detected for ${PAYMENT_CATEGORY_LABELS[data.paymentCategory]} (${PAYMENT_PARTY_LABELS[data.paymentFrom]} → ${PAYMENT_PARTY_LABELS[data.paymentTo]}, ₹${data.amount.toLocaleString('en-IN')} on ${targetDateKey}).`,
      );
      return;
    }

    try {
      await recordPaymentMutation.mutateAsync({
        id: studentId,
        dto: {
          amount: data.amount,
          paymentMethod: data.paymentMethod as PaymentMethod,
          paymentCategory: data.paymentCategory as PaymentCategory,
          paymentFrom: data.paymentFrom as PaymentParty,
          paymentTo: data.paymentTo as PaymentParty,
          ...(cleanFromName ? { paymentFromName: cleanFromName } : {}),
          ...(cleanToName ? { paymentToName: cleanToName } : {}),
          paymentReference: cleanRef || undefined,
          paymentDate: data.paymentDate ? new Date(data.paymentDate).toISOString() : undefined,
          feeYear: data.feeYear as FeeYear,
          receiptUrl: data.receiptUrl || undefined,
          remarks: data.remarks || undefined,
        },
      });
      toast.success(
        `${PAYMENT_CATEGORY_LABELS[data.paymentCategory]} (${PAYMENT_PARTY_LABELS[data.paymentFrom]} → ${PAYMENT_PARTY_LABELS[data.paymentTo]}) of ₹${data.amount.toLocaleString('en-IN')} recorded`,
      );
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const categoryField = register('paymentCategory');
  const fromField = register('paymentFrom');
  const toField = register('paymentTo');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Fee & Payment Entry' : 'Add Fee & Payment Entry'}
      description="Specify the payment category, From/To accounts, and payment details."
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col">
        {/* Scrollable Body */}
        <div className="max-h-[68vh] overflow-y-auto pr-1 space-y-5">
          {/* Student Fee Context Bar */}
          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                Total Course Fee
              </span>
              <span className="text-base font-bold text-slate-900">
                ₹{totalFee.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                Remaining Balance
              </span>
              <span className="text-base font-bold text-rose-600">
                ₹{remainingBalance.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Section 1: Payment Category & Direction */}
          <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200/80">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    1. Category &amp; Account Direction
                  </h4>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold border px-2.5 py-0.5 rounded-md ${PAYMENT_CATEGORY_BADGE_CLASS[watchedCategory]}`}
              >
                {PAYMENT_CATEGORY_LABELS[watchedCategory]}
              </span>
            </div>

            <Select
              label="Payment Category *"
              error={errors.paymentCategory?.message}
              name={categoryField.name}
              ref={categoryField.ref}
              onBlur={categoryField.onBlur}
              value={watchedCategory}
              onChange={(e) => handleCategoryChange(e.target.value as PaymentCategory)}
            >
              {PAYMENT_CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_28px_1fr] items-start gap-3">
              {/* From Card */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3 shadow-2xs">
                <Select
                  label="From *"
                  error={errors.paymentFrom?.message}
                  name={fromField.name}
                  ref={fromField.ref}
                  onBlur={fromField.onBlur}
                  value={watchedFrom}
                  onChange={(e) => handleFromChange(e.target.value as PaymentParty)}
                >
                  {fromOptions.map((party) => (
                    <option key={`from-${party}`} value={party}>
                      {PAYMENT_PARTY_LABELS[party]}
                    </option>
                  ))}
                </Select>

                <div>
                  <Input
                    label="Account Name"
                    placeholder="Enter account name"
                    value={watchedFromName}
                    onChange={(e) =>
                      setValue('paymentFromName', e.target.value, { shouldDirty: true })
                    }
                  />
                  {!resolvedFromEntityAccount && !watchedFromName.trim() ? (
                    <p className="text-[11px] text-amber-600 mt-1.5">
                      No associated account found for {PAYMENT_PARTY_LABELS[watchedFrom]}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Direction Arrow */}
              <div className="hidden md:flex items-center justify-center pt-9 text-slate-400">
                <ArrowRight className="h-4 w-4" />
              </div>

              {/* To Card */}
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3 shadow-2xs">
                <Select
                  label="To *"
                  error={errors.paymentTo?.message || inlineDirectionError || undefined}
                  name={toField.name}
                  ref={toField.ref}
                  onBlur={toField.onBlur}
                  value={watchedTo}
                  onChange={(e) => handleToChange(e.target.value as PaymentParty)}
                >
                  {toOptions.map((party) => {
                    const sameParty = party === watchedFrom && party !== 'OTHER';
                    return (
                      <option key={`to-${party}`} value={party} disabled={sameParty}>
                        {PAYMENT_PARTY_LABELS[party]}
                        {sameParty ? ' (Same party)' : ''}
                      </option>
                    );
                  })}
                </Select>

                <div>
                  <Input
                    label="Account Name"
                    placeholder="Enter account name"
                    value={watchedToName}
                    onChange={(e) =>
                      setValue('paymentToName', e.target.value, { shouldDirty: true })
                    }
                  />
                  {!resolvedToEntityAccount && !watchedToName.trim() ? (
                    <p className="text-[11px] text-amber-600 mt-1.5">
                      No associated account found for {PAYMENT_PARTY_LABELS[watchedTo]}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            {directionError && (
              <p className="text-xs font-medium text-rose-600">{directionError}</p>
            )}

            <div className="flex items-start gap-2 rounded-lg bg-white/90 border border-slate-200/80 px-3 py-2 text-[11px] text-slate-600">
              <Info className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" />
              <span>{directionMeta.summaryHint}</span>
            </div>
          </section>

          {/* Section 2: Fee & Payment Details */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <div className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Wallet className="h-4 w-4" />
              </div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                2. Amount &amp; Payment Details
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Payment Amount (₹) *"
                type="number"
                min={1}
                placeholder="e.g. 25000"
                error={errors.amount?.message}
                {...register('amount')}
              />

              <Select
                label="Which Year? *"
                options={FEE_YEAR_OPTIONS.map((yr) => ({ label: yr, value: yr }))}
                error={errors.feeYear?.message}
                {...register('feeYear')}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
          </section>

          {/* Section 3: Proof & Remarks */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
              <div className="h-7 w-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                <Receipt className="h-4 w-4" />
              </div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                3. Proof &amp; Notes
              </h4>
            </div>

            <PaymentProofUpload
              studentId={studentId}
              value={watchedReceiptUrl || ''}
              onChange={(key) => setValue('receiptUrl', key, { shouldDirty: true })}
              disabled={
                isSubmitting ||
                recordPaymentMutation.isPending ||
                updatePaymentMutation.isPending
              }
            />

            <Textarea
              label="Payment Remarks"
              rows={2}
              placeholder="e.g. First installment, semester fee, or hostel advance..."
              error={errors.remarks?.message}
              {...register('remarks')}
            />
          </section>
        </div>

        {/* Sticky / Pinned Action Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 mt-4 border-t border-slate-200 bg-white">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={
              isSubmitting ||
              recordPaymentMutation.isPending ||
              updatePaymentMutation.isPending
            }
            className="px-4 cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            isLoading={
              isSubmitting ||
              recordPaymentMutation.isPending ||
              updatePaymentMutation.isPending
            }
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 cursor-pointer"
          >
            <IndianRupee className="h-3.5 w-3.5 mr-1.5" />
            {isEditing ? 'Save Changes' : 'Save Payment'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
