'use client';

import React from 'react';
import { CheckCircle2, Clock3, FileText, Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import {
  LeadDocumentCopyType,
  LeadDocumentInput,
  LeadDocumentSubmissionStatus,
} from '../types/lead.types';

export interface LeadDocumentsSectionProps {
  documents: LeadDocumentInput[];
  onChange: (nextDocuments: LeadDocumentInput[]) => void;
  validationError?: string;
}

const DOCUMENT_TYPE_OPTIONS: { label: string; value: LeadDocumentCopyType }[] = [
  { label: 'Soft Copy', value: 'SOFT_COPY' },
  { label: 'Hard Copy', value: 'HARD_COPY' },
];

const DOCUMENT_STATUS_OPTIONS: { label: string; value: LeadDocumentSubmissionStatus }[] = [
  { label: 'Submitted', value: 'SUBMITTED' },
  { label: 'Pending', value: 'PENDING' },
];

export function LeadDocumentsSection({
  documents,
  onChange,
  validationError,
}: LeadDocumentsSectionProps) {
  const submittedCount = documents.filter((d) => d.status === 'SUBMITTED').length;
  const pendingCount = documents.filter((d) => d.status === 'PENDING').length;

  const handleAddDocument = () => {
    onChange([
      ...documents,
      {
        documentName: '',
        documentType: 'SOFT_COPY',
        status: 'PENDING',
      },
    ]);
  };

  const handleUpdateDocument = <K extends keyof LeadDocumentInput>(
    index: number,
    key: K,
    value: LeadDocumentInput[K],
  ) => {
    onChange(
      documents.map((item, idx) => (idx === index ? { ...item, [key]: value } : item)),
    );
  };

  const handleRemoveDocument = (index: number) => {
    onChange(documents.filter((_, idx) => idx !== index));
  };

  return (
    <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-card space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2.5 border-b border-slate-100">
        <div className="flex items-center gap-2 flex-wrap">
          <FileText className="h-4 w-4 text-rose-600" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
            Documents
          </h4>
          {documents.length > 0 && (
            <div className="flex items-center gap-1.5 ml-1">
              <Badge variant="success" size="sm">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                {submittedCount} Submitted
              </Badge>
              <Badge variant="warning" size="sm">
                <Clock3 className="h-3 w-3 mr-1" />
                {pendingCount} Pending
              </Badge>
            </div>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddDocument}
          className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300"
        >
          <Plus className="h-3.5 w-3.5 mr-1.5" />
          Add Document
        </Button>
      </div>

      {validationError && (
        <p className="text-xs font-medium text-rose-600">{validationError}</p>
      )}

      {documents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center">
          <p className="text-xs text-slate-500">
            No documents added yet. Click <span className="font-semibold text-slate-700">Add Document</span> to record Soft Copy / Hard Copy submission status.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {documents.map((doc, index) => (
            <div
              key={index}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-3 rounded-xl border border-slate-200/80 bg-slate-50/50"
            >
              <div className="sm:col-span-5">
                <Input
                  label="Document Name *"
                  placeholder="e.g. Passport, Aadhaar Card, 10th Certificate"
                  value={doc.documentName}
                  onChange={(e) =>
                    handleUpdateDocument(index, 'documentName', e.target.value)
                  }
                />
              </div>

              <div className="sm:col-span-3">
                <Select
                  label="Document Type"
                  options={DOCUMENT_TYPE_OPTIONS}
                  value={doc.documentType}
                  onChange={(e) =>
                    handleUpdateDocument(
                      index,
                      'documentType',
                      e.target.value as LeadDocumentCopyType,
                    )
                  }
                />
              </div>

              <div className="sm:col-span-3">
                <Select
                  label="Submission Status"
                  options={DOCUMENT_STATUS_OPTIONS}
                  value={doc.status}
                  onChange={(e) =>
                    handleUpdateDocument(
                      index,
                      'status',
                      e.target.value as LeadDocumentSubmissionStatus,
                    )
                  }
                />
              </div>

              <div className="sm:col-span-1 flex items-center justify-end gap-2 pb-1">
                <Badge
                  variant={doc.status === 'SUBMITTED' ? 'success' : 'warning'}
                  size="sm"
                  className="sm:hidden"
                >
                  {doc.status === 'SUBMITTED' ? 'Submitted' : 'Pending'}
                </Badge>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveDocument(index)}
                  title="Remove document"
                  className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 px-2"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
