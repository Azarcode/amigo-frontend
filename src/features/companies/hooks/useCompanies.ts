import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { companiesApi } from '../api/companies.api';
import {
  AddEmployeeDto,
  CreateCompanyDto,
  CreateVacancyDto,
  QueryCompaniesParams,
  UpdateCompanyDto,
  UpdateEmployeeDto,
  UpdateVacancyDto,
} from '../types/company.types';

export const COMPANY_QUERY_KEYS = {
  all: ['companies'] as const,
  lists: () => [...COMPANY_QUERY_KEYS.all, 'list'] as const,
  list: (params?: QueryCompaniesParams) => [...COMPANY_QUERY_KEYS.lists(), params] as const,
  details: () => [...COMPANY_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...COMPANY_QUERY_KEYS.details(), id] as const,
  vacancies: (companyId: string) => [...COMPANY_QUERY_KEYS.detail(companyId), 'vacancies'] as const,
};

export function useCompanies(params?: QueryCompaniesParams) {
  return useQuery({
    queryKey: COMPANY_QUERY_KEYS.list(params),
    queryFn: () => companiesApi.getCompanies(params),
  });
}

export function useCompany(id: string) {
  return useQuery({
    queryKey: COMPANY_QUERY_KEYS.detail(id),
    queryFn: () => companiesApi.getCompanyById(id),
    enabled: !!id,
  });
}

export function useCompanyVacancies(companyId: string) {
  return useQuery({
    queryKey: COMPANY_QUERY_KEYS.vacancies(companyId),
    queryFn: () => companiesApi.getVacancies(companyId),
    enabled: !!companyId,
  });
}

export function useCreateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateCompanyDto) => companiesApi.createCompany(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.all });
    },
  });
}

export function useUpdateCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateCompanyDto }) =>
      companiesApi.updateCompany(id, dto),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.detail(data.id) });
    },
  });
}

export function useDeleteCompany() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => companiesApi.deleteCompany(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.all });
    },
  });
}

export function useCreateVacancy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId, dto }: { companyId: string; dto: CreateVacancyDto }) =>
      companiesApi.createVacancy(companyId, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.detail(variables.companyId) });
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.vacancies(variables.companyId) });
    },
  });
}

export function useUpdateVacancy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      vacancyId,
      dto,
    }: {
      companyId: string;
      vacancyId: string;
      dto: UpdateVacancyDto;
    }) => companiesApi.updateVacancy(companyId, vacancyId, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.detail(variables.companyId) });
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.vacancies(variables.companyId) });
    },
  });
}

export function useDeleteVacancy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId, vacancyId }: { companyId: string; vacancyId: string }) =>
      companiesApi.deleteVacancy(companyId, vacancyId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.detail(variables.companyId) });
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.vacancies(variables.companyId) });
    },
  });
}

export function useAddEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId, dto }: { companyId: string; dto: AddEmployeeDto }) =>
      companiesApi.addEmployee(companyId, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.detail(variables.companyId) });
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
    },
  });
}

export function useUpdateEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      companyId,
      employeeId,
      dto,
    }: {
      companyId: string;
      employeeId: string;
      dto: UpdateEmployeeDto;
    }) => companiesApi.updateEmployee(companyId, employeeId, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.detail(variables.companyId) });
    },
  });
}

export function useDeleteEmployee() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ companyId, employeeId }: { companyId: string; employeeId: string }) =>
      companiesApi.deleteEmployee(companyId, employeeId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: COMPANY_QUERY_KEYS.detail(variables.companyId) });
      queryClient.invalidateQueries({ queryKey: ['candidates'] });
    },
  });
}
