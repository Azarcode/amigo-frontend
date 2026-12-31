import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { leadsApi } from '../api/leads.api';
import {
  CreateLeadDto,
  QueryLeadsDto,
  QueryReferralsParams,
  QueryStaffPerformanceParams,
  ReferralType,
  Sector,
  UpdateLeadDto,
  UpdateLeadStatusDto,
} from '../types/lead.types';
import { tokenStorage } from '@/lib/auth/token';
import { isAuthError } from '@/lib/api/errors';

export const LEAD_QUERY_KEYS = {
  all: ['leads'] as const,
  lists: () => [...LEAD_QUERY_KEYS.all, 'list'] as const,
  list: (params?: QueryLeadsDto) => [...LEAD_QUERY_KEYS.lists(), params] as const,
  details: () => [...LEAD_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...LEAD_QUERY_KEYS.details(), id] as const,
  reminders: (params?: { todayStart?: string; todayEnd?: string; branch?: string }) =>
    [...LEAD_QUERY_KEYS.all, 'reminders', params] as const,
  staffPerformance: (params?: QueryStaffPerformanceParams) =>
    [...LEAD_QUERY_KEYS.all, 'staff-performance', params] as const,
  referralPersons: (type?: ReferralType) =>
    [...LEAD_QUERY_KEYS.all, 'referral-persons', type ?? 'ALL'] as const,
  referrals: (params?: QueryReferralsParams) =>
    [...LEAD_QUERY_KEYS.all, 'referrals', params] as const,
};

export function useLeads(params?: QueryLeadsDto, options?: { enabled?: boolean }) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();

  return useQuery({
    queryKey: LEAD_QUERY_KEYS.list(params),
    queryFn: () => leadsApi.getLeads(params),
    enabled: hasToken && (options?.enabled ?? true),
    retry: (failureCount, error) => {
      if (isAuthError(error)) return false;
      return failureCount < 2;
    },
  });
}

export function useLead(id: string, options?: { enabled?: boolean }) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();

  return useQuery({
    queryKey: LEAD_QUERY_KEYS.detail(id),
    queryFn: () => leadsApi.getLeadById(id),
    enabled: !!id && hasToken && (options?.enabled ?? true),
    retry: (failureCount, error) => {
      if (isAuthError(error)) return false;
      return failureCount < 2;
    },
  });
}

export function useFollowUpReminders(
  params?: {
    todayStart?: string;
    todayEnd?: string;
    branch?: string;
  },
  options?: { enabled?: boolean },
) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();

  return useQuery({
    queryKey: LEAD_QUERY_KEYS.reminders(params),
    queryFn: () => leadsApi.getFollowUpReminders(params),
    enabled: hasToken && (options?.enabled ?? true),
    refetchInterval: (options?.enabled ?? true) ? 60000 : false,
    retry: (failureCount, error) => {
      if (isAuthError(error)) return false;
      return failureCount < 2;
    },
  });
}

export function useCreateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateLeadDto) => leadsApi.createLead(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['education', 'agents'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'academic-years'] });
    },
  });
}

export function useUpdateLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateLeadDto }) =>
      leadsApi.updateLead(id, dto),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: ['education', 'agents'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'academic-years'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateLeadStatusDto }) =>
      leadsApi.updateLeadStatus(id, dto),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: ['education', 'agents'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'academic-years'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useReassignLeadAdmins() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, adminIds }: { id: string; adminIds: string[] }) =>
      leadsApi.reassignAdmins(id, adminIds),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: ['education', 'agents'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'academic-years'] });
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useDeleteLead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => leadsApi.deleteLead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
    },
  });
}

export function useConvertToCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto?: Record<string, unknown> }) =>
      leadsApi.convertToCompany(id, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: ['companies'] });
    },
  });
}

export function useStaffPerformance(
  params?: QueryStaffPerformanceParams,
  options?: { enabled?: boolean },
) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();

  return useQuery({
    queryKey: LEAD_QUERY_KEYS.staffPerformance(params),
    queryFn: () => leadsApi.getStaffPerformance(params),
    enabled: hasToken && (options?.enabled ?? true),
    retry: (failureCount, error) => {
      if (isAuthError(error)) return false;
      return failureCount < 2;
    },
  });
}

export function usePreviewLeadCsvImport() {
  return useMutation({
    mutationFn: ({ file, sector }: { file: File; sector?: Sector }) =>
      leadsApi.previewCsvImport(file, sector),
  });
}

export function useConfirmLeadCsvImport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, sector }: { file: File; sector?: Sector }) =>
      leadsApi.confirmCsvImport(file, sector),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEAD_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['education', 'agents'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'academic-years'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'reports'] });
    },
  });
}

export function useReferralPersons(type?: ReferralType, options?: { enabled?: boolean }) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();

  return useQuery({
    queryKey: LEAD_QUERY_KEYS.referralPersons(type),
    queryFn: () => leadsApi.getReferralPersons(type),
    enabled: hasToken && (options?.enabled ?? true),
    retry: (failureCount, error) => {
      if (isAuthError(error)) return false;
      return failureCount < 2;
    },
  });
}

export function useReferrals(params?: QueryReferralsParams, options?: { enabled?: boolean }) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();

  return useQuery({
    queryKey: LEAD_QUERY_KEYS.referrals(params),
    queryFn: () => leadsApi.getReferrals(params),
    enabled: hasToken && (options?.enabled ?? true),
    retry: (failureCount, error) => {
      if (isAuthError(error)) return false;
      return failureCount < 2;
    },
  });
}
