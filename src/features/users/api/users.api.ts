import { apiClient } from '@/lib/api/client';
import { SafeUser } from '@/features/auth/types/auth.types';
import { PaginatedResult } from '@/types/common.types';
import {
  ChangeRoleDto,
  ChangeStatusDto,
  CreateUserDto,
  QueryUsersDto,
  UpdateUserDto,
} from '../types/user.types';

export const usersApi = {
  async getUsers(params?: QueryUsersDto): Promise<PaginatedResult<SafeUser>> {
    const response = await apiClient.get<PaginatedResult<SafeUser>>('/users', {
      params,
    });
    return response.data;
  },

  async getUserById(id: string): Promise<SafeUser> {
    const response = await apiClient.get<SafeUser>(`/users/${id}`);
    return response.data;
  },

  async createUser(dto: CreateUserDto): Promise<SafeUser> {
    const response = await apiClient.post<SafeUser>('/users', dto);
    return response.data;
  },

  async updateUser(id: string, dto: UpdateUserDto): Promise<SafeUser> {
    const response = await apiClient.patch<SafeUser>(`/users/${id}`, dto);
    return response.data;
  },

  async changeStatus(id: string, dto: ChangeStatusDto): Promise<SafeUser> {
    const response = await apiClient.patch<SafeUser>(`/users/${id}/status`, dto);
    return response.data;
  },

  async changeRole(id: string, dto: ChangeRoleDto): Promise<SafeUser> {
    const response = await apiClient.patch<SafeUser>(`/users/${id}/role`, dto);
    return response.data;
  },

  async deleteUser(id: string): Promise<void> {
    await apiClient.delete(`/users/${id}`);
  },
};
