import { apiClient } from '@/lib/api/client';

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
  createBranch: async (data: any) => {
    const res = await apiClient.post<any>('/education/branches', data);
    return res.data;
  },

  // Fee Structures
  getFeeStructures: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any[]>('/education/fee-structures', { params });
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

  // Admissions
  getAdmissions: async (params?: Record<string, any>) => {
    const res = await apiClient.get<{ data: any[]; meta: any }>('/education/admissions', { params });
    return res.data;
  },
  updateAdmissionStatus: async (studentId: string, status: string, remarks?: string) => {
    const res = await apiClient.patch<any>(`/education/admissions/${studentId}/status`, { status, remarks });
    return res.data;
  },

  // AMIGO Fees
  getAmigoFees: async (params?: Record<string, any>) => {
    const res = await apiClient.get<{ data: any[]; totals: any; meta: any }>('/education/fees/amigo', { params });
    return res.data;
  },
  getAmigoFeeByStudentId: async (studentId: string) => {
    const res = await apiClient.get<any>(`/education/fees/amigo/${studentId}`);
    return res.data;
  },
  setAmigoFeeStructure: async (studentId: string, data: any) => {
    const res = await apiClient.post<any>(`/education/fees/amigo/${studentId}/structure`, data);
    return res.data;
  },
  recordAmigoFeePayment: async (studentId: string, data: any) => {
    const res = await apiClient.post<any>(`/education/fees/amigo/${studentId}/payments`, data);
    return res.data;
  },
  deleteAmigoFeePayment: async (paymentId: string, reason: string) => {
    const res = await apiClient.delete<any>(`/education/fees/amigo/payments/${paymentId}`, {
      data: { reason },
    });
    return res.data;
  },

  // College Fees
  getCollegeFees: async (params?: Record<string, any>) => {
    const res = await apiClient.get<{ data: any[]; totals: any; meta: any }>('/education/fees/college', { params });
    return res.data;
  },
  getCollegeFeeByStudentId: async (studentId: string) => {
    const res = await apiClient.get<any>(`/education/fees/college/${studentId}`);
    return res.data;
  },
  setCollegeFeeStructure: async (studentId: string, data: any) => {
    const res = await apiClient.post<any>(`/education/fees/college/${studentId}/structure`, data);
    return res.data;
  },
  recordCollegeFeePayment: async (studentId: string, data: any) => {
    const res = await apiClient.post<any>(`/education/fees/college/${studentId}/payments`, data);
    return res.data;
  },
  deleteCollegeFeePayment: async (paymentId: string, reason: string) => {
    const res = await apiClient.delete<any>(`/education/fees/college/payments/${paymentId}`, {
      data: { reason },
    });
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

  // Couriers
  getCouriers: async (params?: Record<string, any>) => {
    const res = await apiClient.get<any[]>('/education/couriers', { params });
    return res.data;
  },
  createCourier: async (data: any) => {
    const res = await apiClient.post<any>('/education/couriers', data);
    return res.data;
  },
  updateCourierStatus: async (id: string, data: any) => {
    const res = await apiClient.patch<any>(`/education/couriers/${id}/status`, data);
    return res.data;
  },
  deleteCourier: async (id: string) => {
    const res = await apiClient.delete<any>(`/education/couriers/${id}`);
    return res.data;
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
