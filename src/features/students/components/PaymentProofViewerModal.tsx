'use client';

import React, { useEffect, useState } from 'react';
import { Download, Loader2, X } from 'lucide-react';
import { systemApi } from '@/features/system/api/system.api';

interface PaymentProofViewerModalProps {
  proofKey: string | null;
  title?: string;
  onClose: () => void;
}

export function PaymentProofViewerModal({
  proofKey,
  title = 'Payment Proof',
  onClose,
}: PaymentProofViewerModalProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!proofKey) {
      setBlobUrl(null);
      setError(null);
      return;
    }

    let cancelled = false;
    let createdUrl: string | null = null;
    setLoading(true);
    setError(null);

    systemApi
      .fetchPaymentProofBlobUrl(proofKey)
      .then(({ url }) => {
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setBlobUrl(url);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'Unable to load payment proof image.';
        setError(msg);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [proofKey]);

  if (!proofKey) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-xl border border-[#E2E8F0] bg-white shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-[#0F172A] truncate">{title}</h3>
            <p className="text-[11px] text-[#64748B]">Uploaded Payment Proof</p>
          </div>
          <div className="flex items-center gap-2">
            {blobUrl && (
              <a
                href={blobUrl}
                download="payment-proof"
                className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#0F172A] hover:bg-gray-50"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-gray-100 hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex min-h-[280px] max-h-[75vh] items-center justify-center overflow-auto bg-[#F1F5F9] p-4">
          {loading ? (
            <div className="flex flex-col items-center gap-2 text-xs text-[#64748B]">
              <Loader2 className="h-6 w-6 animate-spin text-[#0066CC]" />
              Loading payment proof...
            </div>
          ) : error ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          ) : blobUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={blobUrl}
              alt={title}
              className="max-h-[68vh] w-auto rounded-lg border border-[#E2E8F0] bg-white shadow-sm object-contain"
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
