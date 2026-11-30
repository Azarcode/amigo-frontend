import { apiClient } from '@/lib/api/client';
import { PaginatedResult } from '@/types/common.types';
import {
  AddEmployeeDto,
  Company,
  CompanyEmployeeItem,
  CompanyVacancyItem,
  CreateCompanyDto,
  CreateVacancyDto,
  QueryCompaniesParams,
  UpdateCompanyDto,
  UpdateEmployeeDto,
  UpdateVacancyDto,
} from '../types/company.types';

export const companiesApi = {
  async getCompanies(params?: QueryCompaniesParams): Promise<PaginatedResult<Company>> {
    const response = await apiClient.get<PaginatedResult<Company>>('/companies', {
      params,
    });
    return response.data;
  },

  async getCompanyById(id: string): Promise<Company> {
    const response = await apiClient.get<Company>(`/companies/${id}`);
    return response.data;
  },

  async createCompany(dto: CreateCompanyDto): Promise<Company> {
    const response = await apiClient.post<Company>('/companies', dto);
    return response.data;
  },

  async updateCompany(id: string, dto: UpdateCompanyDto): Promise<Company> {
    const response = await apiClient.patch<Company>(`/companies/${id}`, dto);
    return response.data;
  },

  async deleteCompany(id: string): Promise<void> {
    await apiClient.delete(`/companies/${id}`);
  },

  async createVacancy(companyId: string, dto: CreateVacancyDto): Promise<CompanyVacancyItem> {
    const response = await apiClient.post<CompanyVacancyItem>(`/companies/${companyId}/vacancies`, dto);
    return response.data;
  },

  async updateVacancy(
    companyId: string,
    vacancyId: string,
    dto: UpdateVacancyDto,
  ): Promise<CompanyVacancyItem> {
    const response = await apiClient.patch<CompanyVacancyItem>(
      `/companies/${companyId}/vacancies/${vacancyId}`,
      dto,
    );
    return response.data;
  },

  async deleteVacancy(companyId: string, vacancyId: string): Promise<void> {
    await apiClient.delete(`/companies/${companyId}/vacancies/${vacancyId}`);
  },

  async getVacancies(companyId: string): Promise<CompanyVacancyItem[]> {
    const response = await apiClient.get<CompanyVacancyItem[]>(`/companies/${companyId}/vacancies`);
    return response.data;
  },

  async addEmployee(companyId: string, dto: AddEmployeeDto): Promise<CompanyEmployeeItem> {
    const response = await apiClient.post<CompanyEmployeeItem>(
      `/companies/${companyId}/employees`,
      dto,
    );
    return response.data;
  },

  async updateEmployee(
    companyId: string,
    employeeId: string,
    dto: UpdateEmployeeDto,
  ): Promise<CompanyEmployeeItem> {
    const response = await apiClient.patch<CompanyEmployeeItem>(
      `/companies/${companyId}/employees/${employeeId}`,
      dto,
    );
    return response.data;
  },

  async deleteEmployee(companyId: string, employeeId: string): Promise<void> {
    await apiClient.delete(`/companies/${companyId}/employees/${employeeId}`);
  },
};
