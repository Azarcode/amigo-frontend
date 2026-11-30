import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { documentsApi } from '../api/documents.api';
import {
  CreateDocumentConfigInput,
  DocumentVerificationStatus,
  QueryDocumentConfigsParams,
  UpdateDocumentConfigInput,
} from '../types/document.types';

export const DOCUMENT_KEYS = {
  configs: (params?: QueryDocumentConfigsParams) => ['document-configs', params] as const,
  config: (id: string) => ['document-config', id] as const,
  statusTracking: (params?: any) => ['document-status-tracking', params] as const,
  studentLinks: (studentId: string) => ['student-document-links', studentId] as const,
  publicPortal: (token: string) => ['public-document-portal', token] as const,
};

// 1. Document Configs Hooks
export function useDocumentConfigs(params?: QueryDocumentConfigsParams) {
  return useQuery({
    queryKey: DOCUMENT_KEYS.configs(params),
    queryFn: () => documentsApi.listConfigs(params),
  });
}

export function useCreateDocumentConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateDocumentConfigInput) => documentsApi.createConfig(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-configs'] });
      queryClient.invalidateQueries({ queryKey: ['document-status-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useUpdateDocumentConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateDocumentConfigInput }) =>
      documentsApi.updateConfig(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['document-configs'] });
      queryClient.invalidateQueries({ queryKey: DOCUMENT_KEYS.config(variables.id) });
      queryClient.invalidateQueries({ queryKey: ['document-status-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useToggleDocumentConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => documentsApi.toggleConfig(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-configs'] });
      queryClient.invalidateQueries({ queryKey: ['document-status-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useDeleteDocumentConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => documentsApi.deleteConfig(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['document-configs'] });
      queryClient.invalidateQueries({ queryKey: ['document-status-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

// 2. Status Tracking Hook
export function useDocumentStatusTracking(params?: any, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: DOCUMENT_KEYS.statusTracking(params),
    queryFn: () => documentsApi.getStatusTracking(params),
    enabled: options?.enabled ?? true,
  });
}

// 3. Shareable Upload Link Hooks
export function useStudentDocumentLinks(studentId: string) {
  return useQuery({
    queryKey: DOCUMENT_KEYS.studentLinks(studentId),
    queryFn: () => documentsApi.listStudentLinks(studentId),
    enabled: !!studentId,
  });
}

export function useGenerateDocumentLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      expiryDays,
      showLogo,
    }: {
      studentId: string;
      expiryDays?: number;
      showLogo?: boolean;
    }) => documentsApi.generateStudentLink(studentId, { expiryDays, showLogo }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: DOCUMENT_KEYS.studentLinks(variables.studentId),
      });
      queryClient.invalidateQueries({ queryKey: ['document-status-tracking'] });
    },
  });
}

export function useRevokeDocumentLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      linkId,
    }: {
      studentId: string;
      linkId: string;
    }) => documentsApi.revokeStudentLink(studentId, linkId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: DOCUMENT_KEYS.studentLinks(variables.studentId),
      });
      queryClient.invalidateQueries({ queryKey: ['document-status-tracking'] });
    },
  });
}

// 4. Verification Hook
export function useVerifyDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      documentId,
      status,
      notes,
    }: {
      studentId: string;
      documentId: string;
      status: DocumentVerificationStatus;
      notes?: string;
    }) => documentsApi.verifyDocument(studentId, documentId, { status, notes }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['students', variables.studentId] });
      queryClient.invalidateQueries({ queryKey: ['student', variables.studentId] });
      queryClient.invalidateQueries({ queryKey: ['document-status-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

// 5. Public Upload Portal Hooks
export function usePublicUploadPortal(token: string) {
  return useQuery({
    queryKey: DOCUMENT_KEYS.publicPortal(token),
    queryFn: () => documentsApi.getPublicPortal(token),
    enabled: !!token,
    retry: 1,
  });
}

export function usePublicUploadDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ token, formData }: { token: string; formData: FormData }) =>
      documentsApi.uploadPublicDocument(token, formData),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: DOCUMENT_KEYS.publicPortal(variables.token),
      });
    },
  });
}

export function usePublicRemoveDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ token, documentId }: { token: string; documentId: string }) =>
      documentsApi.removePublicDocument(token, documentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: DOCUMENT_KEYS.publicPortal(variables.token),
      });
    },
  });
}
