import { apiClient } from '@/lib/api/client';
import type {
  AgentServiceCharge,
  CollegeServiceCharge,
  ResolvedScRate,
  ScReportsResponse,
  SelectableScAgent,
  StudentServiceCharge,
} from '../types/service-charges.types';

export const serviceChargesApi = {
  getSelectableAgents: async (): Promise<SelectableScAgent[]> => {
    const res = await apiClient.get<SelectableScAgent[]>('/service-charges/agents');
    return res.data;
  },

  resolveRates: async (params: {
    collegeId?: string;
    collegeName?: string;
    courseId?: string;
    courseName?: string;
    isAgentAdmission?: boolean;
    agentId?: string;
    asOfDate?: string;
  }): Promise<ResolvedScRate> => {
    const res = await apiClient.get<ResolvedScRate>('/service-charges/resolve', { params });
    return res.data;
  },

  // College SC Chart
  getCollegeScList: async (params?: {
    search?: string;
    collegeId?: string;
    courseId?: string;
    status?: string;
  }): Promise<CollegeServiceCharge[]> => {
    const res = await apiClient.get<CollegeServiceCharge[]>('/service-charges/college-sc', {
      params,
    });
    return res.data;
  },

  createCollegeSc: async (data: {
    collegeId: string;
    courseId: string;
    offeredAmount: number;
    effectiveFrom: string;
    status?: 'ACTIVE' | 'INACTIVE';
    notes?: string;
  }): Promise<CollegeServiceCharge> => {
    const res = await apiClient.post<CollegeServiceCharge>('/service-charges/college-sc', data);
    return res.data;
  },

  updateCollegeSc: async (
    id: string,
    data: {
      collegeId?: string;
      courseId?: string;
      offeredAmount?: number;
      effectiveFrom?: string;
      status?: 'ACTIVE' | 'INACTIVE';
      notes?: string;
    },
  ): Promise<CollegeServiceCharge> => {
    const res = await apiClient.patch<CollegeServiceCharge>(
      `/service-charges/college-sc/${id}`,
      data,
    );
    return res.data;
  },

  deleteCollegeSc: async (id: string): Promise<void> => {
    await apiClient.delete(`/service-charges/college-sc/${id}`);
  },

  // Agent SC Chart
  getAgentScList: async (params?: {
    search?: string;
    agentId?: string;
    collegeId?: string;
    courseId?: string;
    status?: string;
  }): Promise<AgentServiceCharge[]> => {
    const res = await apiClient.get<AgentServiceCharge[]>('/service-charges/agent-sc', {
      params,
    });
    return res.data;
  },

  createAgentSc: async (data: {
    agentId?: string;
    collegeId: string;
    courseId: string;
    offeredAmount: number;
    effectiveFrom: string;
    status?: 'ACTIVE' | 'INACTIVE';
    notes?: string;
  }): Promise<AgentServiceCharge> => {
    const res = await apiClient.post<AgentServiceCharge>('/service-charges/agent-sc', data);
    return res.data;
  },

  updateAgentSc: async (
    id: string,
    data: {
      agentId?: string;
      collegeId?: string;
      courseId?: string;
      offeredAmount?: number;
      effectiveFrom?: string;
      status?: 'ACTIVE' | 'INACTIVE';
      notes?: string;
    },
  ): Promise<AgentServiceCharge> => {
    const res = await apiClient.patch<AgentServiceCharge>(
      `/service-charges/agent-sc/${id}`,
      data,
    );
    return res.data;
  },

  deleteAgentSc: async (id: string): Promise<void> => {
    await apiClient.delete(`/service-charges/agent-sc/${id}`);
  },

  // Student-wise SC
  getStudentSc: async (studentId: string): Promise<StudentServiceCharge | null> => {
    const res = await apiClient.get<StudentServiceCharge | null>(
      `/service-charges/students/${studentId}`,
    );
    return res.data;
  },

  upsertStudentSc: async (
    studentId: string,
    data: {
      collegeId?: string;
      collegeName?: string;
      courseId?: string;
      courseName?: string;
      isAgentAdmission: boolean;
      agentId?: string;
      collegeScOffered?: number;
      agentScOffered?: number;
      refreshFromMaster?: boolean;
      remarks?: string;
    },
  ): Promise<StudentServiceCharge> => {
    const res = await apiClient.post<StudentServiceCharge>(
      `/service-charges/students/${studentId}`,
      data,
    );
    return res.data;
  },

  recordScTransaction: async (
    studentId: string,
    data: {
      type: 'COLLEGE_COLLECTION' | 'AGENT_PAYMENT';
      amount: number;
      transactionDate?: string;
      paymentMode: string;
      referenceNumber?: string;
      remarks?: string;
    },
  ): Promise<StudentServiceCharge> => {
    const res = await apiClient.post<StudentServiceCharge>(
      `/service-charges/students/${studentId}/transactions`,
      data,
    );
    return res.data;
  },

  deleteScTransaction: async (
    studentId: string,
    transactionId: string,
  ): Promise<StudentServiceCharge> => {
    const res = await apiClient.delete<StudentServiceCharge>(
      `/service-charges/students/${studentId}/transactions/${transactionId}`,
    );
    return res.data;
  },

  // SC Reports
  getScReports: async (params?: {
    startDate?: string;
    endDate?: string;
    branch?: string;
    college?: string;
    course?: string;
    agentId?: string;
    admissionType?: string;
    search?: string;
  }): Promise<ScReportsResponse> => {
    const res = await apiClient.get<ScReportsResponse>('/service-charges/reports', {
      params,
    });
    return res.data;
  },
};
