'use client';

import React, { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileCheck,
  FileText,
  Image as ImageIcon,
  Link as LinkIcon,
  Loader2,
  MessageCircle,
  Plus,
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
import { useAuth } from '@/components/providers/AuthProvider';
import { DocumentVerificationModal } from '@/features/documents/components/DocumentVerificationModal';
import { GenerateUploadLinkModal } from '@/features/documents/components/GenerateUploadLinkModal';
import { useDocumentConfigs } from '@/features/documents/hooks/useDocuments';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';
import { studentsApi } from '../api/students.api';
import { STUDENT_QUERY_KEYS, useDeleteDocument } from '../hooks/useStudents';
import { DocumentType, StudentDocument } from '../types/student.types';
import { UploadDocumentModal } from './UploadDocumentModal';
import { DeadlineReminderModal } from '@/features/education/components/DeadlineReminderModal';

export interface DocumentsTabProps {
  studentId: string;
  studentName?: string;
  studentPhone?: string;
  courseSelected?: string | null;
  documents: StudentDocument[];
}

export function DocumentsTab({
  studentId,
  studentName = 'Student',
  studentPhone,
  courseSelected,
  documents,
}: DocumentsTabProps) {
  const toast = useToast();
  const { hasFeature } = useAuth();
  const queryClient = useQueryClient();
  const deleteMutation = useDeleteDocument();

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isDocDeadlineOpen, setIsDocDeadlineOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<StudentDocument | null>(null);
  const [selectedDocToVerify, setSelectedDocToVerify] = useState<StudentDocument | null>(null);
  const [uploadingItemKey, setUploadingItemKey] = useState<string | null>(null);
  const [downloadingDocId, setDownloadingDocId] = useState<string | null>(null);
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const handleTriggerFileSelect = (key: string) => {
    const input = fileInputRefs.current[key];
    if (input) input.click();
  };

  const handleDirectUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    key: string,
    docType: DocumentType,
    title: string,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      toast.error('File size must be less than 25MB');
      return;
    }

    setUploadingItemKey(key);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('documentType', docType || 'OTHER');
      formData.append('title', title || file.name);

      await studentsApi.uploadDocumentDirect(studentId, formData);
      toast.success(`"${title}" uploaded successfully!`);
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(studentId) });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploadingItemKey(null);
      if (e.target) e.target.value = '';
    }
  };

  const handleDownload = async (doc: StudentDocument) => {
    try {
      setDownloadingDocId(doc.id);
      if (doc.downloadUrl) {
        window.open(doc.downloadUrl, '_blank');
        return;
      }
      const res = await studentsApi.getDocumentDownloadUrl(studentId, doc.id);
      if (res?.downloadUrl) {
        window.open(res.downloadUrl, '_blank');
      } else {
        toast.error('Download link could not be generated');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDownloadingDocId(null);
    }
  };

  // Fetch configured document requirements for Education
  const { data: configs = [], isLoading: isLoadingConfigs } = useDocumentConfigs({
    sector: 'EDUCATION',
    course: courseSelected || undefined,
  });

  const handleDeleteConfirm = async () => {
    if (!documentToDelete) return;
    try {
      await deleteMutation.mutateAsync({
        studentId,
        documentId: documentToDelete.id,
      });
      toast.success(`Document "${documentToDelete.title}" deleted successfully`);
      setDocumentToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getFileIcon = (mimeType?: string) => {
    if (mimeType?.startsWith('image/')) {
      return <ImageIcon className="h-5 w-5 text-indigo-600" />;
    }
    return <FileText className="h-5 w-5 text-indigo-600" />;
  };

  // Combine configured checklist items with uploaded student documents
  const checklistItems = configs.map((config) => {
    const uploadedDoc = documents.find(
      (d) =>
        d.documentConfigId === config.id ||
        (d.documentType && config.code && d.documentType === config.code),
    );

    return {
      config,
      doc: uploadedDoc || null,
      isMandatory: config.requirementType === 'REQUIRED',
    };
  });

  // Also include any extra uploaded documents that don't match standard configs
  const extraUploadedDocs = documents.filter(
    (doc) =>
      !checklistItems.some(
        (item) =>
          item.doc?.id === doc.id ||
          (doc.documentType && item.config.code && doc.documentType === item.config.code),
      ),
  );

  // Stats calculation
  const totalMandatory = checklistItems.filter((i) => i.isMandatory).length;
  const verifiedMandatory = checklistItems.filter(
    (i) => i.isMandatory && i.doc?.verificationStatus === 'VERIFIED',
  ).length;
  const uploadedMandatory = checklistItems.filter(
    (i) => i.isMandatory && !!i.doc,
  ).length;
  const missingMandatory = totalMandatory - uploadedMandatory;

  const completionPercent =
    totalMandatory > 0 ? Math.round((uploadedMandatory / totalMandatory) * 100) : 100;

  return (
    <div className="space-y-5">
      {/* Top Banner & Actions */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm text-slate-900">
                Document Checklist & Verification Dossier
              </span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {documents.length} Uploaded
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Configured checklist for {courseSelected || 'general admission'}. Students can upload via secure mobile portal or staff can upload directly.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {hasFeature('notifications') && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsDocDeadlineOpen(true)}
                className="text-xs font-semibold text-rose-700 hover:bg-rose-50 border-rose-200 cursor-pointer"
              >
                <Clock className="h-3.5 w-3.5 mr-1.5" />
                Set Doc Deadline
              </Button>
            )}

            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsLinkModalOpen(true)}
              className="text-xs font-semibold text-indigo-700 hover:bg-indigo-50 border-indigo-200 cursor-pointer"
            >
              <LinkIcon className="h-3.5 w-3.5 mr-1.5" />
              Generate Student Upload Link
            </Button>

            <Button
              size="sm"
              onClick={() => setIsUploadModalOpen(true)}
              className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 mr-1.5" />
              Upload Document
            </Button>
          </div>
        </div>

        {/* Progress Metric Bar */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700">
              Mandatory Checklist Progress: {uploadedMandatory} of {totalMandatory} Uploaded
            </span>
            <span className="font-mono text-slate-800 font-bold">{completionPercent}%</span>
          </div>

          <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden flex">
            <div
              style={{ width: `${completionPercent}%` }}
              className={`h-full transition-all duration-300 ${
                completionPercent === 100
                  ? 'bg-emerald-500'
                  : completionPercent >= 50
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
              }`}
            />
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-500 pt-0.5">
            <span className="flex items-center gap-1 text-emerald-700 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {verifiedMandatory} Verified & Approved
            </span>
            <span className="flex items-center gap-1 text-amber-700 font-medium">
              <Clock className="h-3.5 w-3.5" />
              {uploadedMandatory - verifiedMandatory} Awaiting Verification
            </span>
            {missingMandatory > 0 && (
              <span className="flex items-center gap-1 text-rose-600 font-bold">
                <AlertCircle className="h-3.5 w-3.5" />
                {missingMandatory} Mandatory Missing
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Configured Document Checklist Grid */}
      {isLoadingConfigs ? (
        <div className="py-12 flex justify-center">
          <LoadingSpinner size="md" message="Loading configured document checklist..." />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Configured Admission Checklist ({checklistItems.length})
            </h4>
            <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-500">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Submitted & Verified
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                Pending Review
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-rose-500" />
                Required - Missing
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-slate-300" />
                Optional
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {checklistItems.map(({ config, doc, isMandatory }) => {
              // Determine card visual state:
              // 1. Submitted & Verified -> GREEN
              // 2. Submitted & Pending Review -> ORANGE / AMBER
              // 3. Rejected -> RED
              // 4. Missing Mandatory -> RED
              // 5. Missing Optional -> NEUTRAL / SLATE
              const isVerified = doc?.verificationStatus === 'VERIFIED';
              const isPending = doc?.verificationStatus === 'PENDING';
              const isRejected = doc?.verificationStatus === 'REJECTED';
              const isUploaded = !!doc;

              let cardStyle = 'bg-slate-50/60 border-slate-200'; // neutral default
              let statusBadge = (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                  Optional
                </span>
              );

              if (isVerified) {
                // Submitted - Green
                cardStyle = 'bg-emerald-50/40 border-emerald-300 ring-1 ring-emerald-500/20';
                statusBadge = (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Submitted & Verified
                  </span>
                );
              } else if (isPending) {
                // Pending - Orange
                cardStyle = 'bg-amber-50/40 border-amber-300 ring-1 ring-amber-500/20';
                statusBadge = (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                    <Clock className="h-3 w-3" />
                    Pending Review
                  </span>
                );
              } else if (isRejected) {
                // Rejected - Red
                cardStyle = 'bg-rose-50/60 border-rose-300 ring-1 ring-rose-500/20';
                statusBadge = (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                    <XCircle className="h-3 w-3" />
                    Needs Resubmission
                  </span>
                );
              } else if (isMandatory) {
                // Required but missing - Red
                cardStyle = 'bg-rose-50/20 border-rose-200/90 border-dashed';
                statusBadge = (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                    <AlertCircle className="h-3 w-3" />
                    Required - Missing
                  </span>
                );
              }

              return (
                <Card
                  key={config.id}
                  className={`border transition-all duration-150 flex flex-col justify-between overflow-hidden ${cardStyle}`}
                >
                  <CardContent className="p-3.5 space-y-2.5">
                    {/* Hidden direct file input for instant upload / replacement */}
                    <input
                      type="file"
                      ref={(el) => {
                        fileInputRefs.current[config.id] = el;
                      }}
                      onChange={(e) =>
                        handleDirectUpload(
                          e,
                          config.id,
                          (config.code || 'OTHER') as DocumentType,
                          config.name,
                        )
                      }
                      accept="image/jpeg,image/png,image/webp,application/pdf,.doc,.docx"
                      className="hidden"
                    />

                    {/* Header */}
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="font-bold text-xs text-slate-900 leading-snug">
                          {config.name}
                        </span>
                        {statusBadge}
                      </div>

                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">
                          {config.category || 'General'}
                        </span>
                        {isMandatory && (
                          <span className="text-[10px] font-bold text-rose-600">
                            • Mandatory
                          </span>
                        )}
                      </div>

                      {config.description && (
                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {config.description}
                        </p>
                      )}
                    </div>

                    {/* Uploaded File Details (Clickable to trigger upload/replace immediately without opening a modal) */}
                    {isUploaded && doc && (
                      <div
                        onClick={() => handleTriggerFileSelect(config.id)}
                        title="Click to upload a replacement document"
                        className="p-2.5 bg-white/95 rounded-xl border border-slate-200/90 space-y-1.5 text-xs hover:border-indigo-400 hover:bg-indigo-50/20 cursor-pointer transition-all group"
                      >
                        <div className="flex items-center justify-between gap-2 overflow-hidden">
                          <div className="flex items-center gap-2 overflow-hidden">
                            <div className="p-1 rounded bg-indigo-50 shrink-0">
                              {getFileIcon(doc.mimeType)}
                            </div>
                            <div className="truncate">
                              <span className="font-semibold text-slate-800 block truncate group-hover:text-indigo-700" title={doc.fileName}>
                                {doc.fileName}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {formatFileSize(doc.fileSize)} • {formatDate(doc.createdAt)}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] font-semibold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            Click to replace
                          </span>
                        </div>

                        {doc.verificationNotes && (
                          <div className="p-1.5 bg-rose-50 border border-rose-200 rounded-lg text-[10px] text-rose-800">
                            <strong>Note:</strong> {doc.verificationNotes}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Bar */}
                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                      {isUploaded && doc ? (
                        <>
                          <div className="flex items-center gap-1.5">
                            {/* Upload / Replace Button */}
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => handleTriggerFileSelect(config.id)}
                              disabled={uploadingItemKey === config.id}
                              className="h-7 text-xs font-semibold text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100 border-indigo-200 cursor-pointer"
                              title="Upload and replace this document"
                            >
                              {uploadingItemKey === config.id ? (
                                <>
                                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                  Uploading...
                                </>
                              ) : (
                                <>
                                  <RefreshCw className="h-3 w-3 mr-1" />
                                  Replace
                                </>
                              )}
                            </Button>

                            {/* Immediate Download */}
                            <Button
                              size="xs"
                              variant="ghost"
                              onClick={() => handleDownload(doc)}
                              disabled={downloadingDocId === doc.id}
                              className="h-7 px-2 text-xs font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-100 cursor-pointer"
                              title="Download document immediately"
                            >
                              {downloadingDocId === doc.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <>
                                  <Download className="h-3.5 w-3.5 mr-1 text-slate-500" />
                                  Download
                                </>
                              )}
                            </Button>

                            {/* Verification Review (Optional secondary action) */}
                            <Button
                              size="xs"
                              variant="ghost"
                              onClick={() => setSelectedDocToVerify(doc)}
                              className="h-7 px-2 text-xs text-slate-500 hover:text-slate-800"
                              title="Update verification review status"
                            >
                              <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                            </Button>
                          </div>

                          <Button
                            size="xs"
                            variant="ghost"
                            onClick={() => setDocumentToDelete(doc)}
                            className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            title="Delete Document"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      ) : (
                        <div className="w-full flex items-center justify-between">
                          <span className="text-[11px] text-slate-400 italic">
                            Awaiting submission
                          </span>
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => handleTriggerFileSelect(config.id)}
                            disabled={uploadingItemKey === config.id}
                            className="h-7 text-xs font-semibold text-rose-600 hover:bg-rose-50 border-rose-200 cursor-pointer"
                          >
                            {uploadingItemKey === config.id ? (
                              <>
                                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                Uploading...
                              </>
                            ) : (
                              <>
                                <Upload className="h-3 w-3 mr-1" />
                                Upload Now
                              </>
                            )}
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Additional Uploaded Documents (Not in standard checklist) */}
      {extraUploadedDocs.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-slate-200">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Additional Student Documents ({extraUploadedDocs.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {extraUploadedDocs.map((doc) => (
              <Card key={doc.id} className="border border-slate-200 shadow-2xs bg-white">
                <CardContent className="p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-1.5">
                    <span className="font-bold text-xs text-slate-900 truncate">
                      {doc.title}
                    </span>
                    <Badge variant="default" size="sm">
                      {doc.documentType}
                    </Badge>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 block truncate">
                    {doc.fileName} • {formatFileSize(doc.fileSize)}
                  </span>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => handleDownload(doc)}
                        disabled={downloadingDocId === doc.id}
                        className="h-7 text-xs font-semibold text-slate-700 hover:text-indigo-600 cursor-pointer"
                        title="Download document immediately"
                      >
                        {downloadingDocId === doc.id ? (
                          <Loader2 className="h-3 w-3 animate-spin mr-1" />
                        ) : (
                          <Download className="h-3 w-3 mr-1" />
                        )}
                        Download
                      </Button>
                    </div>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => setDocumentToDelete(doc)}
                      className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 cursor-pointer"
                      title="Delete Document"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Modals */}
      {isUploadModalOpen && (
        <UploadDocumentModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          studentId={studentId}
        />
      )}

      {isLinkModalOpen && (
        <GenerateUploadLinkModal
          isOpen={isLinkModalOpen}
          onClose={() => setIsLinkModalOpen(false)}
          studentId={studentId}
          studentName={studentName}
          studentPhone={studentPhone}
        />
      )}

      {selectedDocToVerify && (
        <DocumentVerificationModal
          isOpen={true}
          onClose={() => setSelectedDocToVerify(null)}
          studentId={studentId}
          studentName={studentName}
          document={{
            ...selectedDocToVerify,
            verificationStatus: selectedDocToVerify.verificationStatus || 'PENDING',
          }}
        />
      )}

      {documentToDelete && (
        <ConfirmDialog
          isOpen={Boolean(documentToDelete)}
          onClose={() => setDocumentToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title="Delete Document"
          message={`Are you sure you want to permanently delete "${documentToDelete.title}"? This action cannot be undone.`}
          confirmText="Delete Document"
          variant="danger"
          isLoading={deleteMutation.isPending}
        />
      )}

      {isDocDeadlineOpen && (
        <DeadlineReminderModal
          isOpen={isDocDeadlineOpen}
          onClose={() => setIsDocDeadlineOpen(false)}
          fixedStudent={{ id: studentId, name: studentName }}
          defaultTaskType="DOCUMENT_SUBMISSION"
          defaultTitle={`Document Submission Due: ${studentName}`}
        />
      )}
    </div>
  );
}
