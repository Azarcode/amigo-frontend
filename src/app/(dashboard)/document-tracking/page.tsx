'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Eye, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { CourierStatusBadge } from '@/features/education/components/CourierStatusBadge';
import {
  useDeleteDocumentBatch,
  useDocumentBatches,
} from '@/features/education/hooks/useEducation';
import {
  COURIER_STATUS_OPTIONS,
  CourierStatus,
  DocumentBatch,
} from '@/features/education/types/courier.types';
import { useBranchAccess } from '@/lib/constants/branches';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';

type StageBucket = 'ALL' | 'PENDING' | 'DISPATCHED' | 'COMPLETED';

function getBatchNextStep(batch: DocumentBatch): string {
  const status = batch.batchStatus;
  const students = batch.students || [];
  const groups = batch.dispatchGroups || [];
  const allConfirmed =
    groups.length > 0 &&
    groups.every((g) => g.receivingConfirmation || g.status === 'RECEIVED_CONFIRMED');

  if (allConfirmed || status === 'RECEIVED_CONFIRMED') return 'Completed';
  if (students.length === 0) return 'Add Students';
  const missingDocs = students.some((s) => (s.selectedDocuments || []).length === 0);
  if (missingDocs && (status === 'DRAFT' || status === 'READY_TO_DISPATCH')) {
    return 'Select Documents';
  }
  if (status === 'DRAFT') return 'Enter Dispatch Details';
  if (status === 'READY_TO_DISPATCH') return 'Dispatch Courier';
  if (status === 'DISPATCHED' || status === 'IN_TRANSIT') return 'Track Delivery';
  if (status === 'DELIVERED') return 'Confirm College Receipt';
  if (status === 'DELIVERY_FAILED' || status === 'RETURNED') return 'Review / Re-dispatch';
  return 'Open Batch';
}

export default function DocumentTrackingPage() {
  const toast = useToast();
  const { user } = useAuth();
  const { accessibleBranches } = useBranchAccess();
  const canDeleteBatch = user?.role !== 'AGENT';

  const [stageBucket, setStageBucket] = useState<StageBucket>('ALL');
  const [branch, setBranch] = useState('ALL');
  const [status, setStatus] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [batchToDelete, setBatchToDelete] = useState<DocumentBatch | null>(null);

  const { data: batches = [], isLoading, isError, refetch } = useDocumentBatches({
    branch: branch !== 'ALL' ? branch : undefined,
    status: status !== 'ALL' ? status : undefined,
    search: search.trim() || undefined,
  });
  const deleteBatchMutation = useDeleteDocumentBatch();

  const displayedBatches = useMemo(() => {
    if (stageBucket === 'ALL') return batches;
    return batches.filter((b) => {
      const s = b.batchStatus;
      if (stageBucket === 'PENDING') {
        return s === 'DRAFT' || s === 'READY_TO_DISPATCH';
      }
      if (stageBucket === 'DISPATCHED') {
        return s === 'DISPATCHED' || s === 'IN_TRANSIT' || s === 'DELIVERED';
      }
      if (stageBucket === 'COMPLETED') {
        return s === 'RECEIVED_CONFIRMED';
      }
      return true;
    });
  }, [batches, stageBucket]);

  const handleConfirmDelete = async () => {
    if (!batchToDelete) return;
    try {
      await deleteBatchMutation.mutateAsync(batchToDelete.id);
      toast.success(`Deleted batch "${batchToDelete.batchName}"`);
      setBatchToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleResetFilters = () => {
    setStageBucket('ALL');
    setBranch('ALL');
    setStatus('ALL');
    setSearch('');
  };

  return (
    <div className="space-y-4 max-w-[1600px] mx-auto pb-12">
      {/* Simple Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Document Tracking</h1>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 mt-1">
            <span>Create Batch</span>
            <ArrowRight className="h-3 w-3 text-slate-400" />
            <span>Add Students</span>
            <ArrowRight className="h-3 w-3 text-slate-400" />
            <span>Select Documents</span>
            <ArrowRight className="h-3 w-3 text-slate-400" />
            <span>Dispatch Details</span>
            <ArrowRight className="h-3 w-3 text-slate-400" />
            <span>Track Delivery</span>
            <ArrowRight className="h-3 w-3 text-slate-400" />
            <span>Confirm Receipt</span>
          </div>
        </div>

        <Link href="/document-tracking/new">
          <Button
            size="sm"
            className="h-9 px-4 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Create Batch
          </Button>
        </Link>
      </div>

      {/* Stage Filter & Search */}
      <Card className="border-slate-200/80 shadow-xs">
        <CardContent className="p-3.5 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {([
              { id: 'ALL', label: 'All Batches' },
              { id: 'PENDING', label: 'Pending Dispatch' },
              { id: 'DISPATCHED', label: 'Dispatched / In Transit' },
              { id: 'COMPLETED', label: 'Completed' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStageBucket(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  stageBucket === tab.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
            <div className="lg:col-span-2">
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Search
              </label>
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Batch name, student name/ID, courier person, destination..."
                  className="w-full h-9 pl-8 pr-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Sending Branch
              </label>
              <select
                aria-label="Filter by Sending Branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="ALL">All Branches</option>
                {accessibleBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Status
                </label>
                <select
                  aria-label="Filter by Batch Status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="ALL">All Statuses</option>
                  {COURIER_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              {(stageBucket !== 'ALL' ||
                branch !== 'ALL' ||
                status !== 'ALL' ||
                search.trim() !== '') && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleResetFilters}
                  className="h-9 px-2.5 text-xs text-slate-600 cursor-pointer"
                  title="Reset filters"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Batches Table */}
      <Card className="border-slate-200/80 shadow-xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-12 flex items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : isError ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-xs text-rose-600 font-medium">
                Failed to load document tracking batches.
              </p>
              <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                Retry
              </Button>
            </div>
          ) : displayedBatches.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm font-medium text-slate-600">
                No document dispatch batches found.
              </p>
              <Link href="/document-tracking/new">
                <Button
                  size="sm"
                  className="h-8 text-xs bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  Create Batch
                </Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Batch Name</th>
                    <th className="py-3 px-4">Sending Branch</th>
                    <th className="py-3 px-4">Created Date</th>
                    <th className="py-3 px-4">Created By</th>
                    <th className="py-3 px-4 text-center">Students</th>
                    <th className="py-3 px-4">Batch Status</th>
                    <th className="py-3 px-4">Next Step</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayedBatches.map((batch: DocumentBatch) => {
                    const nextStep = getBatchNextStep(batch);
                    const primaryGroup = batch.dispatchGroups?.[0];
                    return (
                      <tr key={batch.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <Link
                            href={`/document-tracking/${batch.id}`}
                            className="font-semibold text-slate-900 hover:text-rose-600 hover:underline block"
                          >
                            {batch.batchName}
                          </Link>
                          {primaryGroup?.courierPerson && (
                            <span className="text-[11px] text-slate-500">
                              Courier Person: {primaryGroup.courierPerson}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">{batch.sendingBranch}</td>
                        <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                          {formatDate(batch.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">{batch.createdByLabel}</td>
                        <td className="py-3.5 px-4 text-center font-mono font-semibold text-slate-800">
                          {batch.totalStudents}
                        </td>
                        <td className="py-3.5 px-4">
                          <CourierStatusBadge
                            status={(batch.batchStatus || 'DRAFT') as CourierStatus}
                          />
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-xs font-medium text-slate-700">
                            {nextStep}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Link
                              href={`/document-tracking/${batch.id}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold transition-colors"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Open
                            </Link>
                            {canDeleteBatch && (
                              <button
                                type="button"
                                onClick={() => setBatchToDelete(batch)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 bg-white hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 text-slate-500 font-medium transition-colors cursor-pointer"
                                title={`Delete ${batch.batchName}`}
                                aria-label={`Delete ${batch.batchName}`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        isOpen={!!batchToDelete}
        onClose={() => setBatchToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Document Batch"
        message={
          batchToDelete
            ? `Are you sure you want to delete batch "${batchToDelete.batchName}"? This will remove all student selections and dispatch entries in this batch.`
            : ''
        }
        confirmText="Delete Batch"
        variant="danger"
        isLoading={deleteBatchMutation.isPending}
      />
    </div>
  );
}
