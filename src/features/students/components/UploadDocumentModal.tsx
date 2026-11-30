'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { FileUp, UploadCloud, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { studentsApi } from '../api/students.api';
import { useConfirmDocumentUpload, useDirectUploadDocument } from '../hooks/useStudents';
import { DocumentType } from '../types/student.types';

const documentSchema = z.object({
  documentType: z.enum([
    'SSLC_CERTIFICATE',
    'PLUS_TWO_CERTIFICATE',
    'DEGREE_CERTIFICATE',
    'TRANSFER_CERTIFICATE',
    'ID_PROOF',
    'PASSPORT_PHOTO',
    'ADMISSION_RECEIPT',
    'OTHER',
  ]),
  title: z.string().min(1, 'Document title is required'),
});

type DocumentFormData = z.infer<typeof documentSchema>;

export interface UploadDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: string;
}

const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  SSLC_CERTIFICATE: 'SSLC / 10th Certificate',
  PLUS_TWO_CERTIFICATE: 'Plus Two / 12th Certificate',
  DEGREE_CERTIFICATE: 'Degree / Graduation Certificate',
  TRANSFER_CERTIFICATE: 'Transfer Certificate (TC)',
  ID_PROOF: 'Government ID Proof (Aadhaar / Passport / Voter ID)',
  PASSPORT_PHOTO: 'Passport Size Photograph',
  ADMISSION_RECEIPT: 'Admission / Fee Payment Receipt',
  OTHER: 'Other Document',
};

export function UploadDocumentModal({
  isOpen,
  onClose,
  studentId,
}: UploadDocumentModalProps) {
  const toast = useToast();
  const confirmUploadMutation = useConfirmDocumentUpload();
  const directUploadMutation = useDirectUploadDocument();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DocumentFormData>({
    resolver: zodResolver(documentSchema),
    defaultValues: {
      documentType: 'SSLC_CERTIFICATE',
      title: 'SSLC / 10th Certificate',
    },
  });

  const handleDocumentTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const docType = e.target.value as DocumentType;
    setValue('documentType', docType);
    setValue('title', DOCUMENT_TYPE_LABELS[docType] || 'Document');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      toast.error('File size must be less than 25MB');
      return;
    }

    setSelectedFile(file);
  };

  const onSubmit = async (data: DocumentFormData) => {
    if (!selectedFile) {
      toast.error('Please select a file to upload');
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    try {
      // Step 1: Attempt presigned R2 upload
      try {
        setUploadProgress(30);
        const presigned = await studentsApi.getDocumentPresignedUploadUrl(studentId, {
          documentType: data.documentType as DocumentType,
          title: data.title,
          fileName: selectedFile.name,
          contentType: selectedFile.type || 'application/octet-stream',
          fileSize: selectedFile.size,
        });

        setUploadProgress(60);
        const uploadRes = await fetch(presigned.uploadUrl, {
          method: 'PUT',
          body: selectedFile,
          headers: {
            'Content-Type': selectedFile.type || 'application/octet-stream',
          },
        });

        if (!uploadRes.ok) {
          throw new Error(`R2 direct upload responded with ${uploadRes.status}`);
        }

        setUploadProgress(90);
        await confirmUploadMutation.mutateAsync({
          studentId,
          dto: {
            documentType: data.documentType as DocumentType,
            title: data.title,
            fileKey: presigned.key,
            fileName: selectedFile.name,
            fileSize: selectedFile.size,
            mimeType: selectedFile.type || 'application/octet-stream',
          },
        });
      } catch {
        // Fallback to direct backend upload via multipart if browser PUT to R2 fails
        setUploadProgress(50);
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('documentType', data.documentType);
        formData.append('title', data.title);

        await directUploadMutation.mutateAsync({
          studentId,
          formData,
        });
      }

      setUploadProgress(100);
      toast.success('Document uploaded successfully');
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsUploading(false);
      setUploadProgress(null);
    }
  };

  const options = (Object.keys(DOCUMENT_TYPE_LABELS) as DocumentType[]).map((type) => ({
    label: DOCUMENT_TYPE_LABELS[type],
    value: type,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Upload Student Document"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
        <Select
          label="Document Category *"
          options={options}
          error={errors.documentType?.message}
          onChange={handleDocumentTypeChange}
          value={watch('documentType')}
        />

        <Input
          label="Document Title *"
          placeholder="e.g. 10th Marks Card (Original Scan)"
          error={errors.title?.message}
          {...register('title')}
        />

        {/* File Dropzone / Selector */}
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700">Document File *</label>
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center hover:border-indigo-500 transition-colors bg-slate-50/50">
            {selectedFile ? (
              <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-slate-200">
                <div className="flex items-center gap-2 overflow-hidden text-left">
                  <FileUp className="h-4 w-4 text-indigo-600 shrink-0" />
                  <div className="truncate">
                    <span className="text-xs font-semibold text-slate-800 block truncate">
                      {selectedFile.name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • {selectedFile.type || 'Document'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div>
                <UploadCloud className="h-7 w-7 text-slate-400 mx-auto mb-1.5" />
                <label className="cursor-pointer text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                  <span>Browse file to upload</span>
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                    onChange={handleFileChange}
                  />
                </label>
                <p className="text-[10px] text-slate-400 mt-1">
                  Supported formats: PDF, JPEG, PNG, WEBP, DOCX (Max 25MB)
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Progress bar */}
        {uploadProgress !== null && (
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] text-slate-600 font-medium">
              <span>Uploading to secure R2 storage...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isUploading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            isLoading={isUploading}
            disabled={!selectedFile || isUploading}
          >
            <UploadCloud className="h-3.5 w-3.5 mr-1" />
            Upload Document
          </Button>
        </div>
      </form>
    </Modal>
  );
}
