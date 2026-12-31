import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { serviceChargesApi } from '../api/service-charges.api';

export function useSelectableScAgents(enabled = true) {
  return useQuery({
    queryKey: ['service-charges', 'agents'],
    queryFn: () => serviceChargesApi.getSelectableAgents(),
    enabled,
  });
}

export function useResolveScRates(
  params: {
    collegeId?: string;
    collegeName?: string;
    courseId?: string;
    courseName?: string;
    isAgentAdmission?: boolean;
    agentId?: string;
    asOfDate?: string;
  },
  enabled = true,
) {
  return useQuery({
    queryKey: ['service-charges', 'resolve', params],
    queryFn: () => serviceChargesApi.resolveRates(params),
    enabled:
      enabled &&
      Boolean(params.collegeName?.trim() || params.collegeId?.trim()) &&
      Boolean(params.courseName?.trim() || params.courseId?.trim()),
  });
}

export function useCollegeScList(params?: {
  search?: string;
  collegeId?: string;
  courseId?: string;
  status?: string;
}) {
  return useQuery({
    queryKey: ['service-charges', 'college-sc', params],
    queryFn: () => serviceChargesApi.getCollegeScList(params),
  });
}

export function useAgentScList(params?: {
  search?: string;
  agentId?: string;
  collegeId?: string;
  courseId?: string;
  status?: string;
}) {
  return useQuery({
    queryKey: ['service-charges', 'agent-sc', params],
    queryFn: () => serviceChargesApi.getAgentScList(params),
  });
}

export function useStudentServiceCharge(studentId?: string) {
  return useQuery({
    queryKey: ['service-charges', 'student', studentId],
    queryFn: () => serviceChargesApi.getStudentSc(studentId!),
    enabled: !!studentId,
  });
}

export function useUpsertStudentServiceCharge() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      data,
    }: {
      studentId: string;
      data: Parameters<typeof serviceChargesApi.upsertStudentSc>[1];
    }) => serviceChargesApi.upsertStudentSc(studentId, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['service-charges', 'student', vars.studentId] });
      queryClient.invalidateQueries({ queryKey: ['service-charges', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['students', 'detail', vars.studentId] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useRecordScTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      data,
    }: {
      studentId: string;
      data: Parameters<typeof serviceChargesApi.recordScTransaction>[1];
    }) => serviceChargesApi.recordScTransaction(studentId, data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['service-charges', 'student', vars.studentId] });
      queryClient.invalidateQueries({ queryKey: ['service-charges', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['students', 'detail', vars.studentId] });
    },
  });
}

export function useDeleteScTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      transactionId,
    }: {
      studentId: string;
      transactionId: string;
    }) => serviceChargesApi.deleteScTransaction(studentId, transactionId),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['service-charges', 'student', vars.studentId] });
      queryClient.invalidateQueries({ queryKey: ['service-charges', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['students', 'detail', vars.studentId] });
    },
  });
}

export function useScReports(params?: {
  startDate?: string;
  endDate?: string;
  branch?: string;
  college?: string;
  course?: string;
  agentId?: string;
  admissionType?: string;
  search?: string;
}) {
  return useQuery({
    queryKey: ['service-charges', 'reports', params],
    queryFn: () => serviceChargesApi.getScReports(params),
    staleTime: 0,
    refetchOnMount: 'always',
  });
}
