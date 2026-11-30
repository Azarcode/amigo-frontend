'use client';

import React, { useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Download,
  FileCheck,
  FileText,
  Image as ImageIcon,
  Lock,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/components/common/Toast';
import {
  usePublicRemoveDocument,
  usePublicUploadDocument,
  usePublicUploadPortal,
} from '@/features/documents/hooks/useDocuments';
import { PublicRequirementItem } from '@/features/documents/types/document.types';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';

export default function StudentPublicUploadPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;
  const toast = useToast();

  const { data: portal, isLoading, isError, error, refetch } = usePublicUploadPortal(token);
  const uploadMutation = usePublicUploadDocument();
  const removeMutation = usePublicRemoveDocument();

  // Active uploading requirement ID
  const [activeUploadingConfigId, setActiveUploadingConfigId] = useState<string | null>(null);
  const [docToRemove, setDocToRemove] = useState<{ id: string; name: string } | null>(null);

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleTriggerFileSelect = (configId: string) => {
    const input = fileInputRefs.current[configId];
    if (input) {
      input.click();
    }
  };

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    configId: string,
    docName: string,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (max 25MB)
    if (file.size > 25 * 1024 * 1024) {
      toast.error('File size exceeds the 25MB limit. Please choose a smaller file.');
      return;
    }

    setActiveUploadingConfigId(configId);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('configId', configId);
      formData.append('title', docName);

      await uploadMutation.mutateAsync({ token, formData });
      toast.success(`"${docName}" uploaded successfully!`);
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActiveUploadingConfigId(null);
      // Reset input
      if (e.target) {
        e.target.value = '';
      }
    }
  };

  const handleRemove = (documentId: string, docName: string) => {
    setDocToRemove({ id: documentId, name: docName });
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <LoadingSpinner size="lg" message="Validating secure document portal access..." />
      </div>
    );
  }

  if (isError || !portal?.valid) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white p-6 sm:p-8 rounded-3xl border border-rose-200 shadow-xl text-center space-y-4">
          <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto border border-rose-200">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              Upload Link Inactive or Expired
            </h2>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              {getErrorMessage(error) ||
                'This document submission link is no longer active, has expired, or has been revoked by administration.'}
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-2xl text-[11px] text-slate-500 border border-slate-200">
            Please contact your Amigos Education counsellor or admission coordinator to request an updated upload link.
          </div>
        </div>
      </div>
    );
  }

  const mandatoryRequirements = portal.requirements.filter((r) => r.requirementType === 'REQUIRED');
  const optionalRequirements = portal.requirements.filter((r) => r.requirementType === 'OPTIONAL');

  return (
    <div className="min-h-screen bg-slate-100/70 pb-16 font-sans">
      {/* Brand Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 shadow-2xs">
        <div className="max-w-3xl mx-auto px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {portal.showLogo !== false && (
              <div className="h-9 max-w-[130px] flex items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/amigoslogo.png"
                  alt="Amigos Logo"
                  className="h-full w-auto object-contain"
                />
              </div>
            )}
            <div className={portal.showLogo !== false ? 'border-l border-slate-200 pl-3' : ''}>
              <span className="text-xs font-bold text-slate-800 block">
                Student Document Portal
              </span>
              <span className="text-[10px] text-slate-400">
                Encrypted Admission Dossier
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
            <Lock className="h-3 w-3" />
            <span className="hidden xs:inline">Secure Link Active</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-6">
        {/* Welcome & Progress Card */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-md space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">
                Welcome to your Admission Dossier
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-0.5">
                {portal.studentName}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">{portal.course}</span>
                <span>•</span>
                <span>{portal.branch}</span>
                {portal.academicYear && (
                  <>
                    <span>•</span>
                    <span>Year: {portal.academicYear}</span>
                  </>
                )}
              </div>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">
                Portal Expiry
              </span>
              <span className="text-xs font-bold text-slate-700 font-mono">
                {formatDate(portal.expiresAt)}
              </span>
            </div>
          </div>

          {/* Progress Bar Card */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-800">
                Mandatory Documents: {portal.summary.uploadedRequired} of {portal.summary.totalRequired} Uploaded
              </span>
              <span className="font-mono text-rose-600 font-black">
                {portal.summary.progressPercent}%
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-slate-200 overflow-hidden flex">
              <div
                style={{ width: `${portal.summary.progressPercent}%` }}
                className={`h-full transition-all duration-500 ${
                  portal.summary.progressPercent === 100 ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
            </div>

            <p className="text-[11px] text-slate-500">
              {portal.summary.isComplete ? (
                <strong className="text-emerald-700 font-bold flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  All mandatory requirements submitted! Awaiting staff verification.
                </strong>
              ) : (
                'Please upload the missing mandatory certificates and proofs listed below to proceed with your college admission.'
              )}
            </p>
          </div>
        </div>

        {/* SECTION 1: MANDATORY REQUIREMENTS */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-100 text-rose-700 text-xs font-black">
                !
              </span>
              Mandatory Admission Requirements ({mandatoryRequirements.length})
            </h2>
          </div>

          <div className="space-y-3">
            {mandatoryRequirements.map((req) => (
              <RequirementCard
                key={req.id}
                item={req}
                isUploading={activeUploadingConfigId === req.id}
                onUploadClick={() => handleTriggerFileSelect(req.id)}
                onRemove={(docId) => handleRemove(docId, req.name)}
                fileInputRef={(el) => {
                  fileInputRefs.current[req.id] = el;
                }}
                onFileSelected={(e) => handleFileChange(e, req.id, req.name)}
                formatFileSize={formatFileSize}
              />
            ))}
          </div>
        </div>

        {/* SECTION 2: OPTIONAL REQUIREMENTS */}
        {optionalRequirements.length > 0 && (
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h2 className="text-sm font-bold text-slate-700">
              Optional Supporting Documents ({optionalRequirements.length})
            </h2>

            <div className="space-y-3">
              {optionalRequirements.map((req) => (
                <RequirementCard
                  key={req.id}
                  item={req}
                  isUploading={activeUploadingConfigId === req.id}
                  onUploadClick={() => handleTriggerFileSelect(req.id)}
                  onRemove={(docId) => handleRemove(docId, req.name)}
                  fileInputRef={(el) => {
                    fileInputRefs.current[req.id] = el;
                  }}
                  onFileSelected={(e) => handleFileChange(e, req.id, req.name)}
                  formatFileSize={formatFileSize}
                />
              ))}
            </div>
          </div>
        )}

        {/* Footer Security Notice */}
        <div className="p-4 bg-white rounded-2xl border border-slate-200 text-center space-y-1">
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-700">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Encrypted & Verified Student Document Portal</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Uploaded files are stored privately. Access is restricted to authorized admission verification staff.
          </p>
        </div>
      </main>

      {/* Remove Document Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!docToRemove}
        onClose={() => setDocToRemove(null)}
        onConfirm={async () => {
          if (!docToRemove) return;
          try {
            await removeMutation.mutateAsync({ token, documentId: docToRemove.id });
            toast.success(`"${docToRemove.name}" removed successfully`);
            setDocToRemove(null);
            refetch();
          } catch (err) {
            toast.error(getErrorMessage(err));
          }
        }}
        title="Remove Uploaded Document"
        message={
          docToRemove ? (
            <span>
              Are you sure you want to remove your uploaded file for{' '}
              <strong className="text-slate-900">{docToRemove.name}</strong>?
            </span>
          ) : null
        }
        confirmText="Remove File"
        variant="danger"
        isLoading={removeMutation.isPending}
      />
    </div>
  );
}

interface RequirementCardProps {
  item: PublicRequirementItem;
  isUploading: boolean;
  onUploadClick: () => void;
  onRemove: (documentId: string) => void;
  fileInputRef: (el: HTMLInputElement | null) => void;
  onFileSelected: (e: React.ChangeEvent<HTMLInputElement>) => void;
  formatFileSize: (bytes?: number) => string;
}

function RequirementCard({
  item,
  isUploading,
  onUploadClick,
  onRemove,
  fileInputRef,
  onFileSelected,
  formatFileSize,
}: RequirementCardProps) {
  const isUploaded = item.isUploaded && item.uploadedDoc;
  const status = item.uploadedDoc?.verificationStatus;
  const isVerified = status === 'VERIFIED';
  const isRejected = status === 'REJECTED';
  const isPending = status === 'PENDING';

  return (
    <Card
      className={`border rounded-2xl transition-all duration-200 ${
        isVerified
          ? 'bg-emerald-50/40 border-emerald-300 ring-1 ring-emerald-500/20'
          : isRejected
            ? 'bg-rose-50/50 border-rose-300 ring-1 ring-rose-500/20'
            : isUploaded
              ? 'bg-amber-50/30 border-amber-300'
              : item.requirementType === 'REQUIRED'
                ? 'bg-white border-rose-200/90 shadow-xs'
                : 'bg-white border-slate-200'
      }`}
    >
      <CardContent className="p-4 sm:p-5 space-y-3">
        {/* Hidden File Input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={onFileSelected}
          accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx"
          className="hidden"
        />

        {/* Top Info */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900">{item.name}</h3>
            </div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mt-0.5">
              Category: {item.category}
            </span>
            {item.description && (
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {item.description}
              </p>
            )}
          </div>

          {/* Status Badge */}
          {isVerified ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verified
            </span>
          ) : isRejected ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300 shrink-0">
              <XCircle className="h-3.5 w-3.5" />
              Resubmission Needed
            </span>
          ) : isUploaded ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300 shrink-0">
              <Clock className="h-3.5 w-3.5" />
              Pending Review
            </span>
          ) : item.requirementType === 'REQUIRED' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
              <AlertCircle className="h-3.5 w-3.5" />
              Required
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200 shrink-0">
              Optional
            </span>
          )}
        </div>

        {/* Rejection Note */}
        {isRejected && item.uploadedDoc?.verificationNotes && (
          <div className="p-3 bg-rose-100/70 border border-rose-300 rounded-xl text-xs text-rose-900 space-y-1">
            <span className="font-bold text-[10px] uppercase tracking-wider block text-rose-700">
              Reason for Resubmission:
            </span>
            <p>{item.uploadedDoc.verificationNotes}</p>
          </div>
        )}

        {/* Uploaded File Bar */}
        {isUploaded && item.uploadedDoc ? (
          <div className="p-3 bg-white/90 rounded-xl border border-slate-200/90 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0">
                <FileCheck className="h-4 w-4" />
              </div>
              <div className="truncate">
                <span className="font-semibold text-slate-800 block truncate">
                  {item.uploadedDoc.fileName}
                </span>
                <span className="text-[11px] text-slate-400">
                  {formatFileSize(item.uploadedDoc.fileSize)} • Uploaded {formatDate(item.uploadedDoc.createdAt)}
                </span>
              </div>
            </div>

            {/* If not verified yet, student can remove or replace */}
            {!isVerified && (
              <div className="flex items-center gap-1 shrink-0">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={onUploadClick}
                  disabled={isUploading}
                  className="h-8 text-xs font-semibold text-slate-700"
                >
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Replace
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => onRemove(item.uploadedDoc!.id)}
                  disabled={isUploading}
                  className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  title="Remove Document"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        ) : (
          /* Upload Action Button / Dropzone */
          <div className="pt-1">
            <Button
              type="button"
              onClick={onUploadClick}
              disabled={isUploading}
              isLoading={isUploading}
              className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs ${
                item.requirementType === 'REQUIRED'
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-slate-800 hover:bg-slate-900 text-white'
              }`}
            >
              <Camera className="h-4 w-4" />
              <span>Tap to Upload / Take Photo</span>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
