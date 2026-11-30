import { apiClient } from '@/lib/api/client';
import {
  CreateDocumentConfigInput,
  DocumentConfig,
  DocumentStatusTrackingResponse,
  DocumentUploadLink,
  DocumentVerificationStatus,
  PublicPortalData,
  QueryDocumentConfigsParams,
  UpdateDocumentConfigInput,
} from '../types/document.types';

export const documentsApi = {
  // Document Configurations
  listConfigs: async (params?: QueryDocumentConfigsParams): Promise<DocumentConfig[]> => {
    const res = await apiClient.get<DocumentConfig[]>('/documents/configs', { params });
    return res.data;
  },

  getConfigById: async (id: string): Promise<DocumentConfig> => {
    const res = await apiClient.get<DocumentConfig>(`/documents/configs/${id}`);
    return res.data;
  },

  createConfig: async (data: CreateDocumentConfigInput): Promise<DocumentConfig> => {
    const res = await apiClient.post<DocumentConfig>('/documents/configs', data);
    return res.data;
  },

  updateConfig: async (id: string, data: UpdateDocumentConfigInput): Promise<DocumentConfig> => {
    const res = await apiClient.put<DocumentConfig>(`/documents/configs/${id}`, data);
    return res.data;
  },

  toggleConfig: async (id: string): Promise<DocumentConfig> => {
    const res = await apiClient.patch<DocumentConfig>(`/documents/configs/${id}/toggle`);
    return res.data;
  },

  deleteConfig: async (id: string): Promise<{ success: boolean; message: string }> => {
    const res = await apiClient.delete<{ success: boolean; message: string }>(
      `/documents/configs/${id}`,
    );
    return res.data;
  },

  // Document Upload Links (Shareable student links)
  listStudentLinks: async (studentId: string): Promise<DocumentUploadLink[]> => {
    const res = await apiClient.get<DocumentUploadLink[]>(
      `/students/${studentId}/document-links`,
    );
    return res.data;
  },

  generateStudentLink: async (
    studentId: string,
    data?: { expiryDays?: number; showLogo?: boolean },
  ): Promise<DocumentUploadLink> => {
    const res = await apiClient.post<DocumentUploadLink>(
      `/students/${studentId}/document-links`,
      data || {},
    );
    return res.data;
  },

  revokeStudentLink: async (
    studentId: string,
    linkId: string,
  ): Promise<{ success: boolean }> => {
    const res = await apiClient.delete<{ success: boolean }>(
      `/students/${studentId}/document-links/${linkId}`,
    );
    return res.data;
  },

  // Document Verification (Admin/Staff)
  verifyDocument: async (
    studentId: string,
    documentId: string,
    data: { status: DocumentVerificationStatus; notes?: string },
  ) => {
    const res = await apiClient.patch(
      `/students/${studentId}/documents/${documentId}/verify`,
      data,
    );
    return res.data;
  },

  // Status Tracking
  getStatusTracking: async (params?: any): Promise<DocumentStatusTrackingResponse> => {
    const res = await apiClient.get<DocumentStatusTrackingResponse>('/documents/status', {
      params,
    });
    return res.data;
  },

  // Public Student Upload Portal (No auth)
  getPublicPortal: async (token: string): Promise<PublicPortalData> => {
    const res = await apiClient.get<PublicPortalData>(`/public/document-upload/${token}`);
    return res.data;
  },

  uploadPublicDocument: async (
    token: string,
    formData: FormData,
  ): Promise<{ success: boolean; document: any }> => {
    const res = await apiClient.post<{ success: boolean; document: any }>(
      `/public/document-upload/${token}`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      },
    );
    return res.data;
  },

  removePublicDocument: async (
    token: string,
    documentId: string,
  ): Promise<{ success: boolean; message: string }> => {
    const res = await apiClient.delete<{ success: boolean; message: string }>(
      `/public/document-upload/${token}/documents/${documentId}`,
    );
    return res.data;
  },
};
