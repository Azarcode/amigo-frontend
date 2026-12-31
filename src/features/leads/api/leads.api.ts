import { apiClient } from '@/lib/api/client';
import { PaginatedResult } from '@/types/common.types';
import {
  CreateLeadDto,
  FollowUpRemindersResult,
  Lead,
  LeadCsvImportConfirmResult,
  LeadCsvImportPreviewResult,
  LeadReferralItem,
  QueryLeadsDto,
  QueryReferralsParams,
  QueryStaffPerformanceParams,
  ReferralPersonRef,
  ReferralType,
  Sector,
  StaffPerformanceResult,
  UpdateLeadDto,
  UpdateLeadStatusDto,
} from '../types/lead.types';

export const leadsApi = {
  async getLeads(params?: QueryLeadsDto): Promise<PaginatedResult<Lead>> {
    const response = await apiClient.get<PaginatedResult<Lead>>('/leads', {
      params,
    });
    return response.data;
  },

  async getLeadById(id: string): Promise<Lead> {
    const response = await apiClient.get<Lead>(`/leads/${id}`);
    return response.data;
  },

  async createLead(dto: CreateLeadDto): Promise<Lead> {
    const response = await apiClient.post<Lead>('/leads', dto);
    return response.data;
  },

  async updateLead(id: string, dto: UpdateLeadDto): Promise<Lead> {
    const response = await apiClient.patch<Lead>(`/leads/${id}`, dto);
    return response.data;
  },

  async updateLeadStatus(
    id: string,
    dto: UpdateLeadStatusDto,
  ): Promise<Lead> {
    const response = await apiClient.patch<Lead>(`/leads/${id}/status`, dto);
    return response.data;
  },

  async reassignAdmins(id: string, adminIds: string[]): Promise<Lead> {
    const response = await apiClient.patch<Lead>(`/leads/${id}/admins`, { adminIds });
    return response.data;
  },

  async convertToCompany(
    id: string,
    dto?: Record<string, unknown>,
  ): Promise<{ message: string; company: { id: string; name: string } }> {
    const response = await apiClient.post(`/leads/${id}/convert-to-company`, dto ?? {});
    return response.data;
  },

  async deleteLead(id: string): Promise<void> {
    await apiClient.delete(`/leads/${id}`);
  },

  async getFollowUpReminders(params?: {
    todayStart?: string;
    todayEnd?: string;
    branch?: string;
  }): Promise<FollowUpRemindersResult> {
    const response = await apiClient.get<FollowUpRemindersResult>(
      '/leads/reminders/today',
      { params },
    );
    return response.data;
  },

  async getStaffPerformance(
    params?: QueryStaffPerformanceParams,
  ): Promise<StaffPerformanceResult> {
    const response = await apiClient.get<StaffPerformanceResult>(
      '/leads/analytics/staff-performance',
      { params },
    );
    return response.data;
  },

  async checkDuplicate(phone: string, email?: string, sector?: Sector): Promise<Lead[]> {
    const response = await apiClient.get<Lead[]>('/leads/check-duplicate', {
      params: { phone, ...(email ? { email } : {}), ...(sector ? { sector } : {}) },
    });
    return response.data;
  },

  async previewCsvImport(file: File, sector?: Sector): Promise<LeadCsvImportPreviewResult> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post<LeadCsvImportPreviewResult>(
      '/leads/import/preview',
      formData,
      {
        params: sector ? { sector } : undefined,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data;
  },

  async confirmCsvImport(file: File, sector?: Sector): Promise<LeadCsvImportConfirmResult> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await apiClient.post<LeadCsvImportConfirmResult>(
      '/leads/import/confirm',
      formData,
      {
        params: sector ? { sector } : undefined,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data;
  },

  async getReferralPersons(type?: ReferralType): Promise<ReferralPersonRef[]> {
    const response = await apiClient.get<ReferralPersonRef[]>('/leads/referrals/persons', {
      params: type ? { type } : undefined,
    });
    return response.data;
  },

  async getReferrals(params?: QueryReferralsParams): Promise<PaginatedResult<LeadReferralItem>> {
    const response = await apiClient.get<PaginatedResult<LeadReferralItem>>('/leads/referrals', {
      params,
    });
    return response.data;
  },
};
