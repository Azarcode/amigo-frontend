import { apiClient } from '@/lib/api/client';
import type {
  ChatDateSummary,
  ChatMessagesResponse,
  GroupChatMessage,
} from '../types/chat.types';

export const chatApi = {
  async getAccessibleBranches(): Promise<string[]> {
    const response = await apiClient.get<{ branches: string[] }>('/chat/branches');
    return response.data.branches || [];
  },

  async getMessages(params: {
    branch?: string;
    date?: string;
    tzOffsetMinutes?: number;
    since?: string;
    limit?: number;
  }): Promise<ChatMessagesResponse> {
    const response = await apiClient.get<ChatMessagesResponse>('/chat/messages', {
      params,
    });
    return response.data;
  },

  async getActiveDates(tzOffsetMinutes: number, branch?: string): Promise<ChatDateSummary[]> {
    const response = await apiClient.get<ChatDateSummary[]>('/chat/dates', {
      params: { tzOffsetMinutes, ...(branch ? { branch } : {}) },
    });
    return response.data;
  },

  async sendMessage(content: string, branch?: string): Promise<GroupChatMessage> {
    const response = await apiClient.post<GroupChatMessage>('/chat/messages', {
      content,
      ...(branch ? { branch } : {}),
    });
    return response.data;
  },
};
