import { apiClient } from '@/lib/api/client';
import { PaginatedResult } from '@/types/common.types';
import {
  ConvertLeadToCandidateDto,
  JobCandidate,
  MarkJoinedDto,
  QueryCandidatesParams,
  ScheduleInterviewDto,
  UpdateCandidateDto,
  UpdateCandidateStatusDto,
} from '../types/candidate.types';

export const candidatesApi = {
  async getCandidates(params?: QueryCandidatesParams): Promise<PaginatedResult<JobCandidate>> {
    const response = await apiClient.get<PaginatedResult<JobCandidate>>('/candidates', {
      params,
    });
    return response.data;
  },

  async getCandidateById(id: string): Promise<JobCandidate> {
    const response = await apiClient.get<JobCandidate>(`/candidates/${id}`);
    return response.data;
  },

  async convertLead(dto: ConvertLeadToCandidateDto): Promise<JobCandidate> {
    const response = await apiClient.post<JobCandidate>('/candidates/convert-lead', dto);
    return response.data;
  },

  async updateCandidate(id: string, dto: UpdateCandidateDto): Promise<JobCandidate> {
    const response = await apiClient.patch<JobCandidate>(`/candidates/${id}`, dto);
    return response.data;
  },

  async updateStatus(id: string, dto: UpdateCandidateStatusDto): Promise<JobCandidate> {
    const response = await apiClient.patch<JobCandidate>(`/candidates/${id}/status`, dto);
    return response.data;
  },

  async scheduleInterview(id: string, dto: ScheduleInterviewDto): Promise<JobCandidate> {
    const response = await apiClient.post<JobCandidate>(`/candidates/${id}/interviews`, dto);
    return response.data;
  },

  async applyVacancy(id: string, vacancyId: string, notes?: string): Promise<JobCandidate> {
    const response = await apiClient.post<JobCandidate>(`/candidates/${id}/apply`, {
      vacancyId,
      notes,
    });
    return response.data;
  },

  async markJoined(id: string, dto: MarkJoinedDto): Promise<JobCandidate> {
    const response = await apiClient.post<JobCandidate>(`/candidates/${id}/mark-joined`, dto);
    return response.data;
  },

  async deleteCandidate(id: string): Promise<void> {
    await apiClient.delete(`/candidates/${id}`);
  },
};
