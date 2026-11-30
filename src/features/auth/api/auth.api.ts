import { apiClient } from '@/lib/api/client';
import { LoginDto, LoginResult, SafeUser } from '../types/auth.types';

export const authApi = {
  async login(dto: LoginDto): Promise<LoginResult> {
    const response = await apiClient.post<LoginResult>('/auth/login', dto);
    return response.data;
  },

  async getProfile(): Promise<SafeUser> {
    const response = await apiClient.get<SafeUser>('/auth/me');
    return response.data;
  },
};
