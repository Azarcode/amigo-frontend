import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { candidatesApi } from '../api/candidates.api';
import {
  ConvertLeadToCandidateDto,
  MarkJoinedDto,
  QueryCandidatesParams,
  ScheduleInterviewDto,
  UpdateCandidateDto,
  UpdateCandidateStatusDto,
} from '../types/candidate.types';

export const CANDIDATE_QUERY_KEYS = {
  all: ['candidates'] as const,
  lists: () => [...CANDIDATE_QUERY_KEYS.all, 'list'] as const,
  list: (params?: QueryCandidatesParams) => [...CANDIDATE_QUERY_KEYS.lists(), params] as const,
  details: () => [...CANDIDATE_QUERY_KEYS.all, 'detail'] as const,
  detail: (id: string) => [...CANDIDATE_QUERY_KEYS.details(), id] as const,
};

export function useCandidates(params?: QueryCandidatesParams) {
  return useQuery({
    queryKey: CANDIDATE_QUERY_KEYS.list(params),
    queryFn: () => candidatesApi.getCandidates(params),
  });
}

export function useCandidate(id: string) {
  return useQuery({
    queryKey: CANDIDATE_QUERY_KEYS.detail(id),
    queryFn: () => candidatesApi.getCandidateById(id),
    enabled: !!id,
  });
}

export function useConvertLeadToCandidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: ConvertLeadToCandidateDto) => candidatesApi.convertLead(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useUpdateCandidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateCandidateDto }) =>
      candidatesApi.updateCandidate(id, dto),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.detail(data.id) });
    },
  });
}

export function useUpdateCandidateStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateCandidateStatusDto }) =>
      candidatesApi.updateStatus(id, dto),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.detail(data.id) });
    },
  });
}

export function useScheduleInterview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: ScheduleInterviewDto }) =>
      candidatesApi.scheduleInterview(id, dto),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.detail(data.id) });
    },
  });
}

export function useApplyJobVacancy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, vacancyId, notes }: { id: string; vacancyId: string; notes?: string }) =>
      candidatesApi.applyVacancy(id, vacancyId, notes),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: ['companies'] });
    },
  });
}

export function useMarkCandidateJoined() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: MarkJoinedDto }) =>
      candidatesApi.markJoined(id, dto),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: ['companies'] });
    },
  });
}

export function useDeleteCandidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => candidatesApi.deleteCandidate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CANDIDATE_QUERY_KEYS.all });
    },
  });
}
