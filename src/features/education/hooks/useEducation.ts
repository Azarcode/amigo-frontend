import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getDefaultAcademicYears, mergeAcademicYears } from '@/lib/constants/academic-years';
import { educationApi } from '../api/education.api';

export function useEducationDashboard(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'dashboard-stats', params],
    queryFn: () => educationApi.getDashboardStats(params),
    staleTime: 30000,
  });
}

export function useEducationReports(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'reports', params],
    queryFn: () => educationApi.getReports(params),
  });
}

// Colleges & Courses
export function useColleges(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'colleges', params],
    queryFn: () => educationApi.getColleges(params),
  });
}

export function useCollege(id: string) {
  return useQuery({
    queryKey: ['education', 'colleges', id],
    queryFn: () => educationApi.getCollegeById(id),
    enabled: !!id,
  });
}

export function useCourses(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'courses', params],
    queryFn: () => educationApi.getCourses(params),
  });
}

export function useBranches() {
  return useQuery({
    queryKey: ['education', 'branches'],
    queryFn: () => educationApi.getBranches(),
  });
}

export function useAcademicYears(extraYears?: Array<string | null | undefined>) {
  const query = useQuery({
    queryKey: ['education', 'academic-years'],
    queryFn: () => educationApi.getAcademicYears(),
    staleTime: 60_000,
  });

  const extraKey = (extraYears || []).filter(Boolean).join('|');
  const academicYears = useMemo(
    () => mergeAcademicYears(getDefaultAcademicYears(), query.data, extraYears),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query.data, extraKey],
  );

  return {
    ...query,
    academicYears,
  };
}

export function useFeeStructures(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'fee-structures', params],
    queryFn: () => educationApi.getFeeStructures(params),
  });
}

export function useFeeLedger(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'fee-ledger', params],
    queryFn: () => educationApi.getFeeLedger(params),
  });
}

export function useFeeTracking(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'fee-tracking', params],
    queryFn: () => educationApi.getFeeTracking(params),
  });
}

export function useAgentCollections(params?: {
  search?: string;
  agentId?: string;
  branch?: string;
  college?: string;
  course?: string;
  collectionStatus?: string;
}) {
  return useQuery({
    queryKey: ['education', 'agent-collections', params],
    queryFn: () => educationApi.getAgentCollections(params),
  });
}

export function useUpdateFeeStructure() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      educationApi.updateFeeStructure(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'academic-years'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-ledger'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-tracking'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

// Admissions
export function useAdmissions(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'admissions', params],
    queryFn: () => educationApi.getAdmissions(params),
  });
}

export function useUpdateAdmissionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      status,
      remarks,
    }: {
      studentId: string;
      status: string;
      remarks?: string;
    }) => educationApi.updateAdmissionStatus(studentId, status, remarks),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'admissions'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

// Agents
export function useAgents(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'agents', params],
    queryFn: () => educationApi.getAgents(params),
  });
}

export function useAgent(id: string) {
  return useQuery({
    queryKey: ['education', 'agents', id],
    queryFn: () => educationApi.getAgentById(id),
    enabled: !!id,
  });
}

export function useAgentAssociatedRecords(id?: string, sector?: string) {
  return useQuery({
    queryKey: ['education', 'agents', id, 'associated-records', sector],
    queryFn: () => educationApi.getAgentAssociatedRecords(id!, sector),
    enabled: !!id,
  });
}

export function useCreateAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      name: string;
      phone: string;
      city?: string;
      email?: string;
    }) => educationApi.createAgent(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'agents'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
    },
  });
}

export function useDeleteAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => educationApi.deleteAgent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'agents'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
    },
  });
}

export function useDeleteAgentCommission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ agentId, commissionId }: { agentId: string; commissionId: string }) =>
      educationApi.deleteAgentCommission(agentId, commissionId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'agents'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'agents', variables.agentId] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
    },
  });
}

export function useDeleteAgentPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ agentId, paymentId }: { agentId: string; paymentId: string }) =>
      educationApi.deleteAgentPayment(agentId, paymentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'agents'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'agents', variables.agentId] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
    },
  });
}

// Batch-Based Document Tracking
export function useDocumentBatches(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'document-batches', params],
    queryFn: () => educationApi.getDocumentBatches(params),
  });
}

export function useDocumentBatch(batchId?: string | null) {
  return useQuery({
    queryKey: ['education', 'document-batches', 'detail', batchId],
    queryFn: () => educationApi.getDocumentBatchById(batchId!),
    enabled: !!batchId,
  });
}

export function useBatchStudentSearch(q: string, batchId?: string) {
  return useQuery({
    queryKey: ['education', 'document-batches', 'student-search', batchId, q],
    queryFn: () => educationApi.searchStudentsForBatch(q, batchId),
  });
}

export function useCreateDocumentBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { batchName: string; sendingBranch: string; remarks?: string }) =>
      educationApi.createDocumentBatch(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
    },
  });
}

export function useUpdateDocumentBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { batchName?: string; sendingBranch?: string; remarks?: string };
    }) => educationApi.updateDocumentBatch(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'detail', variables.id],
      });
    },
  });
}

export function useDeleteDocumentBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => educationApi.deleteDocumentBatch(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
    },
  });
}

export function useAddStudentsToBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      batchId,
      studentIds,
      dispatchGroupId,
    }: {
      batchId: string;
      studentIds: string[];
      dispatchGroupId?: string;
    }) => educationApi.addStudentsToBatch(batchId, { studentIds, dispatchGroupId }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'detail', variables.batchId],
      });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'student-search', variables.batchId],
      });
    },
  });
}

export function useUpdateBatchStudentDocuments() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      batchId,
      batchStudentId,
      data,
    }: {
      batchId: string;
      batchStudentId: string;
      data: {
        selectedDocuments?: string[];
        otherDocuments?: string;
        remarks?: string;
        dispatchGroupId?: string;
      };
    }) => educationApi.updateBatchStudentDocuments(batchId, batchStudentId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'detail', variables.batchId],
      });
    },
  });
}

export function useRemoveStudentFromBatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ batchId, batchStudentId }: { batchId: string; batchStudentId: string }) =>
      educationApi.removeStudentFromBatch(batchId, batchStudentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'detail', variables.batchId],
      });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'student-search', variables.batchId],
      });
    },
  });
}

export function useCreateDispatchGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ batchId, data }: { batchId: string; data: any }) =>
      educationApi.createDispatchGroup(batchId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'detail', variables.batchId],
      });
    },
  });
}

export function useUpdateDispatchGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      batchId,
      groupId,
      data,
    }: {
      batchId: string;
      groupId: string;
      data: any;
    }) => educationApi.updateDispatchGroup(batchId, groupId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'detail', variables.batchId],
      });
      queryClient.invalidateQueries({ queryKey: ['education', 'notifications'] });
    },
  });
}

export function useUpdateDispatchGroupStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      batchId,
      groupId,
      data,
    }: {
      batchId: string;
      groupId: string;
      data: any;
    }) => educationApi.updateDispatchGroupStatus(batchId, groupId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'detail', variables.batchId],
      });
      queryClient.invalidateQueries({ queryKey: ['education', 'notifications'] });
    },
  });
}

export function useDeleteDispatchGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ batchId, groupId }: { batchId: string; groupId: string }) =>
      educationApi.deleteDispatchGroup(batchId, groupId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'detail', variables.batchId],
      });
    },
  });
}

export function useUploadBatchFile() {
  return useMutation({
    mutationFn: ({ batchId, file }: { batchId: string; file: File }) =>
      educationApi.uploadBatchFile(batchId, file),
  });
}

export function useCreateBatchMovement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ batchId, data }: { batchId: string; data: any }) =>
      educationApi.createBatchMovement(batchId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'detail', variables.batchId],
      });
      queryClient.invalidateQueries({ queryKey: ['education', 'notifications'] });
    },
  });
}

export function useUpdateBatchMovement() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      batchId,
      movementId,
      data,
    }: {
      batchId: string;
      movementId: string;
      data: any;
    }) => educationApi.updateBatchMovement(batchId, movementId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['education', 'document-batches'] });
      queryClient.invalidateQueries({
        queryKey: ['education', 'document-batches', 'detail', variables.batchId],
      });
      queryClient.invalidateQueries({ queryKey: ['education', 'notifications'] });
    },
  });
}

// Notifications & Deadline Reminders
export function useNotifications(params?: Record<string, any>, enabled = true) {
  return useQuery({
    queryKey: ['education', 'notifications', params],
    queryFn: () => educationApi.getNotifications(params),
    refetchInterval: enabled ? 60000 : false,
    enabled,
  });
}

export function useCreateNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: any) => educationApi.createNotification(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'notifications'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['leads', 'reminders'] });
    },
  });
}

export function useUpdateNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      educationApi.updateNotification(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'notifications'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['leads', 'reminders'] });
    },
  });
}

export function useCompleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => educationApi.completeNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'notifications'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['leads', 'reminders'] });
    },
  });
}

export function useReopenNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => educationApi.reopenNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'notifications'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['leads', 'reminders'] });
    },
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => educationApi.deleteNotification(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'notifications'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['leads', 'reminders'] });
    },
  });
}

// Visitors
export function useVisitors(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'visitors', params],
    queryFn: () => educationApi.getVisitors(params),
  });
}

export function useDeleteVisitor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => educationApi.deleteVisitor(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'visitors'] });
    },
  });
}

// HR & Payroll
export function useEmployees(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'hr', 'employees', params],
    queryFn: () => educationApi.getEmployees(params),
  });
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      educationApi.updateEmployee(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'hr', 'employees'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'hr', 'attendance'] });
    },
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => educationApi.deleteEmployee(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'hr', 'employees'] });
    },
  });
}

export function usePayrolls(params?: string | { month?: string; branch?: string }) {
  return useQuery({
    queryKey: ['education', 'hr', 'payrolls', params],
    queryFn: () => educationApi.getPayrolls(params),
  });
}

export function useDeletePayroll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => educationApi.deletePayroll(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'hr', 'payrolls'] });
    },
  });
}

export function useAttendance(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'hr', 'attendance', params],
    queryFn: () => educationApi.getAttendance(params),
  });
}

// Expenses
export function useExpenses(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'expenses', params],
    queryFn: () => educationApi.getExpenses(params),
  });
}

export function useDeleteExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => educationApi.deleteExpense(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'expenses'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
    },
  });
}
