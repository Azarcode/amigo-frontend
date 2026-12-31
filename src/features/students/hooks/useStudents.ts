import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAuthError } from '@/lib/api/errors';
import { tokenStorage } from '@/lib/auth/token';
import { studentsApi } from '../api/students.api';
import {
  AddActivityDto,
  ConfirmDocumentUploadDto,
  ConvertLeadDto,
  CreateManualStudentDto,
  QueryStudentPaymentsParams,
  QueryStudentsParams,
  ReassignAgentDto,
  RecordBatchPaymentDto,
  RecordPaymentDto,
  UpdatePaymentDto,
  UpdateStatusDto,
  UpdateStudentDto,
} from '../types/student.types';

export const STUDENT_QUERY_KEYS = {
  all: ['students'] as const,
  lists: () => [...STUDENT_QUERY_KEYS.all, 'list'] as const,
  list: (params?: QueryStudentsParams) => [...STUDENT_QUERY_KEYS.lists(), params] as const,
  details: () => [...STUDENT_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...STUDENT_QUERY_KEYS.details(), id] as const,
  paymentsAll: (id: string) => [...STUDENT_QUERY_KEYS.all, 'payments', id] as const,
  payments: (id: string, params?: QueryStudentPaymentsParams) =>
    [...STUDENT_QUERY_KEYS.paymentsAll(id), params] as const,
};

export function useStudents(params?: QueryStudentsParams, options?: { enabled?: boolean }) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();

  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.list(params),
    queryFn: () => studentsApi.getStudents(params),
    enabled: hasToken && (options?.enabled ?? true),
    retry: (failureCount, error) => {
      if (isAuthError(error)) return false;
      return failureCount < 2;
    },
  });
}

export function useStudent(id: string, options?: { enabled?: boolean }) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();

  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.detail(id),
    queryFn: () => studentsApi.getStudentById(id),
    enabled: !!id && hasToken && (options?.enabled ?? true),
    retry: (failureCount, error) => {
      if (isAuthError(error)) return false;
      return failureCount < 2;
    },
  });
}

export function useStudentPayments(
  studentId: string,
  params?: QueryStudentPaymentsParams,
  options?: { enabled?: boolean },
) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();

  return useQuery({
    queryKey: STUDENT_QUERY_KEYS.payments(studentId, params),
    queryFn: () => studentsApi.getPayments(studentId, params),
    enabled: !!studentId && hasToken && (options?.enabled ?? true),
    placeholderData: (prev) => prev,
    retry: (failureCount, error) => {
      if (isAuthError(error)) return false;
      return failureCount < 2;
    },
  });
}

export function useConvertLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: ConvertLeadDto) => studentsApi.convertLead(dto),
    onSuccess: (newStudent) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'agents'] });
      return newStudent;
    },
  });
}

export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateManualStudentDto) => studentsApi.createStudent(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'agent-collections'] });
    },
  });
}

export function useUpdateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateStudentDto }) =>
      studentsApi.updateStudent(id, dto),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(id) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-ledger'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'agent-collections'] });
    },
  });
}

export function useDeleteStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => studentsApi.deleteStudent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
    },
  });
}

export function useRecordPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: RecordPaymentDto }) =>
      studentsApi.recordPayment(id, dto),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(id) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.paymentsAll(id) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-ledger'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'agent-collections'] });
    },
  });
}

export function useRecordPaymentsBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: RecordBatchPaymentDto }) =>
      studentsApi.recordPaymentsBatch(id, dto),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(id) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.paymentsAll(id) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-ledger'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'agent-collections'] });
    },
  });
}

export function useUpdatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      paymentId,
      dto,
    }: {
      studentId: string;
      paymentId: string;
      dto: UpdatePaymentDto;
    }) => studentsApi.updatePayment(studentId, paymentId, dto),
    onSuccess: (_, { studentId }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(studentId) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.paymentsAll(studentId) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-ledger'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'agent-collections'] });
    },
  });
}

export function useDeletePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, paymentId }: { studentId: string; paymentId: string }) =>
      studentsApi.deletePayment(studentId, paymentId),
    onSuccess: (_, { studentId }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(studentId) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.paymentsAll(studentId) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-ledger'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'agent-collections'] });
    },
  });
}

export function useUpdateStudentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateStatusDto }) =>
      studentsApi.updateStatus(id, dto),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(id) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.lists() });
    },
  });
}

export function useReassignAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: ReassignAgentDto }) =>
      studentsApi.reassignAgent(id, dto),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(id) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.lists() });
    },
  });
}

export function useReassignStudentAdmins() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, adminIds }: { id: string; adminIds: string[] }) =>
      studentsApi.reassignAdmins(id, { adminIds }),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(id) });
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.lists() });
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, documentId }: { studentId: string; documentId: string }) =>
      studentsApi.deleteDocument(studentId, documentId),
    onSuccess: (_, { studentId }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(studentId) });
    },
  });
}

export function useConfirmDocumentUpload() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, dto }: { studentId: string; dto: ConfirmDocumentUploadDto }) =>
      studentsApi.confirmDocumentUpload(studentId, dto),
    onSuccess: (_, { studentId }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(studentId) });
    },
  });
}

export function useDirectUploadDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, formData }: { studentId: string; formData: FormData }) =>
      studentsApi.uploadDocumentDirect(studentId, formData),
    onSuccess: (_, { studentId }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(studentId) });
    },
  });
}

export function useAddStudentActivity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AddActivityDto }) =>
      studentsApi.addActivity(id, dto),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: STUDENT_QUERY_KEYS.detail(id) });
    },
  });
}
