import { apiClient } from '@/lib/api/client';
import type { NeonUsageResponse } from '../types/neon-usage.types';

export interface PaymentProofUploadResult {
  key: string;
  mimeType: string;
  size: number;
  fileName: string;
}

export const systemApi = {
  async getNeonUsage(): Promise<NeonUsageResponse> {
    const response = await apiClient.get<NeonUsageResponse>('/system/neon-usage');
    return response.data;
  },

  async uploadPaymentProof(
    file: File,
    studentId: string,
    onProgress?: (percent: number) => void,
  ): Promise<PaymentProofUploadResult> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('studentId', studentId);

    const response = await apiClient.post<PaymentProofUploadResult>(
      '/system/payment-proofs/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (onProgress && progressEvent.total) {
            const pct = Math.min(100, Math.round((progressEvent.loaded * 100) / progressEvent.total));
            onProgress(pct);
          }
        },
      },
    );
    return response.data;
  },

  async fetchPaymentProofBlobUrl(key: string): Promise<{ url: string; contentType: string }> {
    const response = await apiClient.get<Blob>('/system/payment-proofs/view', {
      params: { key },
      responseType: 'blob',
    });
    const contentType =
      (response.headers?.['content-type'] as string | undefined) ||
      response.data?.type ||
      'image/jpeg';
    const url = URL.createObjectURL(response.data);
    return { url, contentType };
  },
};
