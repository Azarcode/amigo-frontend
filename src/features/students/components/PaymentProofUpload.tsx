'use client';

import React, { useRef, useState } from 'react';
import { Eye, FileImage, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { systemApi } from '@/features/system/api/system.api';
import { PaymentProofViewerModal } from './PaymentProofViewerModal';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_PROOF_BYTES = 5 * 1024 * 1024; // 5 MB

interface PaymentProofUploadProps {
  studentId: string;
  value?: string;
  onChange: (key: string) => void;
  disabled?: boolean;
}

export function PaymentProofUpload({
  studentId,
  value,
  onChange,
  disabled = false,
}: PaymentProofUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedName, setUploadedName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    setError(null);

    if (!ALLOWED_TYPES.has(file.type)) {
      setError('Invalid file format. Only JPG, PNG, or WEBP images are allowed.');
      return;
    }

    if (file.size <= 0 || file.size > MAX_PROOF_BYTES) {
      setError('File size exceeds the 5 MB limit.');
      return;
    }

    setIsUploading(true);
    setProgress(10);
    try {
      const res = await systemApi.uploadPaymentProof(file, studentId, (pct) => {
        setProgress(pct);
      });
      setUploadedName(res.fileName || file.name);
      onChange(res.key);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to upload payment proof. Please try again.';
      setError(msg);
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    setUploadedName(null);
    setError(null);
    setProgress(0);
    onChange('');
  };

  return (
    <div className="space-y-2">
      <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
        Payment Proof Image (Optional)
      </label>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        onChange={handleFileChange}
        disabled={disabled || isUploading || !studentId}
        className="hidden"
      />

      {value ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileImage className="h-4 w-4 text-emerald-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-emerald-900 truncate">
                {uploadedName || 'Payment proof uploaded'}
              </p>
              <p className="text-[10px] text-emerald-700 truncate">
                Stored securely in cloud storage
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-white px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50"
            >
              <Eye className="h-3 w-3" />
              View
            </button>
            <button
              type="button"
              disabled={disabled || isUploading}
              onClick={() => inputRef.current?.click()}
              className="rounded-md border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] font-semibold text-[#475569] hover:bg-gray-50 disabled:opacity-50"
            >
              Replace
            </button>
            <button
              type="button"
              disabled={disabled || isUploading}
              onClick={handleRemove}
              title="Remove proof"
              className="rounded-md p-1 text-red-500 hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || isUploading || !studentId}
          onClick={() => inputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3 py-3 text-xs text-[#475569] hover:border-[#0066CC] hover:bg-blue-50/40 transition-colors disabled:opacity-60"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#0066CC]" />
              <span className="font-semibold text-[#0066CC]">
                Uploading proof ({progress}%)...
              </span>
            </>
          ) : (
            <>
              <UploadCloud className="h-4 w-4 text-[#0066CC]" />
              <span>
                <strong className="text-[#0F172A]">Upload screenshot / receipt</strong> (JPG, PNG, WEBP up to 5 MB)
              </span>
            </>
          )}
        </button>
      )}

      {isUploading && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full bg-[#0066CC] transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {error && (
        <p className="text-xs font-medium text-red-600">{error}</p>
      )}

      <PaymentProofViewerModal
        proofKey={previewOpen && value ? value : null}
        title={uploadedName || 'Uploaded Payment Proof'}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}
