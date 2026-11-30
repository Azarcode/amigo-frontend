import { Role } from '@/features/auth/types/auth.types';

export type CandidateStatus =
  | 'REGISTERED'
  | 'PROFILE_REVIEWED'
  | 'SHORTLISTED'
  | 'INTERVIEW_SCHEDULED'
  | 'INTERVIEW_COMPLETED'
  | 'SELECTED'
  | 'OFFER_RELEASED'
  | 'JOINED'
  | 'REJECTED';

export interface AssignedStaffRef {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface CandidateAdminRef {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface CandidateStatusHistoryItem {
  id: string;
  fromStatus: CandidateStatus;
  toStatus: CandidateStatus;
  remarks?: string | null;
  changedById?: string | null;
  changedBy?: AssignedStaffRef | null;
  createdAt: string;
}

export interface CandidateActivityItem {
  id: string;
  action: string;
  description: string;
  performedById?: string | null;
  performedBy?: AssignedStaffRef | null;
  createdAt: string;
}

export interface CandidateDocumentItem {
  id: string;
  documentType: string;
  title: string;
  fileKey: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  createdAt: string;
}

export interface InterviewHistoryItem {
  id: string;
  interviewRound: string;
  scheduledAt: string;
  interviewer?: string | null;
  interviewType?: string | null;
  locationOrUrl?: string | null;
  status: string;
  feedback?: string | null;
  rating?: number | null;
  conductedBy?: AssignedStaffRef | null;
  createdAt: string;
}

export interface JobApplicationItem {
  id: string;
  vacancyId: string;
  vacancyTitle: string;
  companyName: string;
  status: string;
  notes?: string | null;
  appliedAt: string;
}

export interface PlacementHistoryItem {
  id: string;
  companyName: string;
  designation: string;
  packageOffered?: number | null;
  placedDate: string;
  remarks?: string | null;
}

export interface JobCandidate {
  id: string;
  leadId?: string | null;
  name: string;
  email?: string | null;
  phone: string;
  alternatePhone?: string | null;
  dob?: string | null;
  gender?: string | null;
  currentLocation?: string | null;
  address?: string | null;
  educationalQualification?: string | null;
  jobPreference?: string | null;
  preferredIndustry?: string | null;
  workExperience?: string | null;
  currentEmploymentStatus?: string | null;
  expectedSalary?: string | null;
  currentSalary?: string | null;
  expectedJobLocation?: string | null;
  skills?: string | null;
  resumeUrl?: string | null;
  status: CandidateStatus;
  branch?: string | null;
  assignedAgentId?: string | null;
  assignedAgent?: AssignedStaffRef | null;
  remarks?: string | null;
  convertedAt: string;
  createdAt: string;
  updatedAt: string;

  assignedAdmins?: CandidateAdminRef[];
  applications?: JobApplicationItem[];
  interviewHistories?: InterviewHistoryItem[];
  statusHistories?: CandidateStatusHistoryItem[];
  activities?: CandidateActivityItem[];
  documents?: CandidateDocumentItem[];
  placements?: PlacementHistoryItem[];
}

export interface QueryCandidatesParams {
  page?: number;
  limit?: number;
  status?: CandidateStatus;
  jobPreference?: string;
  assignedAgentId?: string;
  branch?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ConvertLeadToCandidateDto {
  leadId: string;
  name: string;
  phone: string;
  email?: string;
  dob?: string;
  gender?: string;
  currentLocation?: string;
  address?: string;
  educationalQualification?: string;
  jobPreference?: string;
  preferredIndustry?: string;
  workExperience?: string;
  currentEmploymentStatus?: string;
  expectedSalary?: string;
  currentSalary?: string;
  expectedJobLocation?: string;
  skills?: string;
  resumeUrl?: string;
  assignedAgentId?: string;
  branch?: string;
  adminIds?: string[];
  remarks?: string;
}

export interface UpdateCandidateDto {
  name?: string;
  phone?: string;
  email?: string;
  dob?: string;
  gender?: string;
  currentLocation?: string;
  address?: string;
  educationalQualification?: string;
  jobPreference?: string;
  preferredIndustry?: string;
  workExperience?: string;
  currentEmploymentStatus?: string;
  expectedSalary?: string;
  currentSalary?: string;
  expectedJobLocation?: string;
  skills?: string;
  resumeUrl?: string;
  assignedAgentId?: string;
  branch?: string;
  adminIds?: string[];
  remarks?: string;
}

export interface UpdateCandidateStatusDto {
  status: CandidateStatus;
  remarks?: string;
}

export interface ScheduleInterviewDto {
  applicationId?: string;
  interviewRound: string;
  scheduledAt: string;
  interviewer?: string;
  interviewType?: string;
  locationOrUrl?: string;
  feedback?: string;
  rating?: number;
}

export interface MarkJoinedDto {
  companyId: string;
  vacancyId?: string;
  designation: string;
  department?: string;
  joiningDate?: string;
  salary?: number;
  notes?: string;
}
