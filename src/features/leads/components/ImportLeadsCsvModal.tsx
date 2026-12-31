'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Info,
  RefreshCw,
  Upload,
  XCircle,
} from 'lucide-react';
import { Alert } from '@/components/common/Alert';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { getErrorMessage } from '@/lib/api/errors';
import { cn } from '@/lib/utils';
import {
  useConfirmLeadCsvImport,
  usePreviewLeadCsvImport,
} from '../hooks/useLeads';
import {
  ImportPreviewRowStatus,
  LeadCsvImportConfirmResult,
  LeadCsvImportPreviewResult,
  Sector,
} from '../types/lead.types';

export interface ImportLeadsCsvModalProps {
  isOpen: boolean;
  onClose: () => void;
  sector?: Sector;
}

type PreviewTab = 'ALL' | ImportPreviewRowStatus;

export function ImportLeadsCsvModal({ isOpen, onClose, sector }: ImportLeadsCsvModalProps) {
  const toast = useToast();
  const { activeSector } = useAuth();
  const targetSector: Sector = sector ?? activeSector ?? 'EDUCATION';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<LeadCsvImportPreviewResult | null>(null);
  const [confirmResult, setConfirmResult] = useState<LeadCsvImportConfirmResult | null>(null);
  const [activeTab, setActiveTab] = useState<PreviewTab>('ALL');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const previewMutation = usePreviewLeadCsvImport();
  const confirmMutation = useConfirmLeadCsvImport();

  const resetModalState = () => {
    setSelectedFile(null);
    setPreviewData(null);
    setConfirmResult(null);
    setActiveTab('ALL');
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClose = () => {
    if (previewMutation.isPending || confirmMutation.isPending) return;
    resetModalState();
    onClose();
  };

  const formatImportError = (err: unknown): string => {
    const status = (err as { response?: { status?: number } })?.response?.status;
    if (status === 404) {
      return 'CSV import endpoint (/api/leads/import/preview) returned 404 Not Found. Please restart the backend server so the new routes are loaded.';
    }
    return getErrorMessage(err);
  };

  const processSelectedFile = async (file: File) => {
    setErrorMsg(null);
    setConfirmResult(null);
    setPreviewData(null);

    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith('.xlsx') || lowerName.endsWith('.xls')) {
      setErrorMsg('Excel (.xlsx / .xls) files are not supported. Please download or save your sheet as a .csv file.');
      return;
    }

    if (!lowerName.endsWith('.csv') && file.type && !file.type.includes('csv') && file.type !== 'text/plain') {
      setErrorMsg('Please upload a valid .csv file exported from Amigos CRM or Google Sheets.');
      return;
    }

    setSelectedFile(file);
    try {
      const result = await previewMutation.mutateAsync({ file, sector: targetSector });
      setPreviewData(result);
      setActiveTab('ALL');
    } catch (err) {
      setErrorMsg(formatImportError(err));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (previewMutation.isPending || confirmMutation.isPending) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void processSelectedFile(file);
    }
  };

  const handleConfirmImport = async () => {
    if (!selectedFile) return;
    setErrorMsg(null);
    try {
      const result = await confirmMutation.mutateAsync({
        file: selectedFile,
        sector: targetSector,
      });
      setConfirmResult(result);
      toast.success(
        `Import finished: ${result.createdCount} created, ${result.updatedCount} updated`,
      );
    } catch (err) {
      const msg = formatImportError(err);
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  const filteredPreviewRows = useMemo(() => {
    if (!previewData) return [];
    if (activeTab === 'ALL') return previewData.rows;
    return previewData.rows.filter((row) => row.status === activeTab);
  }, [previewData, activeTab]);

  const actionableCount = previewData
    ? previewData.summary.newLeads + previewData.summary.existingLeadsToUpdate
    : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Import Leads from CSV"
      description="Upload a CSV exported from Amigos CRM or edited in Google Sheets. Existing Lead IDs will update in place; empty cells preserve existing data."
      size="2xl"
    >
      <div className="space-y-4">
        {errorMsg && (
          <Alert variant="error" title="CSV Import Error">
            {errorMsg}
          </Alert>
        )}

        {/* Step 1: File Picker (shown initially or when switching file) */}
        {!confirmResult && (
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-5 text-center hover:border-rose-300 transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex flex-col items-center gap-2">
              <div className="h-10 w-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                <Upload className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {selectedFile ? selectedFile.name : 'Choose a CSV file or drag and drop here'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  CSV only (.csv, UTF-8 / Google Sheets compatible, max 10 MB)
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                isLoading={previewMutation.isPending}
                disabled={confirmMutation.isPending}
              >
                <FileSpreadsheet className="h-4 w-4 mr-1.5 text-slate-600" />
                {selectedFile ? 'Choose Another CSV' : 'Select CSV File'}
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Preview Before Saving */}
        {previewData && !confirmResult && (
          <div className="space-y-4">
            {/* Summary Boxes */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <p className="text-[11px] font-medium text-slate-500">Total Rows</p>
                <p className="text-lg font-bold text-slate-900">{previewData.summary.totalRows}</p>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3">
                <p className="text-[11px] font-medium text-emerald-700">New Leads</p>
                <p className="text-lg font-bold text-emerald-800">{previewData.summary.newLeads}</p>
              </div>
              <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3">
                <p className="text-[11px] font-medium text-blue-700">Existing to Update</p>
                <p className="text-lg font-bold text-blue-800">
                  {previewData.summary.existingLeadsToUpdate}
                </p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50/50 p-3">
                <p className="text-[11px] font-medium text-amber-700">Duplicate Records</p>
                <p className="text-lg font-bold text-amber-800">
                  {previewData.summary.duplicateRecords}
                </p>
              </div>
              <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-3">
                <p className="text-[11px] font-medium text-rose-700">Invalid Rows</p>
                <p className="text-lg font-bold text-rose-800">{previewData.summary.invalidRows}</p>
              </div>
            </div>

            {/* Header Warnings */}
            {(previewData.headerWarnings.missingColumns.length > 0 ||
              previewData.headerWarnings.unexpectedColumns.length > 0) && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  <Info className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Column Header Notice</span>
                </div>
                {previewData.headerWarnings.missingColumns.length > 0 && (
                  <p className="text-[11px]">
                    Missing A–AL columns (existing values will be kept for updates):{' '}
                    <span className="font-medium">
                      {previewData.headerWarnings.missingColumns.slice(0, 8).join(', ')}
                      {previewData.headerWarnings.missingColumns.length > 8
                        ? ` (+${previewData.headerWarnings.missingColumns.length - 8} more)`
                        : ''}
                    </span>
                  </p>
                )}
                {previewData.headerWarnings.unexpectedColumns.length > 0 && (
                  <p className="text-[11px]">
                    Ignored unexpected columns:{' '}
                    <span className="font-medium">
                      {previewData.headerWarnings.unexpectedColumns.join(', ')}
                    </span>
                  </p>
                )}
              </div>
            )}

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 flex-wrap border-b border-slate-200 pb-2">
              {(
                [
                  { id: 'ALL', label: `All (${previewData.summary.totalRows})` },
                  { id: 'NEW', label: `New (${previewData.summary.newLeads})` },
                  { id: 'UPDATE', label: `Update (${previewData.summary.existingLeadsToUpdate})` },
                  {
                    id: 'DUPLICATE',
                    label: `Duplicates (${previewData.summary.duplicateRecords})`,
                  },
                  { id: 'INVALID', label: `Invalid (${previewData.summary.invalidRows})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
                    activeTab === tab.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900',
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Preview Table */}
            <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <tr>
                    <th className="py-2 px-2.5">Row</th>
                    <th className="py-2 px-2.5">Lead ID</th>
                    <th className="py-2 px-2.5">Student &amp; Phone</th>
                    <th className="py-2 px-2.5">Action</th>
                    <th className="py-2 px-2.5">Details / Review Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredPreviewRows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400">
                        No rows in this category.
                      </td>
                    </tr>
                  ) : (
                    filteredPreviewRows.slice(0, 200).map((row) => (
                      <tr key={row.rowNumber} className="hover:bg-slate-50/70">
                        <td className="py-2 px-2.5 font-semibold text-slate-500 whitespace-nowrap">
                          {row.rowNumber}
                        </td>
                        <td className="py-2 px-2.5 whitespace-nowrap font-medium text-slate-700">
                          {row.existingLeadLabel || row.leadIdInput || 'Auto'}
                        </td>
                        <td className="py-2 px-2.5">
                          <div className="font-semibold text-slate-900">
                            {row.studentName || '—'}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {row.phoneNumber || '—'}
                            {row.branch ? ` • ${row.branch}` : ''}
                          </div>
                        </td>
                        <td className="py-2 px-2.5 whitespace-nowrap">
                          {row.status === 'NEW' && (
                            <Badge variant="success" size="sm">
                              New Lead
                            </Badge>
                          )}
                          {row.status === 'UPDATE' && (
                            <Badge variant="info" size="sm">
                              Update
                            </Badge>
                          )}
                          {row.status === 'DUPLICATE' && (
                            <Badge variant="warning" size="sm">
                              Duplicate (Skip)
                            </Badge>
                          )}
                          {row.status === 'INVALID' && (
                            <Badge variant="danger" size="sm">
                              Invalid (Skip)
                            </Badge>
                          )}
                        </td>
                        <td className="py-2 px-2.5 text-[11px]">
                          {row.status === 'UPDATE' && (
                            <span className="text-slate-600">
                              Updates {row.existingLeadLabel} ({row.existingStudentName})
                              {row.changedFields.length > 0
                                ? ` — ${row.changedFields.slice(0, 4).join(', ')}${
                                    row.changedFields.length > 4
                                      ? ` +${row.changedFields.length - 4}`
                                      : ''
                                  }`
                                : ''}
                            </span>
                          )}
                          {row.status === 'NEW' && (
                            <span className="text-emerald-700">
                              Creates new lead with auto-generated Lead ID
                            </span>
                          )}
                          {(row.status === 'DUPLICATE' || row.status === 'INVALID') && (
                            <span className="text-rose-700 font-medium">
                              {row.errors.join('; ')}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {filteredPreviewRows.length > 200 && (
              <p className="text-[11px] text-slate-500">
                Showing first 200 rows of {filteredPreviewRows.length} in preview. All valid rows will be imported on confirmation.
              </p>
            )}

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <p className="text-[11px] text-slate-500">
                Duplicate and invalid rows will be skipped automatically.
              </p>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleClose}
                  disabled={confirmMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleConfirmImport}
                  isLoading={confirmMutation.isPending}
                  disabled={actionableCount === 0 || previewMutation.isPending}
                >
                  Confirm &amp; Import ({actionableCount})
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Import Results Summary */}
        {confirmResult && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 flex items-center gap-2.5 text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              <div className="text-xs">
                <p className="font-semibold">CSV Import Completed</p>
                <p className="text-emerald-800">
                  Processed {confirmResult.totalRows} rows from {confirmResult.fileName} (Import ID{' '}
                  {confirmResult.importLogId})
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-lg border border-emerald-200 bg-white p-3">
                <p className="text-[11px] font-medium text-emerald-700">Successfully Created</p>
                <p className="text-xl font-bold text-emerald-800">{confirmResult.createdCount}</p>
              </div>
              <div className="rounded-lg border border-blue-200 bg-white p-3">
                <p className="text-[11px] font-medium text-blue-700">Successfully Updated</p>
                <p className="text-xl font-bold text-blue-800">{confirmResult.updatedCount}</p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-white p-3">
                <p className="text-[11px] font-medium text-amber-700">Skipped Duplicates</p>
                <p className="text-xl font-bold text-amber-800">
                  {confirmResult.skippedDuplicates}
                </p>
              </div>
              <div className="rounded-lg border border-rose-200 bg-white p-3">
                <p className="text-[11px] font-medium text-rose-700">Failed Rows</p>
                <p className="text-xl font-bold text-rose-800">{confirmResult.failedCount}</p>
              </div>
            </div>

            {confirmResult.failedRows.length > 0 && (
              <div className="space-y-1.5">
                <h5 className="text-xs font-semibold text-rose-700 flex items-center gap-1.5">
                  <XCircle className="h-4 w-4" />
                  Failed Rows ({confirmResult.failedRows.length})
                </h5>
                <div className="max-h-44 overflow-y-auto rounded-lg border border-rose-200">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="sticky top-0 bg-rose-50 text-[11px] text-rose-800 border-b border-rose-200">
                      <tr>
                        <th className="py-1.5 px-2.5">Row #</th>
                        <th className="py-1.5 px-2.5">Lead ID</th>
                        <th className="py-1.5 px-2.5">Student</th>
                        <th className="py-1.5 px-2.5">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-100 bg-white">
                      {confirmResult.failedRows.map((row) => (
                        <tr key={`${row.rowNumber}-${row.reason}`}>
                          <td className="py-1.5 px-2.5 font-semibold text-rose-700">
                            {row.rowNumber}
                          </td>
                          <td className="py-1.5 px-2.5 text-slate-600">
                            {row.leadIdInput || '—'}
                          </td>
                          <td className="py-1.5 px-2.5 text-slate-900 font-medium">
                            {row.studentName || '—'}
                          </td>
                          <td className="py-1.5 px-2.5 text-rose-700">{row.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {confirmResult.skippedDuplicateRows.length > 0 && (
              <div className="space-y-1.5">
                <h5 className="text-xs font-semibold text-amber-800 flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4" />
                  Skipped Duplicate Rows ({confirmResult.skippedDuplicateRows.length})
                </h5>
                <div className="max-h-40 overflow-y-auto rounded-lg border border-amber-200">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="sticky top-0 bg-amber-50 text-[11px] text-amber-800 border-b border-amber-200">
                      <tr>
                        <th className="py-1.5 px-2.5">Row #</th>
                        <th className="py-1.5 px-2.5">Student &amp; Phone</th>
                        <th className="py-1.5 px-2.5">Reason / Existing Match</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-amber-100 bg-white">
                      {confirmResult.skippedDuplicateRows.map((row) => (
                        <tr key={`${row.rowNumber}-${row.phoneNumber}`}>
                          <td className="py-1.5 px-2.5 font-semibold text-amber-700">
                            {row.rowNumber}
                          </td>
                          <td className="py-1.5 px-2.5 text-slate-900">
                            {row.studentName || '—'} ({row.phoneNumber || '—'})
                          </td>
                          <td className="py-1.5 px-2.5 text-amber-900">{row.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Button type="button" variant="outline" size="sm" onClick={resetModalState}>
                <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                Import Another CSV
              </Button>
              <Button type="button" variant="primary" size="sm" onClick={handleClose}>
                Done
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
