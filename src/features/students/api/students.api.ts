import { apiClient } from '@/lib/api/client';
import {
  AddActivityDto,
  ConfirmDocumentUploadDto,
  ConvertLeadDto,
  CreateManualStudentDto,
  CreateDocumentPresignedUrlDto,
  PaginatedStudentsResponse,
  QueryStudentPaymentsParams,
  QueryStudentsParams,
  ReassignAgentDto,
  ReassignStudentAdminsDto,
  RecordBatchPaymentDto,
  RecordPaymentDto,
  Student,
  StudentActivity,
  StudentDocument,
  StudentPayment,
  StudentPaymentsResponse,
  UpdatePaymentDto,
  UpdateStatusDto,
  UpdateStudentDto,
} from '../types/student.types';

export const studentsApi = {
  async convertLead(dto: ConvertLeadDto): Promise<Student> {
    const response = await apiClient.post<Student>('/students/convert-lead', dto);
    return response.data;
  },

  async createStudent(dto: CreateManualStudentDto): Promise<Student> {
    const response = await apiClient.post<Student>('/students', dto);
    return response.data;
  },

  async getStudents(params?: QueryStudentsParams): Promise<PaginatedStudentsResponse> {
    const response = await apiClient.get<PaginatedStudentsResponse>('/students', {
      params,
    });
    return response.data;
  },

  async getStudentById(id: string): Promise<Student> {
    const response = await apiClient.get<Student>(`/students/${id}`);
    return response.data;
  },

  async updateStudent(id: string, dto: UpdateStudentDto): Promise<Student> {
    const response = await apiClient.patch<Student>(`/students/${id}`, dto);
    return response.data;
  },

  async deleteStudent(id: string): Promise<void> {
    await apiClient.delete(`/students/${id}`);
  },

  async getDocumentPresignedUploadUrl(
    id: string,
    dto: CreateDocumentPresignedUrlDto,
  ): Promise<{ uploadUrl: string; key: string; bucket: string; expiresIn: number }> {
    const response = await apiClient.post<{
      uploadUrl: string;
      key: string;
      bucket: string;
      expiresIn: number;
    }>(`/students/${id}/documents/presigned-url`, dto);
    return response.data;
  },

  async confirmDocumentUpload(
    id: string,
    dto: ConfirmDocumentUploadDto,
  ): Promise<StudentDocument> {
    const response = await apiClient.post<StudentDocument>(
      `/students/${id}/documents/confirm`,
      dto,
    );
    return response.data;
  },

  async uploadDocumentDirect(id: string, formData: FormData): Promise<StudentDocument> {
    const response = await apiClient.post<StudentDocument>(
      `/students/${id}/documents/direct`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    );
    return response.data;
  },

  async getDocumentDownloadUrl(
    studentId: string,
    documentId: string,
  ): Promise<{ downloadUrl: string; fileName: string; mimeType: string }> {
    const response = await apiClient.get<{
      downloadUrl: string;
      fileName: string;
      mimeType: string;
    }>(`/students/${studentId}/documents/${documentId}/url`);
    return response.data;
  },

  async deleteDocument(studentId: string, documentId: string): Promise<void> {
    await apiClient.delete(`/students/${studentId}/documents/${documentId}`);
  },

  async getPayments(
    id: string,
    params?: QueryStudentPaymentsParams,
  ): Promise<StudentPaymentsResponse> {
    const response = await apiClient.get<StudentPaymentsResponse>(`/students/${id}/payments`, {
      params,
    });
    return response.data;
  },

  async recordPayment(id: string, dto: RecordPaymentDto): Promise<StudentPayment> {
    const response = await apiClient.post<StudentPayment>(`/students/${id}/payments`, dto);
    return response.data;
  },

  async recordPaymentsBatch(id: string, dto: RecordBatchPaymentDto): Promise<StudentPayment[]> {
    const response = await apiClient.post<StudentPayment[]>(`/students/${id}/payments/batch`, dto);
    return response.data;
  },

  async updatePayment(
    studentId: string,
    paymentId: string,
    dto: UpdatePaymentDto,
  ): Promise<StudentPayment> {
    const response = await apiClient.patch<StudentPayment>(
      `/students/${studentId}/payments/${paymentId}`,
      dto,
    );
    return response.data;
  },

  async deletePayment(studentId: string, paymentId: string): Promise<Student> {
    const response = await apiClient.delete<Student>(
      `/students/${studentId}/payments/${paymentId}`,
    );
    return response.data;
  },

  async updateStatus(id: string, dto: UpdateStatusDto): Promise<Student> {
    const response = await apiClient.patch<Student>(`/students/${id}/status`, dto);
    return response.data;
  },

  async reassignAgent(id: string, dto: ReassignAgentDto): Promise<Student> {
    const response = await apiClient.patch<Student>(`/students/${id}/agent`, dto);
    return response.data;
  },

  async reassignAdmins(id: string, dto: ReassignStudentAdminsDto): Promise<Student> {
    const response = await apiClient.patch<Student>(`/students/${id}/admins`, dto);
    return response.data;
  },

  async addActivity(id: string, dto: AddActivityDto): Promise<StudentActivity> {
    const response = await apiClient.post<StudentActivity>(`/students/${id}/activities`, dto);
    return response.data;
  },
};
