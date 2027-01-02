import { apiClient } from '@/lib/api/client';
import type {
  BatchStudentSearchResult,
  CourierStatus,
  DocumentBatch,
} from '../types/courier.types';

export const educationApi = {
  // Dashboard & Reports
  getDashboardStats: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any>('/education/dashboard/stats', { params });
    return res.data;
  },
  getReports: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any>('/education/reports', { params });
    return res.data;
  },

  // Colleges
  getColleges: async (params?: Record<string, any>) => {
    const res = await apiClient.get<{ data: any[]; meta: any }>('/education/colleges', { params });
    return res.data;
  },
  getCollegeById: async (id: string) => {
    const res = await apiClient.get<any>(`/education/colleges/${id}`);
    return res.data;
  },
  createCollege: async (data: any) => {
    const res = await apiClient.post<any>('/education/colleges', data);
    return res.data;
  },
  updateCollege: async (id: string, data: any) => {
    const res = await apiClient.patch<any>(`/education/colleges/${id}`, data);
    return res.data;
  },
  deleteCollege: async (id: string) => {
    const res = await apiClient.delete<any>(`/education/colleges/${id}`);
    return res.data;
  },

  // Courses
  getCourses: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any[]>('/education/courses', { params });
    return res.data;
  },
  createCourse: async (data: any) => {
    const res = await apiClient.post<any>('/education/courses', data);
    return res.data;
  },
  updateCourse: async (id: string, data: any) => {
    const res = await apiClient.patch<any>(`/education/courses/${id}`, data);
    return res.data;
  },
  deleteCourse: async (id: string) => {
    const res = await apiClient.delete<any>(`/education/courses/${id}`);
    return res.data;
  },

  // Branches
  getBranches: async () => {
    const res = await apiClient.get<any[]>('/education/branches');
    return res.data;
  },
  getAcademicYears: async () => {
    const res = await apiClient.get<string[]>('/education/academic-years');
    return res.data;
  },
  createBranch: async (data: any) => {
    const res = await apiClient.post<any>('/education/branches', data);
    return res.data;
  },

  // Fee Structures
  getFeeStructures: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any[]>('/education/fee-structures', { params });
    return res.data;
  },
  getFeeLedger: async (params?: Record<string, any>) => {
    const res = await apiClient.get<{
      records: any[];
      transactions: any[];
      summary: {
        totalStudents?: number;
        totalRecords: number;
        totalTransactions: number;
        totalFees?: number;
        totalDiscountsApplied?: number;
        totalFee: number;
        totalPaid: number;
        totalPending?: number;
        balanceDue: number;
        filteredPaymentAmount: number;
      };
    }>('/education/fee-ledger', { params });
    return res.data;
  },
  getFeeTracking: async (params?: Record<string, any>) => {
    const res = await apiClient.get<{
      records: any[];
      summary: {
        totalStudents: number;
        totalFees: number;
        totalPaid: number;
        totalPending: number;
        totalDiscountsApplied: number;
      };
    }>('/education/fee-tracking', { params });
    return res.data;
  },
  createFeeStructure: async (data: any) => {
    const res = await apiClient.post<any>('/education/fee-structures', data);
    return res.data;
  },
  updateFeeStructure: async (id: string, data: any) => {
    const res = await apiClient.patch<any>(`/education/fee-structures/${id}`, data);
    return res.data;
  },
  deleteFeeStructure: async (id: string) => {
    const res = await apiClient.delete<any>(`/education/fee-structures/${id}`);
    return res.data;
  },
  getAgentCollections: async (params?: {
    search?: string;
    agentId?: string;
    branch?: string;
    college?: string;
    course?: string;
    collectionStatus?: string;
  }) => {
    const res = await apiClient.get<{
      overview: {
        totalAgentCollectionAmount: number;
        totalAmountCollected: number;
        totalPendingCollection: number;
        numberOfAgents: number;
        numberOfReferredStudents: number;
      };
      agents: Array<{
        agentId: string;
        agentName: string;
        branch: string | null;
        studentsReferredCount: number;
        totalAgentCollectionAmount: number;
        amountCollected: number;
        remainingAmountPending: number;
        students: Array<{
          studentRecordId: string;
          studentId: string;
          leadId: string | null;
          leadCode: string | null;
          studentName: string;
          branch: string | null;
          college: string | null;
          course: string | null;
          totalAgentCollectionAmount: number;
          amountCollected: number;
          remainingAmount: number;
          collectionStatus: 'COLLECTED' | 'PARTIALLY_COLLECTED' | 'PENDING';
        }>;
      }>;
      agentOptions: Array<{ id: string; name: string; branch: string | null }>;
    }>('/education/agent-collections', { params });
    return res.data;
  },

  // Admissions
  getAdmissions: async (params?: Record<string, any>) => {
    const res = await apiClient.get<{ data: any[]; meta: any }>('/education/admissions', { params });
    return res.data;
  },
  updateAdmissionStatus: async (studentId: string, status: string, remarks?: string) => {
    const res = await apiClient.patch<any>(`/education/admissions/${studentId}/status`, { status, remarks });
    return res.data;
  },

  // Agents
  getAgents: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any[]>('/education/agents', { params });
    return res.data;
  },
  getAgentById: async (id: string) => {
    const res = await apiClient.get<any>(`/education/agents/${id}`);
    return res.data;
  },
  getAgentAssociatedRecords: async (id: string, sector?: string) => {
    const res = await apiClient.get<any>(`/education/agents/${id}/associated-records`, {
      params: sector ? { sector } : undefined,
    });
    return res.data;
  },
  createAgent: async (data: any) => {
    const res = await apiClient.post<any>('/education/agents', data);
    return res.data;
  },
  updateAgent: async (id: string, data: any) => {
    const res = await apiClient.patch<any>(`/education/agents/${id}`, data);
    return res.data;
  },
  addAgentCommission: async (agentId: string, data: any) => {
    const res = await apiClient.post<any>(`/education/agents/${agentId}/commissions`, data);
    return res.data;
  },
  recordAgentPayment: async (agentId: string, data: any) => {
    const res = await apiClient.post<any>(`/education/agents/${agentId}/payments`, data);
    return res.data;
  },
  deleteAgent: async (id: string) => {
    const res = await apiClient.delete<any>(`/education/agents/${id}`);
    return res.data;
  },
  deleteAgentCommission: async (agentId: string, commissionId: string) => {
    const res = await apiClient.delete<any>(`/education/agents/${agentId}/commissions/${commissionId}`);
    return res.data;
  },
  deleteAgentPayment: async (agentId: string, paymentId: string) => {
    const res = await apiClient.delete<any>(`/education/agents/${agentId}/payments/${paymentId}`);
    return res.data;
  },

  // Batch-Based Document Tracking
  getDocumentBatches: async (params?: Record<string, any>): Promise<DocumentBatch[]> => {
    const res = await apiClient.get<DocumentBatch[]>('/education/document-batches', { params });
    return res.data;
  },
  getDocumentBatchById: async (id: string): Promise<DocumentBatch> => {
    const res = await apiClient.get<DocumentBatch>(`/education/document-batches/${id}`);
    return res.data;
  },
  searchStudentsForBatch: async (
    q: string,
    batchId?: string,
  ): Promise<BatchStudentSearchResult[]> => {
    const res = await apiClient.get<BatchStudentSearchResult[]>(
      '/education/document-batches/students/search',
      { params: { q: q || undefined, batchId: batchId || undefined } },
    );
    return res.data;
  },
  createDocumentBatch: async (data: {
    batchName: string;
    sendingBranch: string;
    remarks?: string;
  }): Promise<DocumentBatch> => {
    const res = await apiClient.post<DocumentBatch>('/education/document-batches', data);
    return res.data;
  },
  updateDocumentBatch: async (
    id: string,
    data: { batchName?: string; sendingBranch?: string; remarks?: string },
  ): Promise<DocumentBatch> => {
    const res = await apiClient.patch<DocumentBatch>(`/education/document-batches/${id}`, data);
    return res.data;
  },
  deleteDocumentBatch: async (id: string) => {
    const res = await apiClient.delete<any>(`/education/document-batches/${id}`);
    return res.data;
  },
  addStudentsToBatch: async (
    batchId: string,
    data: { studentIds: string[]; dispatchGroupId?: string },
  ): Promise<DocumentBatch> => {
    const res = await apiClient.post<DocumentBatch>(
      `/education/document-batches/${batchId}/students`,
      data,
    );
    return res.data;
  },
  updateBatchStudentDocuments: async (
    batchId: string,
    batchStudentId: string,
    data: {
      selectedDocuments?: string[];
      otherDocuments?: string;
      remarks?: string;
      dispatchGroupId?: string;
    },
  ): Promise<DocumentBatch> => {
    const res = await apiClient.patch<DocumentBatch>(
      `/education/document-batches/${batchId}/students/${batchStudentId}`,
      data,
    );
    return res.data;
  },
  removeStudentFromBatch: async (
    batchId: string,
    batchStudentId: string,
  ): Promise<DocumentBatch> => {
    const res = await apiClient.delete<DocumentBatch>(
      `/education/document-batches/${batchId}/students/${batchStudentId}`,
    );
    return res.data;
  },
  createDispatchGroup: async (batchId: string, data: any): Promise<DocumentBatch> => {
    const res = await apiClient.post<DocumentBatch>(
      `/education/document-batches/${batchId}/dispatch-groups`,
      data,
    );
    return res.data;
  },
  updateDispatchGroup: async (
    batchId: string,
    groupId: string,
    data: any,
  ): Promise<DocumentBatch> => {
    const res = await apiClient.patch<DocumentBatch>(
      `/education/document-batches/${batchId}/dispatch-groups/${groupId}`,
      data,
    );
    return res.data;
  },
  updateDispatchGroupStatus: async (
    batchId: string,
    groupId: string,
    data: { status: CourierStatus; remarks?: string },
  ): Promise<DocumentBatch> => {
    const res = await apiClient.patch<DocumentBatch>(
      `/education/document-batches/${batchId}/dispatch-groups/${groupId}/status`,
      data,
    );
    return res.data;
  },
  deleteDispatchGroup: async (batchId: string, groupId: string): Promise<DocumentBatch> => {
    const res = await apiClient.delete<DocumentBatch>(
      `/education/document-batches/${batchId}/dispatch-groups/${groupId}`,
    );
    return res.data;
  },
  createBatchMovement: async (batchId: string, data: any): Promise<DocumentBatch> => {
    const res = await apiClient.post<DocumentBatch>(
      `/education/document-batches/${batchId}/movements`,
      data,
    );
    return res.data;
  },
  updateBatchMovement: async (
    batchId: string,
    movementId: string,
    data: any,
  ): Promise<DocumentBatch> => {
    const res = await apiClient.patch<DocumentBatch>(
      `/education/document-batches/${batchId}/movements/${movementId}`,
      data,
    );
    return res.data;
  },
  uploadBatchFile: async (
    batchId: string,
    file: File,
  ): Promise<{ fileUrl: string; fileName: string; size: number; contentType: string }> => {
    const formData = new FormData();
    formData.append('batchId', batchId);
    formData.append('file', file);
    const res = await apiClient.post('/education/document-batches/upload-file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  fetchBatchFileBlobUrl: async (key: string): Promise<string> => {
    const res = await apiClient.get('/education/document-batches/files/view', {
      params: { key },
      responseType: 'blob',
    });
    return URL.createObjectURL(res.data as Blob);
  },

  // Notifications
  getNotifications: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any[]>('/education/notifications', { params });
    return res.data;
  },
  createNotification: async (data: any) => {
    const res = await apiClient.post<any>('/education/notifications', data);
    return res.data;
  },
  updateNotification: async (id: string, data: any) => {
    const res = await apiClient.patch<any>(`/education/notifications/${id}`, data);
    return res.data;
  },
  completeNotification: async (id: string) => {
    const res = await apiClient.patch<any>(`/education/notifications/${id}/complete`);
    return res.data;
  },
  reopenNotification: async (id: string) => {
    const res = await apiClient.patch<any>(`/education/notifications/${id}/reopen`);
    return res.data;
  },
  deleteNotification: async (id: string) => {
    const res = await apiClient.delete<any>(`/education/notifications/${id}`);
    return res.data;
  },

  // Visitors
  getVisitors: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any[]>('/education/visitors', { params });
    return res.data;
  },
  createVisitor: async (data: any) => {
    const res = await apiClient.post<any>('/education/visitors', data);
    return res.data;
  },
  updateVisitor: async (id: string, data: any) => {
    const res = await apiClient.patch<any>(`/education/visitors/${id}`, data);
    return res.data;
  },
  updateVisitorStatus: async (id: string, data: any) => {
    const res = await apiClient.patch<any>(`/education/visitors/${id}/status`, data);
    return res.data;
  },
  deleteVisitor: async (id: string) => {
    const res = await apiClient.delete<any>(`/education/visitors/${id}`);
    return res.data;
  },

  // HR & Payroll
  getEmployees: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any[]>('/education/hr/employees', { params });
    return res.data;
  },
  getEmployeeById: async (id: string) => {
    const res = await apiClient.get<any>(`/education/hr/employees/${id}`);
    return res.data;
  },
  createEmployee: async (data: any) => {
    const res = await apiClient.post<any>('/education/hr/employees', data);
    return res.data;
  },
  updateEmployee: async (id: string, data: any) => {
    const res = await apiClient.patch<any>(`/education/hr/employees/${id}`, data);
    return res.data;
  },
  deleteEmployee: async (id: string) => {
    const res = await apiClient.delete<any>(`/education/hr/employees/${id}`);
    return res.data;
  },
  recordAttendance: async (data: any) => {
    const res = await apiClient.post<any>('/education/hr/attendance', data);
    return res.data;
  },
  getAttendance: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any[]>('/education/hr/attendance', { params });
    return res.data;
  },
  getPayrolls: async (params?: { month?: string; branch?: string } | string) => {
    const query = typeof params === 'string' ? { month: params } : params;
    const res = await apiClient.get<any[]>('/education/hr/payroll', { params: query });
    return res.data;
  },
  generatePayroll: async (data: { month: string; branch?: string }) => {
    const { branch, ...body } = data;
    const res = await apiClient.post<any>('/education/hr/payroll/generate', body, {
      params: branch && branch !== 'ALL' ? { branch } : undefined,
    });
    return res.data;
  },
  paySalary: async (id: string, data: any) => {
    const res = await apiClient.patch<any>(`/education/hr/payroll/${id}/pay`, data);
    return res.data;
  },
  deletePayroll: async (id: string) => {
    const res = await apiClient.delete<any>(`/education/hr/payroll/${id}`);
    return res.data;
  },

  // Expenses
  getExpenses: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any[]>('/education/expenses', { params });
    return res.data;
  },
  createExpense: async (data: any) => {
    const res = await apiClient.post<any>('/education/expenses', data);
    return res.data;
  },
  approveExpense: async (id: string, status: 'APPROVED' | 'REJECTED') => {
    const res = await apiClient.patch<any>(`/education/expenses/${id}/approve`, { status });
    return res.data;
  },
  deleteExpense: async (id: string) => {
    const res = await apiClient.delete<any>(`/education/expenses/${id}`);
    return res.data;
  },

  // Permissions (Super Admin)
  updateUserPermissions: async (userId: string, data: any) => {
    const res = await apiClient.patch<any>(`/users/${userId}/permissions`, data);
    return res.data;
  },

  // Duplicate enquiry check
  checkDuplicateEnquiry: async (phone: string, email?: string) => {
    const res = await apiClient.get<any[]>('/leads/check-duplicate', { params: { phone, email } });
    return res.data;
  },
};
