'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck,
  FileText,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';
import { useVerifyDocument } from '../hooks/useDocuments';
import { DocumentVerificationStatus } from '../types/document.types';

interface DocumentVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
  studentName: string;
  document: {
    id: string;
    title: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    verificationStatus: DocumentVerificationStatus | string;
    verificationNotes?: string | null;
    createdAt?: string;
    downloadUrl?: string;
  } | null;
}

export function DocumentVerificationModal({
  isOpen,
  onClose,
  studentId,
  studentName,
  document,
}: DocumentVerificationModalProps) {
  const toast = useToast();
  const verifyMutation = useVerifyDocument();
  const [rejectionNotes, setRejectionNotes] = useState('');
  const [isRejecting, setIsRejecting] = useState(false);

  if (!document) return null;

  const handleAction = async (status: DocumentVerificationStatus) => {
    if (status === 'REJECTED' && !rejectionNotes.trim()) {
      toast.error('Please enter a rejection reason or resubmission instructions');
      return;
    }

    try {
      await verifyMutation.mutateAsync({
        studentId,
        documentId: document.id,
        status,
        notes: status === 'REJECTED' ? rejectionNotes.trim() : undefined,
      });

      const label =
        status === 'VERIFIED'
          ? 'verified & approved'
          : status === 'REJECTED'
            ? 'rejected with feedback'
            : 'reset to pending review';

      toast.success(`Document "${document.title}" ${label}`);
      setIsRejecting(false);
      setRejectionNotes('');
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Document Verification Review"
      size="md"
    >
      <div className="space-y-4">
        {/* Document Header Card */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-white border border-slate-200 text-indigo-600 shadow-2xs">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">{document.title}</h4>
                <p className="text-[11px] font-mono text-slate-500">{document.fileName}</p>
              </div>
            </div>

            {document.verificationStatus === 'VERIFIED' ? (
              <Badge variant="success" size="sm">
                Verified
              </Badge>
            ) : document.verificationStatus === 'REJECTED' ? (
              <Badge variant="danger" size="sm">
                Rejected
              </Badge>
            ) : (
              <Badge variant="warning" size="sm">
                Pending Review
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/80 text-[11px] text-slate-500">
            <div>
              Student: <strong className="text-slate-800 font-semibold">{studentName}</strong>
            </div>
            <div>
              Size: <strong className="text-slate-800 font-semibold">{formatFileSize(document.fileSize)}</strong>
            </div>
            {document.createdAt && (
              <div>
                Uploaded: <strong className="text-slate-800 font-semibold">{formatDate(document.createdAt)}</strong>
              </div>
            )}
            <div>
              Type: <strong className="text-slate-800 font-semibold">{document.mimeType}</strong>
            </div>
          </div>

          {document.verificationNotes && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
              <span className="font-bold block text-[10px] uppercase tracking-wider text-rose-600 mb-0.5">
                Previous Rejection Notes
              </span>
              {document.verificationNotes}
            </div>
          )}
        </div>

        {/* Rejection Input Box if expanding reject action */}
        {isRejecting && (
          <div className="p-3 bg-rose-50/70 border border-rose-200 rounded-2xl space-y-2">
            <label className="block text-xs font-bold text-rose-950">
              Rejection Reason & Student Instructions <span className="text-rose-600">*</span>
            </label>
            <textarea
              value={rejectionNotes}
              onChange={(e) => setRejectionNotes(e.target.value)}
              rows={3}
              placeholder="e.g. Scanned copy is blurry and marks are unreadable. Please upload a high-resolution color scan of the original certificate."
              className="w-full rounded-xl border border-rose-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-rose-500 focus:outline-hidden"
              autoFocus
            />
            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => setIsRejecting(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="xs"
                variant="danger"
                isLoading={verifyMutation.isPending}
                onClick={() => handleAction('REJECTED')}
              >
                Confirm Rejection
              </Button>
            </div>
          </div>
        )}

        {/* Actions Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
          >
            Close
          </Button>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {!isRejecting && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsRejecting(true)}
                  className="text-rose-600 hover:bg-rose-50 hover:border-rose-300 font-semibold text-xs"
                >
                  <XCircle className="h-3.5 w-3.5 mr-1.5" />
                  Reject / Resubmit
                </Button>

                {document.verificationStatus !== 'PENDING' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleAction('PENDING')}
                    className="text-amber-700 hover:bg-amber-50 hover:border-amber-300 font-semibold text-xs"
                    isLoading={verifyMutation.isPending}
                  >
                    <RotateCcw className="h-3.5 w-3.5 mr-1" />
                    Reset
                  </Button>
                )}

                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleAction('VERIFIED')}
                  isLoading={verifyMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" />
                  Approve & Verify
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
