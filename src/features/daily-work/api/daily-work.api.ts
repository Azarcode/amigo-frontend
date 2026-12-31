import { apiClient } from '@/lib/api/client';
import { PaginatedResult } from '@/types/common.types';
import {
  CreateDailyWorkUpdateDto,
  CreateWorkTaskDto,
  DailyWorkEmployeeProfile,
  DailyWorkUpdate,
  ManagementUpdatesResult,
  QueryDailyWorkUpdatesParams,
  QueryWorkTasksParams,
  ScopedDailyWorkEmployee,
  UpdateDailyWorkUpdateDto,
  UpdateWorkTaskDto,
  UpdateWorkTaskProgressDto,
  WorkNotification,
  WorkTask,
  WorkTasksListResult,
} from '../types/daily-work.types';

export const dailyWorkApi = {
  async getMyProfile(): Promise<DailyWorkEmployeeProfile> {
    const response = await apiClient.get<DailyWorkEmployeeProfile>('/daily-work/me/profile');
    return response.data;
  },

  async submitDailyUpdate(dto: CreateDailyWorkUpdateDto): Promise<DailyWorkUpdate> {
    const response = await apiClient.post<DailyWorkUpdate>('/daily-work/updates', dto);
    return response.data;
  },

  async editMyDailyUpdate(id: string, dto: UpdateDailyWorkUpdateDto): Promise<DailyWorkUpdate> {
    const response = await apiClient.patch<DailyWorkUpdate>(`/daily-work/updates/${id}`, dto);
    return response.data;
  },

  async getMyWorkHistory(
    params?: QueryDailyWorkUpdatesParams,
  ): Promise<PaginatedResult<DailyWorkUpdate>> {
    const response = await apiClient.get<PaginatedResult<DailyWorkUpdate>>(
      '/daily-work/updates/my',
      { params },
    );
    return response.data;
  },

  async getScopedEmployees(branch?: string): Promise<ScopedDailyWorkEmployee[]> {
    const response = await apiClient.get<ScopedDailyWorkEmployee[]>(
      '/daily-work/updates/employees',
      { params: branch ? { branch } : undefined },
    );
    return response.data;
  },

  async getManagementUpdates(
    params?: QueryDailyWorkUpdatesParams,
  ): Promise<ManagementUpdatesResult> {
    const response = await apiClient.get<ManagementUpdatesResult>(
      '/daily-work/updates/management',
      { params },
    );
    return response.data;
  },

  async getDailyUpdateById(id: string): Promise<DailyWorkUpdate> {
    const response = await apiClient.get<DailyWorkUpdate>(`/daily-work/updates/${id}`);
    return response.data;
  },

  // Tasks & Deadlines
  async getMyTasks(params?: QueryWorkTasksParams): Promise<WorkTasksListResult> {
    const response = await apiClient.get<WorkTasksListResult>('/daily-work/tasks/my', {
      params,
    });
    return response.data;
  },

  async getManagementTasks(params?: QueryWorkTasksParams): Promise<WorkTasksListResult> {
    const response = await apiClient.get<WorkTasksListResult>(
      '/daily-work/tasks/management',
      { params },
    );
    return response.data;
  },

  async createTasks(
    dto: CreateWorkTaskDto,
  ): Promise<{ count: number; tasks: WorkTask[] }> {
    const response = await apiClient.post<{ count: number; tasks: WorkTask[] }>(
      '/daily-work/tasks',
      dto,
    );
    return response.data;
  },

  async updateTaskByManagement(id: string, dto: UpdateWorkTaskDto): Promise<WorkTask> {
    const response = await apiClient.patch<WorkTask>(`/daily-work/tasks/${id}`, dto);
    return response.data;
  },

  async updateMyTaskProgress(
    id: string,
    dto: UpdateWorkTaskProgressDto,
  ): Promise<WorkTask> {
    const response = await apiClient.patch<WorkTask>(
      `/daily-work/tasks/${id}/progress`,
      dto,
    );
    return response.data;
  },

  async deleteTask(id: string): Promise<{ deleted: boolean; id: string }> {
    const response = await apiClient.delete<{ deleted: boolean; id: string }>(
      `/daily-work/tasks/${id}`,
    );
    return response.data;
  },

  // Work Notifications
  async getMyNotifications(params?: {
    unreadOnly?: boolean;
    limit?: number;
  }): Promise<{ data: WorkNotification[]; unreadCount: number }> {
    const response = await apiClient.get<{
      data: WorkNotification[];
      unreadCount: number;
    }>('/daily-work/notifications', { params });
    return response.data;
  },

  async markNotificationRead(id: string): Promise<WorkNotification> {
    const response = await apiClient.patch<WorkNotification>(
      `/daily-work/notifications/${id}/read`,
    );
    return response.data;
  },

  async markAllNotificationsRead(): Promise<{ updatedCount: number }> {
    const response = await apiClient.patch<{ updatedCount: number }>(
      '/daily-work/notifications/read-all',
    );
    return response.data;
  },
};
