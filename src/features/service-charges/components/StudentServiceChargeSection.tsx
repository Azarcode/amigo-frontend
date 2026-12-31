'use client';

import React, { useMemo, useState } from 'react';
import {
  Building2,
  Edit2,
  Handshake,
  IndianRupee,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import type { PaymentMethod, Student } from '@/features/students/types/student.types';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';
import {
  useDeleteScTransaction,
  useRecordScTransaction,
  useSelectableScAgents,
  useStudentServiceCharge,
  useUpsertStudentServiceCharge,
} from '../hooks/useServiceCharges';
import type {
  ScTransactionType,
  ServiceChargeTransaction,
} from '../types/service-charges.types';
import {
  ScErrorState,
  ScRefreshingBadge,
  StudentScSectionSkeleton,
} from './ServiceChargeSkeletons';
import { ServiceChargePreviewSection } from './ServiceChargePreviewSection';

const SC_PAYMENT_MODES: { value: PaymentMethod; label: string }[] = [
  { value: 'UPI', label: 'UPI' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'CASH', label: 'Cash' },
  { value: 'PAYMENT_GATEWAY', label: 'Payment Gateway' },
  { value: 'OTHER', label: 'Other' },
];

export type ServiceChargeStudentTarget = Pick<
  Student,
  'id' | 'name' | 'studentId' | 'collegePreferred' | 'courseSelected'
> & {
  referredByAgentId?: string | null;
  referredByAgentName?: string | null;
  lead?: {
    referralType?: string | null;
    referralPerson?: { name?: string | null } | null;
  } | null;
};

export interface StudentServiceChargeSectionProps {
  student: ServiceChargeStudentTarget;
}

export function StudentServiceChargeSection({ student }: StudentServiceChargeSectionProps) {
  const toast = useToast();
  const { isSuperAdmin } = useAuth();

  const {
    data: scRecord,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useStudentServiceCharge(student.id);
  const { data: selectableAgents = [] } = useSelectableScAgents();
  const upsertScMutation = useUpsertStudentServiceCharge();
  const recordTxnMutation = useRecordScTransaction();
  const deleteTxnMutation = useDeleteScTransaction();

  // Configure / Edit Student SC Modal State
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isAgentAdmission, setIsAgentAdmission] = useState(false);
  const [agentId, setAgentId] = useState('');
  const [refreshFromMaster, setRefreshFromMaster] = useState(false);
  const [overrideCollegeSc, setOverrideCollegeSc] = useState('');
  const [overrideAgentSc, setOverrideAgentSc] = useState('');
  const [configRemarks, setConfigRemarks] = useState('');

  // Record Transaction Modal State
  const [txnModalType, setTxnModalType] = useState<ScTransactionType | null>(null);
  const [txnAmount, setTxnAmount] = useState('');
  const [txnDate, setTxnDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [txnMode, setTxnMode] = useState<PaymentMethod>('BANK_TRANSFER');
  const [txnReference, setTxnReference] = useState('');
  const [txnRemarks, setTxnRemarks] = useState('');

  const [txnToDelete, setTxnToDelete] = useState<ServiceChargeTransaction | null>(null);

  const openConfigureModal = () => {
    const initialIsAgent = scRecord
      ? scRecord.admissionType === 'AGENT'
      : Boolean(student.referredByAgentId || student.lead?.referralType === 'AGENT');

    let initialAgentId = scRecord?.agentId || student.referredByAgentId || '';
    if (!initialAgentId && initialIsAgent && (student.referredByAgentName || student.lead?.referralPerson?.name)) {
      const targetName = (student.referredByAgentName || student.lead?.referralPerson?.name || '')
        .trim()
        .toLowerCase();
      const matched = selectableAgents.find(
        (a) => a.name.trim().toLowerCase() === targetName,
      );
      if (matched) initialAgentId = matched.id;
    }

    setIsAgentAdmission(initialIsAgent);
    setAgentId(initialAgentId);
    setRefreshFromMaster(false);
    setOverrideCollegeSc(scRecord ? String(scRecord.collegeScOffered) : '');
    setOverrideAgentSc(scRecord ? String(scRecord.agentScOffered) : '');
    setConfigRemarks(scRecord?.remarks || '');
    setIsConfigModalOpen(true);
  };

  const handleSaveScConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student.collegePreferred?.trim() || !student.courseSelected?.trim()) {
      toast.error('Please assign a College and Course on this student profile first.');
      return;
    }
    if (isAgentAdmission && !agentId) {
      toast.error('Please select an Agent for this Agent Admission.');
      return;
    }

    const useManualOverride =
      isSuperAdmin &&
      Boolean(scRecord) &&
      !refreshFromMaster &&
      (overrideCollegeSc !== String(scRecord?.collegeScOffered ?? '') ||
        overrideAgentSc !== String(scRecord?.agentScOffered ?? ''));

    try {
      await upsertScMutation.mutateAsync({
        studentId: student.id,
        data: {
          collegeName: student.collegePreferred.trim(),
          courseName: student.courseSelected.trim(),
          isAgentAdmission,
          agentId: isAgentAdmission ? agentId : undefined,
          refreshFromMaster: isSuperAdmin ? refreshFromMaster : undefined,
          ...(useManualOverride
            ? {
                collegeScOffered: Number(overrideCollegeSc || 0),
                agentScOffered: isAgentAdmission ? Number(overrideAgentSc || 0) : 0,
              }
            : {}),
          remarks: configRemarks.trim() || undefined,
        },
      });
      toast.success('Student Service Charge configuration saved');
      setIsConfigModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const openTransactionModal = (type: ScTransactionType) => {
    const defaultAmt =
      type === 'COLLEGE_COLLECTION'
        ? scRecord?.collegeScBalance ?? 0
        : scRecord?.agentScBalance ?? 0;
    setTxnModalType(type);
    setTxnAmount(defaultAmt > 0 ? String(defaultAmt) : '');
    setTxnDate(new Date().toISOString().slice(0, 10));
    setTxnMode('BANK_TRANSFER');
    setTxnReference('');
    setTxnRemarks('');
  };

  const handleRecordTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txnModalType) return;
    const amt = Number(txnAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      toast.error('Amount must be greater than zero');
      return;
    }

    try {
      await recordTxnMutation.mutateAsync({
        studentId: student.id,
        data: {
          type: txnModalType,
          amount: amt,
          transactionDate: txnDate,
          paymentMode: txnMode,
          referenceNumber: txnReference.trim() || undefined,
          remarks: txnRemarks.trim() || undefined,
        },
      });
      toast.success(
        txnModalType === 'COLLEGE_COLLECTION'
          ? 'College SC collection recorded'
          : 'Agent SC payment recorded',
      );
      setTxnModalType(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleConfirmDeleteTransaction = async () => {
    if (!txnToDelete) return;
    try {
      await deleteTxnMutation.mutateAsync({
        studentId: student.id,
        transactionId: txnToDelete.id,
      });
      toast.success('Service Charge transaction deleted');
      setTxnToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const collegeCollections = useMemo(
    () => (scRecord?.transactions || []).filter((t) => t.type === 'COLLEGE_COLLECTION'),
    [scRecord?.transactions],
  );
  const agentPayments = useMemo(
    () => (scRecord?.transactions || []).filter((t) => t.type === 'AGENT_PAYMENT'),
    [scRecord?.transactions],
  );

  return (
    <div className="no-print bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-bold text-slate-900">
              Service Charge (SC) Summary &amp; Tracking
            </h3>
            {scRecord && (
              <Badge
                variant={scRecord.admissionType === 'AGENT' ? 'purple' : 'info'}
                size="sm"
              >
                {scRecord.admissionType === 'AGENT'
                  ? `Agent Admission${scRecord.agent?.name || scRecord.agentName ? `: ${scRecord.agent?.name || scRecord.agentName}` : ''}`
                  : 'Direct Admission'}
              </Badge>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Separate tracking for College SC Collections and Agent SC Payments (does not alter student tuition fee calculations).
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isFetching && !isLoading && <ScRefreshingBadge label="Refreshing..." />}
          {isSuperAdmin && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openConfigureModal}
              className="text-xs font-semibold cursor-pointer"
            >
              <Edit2 className="h-3.5 w-3.5 mr-1.5 text-indigo-600" />
              {scRecord ? 'SC Admission Settings' : 'Configure SC'}
            </Button>
          )}
          {scRecord && scRecord.collegeScBalance > 0 && isSuperAdmin && (
            <Button
              type="button"
              size="sm"
              onClick={() => openTransactionModal('COLLEGE_COLLECTION')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Collect College SC
            </Button>
          )}
          {scRecord &&
            scRecord.admissionType === 'AGENT' &&
            scRecord.agentScBalance > 0 &&
            isSuperAdmin && (
              <Button
                type="button"
                size="sm"
                onClick={() => openTransactionModal('AGENT_PAYMENT')}
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Pay Agent SC
              </Button>
            )}
        </div>
      </div>

      {isLoading ? (
        <StudentScSectionSkeleton />
      ) : isError ? (
        <ScErrorState
          title="Unable to load Student Service Charges"
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      ) : !scRecord ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center space-y-2">
          <p className="text-xs font-semibold text-slate-700">
            No Service Charge record configured for this admission yet.
          </p>
          <p className="text-[11px] text-slate-500">
            {student.collegePreferred && student.courseSelected
              ? 'Click "Configure SC" above or Edit Profile to select Direct / Agent Admission and apply configured SC rates.'
              : 'Assign a College and Course first, then configure Service Charge admission type.'}
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Metrics Grid: College SC, Agent SC, AMIGO SC Margin */}
          <div
            className={`grid grid-cols-1 gap-4 ${
              isSuperAdmin ? 'lg:grid-cols-3' : 'lg:grid-cols-2'
            }`}
          >
            {/* College SC Card */}
            <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-900">
                  <Building2 className="h-4 w-4 text-indigo-600" />
                  College SC
                </span>
                <span className="text-[11px] text-indigo-700 font-medium">
                  {scRecord.collegeName}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-[10px] uppercase text-slate-500 block">Offered</span>
                  <strong className="font-mono text-slate-900">
                    ₹{scRecord.collegeScOffered.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-emerald-700 block">Collected</span>
                  <strong className="font-mono text-emerald-700">
                    ₹{scRecord.collegeScCollected.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-rose-700 block">Balance</span>
                  <strong className="font-mono text-rose-700">
                    ₹{scRecord.collegeScBalance.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
            </div>

            {/* Agent SC Card */}
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/30 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <Handshake className="h-4 w-4 text-amber-600" />
                  Agent SC
                </span>
                <span className="text-[11px] text-amber-800 font-medium">
                  {scRecord.admissionType === 'AGENT'
                    ? scRecord.agent?.name || scRecord.agentName || 'Agent'
                    : 'Direct Admission (₹0)'}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-[10px] uppercase text-slate-500 block">Offered</span>
                  <strong className="font-mono text-slate-900">
                    ₹{scRecord.agentScOffered.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-emerald-700 block">Paid</span>
                  <strong className="font-mono text-emerald-700">
                    ₹{scRecord.agentScPaid.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-amber-700 block">Balance</span>
                  <strong className="font-mono text-amber-800">
                    ₹{scRecord.agentScBalance.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
            </div>

            {/* AMIGO Margin Visibility Card (Super Admin) */}
            {isSuperAdmin && (
              <div className="rounded-xl border border-emerald-200/90 bg-emerald-50/40 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-950">
                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                    AMIGO SC Margin
                  </span>
                  <Badge variant="success" size="sm">
                    Super Admin
                  </Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] uppercase text-slate-500 block">Expected</span>
                    <strong className="font-mono text-indigo-800">
                      ₹{scRecord.amigoScExpected.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-emerald-700 block">Actual Coll.</span>
                    <strong className="font-mono text-emerald-700">
                      ₹{scRecord.actualAmigoScCollected.toLocaleString('en-IN')}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-rose-700 block">Pending</span>
                    <strong className="font-mono text-rose-700">
                      ₹{scRecord.amigoScPending.toLocaleString('en-IN')}
                    </strong>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Separate Transaction Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* A. College SC Collections */}
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  College SC Collections ({collegeCollections.length})
                </span>
                <span className="text-[11px] font-mono font-semibold text-emerald-700">
                  Total: ₹{scRecord.collegeScCollected.toLocaleString('en-IN')}
                </span>
              </div>
              {collegeCollections.length === 0 ? (
                <p className="p-4 text-xs text-slate-400 text-center">
                  No College SC collections recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {collegeCollections.map((txn) => (
                    <div
                      key={txn.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800">
                          {formatDate(txn.transactionDate)} • {txn.paymentMode}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {txn.referenceNumber ? `Ref: ${txn.referenceNumber}` : 'No ref'}
                          {txn.remarks ? ` • ${txn.remarks}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-bold text-emerald-700">
                          ₹{txn.amount.toLocaleString('en-IN')}
                        </span>
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => setTxnToDelete(txn)}
                            className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                            title="Delete transaction"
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

            {/* B. Agent SC Payments */}
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Agent SC Payments ({agentPayments.length})
                </span>
                <span className="text-[11px] font-mono font-semibold text-amber-700">
                  Total Paid: ₹{scRecord.agentScPaid.toLocaleString('en-IN')}
                </span>
              </div>
              {scRecord.admissionType !== 'AGENT' ? (
                <p className="p-4 text-xs text-slate-400 text-center">
                  Direct Admission — Agent SC Paid is ₹0.
                </p>
              ) : agentPayments.length === 0 ? (
                <p className="p-4 text-xs text-slate-400 text-center">
                  No Agent SC payments recorded yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {agentPayments.map((txn) => (
                    <div
                      key={txn.id}
                      className="px-4 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800">
                          {formatDate(txn.transactionDate)} • {txn.paymentMode}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {txn.referenceNumber ? `Ref: ${txn.referenceNumber}` : 'No ref'}
                          {txn.remarks ? ` • ${txn.remarks}` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-bold text-amber-700">
                          ₹{txn.amount.toLocaleString('en-IN')}
                        </span>
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => setTxnToDelete(txn)}
                            className="p-1 text-rose-500 hover:bg-rose-50 rounded cursor-pointer"
                            title="Delete transaction"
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
          </div>
        </div>
      )}

      {/* Configure / Edit Student SC Modal */}
      <Modal
        isOpen={isConfigModalOpen}
        onClose={() => setIsConfigModalOpen(false)}
        title={`Service Charge Configuration — ${student.name}`}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveScConfig} className="space-y-4">
          <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <span className="text-[10px] uppercase text-slate-400 block">College</span>
              <strong className="text-slate-900">{student.collegePreferred || 'Not assigned'}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase text-slate-400 block">Course</span>
              <strong className="text-slate-900">{student.courseSelected || 'Not assigned'}</strong>
            </div>
          </div>

          <ServiceChargePreviewSection
            collegeName={student.collegePreferred || ''}
            courseName={student.courseSelected || ''}
            isAgentAdmission={isAgentAdmission}
            onIsAgentAdmissionChange={setIsAgentAdmission}
            agentId={agentId}
            onAgentIdChange={setAgentId}
            existingStudentSc={scRecord}
            isSuperAdmin={isSuperAdmin}
            refreshFromMaster={refreshFromMaster}
            onRefreshFromMasterChange={setRefreshFromMaster}
          />

          {/* Authorized Historical Amount Edit (Super Admin only when record exists and not refreshing from master) */}
          {isSuperAdmin && scRecord && !refreshFromMaster && (
            <div className="p-3 rounded-xl border border-indigo-200/80 bg-indigo-50/40 space-y-2.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-900 block">
                Super Admin Authorized Historical Adjustment
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    College SC Offered (₹)
                  </label>
                  <input
                    type="number"
                    min={scRecord.collegeScCollected}
                    step="any"
                    value={overrideCollegeSc}
                    onChange={(e) => setOverrideCollegeSc(e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white font-mono"
                  />
                </div>
                {isAgentAdmission && (
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Agent SC Offered (₹)
                    </label>
                    <input
                      type="number"
                      min={scRecord.agentScPaid}
                      step="any"
                      value={overrideAgentSc}
                      onChange={(e) => setOverrideAgentSc(e.target.value)}
                      className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white font-mono"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Remarks</label>
            <input
              type="text"
              value={configRemarks}
              onChange={(e) => setConfigRemarks(e.target.value)}
              placeholder="Optional Service Charge note..."
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsConfigModalOpen(false)}
              disabled={upsertScMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={upsertScMutation.isPending}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Save Service Charge
            </Button>
          </div>
        </form>
      </Modal>

      {/* Record College SC Collection / Agent SC Payment Modal */}
      <Modal
        isOpen={!!txnModalType}
        onClose={() => setTxnModalType(null)}
        title={
          txnModalType === 'COLLEGE_COLLECTION'
            ? 'Record College SC Collection'
            : 'Record Agent SC Payment'
        }
        maxWidth="md"
      >
        <form onSubmit={handleRecordTransaction} className="space-y-4">
          {scRecord && (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <span>
                {txnModalType === 'COLLEGE_COLLECTION'
                  ? 'Remaining College SC Balance:'
                  : 'Remaining Agent SC Balance:'}
              </span>
              <strong className="font-mono text-slate-900">
                ₹
                {(txnModalType === 'COLLEGE_COLLECTION'
                  ? scRecord.collegeScBalance
                  : scRecord.agentScBalance
                ).toLocaleString('en-IN')}
              </strong>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                {txnModalType === 'COLLEGE_COLLECTION' ? 'Amount Collected (₹) *' : 'Amount Paid (₹) *'}
              </label>
              <div className="relative">
                <IndianRupee className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  required
                  min={1}
                  step="any"
                  value={txnAmount}
                  onChange={(e) => setTxnAmount(e.target.value)}
                  className="w-full pl-8 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 bg-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                {txnModalType === 'COLLEGE_COLLECTION' ? 'Collection Date *' : 'Payment Date *'}
              </label>
              <input
                type="date"
                required
                value={txnDate}
                onChange={(e) => setTxnDate(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Payment Mode *
              </label>
              <select
                value={txnMode}
                onChange={(e) => setTxnMode(e.target.value as PaymentMethod)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
              >
                {SC_PAYMENT_MODES.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Reference Number
              </label>
              <input
                type="text"
                value={txnReference}
                onChange={(e) => setTxnReference(e.target.value)}
                placeholder="UTR / Cheque / Receipt No."
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Remarks</label>
            <input
              type="text"
              value={txnRemarks}
              onChange={(e) => setTxnRemarks(e.target.value)}
              placeholder="Optional note..."
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setTxnModalType(null)}
              disabled={recordTxnMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={recordTxnMutation.isPending}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Save Entry
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!txnToDelete}
        onClose={() => setTxnToDelete(null)}
        onConfirm={handleConfirmDeleteTransaction}
        title="Delete Service Charge Transaction"
        message={
          txnToDelete
            ? `Delete this ₹${txnToDelete.amount.toLocaleString('en-IN')} entry? Balances will be recalculated automatically.`
            : ''
        }
        confirmText="Delete"
        variant="danger"
        isLoading={deleteTxnMutation.isPending}
      />
    </div>
  );
}
