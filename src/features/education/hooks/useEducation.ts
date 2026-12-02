import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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

export function useFeeStructures(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'fee-structures', params],
    queryFn: () => educationApi.getFeeStructures(params),
  });
}

export function useUpdateFeeStructure() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      educationApi.updateFeeStructure(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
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

// AMIGO Fees
export function useAmigoFees(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'fees', 'amigo', params],
    queryFn: () => educationApi.getAmigoFees(params),
  });
}

export function useAmigoFee(studentId: string) {
  return useQuery({
    queryKey: ['education', 'fees', 'amigo', studentId],
    queryFn: () => educationApi.getAmigoFeeByStudentId(studentId),
    enabled: !!studentId,
  });
}

export function useRecordAmigoPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, data }: { studentId: string; data: any }) =>
      educationApi.recordAmigoFeePayment(studentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'fees', 'amigo'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
    },
  });
}

export function useDeleteAmigoPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: string; reason: string }) =>
      educationApi.deleteAmigoFeePayment(paymentId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'fees', 'amigo'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
    },
  });
}

// College Fees
export function useCollegeFees(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'fees', 'college', params],
    queryFn: () => educationApi.getCollegeFees(params),
  });
}

export function useCollegeFee(studentId: string) {
  return useQuery({
    queryKey: ['education', 'fees', 'college', studentId],
    queryFn: () => educationApi.getCollegeFeeByStudentId(studentId),
    enabled: !!studentId,
  });
}

export function useRecordCollegePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ studentId, data }: { studentId: string; data: any }) =>
      educationApi.recordCollegeFeePayment(studentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'fees', 'college'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
    },
  });
}

export function useDeleteCollegePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ paymentId, reason }: { paymentId: string; reason: string }) =>
      educationApi.deleteCollegeFeePayment(paymentId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'fees', 'college'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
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

// Couriers
export function useCouriers(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'couriers', params],
    queryFn: () => educationApi.getCouriers(params),
  });
}

export function useDeleteCourier() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => educationApi.deleteCourier(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['education', 'couriers'] });
    },
  });
}

// Notifications & Deadline Reminders
export function useNotifications(params?: Record<string, any>) {
  return useQuery({
    queryKey: ['education', 'notifications', params],
    queryFn: () => educationApi.getNotifications(params),
    refetchInterval: 60000,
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
