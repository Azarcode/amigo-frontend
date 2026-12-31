import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAuthError } from '@/lib/api/errors';
import { tokenStorage } from '@/lib/auth/token';
import { dailyWorkApi } from '../api/daily-work.api';
import {
  CreateDailyWorkUpdateDto,
  CreateWorkTaskDto,
  QueryDailyWorkUpdatesParams,
  QueryWorkTasksParams,
  UpdateDailyWorkUpdateDto,
  UpdateWorkTaskDto,
  UpdateWorkTaskProgressDto,
} from '../types/daily-work.types';

export const DAILY_WORK_KEYS = {
  all: ['daily-work'] as const,
  profile: () => [...DAILY_WORK_KEYS.all, 'profile'] as const,
  myHistory: (params?: QueryDailyWorkUpdatesParams) =>
    [...DAILY_WORK_KEYS.all, 'my-history', params] as const,
  managementUpdates: (params?: QueryDailyWorkUpdatesParams) =>
    [...DAILY_WORK_KEYS.all, 'management-updates', params] as const,
  employees: (branch?: string) => [...DAILY_WORK_KEYS.all, 'employees', branch] as const,
  myTasks: (params?: QueryWorkTasksParams) => [...DAILY_WORK_KEYS.all, 'my-tasks', params] as const,
  managementTasks: (params?: QueryWorkTasksParams) =>
    [...DAILY_WORK_KEYS.all, 'management-tasks', params] as const,
  notifications: (params?: { unreadOnly?: boolean; limit?: number }) =>
    [...DAILY_WORK_KEYS.all, 'notifications', params] as const,
};

export function useDailyWorkProfile(options?: { enabled?: boolean }) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();
  return useQuery({
    queryKey: DAILY_WORK_KEYS.profile(),
    queryFn: () => dailyWorkApi.getMyProfile(),
    enabled: hasToken && (options?.enabled ?? true),
    retry: (count, err) => (isAuthError(err) ? false : count < 2),
  });
}

export function useMyWorkHistory(params?: QueryDailyWorkUpdatesParams) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();
  return useQuery({
    queryKey: DAILY_WORK_KEYS.myHistory(params),
    queryFn: () => dailyWorkApi.getMyWorkHistory(params),
    enabled: hasToken,
    retry: (count, err) => (isAuthError(err) ? false : count < 2),
  });
}

export function useScopedDailyWorkEmployees(branch?: string, options?: { enabled?: boolean }) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();
  return useQuery({
    queryKey: DAILY_WORK_KEYS.employees(branch),
    queryFn: () => dailyWorkApi.getScopedEmployees(branch),
    enabled: hasToken && (options?.enabled ?? true),
  });
}

export function useManagementUpdates(
  params?: QueryDailyWorkUpdatesParams,
  options?: { enabled?: boolean },
) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();
  return useQuery({
    queryKey: DAILY_WORK_KEYS.managementUpdates(params),
    queryFn: () => dailyWorkApi.getManagementUpdates(params),
    enabled: hasToken && (options?.enabled ?? true),
    retry: (count, err) => (isAuthError(err) ? false : count < 2),
  });
}

export function useSubmitDailyUpdate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateDailyWorkUpdateDto) => dailyWorkApi.submitDailyUpdate(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DAILY_WORK_KEYS.all });
    },
  });
}

export function useEditMyDailyUpdate() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateDailyWorkUpdateDto }) =>
      dailyWorkApi.editMyDailyUpdate(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DAILY_WORK_KEYS.all });
    },
  });
}

export function useMyWorkTasks(params?: QueryWorkTasksParams) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();
  return useQuery({
    queryKey: DAILY_WORK_KEYS.myTasks(params),
    queryFn: () => dailyWorkApi.getMyTasks(params),
    enabled: hasToken,
  });
}

export function useManagementWorkTasks(
  params?: QueryWorkTasksParams,
  options?: { enabled?: boolean },
) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();
  return useQuery({
    queryKey: DAILY_WORK_KEYS.managementTasks(params),
    queryFn: () => dailyWorkApi.getManagementTasks(params),
    enabled: hasToken && (options?.enabled ?? true),
  });
}

export function useCreateWorkTasks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateWorkTaskDto) => dailyWorkApi.createTasks(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DAILY_WORK_KEYS.all });
    },
  });
}

export function useUpdateWorkTaskByManagement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateWorkTaskDto }) =>
      dailyWorkApi.updateTaskByManagement(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DAILY_WORK_KEYS.all });
    },
  });
}

export function useUpdateMyWorkTaskProgress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateWorkTaskProgressDto }) =>
      dailyWorkApi.updateMyTaskProgress(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DAILY_WORK_KEYS.all });
    },
  });
}

export function useDeleteWorkTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => dailyWorkApi.deleteTask(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DAILY_WORK_KEYS.all });
    },
  });
}

export function useWorkNotifications(
  params?: { unreadOnly?: boolean; limit?: number },
  options?: { enabled?: boolean },
) {
  const hasToken = typeof window !== 'undefined' && tokenStorage.has();
  return useQuery({
    queryKey: DAILY_WORK_KEYS.notifications(params),
    queryFn: () => dailyWorkApi.getMyNotifications(params),
    enabled: hasToken && (options?.enabled ?? true),
    refetchInterval: 60000,
  });
}

export function useMarkWorkNotificationRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => dailyWorkApi.markNotificationRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DAILY_WORK_KEYS.notifications() });
    },
  });
}

export function useMarkAllWorkNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => dailyWorkApi.markAllNotificationsRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: DAILY_WORK_KEYS.notifications() });
    },
  });
}
