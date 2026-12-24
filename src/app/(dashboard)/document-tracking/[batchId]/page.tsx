'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  History,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { educationApi } from '@/features/education/api/education.api';
import {
  CourierStatusBadge,
  MovementStatusBadge,
} from '@/features/education/components/CourierStatusBadge';
import {
  useAddStudentsToBatch,
  useBatchStudentSearch,
  useCreateBatchMovement,
  useCreateDispatchGroup,
  useDeleteDispatchGroup,
  useDeleteDocumentBatch,
  useDocumentBatch,
  useRemoveStudentFromBatch,
  useUpdateBatchMovement,
  useUpdateBatchStudentDocuments,
  useUpdateDispatchGroup,
  useUpdateDocumentBatch,
  useUploadBatchFile,
} from '@/features/education/hooks/useEducation';
import {
  BATCH_DOCUMENT_OPTIONS,
  COURIER_STATUS_OPTIONS,
  CourierStatus,
  DocumentBatch,
  DocumentBatchDispatchGroup,
  DocumentBatchMovement,
  DocumentBatchStudent,
  MOVEMENT_STATUS_OPTIONS,
  MovementStatus,
} from '@/features/education/types/courier.types';
import { useBranchAccess } from '@/lib/constants/branches';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate, formatDateTime } from '@/lib/utils';

function toDateInputValue(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function isDispatchedStatus(status?: string | null): boolean {
  return (
    status === 'DISPATCHED' ||
    status === 'IN_TRANSIT' ||
    status === 'DELIVERED' ||
    status === 'RECEIVED_CONFIRMED'
  );
}

function getBatchWorkflowProgress(batch: DocumentBatch) {
  const students = batch.students || [];
  const groups = batch.dispatchGroups || [];

  const hasStudents = students.length > 0;
  const allStudentsHaveDocs =
    hasStudents && students.every((s) => (s.selectedDocuments || []).length > 0);
  const hasDispatchDetails = groups.some((g) =>
    Boolean(
      g.courierPerson?.trim() ||
        g.sentTo?.trim() ||
        (g.movements && g.movements.length > 0),
    ),
  );
  const isDispatched = groups.some((g) => isDispatchedStatus(g.status));
  const isDelivered = groups.some(
    (g) => g.status === 'DELIVERED' || g.status === 'RECEIVED_CONFIRMED',
  );
  const isReceiptConfirmed =
    groups.length > 0 &&
    groups.every((g) => g.receivingConfirmation || g.status === 'RECEIVED_CONFIRMED');

  let currentStep = 2;
  let nextActionLabel = 'Add students to this batch.';

  if (!hasStudents) {
    currentStep = 2;
    nextActionLabel = 'Click Add Student to select existing students for this batch.';
  } else if (!allStudentsHaveDocs && !isDispatched) {
    currentStep = 3;
    nextActionLabel = 'Click Edit on each student row to select documents.';
  } else if (!isDispatched) {
    currentStep = 4;
    nextActionLabel = hasDispatchDetails
      ? 'Click Edit on Dispatch Details to mark status as Dispatched.'
      : 'Click Edit on Dispatch Details to enter Courier Person and destination.';
  } else if (!isDelivered) {
    currentStep = 5;
    nextActionLabel = 'Update Courier Status in Dispatch Details once delivered.';
  } else if (!isReceiptConfirmed) {
    currentStep = 6;
    nextActionLabel = 'Click Edit on Receiving Details to confirm college receipt.';
  } else {
    currentStep = 7;
    nextActionLabel = 'Completed: Documents delivered and receipt confirmed.';
  }

  const steps = [
    { num: 1, label: 'Create Batch', done: true },
    { num: 2, label: 'Add Students', done: hasStudents },
    { num: 3, label: 'Select Documents', done: allStudentsHaveDocs },
    { num: 4, label: 'Dispatch Details', done: isDispatched },
    { num: 5, label: 'Track Delivery', done: isDelivered },
    { num: 6, label: 'Confirm Receipt', done: isReceiptConfirmed },
  ];

  return { steps, currentStep, nextActionLabel };
}

interface StudentDocRowProps {
  batchId: string;
  entry: DocumentBatchStudent;
  dispatchGroups: DocumentBatchDispatchGroup[];
  onSaved: () => void;
  onDirtyChange: (key: string, dirty: boolean) => void;
}

function StudentDocRow({
  batchId,
  entry,
  dispatchGroups,
  onSaved,
  onDirtyChange,
}: StudentDocRowProps) {
  const toast = useToast();
  const updateStudentDocsMutation = useUpdateBatchStudentDocuments();
  const removeStudentMutation = useRemoveStudentFromBatch();

  const [isEditing, setIsEditing] = useState(false);
  const [selectedDocs, setSelectedDocs] = useState<string[]>(entry.selectedDocuments || []);
  const [otherDocuments, setOtherDocuments] = useState(entry.otherDocuments || '');
  const [remarks, setRemarks] = useState(entry.remarks || '');
  const [dispatchGroupId, setDispatchGroupId] = useState(entry.dispatchGroupId || '');

  useEffect(() => {
    setSelectedDocs(entry.selectedDocuments || []);
    setOtherDocuments(entry.otherDocuments || '');
    setRemarks(entry.remarks || '');
    setDispatchGroupId(entry.dispatchGroupId || '');
  }, [entry]);

  const isDirty = useMemo(() => {
    if (!isEditing) return false;
    const origDocs = [...(entry.selectedDocuments || [])].sort().join('|');
    const curDocs = [...selectedDocs].sort().join('|');
    return (
      origDocs !== curDocs ||
      (entry.otherDocuments || '') !== otherDocuments ||
      (entry.remarks || '') !== remarks ||
      (entry.dispatchGroupId || '') !== dispatchGroupId
    );
  }, [isEditing, entry, selectedDocs, otherDocuments, remarks, dispatchGroupId]);

  useEffect(() => {
    onDirtyChange(`student-${entry.id}`, isDirty);
    return () => onDirtyChange(`student-${entry.id}`, false);
  }, [entry.id, isDirty, onDirtyChange]);

  const assignedGroup = dispatchGroups.find((g) => g.id === entry.dispatchGroupId);
  const lockedByDispatch = isDispatchedStatus(assignedGroup?.status);
  const hasOtherChecked = selectedDocs.includes('Other Documents');

  const toggleDoc = (doc: string) => {
    setSelectedDocs((prev) =>
      prev.includes(doc) ? prev.filter((item) => item !== doc) : [...prev, doc],
    );
  };

  const handleCancel = () => {
    if (isDirty && !window.confirm('Discard unsaved document changes?')) return;
    setSelectedDocs(entry.selectedDocuments || []);
    setOtherDocuments(entry.otherDocuments || '');
    setRemarks(entry.remarks || '');
    setDispatchGroupId(entry.dispatchGroupId || '');
    setIsEditing(false);
  };

  const handleSaveDocs = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDocs.includes('Other Documents') && !otherDocuments.trim()) {
      toast.error('Please specify the document name under Other Documents.');
      return;
    }

    try {
      await updateStudentDocsMutation.mutateAsync({
        batchId,
        batchStudentId: entry.id,
        data: {
          selectedDocuments: selectedDocs,
          otherDocuments: otherDocuments.trim() || undefined,
          remarks: remarks.trim() || undefined,
          dispatchGroupId: dispatchGroupId || undefined,
        },
      });
      toast.success(`Updated documents for ${entry.student.name}`);
      setIsEditing(false);
      onSaved();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRemove = async () => {
    if (!window.confirm(`Remove ${entry.student.name} (${entry.student.studentId}) from this batch?`)) {
      return;
    }
    try {
      await removeStudentMutation.mutateAsync({
        batchId,
        batchStudentId: entry.id,
      });
      toast.success(`Removed ${entry.student.name} from batch`);
      onSaved();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (isEditing) {
    return (
      <form
        onSubmit={handleSaveDocs}
        className="p-4 bg-slate-50/70 border-b border-slate-200 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-900">{entry.student.name}</span>
            <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-mono text-[11px] font-semibold text-slate-700">
              {entry.student.studentId}
            </span>
          </div>
          {dispatchGroups.length > 1 && (
            <select
              aria-label={`Dispatch Group for ${entry.student.name}`}
              value={dispatchGroupId}
              onChange={(e) => setDispatchGroupId(e.target.value)}
              className="h-8 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800"
            >
              {dispatchGroups.map((g) => (
                <option key={g.id} value={g.id}>
                  Group: {g.groupName}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {BATCH_DOCUMENT_OPTIONS.map((doc) => {
            const checked = selectedDocs.includes(doc);
            return (
              <label
                key={doc}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                  checked
                    ? 'border-slate-800 bg-white text-slate-900 font-semibold'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleDoc(doc)}
                  className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                />
                <span className="truncate">{doc}</span>
              </label>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {hasOtherChecked && (
            <div>
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Other Documents Specification *
              </label>
              <input
                type="text"
                value={otherDocuments}
                onChange={(e) => setOtherDocuments(e.target.value)}
                placeholder="Enter document name(s)..."
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
              />
            </div>
          )}
          <div className={hasOtherChecked ? '' : 'sm:col-span-2'}>
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">
              Document Remarks
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="Optional remarks..."
              className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleCancel}
            disabled={updateStudentDocsMutation.isPending}
            className="h-8 px-3 text-xs cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            isLoading={updateStudentDocsMutation.isPending}
            className="h-8 px-3.5 text-xs bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
          >
            <Check className="h-3.5 w-3.5 mr-1" />
            Save Documents
          </Button>
        </div>
      </form>
    );
  }

  const savedDocs = entry.selectedDocuments || [];

  return (
    <div className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50 transition-colors">
      <div className="space-y-1.5 flex-1 min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-sm font-semibold text-slate-900">{entry.student.name}</span>
          <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[11px] font-semibold text-slate-700">
            {entry.student.studentId}
          </span>
          {dispatchGroups.length > 1 && assignedGroup && (
            <span className="px-2 py-0.5 rounded bg-slate-50 border border-slate-200 text-[10px] font-medium text-slate-600">
              {assignedGroup.groupName}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {savedDocs.length === 0 ? (
            <span className="text-xs text-amber-700 font-medium">
              No documents selected yet
            </span>
          ) : (
            savedDocs.map((doc) => {
              const label =
                doc === 'Other Documents' && entry.otherDocuments
                  ? `Other: ${entry.otherDocuments}`
                  : doc;
              return (
                <span
                  key={doc}
                  className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200/80 text-[11px] font-medium text-slate-700"
                >
                  {label}
                </span>
              );
            })
          )}
        </div>

        {entry.remarks && (
          <p className="text-[11px] text-slate-500">
            Remarks: <span className="text-slate-700">{entry.remarks}</span>
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {lockedByDispatch ? (
          <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-500 text-[11px] font-medium">
            Dispatched
          </span>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(true)}
              className="h-8 px-2.5 text-xs cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5 mr-1" />
              Edit
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleRemove}
              disabled={removeStudentMutation.isPending}
              className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
              title="Remove student"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function getMovementDotClass(status: MovementStatus, isLatest: boolean): string {
  const ring = isLatest ? 'ring-4 ring-offset-1 ' : '';
  switch (status) {
    case 'DISPATCHED':
      return `${ring}bg-blue-500 ring-blue-100`;
    case 'IN_TRANSIT':
      return `${ring}bg-orange-500 ring-orange-100`;
    case 'DELIVERED':
      return `${ring}bg-teal-500 ring-teal-100`;
    case 'RECEIVED_CONFIRMED':
      return `${ring}bg-emerald-500 ring-emerald-100`;
    case 'FAILED_RETURNED':
      return `${ring}bg-rose-500 ring-rose-100`;
    case 'PENDING':
    default:
      return `${ring}bg-slate-400 ring-slate-100`;
  }
}

interface MovementFormPanelProps {
  batchId: string;
  dispatchGroupId: string;
  groupStudents: DocumentBatchStudent[];
  defaultFromLocation: string;
  movement?: DocumentBatchMovement;
  onCancel: () => void;
  onSaved: () => void;
}

function MovementFormPanel({
  batchId,
  dispatchGroupId,
  groupStudents,
  defaultFromLocation,
  movement,
  onCancel,
  onSaved,
}: MovementFormPanelProps) {
  const toast = useToast();
  const createMovementMutation = useCreateBatchMovement();
  const updateMovementMutation = useUpdateBatchMovement();
  const uploadMutation = useUploadBatchFile();

  const isEdit = Boolean(movement);
  const [fromLocation, setFromLocation] = useState(
    movement?.fromLocation ?? defaultFromLocation,
  );
  const [toLocation, setToLocation] = useState(movement?.toLocation ?? '');
  const [carriedBy, setCarriedBy] = useState(movement?.carriedBy ?? '');
  const [dispatchDate, setDispatchDate] = useState(
    toDateInputValue(movement?.dispatchDate),
  );
  const [destinationAddress, setDestinationAddress] = useState(
    movement?.destinationAddress ?? '',
  );
  const [status, setStatus] = useState<MovementStatus>(movement?.status ?? 'DISPATCHED');
  const [remarks, setRemarks] = useState(movement?.remarks ?? '');
  const [statusRemarks, setStatusRemarks] = useState('');
  const [supportingDocumentUrl, setSupportingDocumentUrl] = useState(
    movement?.supportingDocumentUrl ?? '',
  );
  const [supportingDocumentName, setSupportingDocumentName] = useState(
    movement?.supportingDocumentName ?? '',
  );
  const [appliesToAllInGroup, setAppliesToAllInGroup] = useState<boolean>(
    movement ? movement.appliesToAllInGroup : true,
  );
  const [documentItemIds, setDocumentItemIds] = useState<string[]>(
    movement?.documentItemIds ?? [],
  );

  const availableItems = useMemo(
    () =>
      groupStudents.flatMap((st) =>
        (st.documentItems || []).map((item) => ({
          id: item.id,
          studentName: st.student.name,
          studentCode: st.student.studentId,
          docName: item.specification
            ? `${item.documentName}: ${item.specification}`
            : item.documentName,
        })),
      ),
    [groupStudents],
  );

  const toggleDocItem = (itemId: string) => {
    setDocumentItemIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  };

  const handleUploadSupporting = async (file?: File) => {
    if (!file) return;
    try {
      const res = await uploadMutation.mutateAsync({ batchId, file });
      setSupportingDocumentUrl(res.fileUrl);
      setSupportingDocumentName(res.fileName);
      toast.success('Supporting document uploaded');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!toLocation.trim()) {
      toast.error('Please enter destination (To).');
      return;
    }
    if (!appliesToAllInGroup && documentItemIds.length === 0) {
      toast.error('Please select at least one document or choose All documents.');
      return;
    }

    try {
      if (isEdit && movement) {
        await updateMovementMutation.mutateAsync({
          batchId,
          movementId: movement.id,
          data: {
            fromLocation: fromLocation.trim() || undefined,
            toLocation: toLocation.trim(),
            carriedBy: carriedBy.trim() || undefined,
            dispatchDate: dispatchDate || undefined,
            destinationAddress: destinationAddress.trim() || undefined,
            status,
            remarks: remarks.trim() || undefined,
            statusRemarks: statusRemarks.trim() || undefined,
            supportingDocumentUrl: supportingDocumentUrl || undefined,
            supportingDocumentName: supportingDocumentName || undefined,
            appliesToAllInGroup,
            documentItemIds: appliesToAllInGroup ? [] : documentItemIds,
          },
        });
        toast.success(`Movement step ${movement.stepOrder} updated`);
      } else {
        await createMovementMutation.mutateAsync({
          batchId,
          data: {
            dispatchGroupId,
            fromLocation: fromLocation.trim() || undefined,
            toLocation: toLocation.trim(),
            carriedBy: carriedBy.trim() || undefined,
            dispatchDate: dispatchDate || undefined,
            destinationAddress: destinationAddress.trim() || undefined,
            status,
            remarks: remarks.trim() || undefined,
            supportingDocumentUrl: supportingDocumentUrl || undefined,
            supportingDocumentName: supportingDocumentName || undefined,
            appliesToAllInGroup,
            documentItemIds: appliesToAllInGroup ? [] : documentItemIds,
          },
        });
        toast.success('Movement added to roadmap');
      }
      onSaved();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const isSaving =
    createMovementMutation.isPending ||
    updateMovementMutation.isPending ||
    uploadMutation.isPending;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-300 bg-slate-50/90 p-4 space-y-3.5"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-900">
          {isEdit ? `Edit Movement Step ${movement?.stepOrder}` : 'Add Next Movement'}
        </span>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
        >
          Cancel
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <div>
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
            From (Auto-filled)
          </label>
          <input
            type="text"
            value={fromLocation}
            onChange={(e) => setFromLocation(e.target.value)}
            placeholder="Origin location or person"
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
            To (Next Destination / Person) <span className="text-rose-600">*</span>
          </label>
          <input
            type="text"
            required
            value={toLocation}
            onChange={(e) => setToLocation(e.target.value)}
            placeholder="e.g. Hari / Mohan / Calaco College"
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
            Carried By / Responsible Person
          </label>
          <input
            type="text"
            value={carriedBy}
            onChange={(e) => setCarriedBy(e.target.value)}
            placeholder="Person handling this movement"
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
            Dispatch Date
          </label>
          <input
            type="date"
            value={dispatchDate}
            onChange={(e) => setDispatchDate(e.target.value)}
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
            Movement Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as MovementStatus)}
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
          >
            {MOVEMENT_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
            Destination Address
          </label>
          <input
            type="text"
            value={destinationAddress}
            onChange={(e) => setDestinationAddress(e.target.value)}
            placeholder="Optional destination address"
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <span className="text-[11px] font-semibold text-slate-600 block mb-1.5">
            Documents Covered in This Movement
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-800 cursor-pointer">
              <input
                type="radio"
                checked={appliesToAllInGroup}
                onChange={() => setAppliesToAllInGroup(true)}
                className="text-rose-600"
              />
              <span>All documents in this dispatch group (shared movement)</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-800 cursor-pointer">
              <input
                type="radio"
                checked={!appliesToAllInGroup}
                onChange={() => setAppliesToAllInGroup(false)}
                className="text-rose-600"
              />
              <span>Select specific student documents</span>
            </label>
          </div>

          {!appliesToAllInGroup && (
            <div className="mt-2 p-2.5 rounded-lg border border-slate-200 bg-white max-h-40 overflow-y-auto">
              {availableItems.length === 0 ? (
                <p className="text-[11px] text-slate-500">
                  No student documents selected in this group yet. Select student documents above first or choose &ldquo;All documents&rdquo;.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {availableItems.map((item) => {
                    const checked = documentItemIds.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] cursor-pointer ${
                          checked
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleDocItem(item.id)}
                          className="sr-only"
                        />
                        <span className="font-semibold">{item.studentName}</span>
                        <span className="opacity-75">({item.studentCode})</span>
                        <span>— {item.docName}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
            Remarks
          </label>
          <input
            type="text"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            placeholder="Optional movement remarks"
            className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
          />
        </div>

        <div>
          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
            Supporting Document
          </label>
          <div className="flex items-center gap-2 flex-wrap">
            <label className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploadMutation.isPending ? 'Uploading...' : 'Upload File'}</span>
              <input
                type="file"
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => handleUploadSupporting(e.target.files?.[0])}
              />
            </label>
            {supportingDocumentName && (
              <span className="text-[11px] text-slate-600 truncate max-w-[160px]">
                {supportingDocumentName}
              </span>
            )}
          </div>
        </div>

        {isEdit && movement && movement.status !== status && (
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="text-[11px] font-semibold text-slate-600 block mb-1">
              Status Update Note (optional)
            </label>
            <input
              type="text"
              value={statusRemarks}
              onChange={(e) => setStatusRemarks(e.target.value)}
              placeholder="Reason or note for status change"
              className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          className="h-8 text-xs cursor-pointer"
        >
          <X className="h-3.5 w-3.5 mr-1" />
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          isLoading={isSaving}
          className="h-8 px-4 text-xs bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
        >
          <Check className="h-3.5 w-3.5 mr-1" />
          {isEdit ? 'Save Movement' : 'Save Movement'}
        </Button>
      </div>
    </form>
  );
}

interface MovementRoadmapSectionProps {
  batchId: string;
  batchBranch: string;
  group: DocumentBatchDispatchGroup;
  groupStudents: DocumentBatchStudent[];
  allBatchStudents: DocumentBatchStudent[];
  onViewFile: (key: string) => void;
  onDownloadFile: (key: string, fileName?: string | null) => void;
  onUpdated: () => void;
}

function MovementRoadmapSection({
  batchId,
  batchBranch,
  group,
  groupStudents,
  allBatchStudents,
  onViewFile,
  onDownloadFile,
  onUpdated,
}: MovementRoadmapSectionProps) {
  const [isAddingMovement, setIsAddingMovement] = useState(false);
  const [editingMovementId, setEditingMovementId] = useState<string | null>(null);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  const movements = useMemo(
    () =>
      [...(group.movements || [])].sort((a, b) => a.stepOrder - b.stepOrder),
    [group.movements],
  );

  const docItemLookup = useMemo(() => {
    const map = new Map<
      string,
      { studentName: string; studentCode: string; docName: string }
    >();
    allBatchStudents.forEach((st) => {
      (st.documentItems || []).forEach((item) => {
        map.set(item.id, {
          studentName: st.student.name,
          studentCode: st.student.studentId,
          docName: item.specification
            ? `${item.documentName}: ${item.specification}`
            : item.documentName,
        });
      });
    });
    return map;
  }, [allBatchStudents]);

  const latestMovement = movements[movements.length - 1];
  const nextDefaultFrom =
    latestMovement?.toLocation ||
    group.sentTo?.trim() ||
    group.sendingBranch ||
    batchBranch;

  const originLabel =
    movements[0]?.fromLocation || group.sendingBranch || batchBranch;

  return (
    <Card className="border-slate-200/90 shadow-xs">
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-sm font-bold text-slate-900">
              Document Movement Roadmap
            </h3>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
              {movements.length} {movements.length === 1 ? 'Step' : 'Steps'}
            </span>
            {latestMovement && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-semibold">
                <MapPin className="h-3 w-3" />
                {latestMovement.status === 'RECEIVED_CONFIRMED'
                  ? `Final Destination: ${latestMovement.toLocation}`
                  : `Current Location: ${latestMovement.toLocation}`}
              </span>
            )}
          </div>

          {!isAddingMovement && (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingMovementId(null);
                setIsAddingMovement(true);
              }}
              className="h-8 px-3 text-xs bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Add Movement
            </Button>
          )}
        </div>

        {movements.length === 0 && !isAddingMovement ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-slate-800">
                Origin: {originLabel}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Track every handoff sequentially (for example: {originLabel} → Hari → Mohan → College).
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAddingMovement(true)}
              className="h-8 text-xs cursor-pointer shrink-0"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Start Movement Roadmap
            </Button>
          </div>
        ) : (
          <div className="relative pl-6 space-y-4">
            <div
              className="absolute left-[11px] top-3 bottom-3 w-0.5 bg-slate-200"
              aria-hidden="true"
            />

            {/* Starting Origin Pill */}
            <div className="relative flex items-center gap-2.5">
              <span className="absolute -left-6 top-1 h-5 w-5 rounded-full bg-slate-800 text-white flex items-center justify-center shadow-xs">
                <MapPin className="h-3 w-3" />
              </span>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs">
                <span className="text-slate-500 font-medium">Origin:</span>
                <span className="font-bold text-slate-900">{originLabel}</span>
              </div>
            </div>

            {/* Sequential Movement Nodes */}
            {movements.map((m, idx) => {
              const isLatest = idx === movements.length - 1;
              const isEditingThis = editingMovementId === m.id;
              const isHistoryOpen = expandedHistoryId === m.id;

              return (
                <div key={m.id} className="relative">
                  <span
                    className={`absolute -left-[21px] top-4 h-3.5 w-3.5 rounded-full border-2 border-white shadow-xs ${getMovementDotClass(
                      m.status,
                      isLatest,
                    )}`}
                  />

                  {isEditingThis ? (
                    <MovementFormPanel
                      batchId={batchId}
                      dispatchGroupId={group.id}
                      groupStudents={
                        groupStudents.length > 0 ? groupStudents : allBatchStudents
                      }
                      defaultFromLocation={m.fromLocation}
                      movement={m}
                      onCancel={() => setEditingMovementId(null)}
                      onSaved={() => {
                        setEditingMovementId(null);
                        onUpdated();
                      }}
                    />
                  ) : (
                    <div
                      className={`rounded-xl border p-3.5 space-y-2.5 transition-colors ${
                        isLatest
                          ? 'border-blue-300 bg-blue-50/30'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            Step {m.stepOrder}
                          </span>
                          <span className="text-xs font-semibold text-slate-700">
                            {m.fromLocation}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                          <span className="text-xs font-bold text-slate-900">
                            {m.toLocation}
                          </span>
                          <MovementStatusBadge status={m.status} />
                          {isLatest && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-semibold">
                              {m.status === 'RECEIVED_CONFIRMED'
                                ? 'Final Destination'
                                : 'Current Location'}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          {m.history && m.history.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedHistoryId(isHistoryOpen ? null : m.id)
                              }
                              className="inline-flex items-center gap-1 h-7 px-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-600 cursor-pointer"
                            >
                              <History className="h-3 w-3" />
                              History ({m.history.length})
                            </button>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setIsAddingMovement(false);
                              setEditingMovementId(m.id);
                            }}
                            className="h-7 px-2.5 text-[11px] cursor-pointer"
                          >
                            <Pencil className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                        <div>
                          <span className="text-[11px] font-medium text-slate-400 block">
                            Carried By
                          </span>
                          <span className="font-semibold text-slate-800">
                            {m.carriedBy || '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] font-medium text-slate-400 block">
                            Dispatch Date
                          </span>
                          <span className="font-medium text-slate-800">
                            {m.dispatchDate ? formatDate(m.dispatchDate) : '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] font-medium text-slate-400 block">
                            Destination Address
                          </span>
                          <span className="text-slate-700">
                            {m.destinationAddress || '—'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] font-medium text-slate-400 block">
                            Recorded By
                          </span>
                          <span className="text-slate-700">
                            {m.updatedByName || m.createdByName || 'Staff'} •{' '}
                            {formatDateTime(m.updatedAt)}
                          </span>
                        </div>
                      </div>

                      {/* Document Scope */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[11px] font-medium text-slate-400 mr-1">
                          Documents:
                        </span>
                        {m.appliesToAllInGroup ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium text-slate-700">
                            All Batch Documents (Shared)
                          </span>
                        ) : (m.documentItemIds || []).length === 0 ? (
                          <span className="text-[11px] text-slate-400">
                            No specific documents tagged
                          </span>
                        ) : (
                          m.documentItemIds.map((itemId) => {
                            const info = docItemLookup.get(itemId);
                            return (
                              <span
                                key={itemId}
                                className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium text-slate-700"
                              >
                                {info
                                  ? `${info.studentName} (${info.studentCode}) — ${info.docName}`
                                  : itemId}
                              </span>
                            );
                          })
                        )}
                      </div>

                      {(m.remarks || m.supportingDocumentUrl) && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-100 text-xs">
                          <span className="text-slate-600">
                            {m.remarks ? `Remarks: ${m.remarks}` : ''}
                          </span>
                          {m.supportingDocumentUrl && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => onViewFile(m.supportingDocumentUrl!)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-blue-600 cursor-pointer"
                              >
                                <ExternalLink className="h-3 w-3" />
                                View Supporting Doc
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onDownloadFile(
                                    m.supportingDocumentUrl!,
                                    m.supportingDocumentName,
                                  )
                                }
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                              >
                                <Download className="h-3 w-3" />
                                Download
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {isHistoryOpen && m.history && m.history.length > 0 && (
                        <div className="pt-2 border-t border-slate-100 space-y-1">
                          <span className="text-[11px] font-semibold text-slate-600 block">
                            Movement Audit History
                          </span>
                          {m.history.map((h) => (
                            <div
                              key={h.id}
                              className="flex flex-wrap items-center justify-between gap-2 text-[11px] px-2 py-1 rounded bg-slate-50 text-slate-600"
                            >
                              <div>
                                <span className="font-semibold text-slate-800">
                                  {h.fromStatus
                                    ? `${h.fromStatus} -> ${h.toStatus}`
                                    : h.toStatus}
                                </span>
                                {h.fromLocation && h.toLocation && (
                                  <span className="ml-2">
                                    ({h.fromLocation} → {h.toLocation})
                                  </span>
                                )}
                                {h.carriedBy && (
                                  <span className="ml-2">• By {h.carriedBy}</span>
                                )}
                                {h.remarks && (
                                  <span className="ml-2 text-slate-500">
                                    — {h.remarks}
                                  </span>
                                )}
                              </div>
                              <div>
                                {h.changedByName || h.changedBy?.name || 'System'} •{' '}
                                {formatDateTime(h.createdAt)}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {isAddingMovement && (
          <MovementFormPanel
            batchId={batchId}
            dispatchGroupId={group.id}
            groupStudents={groupStudents.length > 0 ? groupStudents : allBatchStudents}
            defaultFromLocation={nextDefaultFrom}
            onCancel={() => setIsAddingMovement(false)}
            onSaved={() => {
              setIsAddingMovement(false);
              onUpdated();
            }}
          />
        )}
      </CardContent>
    </Card>
  );
}

interface DispatchGroupCardProps {
  batchId: string;
  batchBranch: string;
  group: DocumentBatchDispatchGroup;
  allBatchStudents: DocumentBatchStudent[];
  totalGroupsCount: number;
  defaultSenderName: string;
  accessibleBranches: string[];
  onUpdated: () => void;
  onDirtyChange: (key: string, dirty: boolean) => void;
}

function DispatchGroupCard({
  batchId,
  batchBranch,
  group,
  allBatchStudents,
  totalGroupsCount,
  defaultSenderName,
  accessibleBranches,
  onUpdated,
  onDirtyChange,
}: DispatchGroupCardProps) {
  const toast = useToast();
  const updateGroupMutation = useUpdateDispatchGroup();
  const deleteGroupMutation = useDeleteDispatchGroup();
  const uploadMutation = useUploadBatchFile();

  const [isEditingDispatch, setIsEditingDispatch] = useState(false);
  const [isEditingReceiving, setIsEditingReceiving] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Dispatch Details state
  const [groupName, setGroupName] = useState(group.groupName || 'Main Dispatch');
  const [senderName, setSenderName] = useState(group.senderName || defaultSenderName);
  const [sendingBranch, setSendingBranch] = useState(group.sendingBranch || batchBranch);
  const [courierPerson, setCourierPerson] = useState(group.courierPerson || '');
  const [dispatchDate, setDispatchDate] = useState(toDateInputValue(group.dispatchDate));
  const [sentTo, setSentTo] = useState(group.sentTo || '');
  const [destinationAddress, setDestinationAddress] = useState(group.destinationAddress || '');
  const [receiptUrl, setReceiptUrl] = useState(group.receiptUrl || '');
  const [receiptFileName, setReceiptFileName] = useState(group.receiptFileName || '');
  const [dispatchRemarks, setDispatchRemarks] = useState(group.dispatchRemarks || '');
  const [status, setStatus] = useState<CourierStatus>(group.status || 'DRAFT');
  const [statusRemarks, setStatusRemarks] = useState('');
  const [assignedStudentEntryIds, setAssignedStudentEntryIds] = useState<string[]>(() =>
    allBatchStudents.filter((s) => s.dispatchGroupId === group.id).map((s) => s.id),
  );

  // Receiving Details state
  const [receivedBy, setReceivedBy] = useState(group.receivedBy || '');
  const [receivedDate, setReceivedDate] = useState(toDateInputValue(group.receivedDate));
  const [receivingConfirmation, setReceivingConfirmation] = useState<boolean>(
    Boolean(group.receivingConfirmation),
  );
  const [proofOfReceiptUrl, setProofOfReceiptUrl] = useState(group.proofOfReceiptUrl || '');
  const [proofOfReceiptFileName, setProofOfReceiptFileName] = useState(
    group.proofOfReceiptFileName || '',
  );
  const [receivingRemarks, setReceivingRemarks] = useState(group.receivingRemarks || '');

  const resetDispatchState = () => {
    setGroupName(group.groupName || 'Main Dispatch');
    setSenderName(group.senderName || defaultSenderName);
    setSendingBranch(group.sendingBranch || batchBranch);
    setCourierPerson(group.courierPerson || '');
    setDispatchDate(toDateInputValue(group.dispatchDate));
    setSentTo(group.sentTo || '');
    setDestinationAddress(group.destinationAddress || '');
    setReceiptUrl(group.receiptUrl || '');
    setReceiptFileName(group.receiptFileName || '');
    setDispatchRemarks(group.dispatchRemarks || '');
    setStatus(group.status || 'DRAFT');
    setStatusRemarks('');
    setAssignedStudentEntryIds(
      allBatchStudents.filter((s) => s.dispatchGroupId === group.id).map((s) => s.id),
    );
  };

  const resetReceivingState = () => {
    setReceivedBy(group.receivedBy || '');
    setReceivedDate(toDateInputValue(group.receivedDate));
    setReceivingConfirmation(Boolean(group.receivingConfirmation));
    setProofOfReceiptUrl(group.proofOfReceiptUrl || '');
    setProofOfReceiptFileName(group.proofOfReceiptFileName || '');
    setReceivingRemarks(group.receivingRemarks || '');
  };

  useEffect(() => {
    if (!isEditingDispatch) {
      setGroupName(group.groupName || 'Main Dispatch');
      setSenderName(group.senderName || defaultSenderName);
      setSendingBranch(group.sendingBranch || batchBranch);
      setCourierPerson(group.courierPerson || '');
      setDispatchDate(toDateInputValue(group.dispatchDate));
      setSentTo(group.sentTo || '');
      setDestinationAddress(group.destinationAddress || '');
      setReceiptUrl(group.receiptUrl || '');
      setReceiptFileName(group.receiptFileName || '');
      setDispatchRemarks(group.dispatchRemarks || '');
      setStatus(group.status || 'DRAFT');
      setAssignedStudentEntryIds(
        allBatchStudents.filter((s) => s.dispatchGroupId === group.id).map((s) => s.id),
      );
    }
    if (!isEditingReceiving) {
      setReceivedBy(group.receivedBy || '');
      setReceivedDate(toDateInputValue(group.receivedDate));
      setReceivingConfirmation(Boolean(group.receivingConfirmation));
      setProofOfReceiptUrl(group.proofOfReceiptUrl || '');
      setProofOfReceiptFileName(group.proofOfReceiptFileName || '');
      setReceivingRemarks(group.receivingRemarks || '');
    }
  }, [
    group,
    allBatchStudents,
    batchBranch,
    defaultSenderName,
    isEditingDispatch,
    isEditingReceiving,
  ]);

  const isDispatchDirty = useMemo(() => {
    if (!isEditingDispatch) return false;
    return (
      (group.groupName || 'Main Dispatch') !== groupName ||
      (group.senderName || defaultSenderName) !== senderName ||
      (group.sendingBranch || batchBranch) !== sendingBranch ||
      (group.courierPerson || '') !== courierPerson ||
      toDateInputValue(group.dispatchDate) !== dispatchDate ||
      (group.sentTo || '') !== sentTo ||
      (group.destinationAddress || '') !== destinationAddress ||
      (group.receiptUrl || '') !== receiptUrl ||
      (group.dispatchRemarks || '') !== dispatchRemarks ||
      group.status !== status ||
      statusRemarks.trim() !== ''
    );
  }, [
    isEditingDispatch,
    group,
    defaultSenderName,
    batchBranch,
    groupName,
    senderName,
    sendingBranch,
    courierPerson,
    dispatchDate,
    sentTo,
    destinationAddress,
    receiptUrl,
    dispatchRemarks,
    status,
    statusRemarks,
  ]);

  const isReceivingDirty = useMemo(() => {
    if (!isEditingReceiving) return false;
    return (
      (group.receivedBy || '') !== receivedBy ||
      toDateInputValue(group.receivedDate) !== receivedDate ||
      Boolean(group.receivingConfirmation) !== receivingConfirmation ||
      (group.proofOfReceiptUrl || '') !== proofOfReceiptUrl ||
      (group.receivingRemarks || '') !== receivingRemarks
    );
  }, [
    isEditingReceiving,
    group,
    receivedBy,
    receivedDate,
    receivingConfirmation,
    proofOfReceiptUrl,
    receivingRemarks,
  ]);

  useEffect(() => {
    onDirtyChange(`dispatch-${group.id}`, isDispatchDirty);
    onDirtyChange(`receiving-${group.id}`, isReceivingDirty);
    return () => {
      onDirtyChange(`dispatch-${group.id}`, false);
      onDirtyChange(`receiving-${group.id}`, false);
    };
  }, [group.id, isDispatchDirty, isReceivingDirty, onDirtyChange]);

  const groupStudents = useMemo(
    () => allBatchStudents.filter((s) => s.dispatchGroupId === group.id),
    [allBatchStudents, group.id],
  );

  const handleFileUpload = async (
    file: File | undefined,
    target: 'receipt' | 'proof',
  ) => {
    if (!file) return;
    try {
      const res = await uploadMutation.mutateAsync({ batchId, file });
      if (target === 'receipt') {
        setReceiptUrl(res.fileUrl);
        setReceiptFileName(res.fileName);
        toast.success('Courier receipt uploaded');
      } else {
        setProofOfReceiptUrl(res.fileUrl);
        setProofOfReceiptFileName(res.fileName);
        toast.success('Proof of receipt uploaded');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleViewFile = async (key: string) => {
    try {
      const blobUrl = await educationApi.fetchBatchFileBlobUrl(key);
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDownloadFile = async (key: string, fileName?: string | null) => {
    try {
      const blobUrl = await educationApi.fetchBatchFileBlobUrl(key);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleStudentAssignment = (batchStudentId: string) => {
    setAssignedStudentEntryIds((prev) =>
      prev.includes(batchStudentId)
        ? prev.filter((id) => id !== batchStudentId)
        : [...prev, batchStudentId],
    );
  };

  const handleSaveDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'RECEIVED_CONFIRMED' && !group.receivingConfirmation) {
      toast.error(
        'Confirm Receiving Details (set Receiving Confirmation to Yes) before setting status to Received & Confirmed.',
      );
      return;
    }

    try {
      await updateGroupMutation.mutateAsync({
        batchId,
        groupId: group.id,
        data: {
          groupName: groupName.trim() || group.groupName,
          senderName: senderName.trim() || undefined,
          sendingBranch,
          courierPerson: courierPerson.trim() || undefined,
          dispatchDate: dispatchDate || undefined,
          sentTo: sentTo.trim() || undefined,
          destinationAddress: destinationAddress.trim() || undefined,
          receiptUrl: receiptUrl || undefined,
          receiptFileName: receiptFileName || undefined,
          dispatchRemarks: dispatchRemarks.trim() || undefined,
          status,
          statusRemarks: statusRemarks.trim() || undefined,
          ...(totalGroupsCount > 1 ? { studentIds: assignedStudentEntryIds } : {}),
        },
      });
      setStatusRemarks('');
      setIsEditingDispatch(false);
      toast.success('Dispatch details updated');
      onUpdated();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCancelDispatch = () => {
    if (isDispatchDirty && !window.confirm('Discard unsaved dispatch changes?')) return;
    resetDispatchState();
    setIsEditingDispatch(false);
  };

  const handleSaveReceiving = async (e: React.FormEvent) => {
    e.preventDefault();
    if (receivingConfirmation && !receivedBy.trim()) {
      toast.error('Please enter Received By before confirming college receipt.');
      return;
    }

    try {
      await updateGroupMutation.mutateAsync({
        batchId,
        groupId: group.id,
        data: {
          receivedBy: receivedBy.trim() || undefined,
          receivedDate: receivedDate || undefined,
          receivingConfirmation,
          proofOfReceiptUrl: proofOfReceiptUrl || undefined,
          proofOfReceiptFileName: proofOfReceiptFileName || undefined,
          receivingRemarks: receivingRemarks.trim() || undefined,
        },
      });
      setIsEditingReceiving(false);
      toast.success('Receiving details updated');
      onUpdated();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCancelReceiving = () => {
    if (isReceivingDirty && !window.confirm('Discard unsaved receiving changes?')) return;
    resetReceivingState();
    setIsEditingReceiving(false);
  };

  const handleDeleteGroup = async () => {
    if (!window.confirm(`Remove dispatch group "${group.groupName}"?`)) return;
    try {
      await deleteGroupMutation.mutateAsync({ batchId, groupId: group.id });
      toast.success(`Removed ${group.groupName}`);
      onUpdated();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      {totalGroupsCount > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-sm font-bold text-slate-900">{group.groupName}</h3>
            <CourierStatusBadge status={group.status} />
            <span className="text-xs text-slate-500">
              {groupStudents.length}{' '}
              {groupStudents.length === 1 ? 'student' : 'students'}
            </span>
          </div>
          {!isDispatchedStatus(group.status) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleDeleteGroup}
              isLoading={deleteGroupMutation.isPending}
              className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Remove Group
            </Button>
          )}
        </div>
      )}

      {/* Dispatch Details Section (View Mode by Default) */}
      <Card className="border-slate-200/90 shadow-xs">
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-sm font-bold text-slate-900">Dispatch Details</h3>
              <CourierStatusBadge status={group.status} />
            </div>

            <div className="flex items-center gap-2">
              {group.statusHistory && group.statusHistory.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowHistory((prev) => !prev)}
                  className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  <History className="h-3.5 w-3.5" />
                  {showHistory ? 'Hide History' : `History (${group.statusHistory.length})`}
                </button>
              )}
              {!isEditingDispatch && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditingDispatch(true)}
                  className="h-8 px-3 text-xs cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 mr-1" />
                  Edit
                </Button>
              )}
            </div>
          </div>

          {isEditingDispatch ? (
            <form onSubmit={handleSaveDispatch} className="space-y-4">
              {totalGroupsCount > 1 && allBatchStudents.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <span className="text-[11px] font-semibold text-slate-700 block">
                    Students Assigned to This Dispatch Group
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {allBatchStudents.map((st) => {
                      const checked = assignedStudentEntryIds.includes(st.id);
                      return (
                        <label
                          key={st.id}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs cursor-pointer ${
                            checked
                              ? 'bg-white border-slate-800 text-slate-900 font-medium'
                              : 'bg-white border-slate-200 text-slate-600'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleStudentAssignment(st.id)}
                            className="rounded border-slate-300 text-rose-600"
                          />
                          <span>{st.student.name}</span>
                          <span className="font-mono text-[10px] text-slate-500">
                            ({st.student.studentId})
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {totalGroupsCount > 1 && (
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      Dispatch Group Name
                    </label>
                    <input
                      type="text"
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                    />
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Courier Person
                  </label>
                  <input
                    type="text"
                    value={courierPerson}
                    onChange={(e) => setCourierPerson(e.target.value)}
                    placeholder="Enter courier person name"
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Sending Branch
                  </label>
                  <select
                    value={sendingBranch}
                    onChange={(e) => setSendingBranch(e.target.value)}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  >
                    {accessibleBranches.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Dispatch Date
                  </label>
                  <input
                    type="date"
                    value={dispatchDate}
                    onChange={(e) => setDispatchDate(e.target.value)}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Sent To
                  </label>
                  <input
                    type="text"
                    value={sentTo}
                    onChange={(e) => setSentTo(e.target.value)}
                    placeholder="College / Person name"
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Courier Sent By
                  </label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Staff member name"
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Destination Address
                  </label>
                  <input
                    type="text"
                    value={destinationAddress}
                    onChange={(e) => setDestinationAddress(e.target.value)}
                    placeholder="Full destination address"
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Courier Status
                  </label>
                  <select
                    aria-label="Courier Status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as CourierStatus)}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  >
                    {COURIER_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Courier Receipt
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{receiptFileName ? 'Replace File' : 'Upload Receipt'}</span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e.target.files?.[0], 'receipt')}
                      />
                    </label>
                    {receiptFileName && (
                      <span className="text-xs text-slate-600 truncate max-w-[140px]">
                        {receiptFileName}
                      </span>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Status / Dispatch Remarks
                  </label>
                  <input
                    type="text"
                    value={statusRemarks || dispatchRemarks}
                    onChange={(e) => {
                      setStatusRemarks(e.target.value);
                      setDispatchRemarks(e.target.value);
                    }}
                    placeholder="Optional tracking or dispatch notes"
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCancelDispatch}
                  disabled={updateGroupMutation.isPending}
                  className="h-8 px-3.5 text-xs cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  isLoading={updateGroupMutation.isPending || uploadMutation.isPending}
                  className="h-8 px-4 text-xs bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                >
                  Save Dispatch Details
                </Button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Courier Person
                </span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {group.courierPerson || 'Not assigned'}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Sending Branch
                </span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {group.sendingBranch || batchBranch}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Dispatch Date
                </span>
                <span className="font-medium text-slate-800 mt-0.5 block">
                  {group.dispatchDate ? formatDate(group.dispatchDate) : '—'}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-medium text-slate-400 block">Sent To</span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {group.sentTo || '—'}
                </span>
              </div>

              <div className="sm:col-span-2">
                <span className="text-[11px] font-medium text-slate-400 block">
                  Destination Address
                </span>
                <span className="font-medium text-slate-800 mt-0.5 block">
                  {group.destinationAddress || '—'}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Courier Receipt
                </span>
                {group.receiptUrl ? (
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleViewFile(group.receiptUrl!)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-blue-600 cursor-pointer"
                    >
                      <ExternalLink className="h-3 w-3" />
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleDownloadFile(group.receiptUrl!, group.receiptFileName)
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      Download
                    </button>
                  </div>
                ) : (
                  <span className="text-slate-400 mt-0.5 block">No receipt uploaded</span>
                )}
              </div>

              {totalGroupsCount > 1 && (
                <div className="sm:col-span-4 pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-medium text-slate-400 block mb-1">
                    Students in This Dispatch ({groupStudents.length})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {groupStudents.length === 0 ? (
                      <span className="text-slate-400">No students assigned</span>
                    ) : (
                      groupStudents.map((gs) => (
                        <span
                          key={gs.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium text-slate-700"
                        >
                          {gs.student.name} ({gs.student.studentId})
                        </span>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {showHistory && group.statusHistory && group.statusHistory.length > 0 && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <span className="text-xs font-semibold text-slate-700 block">
                Status Change History
              </span>
              <div className="space-y-1.5">
                {group.statusHistory.map((h) => (
                  <div
                    key={h.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-50 text-slate-700"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-slate-900">
                        {h.fromStatus ? `${h.fromStatus} -> ${h.toStatus}` : h.toStatus}
                      </span>
                      {h.remarks && <span className="text-slate-500">— {h.remarks}</span>}
                    </div>
                    <div className="text-slate-500">
                      <span>{h.changedByName || h.changedBy?.name || 'System'}</span>
                      {' • '}
                      <span>{formatDateTime(h.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Multi-Stage Document Movement Roadmap */}
      <MovementRoadmapSection
        batchId={batchId}
        batchBranch={batchBranch}
        group={group}
        groupStudents={groupStudents}
        allBatchStudents={allBatchStudents}
        onViewFile={handleViewFile}
        onDownloadFile={handleDownloadFile}
        onUpdated={onUpdated}
      />

      {/* Receiving Details Section (Independent, View Mode by Default) */}
      <Card className="border-slate-200/90 shadow-xs">
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-sm font-bold text-slate-900">Receiving Details</h3>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-medium ${
                  group.receivingConfirmation
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    group.receivingConfirmation ? 'bg-emerald-500' : 'bg-slate-400'
                  }`}
                />
                {group.receivingConfirmation
                  ? 'Confirmed (Yes)'
                  : group.status === 'DELIVERED'
                    ? 'Awaiting Confirmation (No)'
                    : 'Not Confirmed (No)'}
              </span>
            </div>

            {!isEditingReceiving && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditingReceiving(true)}
                className="h-8 px-3 text-xs cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5 mr-1" />
                Edit
              </Button>
            )}
          </div>

          {isEditingReceiving ? (
            <form onSubmit={handleSaveReceiving} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Received By
                  </label>
                  <input
                    type="text"
                    value={receivedBy}
                    onChange={(e) => setReceivedBy(e.target.value)}
                    placeholder="College receiver name"
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Received Date
                  </label>
                  <input
                    type="date"
                    value={receivedDate}
                    onChange={(e) => setReceivedDate(e.target.value)}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Receiving Confirmation
                  </label>
                  <select
                    aria-label="Receiving Confirmation"
                    value={receivingConfirmation ? 'YES' : 'NO'}
                    onChange={(e) => setReceivingConfirmation(e.target.value === 'YES')}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  >
                    <option value="NO">No</option>
                    <option value="YES">Yes</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Proof of Receipt
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{proofOfReceiptFileName ? 'Replace File' : 'Upload Proof'}</span>
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png,.webp"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e.target.files?.[0], 'proof')}
                      />
                    </label>
                    {proofOfReceiptFileName && (
                      <span className="text-xs text-slate-600 truncate max-w-[140px]">
                        {proofOfReceiptFileName}
                      </span>
                    )}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Receiving Remarks
                  </label>
                  <input
                    type="text"
                    value={receivingRemarks}
                    onChange={(e) => setReceivingRemarks(e.target.value)}
                    placeholder="Optional college confirmation remarks"
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCancelReceiving}
                  disabled={updateGroupMutation.isPending}
                  className="h-8 px-3.5 text-xs cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  isLoading={updateGroupMutation.isPending || uploadMutation.isPending}
                  className="h-8 px-4 text-xs bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                >
                  Save Receiving Details
                </Button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Received By
                </span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {group.receivedBy || '—'}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Received Date
                </span>
                <span className="font-medium text-slate-800 mt-0.5 block">
                  {group.receivedDate ? formatDate(group.receivedDate) : '—'}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Receiving Confirmation
                </span>
                <span
                  className={`font-semibold mt-0.5 block ${
                    group.receivingConfirmation ? 'text-emerald-700' : 'text-slate-700'
                  }`}
                >
                  {group.receivingConfirmation ? 'Yes' : 'No'}
                </span>
              </div>

              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Proof of Receipt
                </span>
                {group.proofOfReceiptUrl ? (
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleViewFile(group.proofOfReceiptUrl!)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-blue-600 cursor-pointer"
                    >
                      <ExternalLink className="h-3 w-3" />
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleDownloadFile(
                          group.proofOfReceiptUrl!,
                          group.proofOfReceiptFileName,
                        )
                      }
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-700 cursor-pointer"
                    >
                      <Download className="h-3 w-3" />
                      Download
                    </button>
                  </div>
                ) : (
                  <span className="text-slate-400 mt-0.5 block">No proof uploaded</span>
                )}
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <span className="text-[11px] font-medium text-slate-400 block">
                  Receiving Remarks
                </span>
                <span className="text-slate-700 mt-0.5 block">
                  {group.receivingRemarks || '—'}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function DocumentBatchDetailPage() {
  const params = useParams<{ batchId: string }>();
  const router = useRouter();
  const batchId = params.batchId;
  const toast = useToast();
  const { user } = useAuth();
  const { accessibleBranches } = useBranchAccess();
  const canDeleteBatch = user?.role !== 'AGENT';

  const { data: batch, isLoading, isError, refetch } = useDocumentBatch(batchId);
  const updateBatchMutation = useUpdateDocumentBatch();
  const deleteBatchMutation = useDeleteDocumentBatch();
  const addStudentsMutation = useAddStudentsToBatch();
  const createDispatchGroupMutation = useCreateDispatchGroup();

  // Independent section states (all default to View Mode)
  const [isEditingBatchInfo, setIsEditingBatchInfo] = useState(false);
  const [editBatchName, setEditBatchName] = useState('');
  const [editSendingBranch, setEditSendingBranch] = useState('');
  const [editBatchRemarks, setEditBatchRemarks] = useState('');
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const [isAddingStudents, setIsAddingStudents] = useState(false);
  const [studentQuery, setStudentQuery] = useState('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [targetDispatchGroupId, setTargetDispatchGroupId] = useState('');

  const [showNewGroupForm, setShowNewGroupForm] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  const [dirtySections, setDirtySections] = useState<Record<string, boolean>>({});
  const handleDirtyChange = React.useCallback((key: string, dirty: boolean) => {
    setDirtySections((prev) => {
      if (Boolean(prev[key]) === dirty) return prev;
      return { ...prev, [key]: dirty };
    });
  }, []);

  const hasUnsavedChanges = useMemo(
    () => Object.values(dirtySections).some(Boolean),
    [dirtySections],
  );

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [hasUnsavedChanges]);

  const { data: searchResults = [], isLoading: isSearchingStudents } = useBatchStudentSearch(
    studentQuery,
    batchId,
  );

  useEffect(() => {
    if (batch && !isEditingBatchInfo) {
      setEditBatchName(batch.batchName);
      setEditSendingBranch(batch.sendingBranch);
      setEditBatchRemarks(batch.remarks || '');
    }
    if (batch && !targetDispatchGroupId && batch.dispatchGroups?.length > 0) {
      setTargetDispatchGroupId(batch.dispatchGroups[0].id);
    }
  }, [batch, isEditingBatchInfo, targetDispatchGroupId]);

  const isBatchInfoDirty = useMemo(() => {
    if (!isEditingBatchInfo || !batch) return false;
    return (
      batch.batchName !== editBatchName ||
      batch.sendingBranch !== editSendingBranch ||
      (batch.remarks || '') !== editBatchRemarks
    );
  }, [isEditingBatchInfo, batch, editBatchName, editSendingBranch, editBatchRemarks]);

  useEffect(() => {
    handleDirtyChange('batch-info', isBatchInfoDirty);
    return () => handleDirtyChange('batch-info', false);
  }, [isBatchInfoDirty, handleDirtyChange]);

  const anyGroupDispatched = useMemo(
    () => (batch?.dispatchGroups || []).some((g) => isDispatchedStatus(g.status)),
    [batch?.dispatchGroups],
  );

  const workflow = useMemo(
    () => (batch ? getBatchWorkflowProgress(batch) : null),
    [batch],
  );

  const toggleCandidateStudent = (studentId: string) => {
    setSelectedStudentIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId],
    );
  };

  const handleCancelBatchInfo = () => {
    if (isBatchInfoDirty && !window.confirm('Discard unsaved batch information changes?')) {
      return;
    }
    if (batch) {
      setEditBatchName(batch.batchName);
      setEditSendingBranch(batch.sendingBranch);
      setEditBatchRemarks(batch.remarks || '');
    }
    setIsEditingBatchInfo(false);
  };

  const handleSaveBatchInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBatchName.trim()) {
      toast.error('Batch Name is required');
      return;
    }
    try {
      await updateBatchMutation.mutateAsync({
        id: batchId,
        data: {
          batchName: editBatchName.trim(),
          ...(!anyGroupDispatched ? { sendingBranch: editSendingBranch } : {}),
          remarks: editBatchRemarks.trim() || undefined,
        },
      });
      toast.success('Batch information updated');
      setIsEditingBatchInfo(false);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAddSelectedStudents = async () => {
    if (selectedStudentIds.length === 0) {
      toast.error('Select at least one student to add');
      return;
    }
    try {
      await addStudentsMutation.mutateAsync({
        batchId,
        studentIds: selectedStudentIds,
        dispatchGroupId: targetDispatchGroupId || undefined,
      });
      toast.success(`Added ${selectedStudentIds.length} student(s) to batch`);
      setSelectedStudentIds([]);
      setStudentQuery('');
      setIsAddingStudents(false);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleCreateDispatchGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createDispatchGroupMutation.mutateAsync({
        batchId,
        data: {
          groupName: newGroupName.trim() || undefined,
          sendingBranch: batch?.sendingBranch,
          senderName: user?.name || user?.email,
        },
      });
      setNewGroupName('');
      setShowNewGroupForm(false);
      toast.success('Separate dispatch group created');
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleConfirmDeleteBatch = async () => {
    try {
      await deleteBatchMutation.mutateAsync(batchId);
      toast.success(`Deleted batch "${batch?.batchName}"`);
      setIsDeleteConfirmOpen(false);
      router.push('/document-tracking');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (isError || !batch || !workflow) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center space-y-3">
        <p className="text-sm text-rose-600 font-medium">
          Document batch not found or failed to load.
        </p>
        <Link href="/document-tracking">
          <Button variant="outline" size="sm">
            Back to Document Tracking
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-[1400px] mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Link
            href="/document-tracking"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Batches
          </Link>
          <h1 className="text-xl font-bold text-slate-900">{batch.batchName}</h1>
          <CourierStatusBadge status={batch.batchStatus} />
        </div>

        {canDeleteBatch && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsDeleteConfirmOpen(true)}
            className="h-8 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            Delete Batch
          </Button>
        )}
      </div>

      {/* Compact Workflow Progress */}
      <Card className="border-slate-200/80 shadow-xs">
        <CardContent className="p-4 space-y-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {workflow.steps.map((step) => {
              const isActive = step.num === workflow.currentStep;
              return (
                <div
                  key={step.num}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${
                    step.done
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                      : isActive
                        ? 'bg-blue-50/80 border-blue-200 text-blue-800 font-semibold'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                  }`}
                >
                  {step.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  ) : (
                    <span
                      className={`h-4 w-4 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {step.num}
                    </span>
                  )}
                  <span className="truncate">{step.label}</span>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-slate-600">
            <strong className="text-slate-800">Next:</strong> {workflow.nextActionLabel}
          </p>
        </CardContent>
      </Card>

      {/* Section 1: Batch Information (View Mode by Default) */}
      <Card className="border-slate-200/90 shadow-xs">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Batch Information</h2>
            {!isEditingBatchInfo && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditingBatchInfo(true)}
                className="h-8 px-3 text-xs cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5 mr-1" />
                Edit
              </Button>
            )}
          </div>

          {isEditingBatchInfo ? (
            <form onSubmit={handleSaveBatchInfo} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Batch Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editBatchName}
                    onChange={(e) => setEditBatchName(e.target.value)}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Sending Branch
                  </label>
                  <select
                    disabled={anyGroupDispatched}
                    value={editSendingBranch}
                    onChange={(e) => setEditSendingBranch(e.target.value)}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900 disabled:bg-slate-50"
                  >
                    {accessibleBranches.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                    Remarks
                  </label>
                  <input
                    type="text"
                    value={editBatchRemarks}
                    onChange={(e) => setEditBatchRemarks(e.target.value)}
                    placeholder="Optional batch remarks"
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCancelBatchInfo}
                  disabled={updateBatchMutation.isPending}
                  className="h-8 px-3.5 text-xs cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  isLoading={updateBatchMutation.isPending}
                  className="h-8 px-4 text-xs bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                >
                  Save Batch Info
                </Button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs">
              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Batch Name
                </span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {batch.batchName}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Sending Branch
                </span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {batch.sendingBranch}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Created By
                </span>
                <span className="font-semibold text-slate-900 mt-0.5 block">
                  {batch.createdByLabel}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Created Date
                </span>
                <span className="font-medium text-slate-800 mt-0.5 block">
                  {formatDate(batch.createdAt)}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-400 block">
                  Remarks
                </span>
                <span className="text-slate-700 mt-0.5 block">
                  {batch.remarks || '—'}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Section 2: Student & Document Details (View Mode by Default + On-Demand Add Student) */}
      <Card className="border-slate-200/90 shadow-xs overflow-hidden">
        <CardContent className="p-0">
          <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-slate-900">
              Student &amp; Document Details ({batch.students.length})
            </h2>
            <Button
              type="button"
              size="sm"
              variant={isAddingStudents ? 'outline' : 'primary'}
              onClick={() => {
                setIsAddingStudents((prev) => !prev);
                setSelectedStudentIds([]);
              }}
              className={`h-8 px-3.5 text-xs font-semibold cursor-pointer ${
                isAddingStudents
                  ? ''
                  : 'bg-rose-600 hover:bg-rose-700 text-white'
              }`}
            >
              {isAddingStudents ? (
                <>
                  <X className="h-3.5 w-3.5 mr-1" />
                  Close Add Student
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5 mr-1.5" />
                  Add Student
                </>
              )}
            </Button>
          </div>

          {/* Expandable Add Student Panel (only visible when clicking Add Student) */}
          {isAddingStudents && (
            <div className="p-4 bg-slate-50/80 border-b border-slate-200 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 relative">
                  <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentQuery}
                    onChange={(e) => setStudentQuery(e.target.value)}
                    placeholder="Search existing students by Student ID or Student Name..."
                    className="w-full h-9 pl-8 pr-3 text-xs rounded-lg border border-slate-200 bg-white text-slate-800"
                  />
                </div>

                {batch.dispatchGroups.length > 1 && (
                  <select
                    aria-label="Target Dispatch Group"
                    value={targetDispatchGroupId}
                    onChange={(e) => setTargetDispatchGroupId(e.target.value)}
                    className="h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800"
                  >
                    {batch.dispatchGroups.map((g) => (
                      <option key={g.id} value={g.id}>
                        Group: {g.groupName}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-lg max-h-52 overflow-y-auto divide-y divide-slate-100">
                {isSearchingStudents ? (
                  <div className="py-6 flex justify-center">
                    <LoadingSpinner />
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="py-5 text-center text-xs text-slate-500">
                    No matching students found.
                  </div>
                ) : (
                  searchResults.map((st) => {
                    const checked = selectedStudentIds.includes(st.id);
                    return (
                      <label
                        key={st.id}
                        className={`flex items-center justify-between px-3 py-2 text-xs ${
                          st.alreadyAdded
                            ? 'bg-slate-50 text-slate-400 cursor-not-allowed'
                            : 'hover:bg-slate-50 cursor-pointer text-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            disabled={st.alreadyAdded}
                            checked={st.alreadyAdded || checked}
                            onChange={() => !st.alreadyAdded && toggleCandidateStudent(st.id)}
                            className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                          />
                          <span className="font-mono font-semibold text-slate-700">
                            {st.studentId}
                          </span>
                          <span className="font-medium text-slate-900">{st.name}</span>
                        </div>
                        {st.alreadyAdded && (
                          <span className="text-[10px] font-semibold text-slate-400">
                            Already added
                          </span>
                        )}
                      </label>
                    );
                  })
                )}
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsAddingStudents(false);
                    setSelectedStudentIds([]);
                  }}
                  className="h-8 text-xs cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleAddSelectedStudents}
                  disabled={selectedStudentIds.length === 0}
                  isLoading={addStudentsMutation.isPending}
                  className="h-8 px-3.5 text-xs bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Add Selected ({selectedStudentIds.length})
                </Button>
              </div>
            </div>
          )}

          {/* Read-only Student & Document List */}
          {batch.students.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No students added to this batch yet. Click <strong>Add Student</strong> to begin.
            </div>
          ) : (
            <div>
              {batch.students.map((entry) => (
                <StudentDocRow
                  key={entry.id}
                  batchId={batchId}
                  entry={entry}
                  dispatchGroups={batch.dispatchGroups}
                  onSaved={() => refetch()}
                  onDirtyChange={handleDirtyChange}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Section 3 & 4: Dispatch Details & Receiving Details */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">
            Courier Dispatch &amp; Receiving ({batch.dispatchGroups.length}{' '}
            {batch.dispatchGroups.length === 1 ? 'Group' : 'Groups'})
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowNewGroupForm((prev) => !prev)}
            className="h-8 px-3 text-xs font-semibold cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Separate Dispatch Group
          </Button>
        </div>

        {showNewGroupForm && (
          <Card className="border-slate-300 bg-slate-50 shadow-xs">
            <CardContent className="p-4">
              <form
                onSubmit={handleCreateDispatchGroup}
                className="flex flex-col sm:flex-row sm:items-end gap-3"
              >
                <div className="flex-1">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Separate Dispatch Group Name
                  </label>
                  <input
                    type="text"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="e.g. Second College Destination"
                    className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 bg-white text-slate-900"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setShowNewGroupForm(false)}
                    className="h-9 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    isLoading={createDispatchGroupMutation.isPending}
                    className="h-9 text-xs bg-slate-900 hover:bg-slate-800 text-white cursor-pointer"
                  >
                    Create Group
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="space-y-5">
          {batch.dispatchGroups.map((group) => (
            <DispatchGroupCard
              key={group.id}
              batchId={batchId}
              batchBranch={batch.sendingBranch}
              group={group}
              allBatchStudents={batch.students}
              totalGroupsCount={batch.dispatchGroups.length}
              defaultSenderName={user?.name || user?.email || ''}
              accessibleBranches={accessibleBranches}
              onUpdated={() => refetch()}
              onDirtyChange={handleDirtyChange}
            />
          ))}
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleConfirmDeleteBatch}
        title="Delete Document Batch"
        message={`Are you sure you want to delete batch "${batch.batchName}"? This will remove all student selections and dispatch entries in this batch.`}
        confirmText="Delete Batch"
        variant="danger"
        isLoading={deleteBatchMutation.isPending}
      />
    </div>
  );
}
