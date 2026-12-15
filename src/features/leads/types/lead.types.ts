import { Role } from '@/features/auth/types/auth.types';

export type Sector = 'EDUCATION' | 'JOBS';

export type LeadStatus =
  | 'NEW'
  | 'HOT'
  | 'WARM'
  | 'COLD'
  | 'CONTACTED'
  | 'FOLLOW_UP'
  | 'CONVERTED'
  | 'LOST';

export type StudyMode =
  | 'REGULAR'
  | 'ONLINE'
  | 'DISTANCE'
  | 'NIOS'
  | 'BOSSE'
  | 'IRREGULAR'
  | 'LATERAL_ENTRY';

export type LeadSource =
  | 'FACEBOOK'
  | 'INSTAGRAM'
  | 'WEBSITE'
  | 'REFERRAL'
  | 'OTHER';

export interface AssignedStaff {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface LeadStatusHistoryItem {
  id: string;
  fromStatus: LeadStatus;
  toStatus: LeadStatus;
  remarks?: string | null;
  changedById?: string | null;
  changedBy?: AssignedStaff | null;
  createdAt: string;
}

export interface Lead {
  id: string;
  serialNumber: number;
  studentName: string;
  phoneNumber: string;
  email?: string | null;
  sector: Sector;
  leadStatus: LeadStatus;
  studentPlace?: string | null;
  address?: string | null;

  // Education fields
  courseDemanded?: string | null;
  educationalQualification?: string | null;
  studyMode?: StudyMode | null;
  areaPreferred?: string | null;
  academicYear?: string | null;

  // Job fields
  currentLocation?: string | null;
  jobPreference?: string | null;
  preferredIndustry?: string | null;
  workExperience?: string | null;
  currentEmploymentStatus?: string | null;
  expectedSalary?: string | null;
  expectedJobLocation?: string | null;
  skills?: string | null;
  resumeUrl?: string | null;

  feedback?: string | null;
  calledById?: string | null;
  calledBy?: AssignedStaff | null;
  referredByAgentId?: string | null;
  referredByAgentName?: string | null;
  referredByAgent?: {
    id: string;
    name: string;
    agencyName?: string | null;
    branch?: string | null;
  } | null;
  branch?: string | null;
  createdById?: string | null;
  createdByRole?: Role | null;
  createdBy?: AssignedStaff | null;
  assignedAdmins?: AssignedStaff[];
  statusHistory?: LeadStatusHistoryItem[];
  remarks?: string | null;
  source: LeadSource;
  lastUpdate: string;
  previousFollowUp?: string | null;
  nextFollowUp?: string | null;
  student?: {
    id: string;
    studentId: string;
  } | null;
  candidate?: {
    id: string;
    name: string;
  } | null;
  companyId?: string | null;
  company?: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLeadDto {
  studentName: string;
  phoneNumber: string;
  email?: string;
  sector?: Sector;
  leadStatus?: LeadStatus;
  studentPlace?: string;
  address?: string;

  // Education fields
  courseDemanded?: string;
  educationalQualification?: string;
  studyMode?: StudyMode;
  areaPreferred?: string;
  academicYear?: string;

  // Job fields
  currentLocation?: string;
  jobPreference?: string;
  preferredIndustry?: string;
  workExperience?: string;
  currentEmploymentStatus?: string;
  expectedSalary?: string;
  expectedJobLocation?: string;
  skills?: string;
  resumeUrl?: string;
  companyId?: string;

  feedback?: string;
  calledById?: string;
  referredByAgentId?: string;
  referredByAgentName?: string;
  branch?: string;
  adminIds?: string[];
  remarks?: string;
  source?: LeadSource;
  previousFollowUp?: string;
  nextFollowUp?: string;
}

export interface UpdateLeadDto {
  studentName?: string;
  phoneNumber?: string;
  email?: string;
  sector?: Sector;
  leadStatus?: LeadStatus;
  studentPlace?: string;
  address?: string;

  // Education fields
  courseDemanded?: string;
  educationalQualification?: string;
  studyMode?: StudyMode;
  areaPreferred?: string;
  academicYear?: string;

  // Job fields
  currentLocation?: string;
  jobPreference?: string;
  preferredIndustry?: string;
  workExperience?: string;
  currentEmploymentStatus?: string;
  expectedSalary?: string;
  expectedJobLocation?: string;
  skills?: string;
  resumeUrl?: string;
  companyId?: string;

  feedback?: string;
  calledById?: string;
  referredByAgentId?: string;
  referredByAgentName?: string;
  branch?: string;
  adminIds?: string[];
  remarks?: string;
  source?: LeadSource;
  previousFollowUp?: string;
  nextFollowUp?: string;
}

export interface QueryLeadsParams {
  page?: number;
  limit?: number;
  sector?: Sector;
  leadStatus?: LeadStatus;
  studyMode?: StudyMode;
  source?: LeadSource;
  courseDemanded?: string;
  calledById?: string;
  referredByAgentId?: string;
  referredByAgentName?: string;
  branch?: string;
  academicYear?: string;
  search?: string;
  nextFollowUpFrom?: string;
  nextFollowUpTo?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'nextFollowUp' | 'lastUpdate' | 'serialNumber';
  sortOrder?: 'asc' | 'desc';
}

export interface UpdateLeadStatusDto {
  leadStatus: LeadStatus;
  remarks?: string;
  feedback?: string;
  nextFollowUp?: string;
  reminderPreset?: string;
  reminderAt?: string;
}

export type QueryLeadsDto = QueryLeadsParams;

export interface DeadlineReminderItem {
  id: string;
  title: string;
  category: string;
  taskType: string;
  sector: string | null;
  eventDate: string;
  reminderPreset: string | null;
  reminderAt: string | null;
  triggeredAt: string | null;
  completedAt: string | null;
  description: string | null;
  priority: string;
  status: string;
  reminderState: 'UPCOMING' | 'OVERDUE' | 'COMPLETED';
  isTriggered: boolean;
  isApproaching: boolean;
  leadId: string | null;
  studentId: string | null;
  lead?: {
    id: string;
    serialNumber: number;
    studentName: string;
    phoneNumber: string;
    sector: string;
    leadStatus: string;
  } | null;
  student?: {
    id: string;
    studentId: string;
    name: string;
    phone: string;
    courseSelected: string | null;
    feeStatus: string;
  } | null;
  assignedTo?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
  createdBy?: {
    id: string;
    name: string;
    email: string;
    role: string;
  } | null;
}

export interface FollowUpRemindersResult {
  today: Lead[];
  overdue: Lead[];
  deadlineReminders?: {
    upcoming: DeadlineReminderItem[];
    overdue: DeadlineReminderItem[];
  };
  counts?: {
    today: number;
    overdue: number;
    deadlineUpcoming: number;
    deadlineOverdue: number;
    total: number;
  };
}

export interface QueryStaffPerformanceParams {
  startDate?: string;
  endDate?: string;
  tzOffsetMinutes?: number;
  sector?: 'EDUCATION' | 'JOBS' | 'ALL';
  branch?: string;
  employeeId?: string;
}

export interface StaffPerformancePoint {
  key: string;
  label: string;
  overallCount: number;
  employeeCount: number | null;
}

export interface StaffBreakdownItem {
  userId: string;
  name: string;
  email: string;
  role: Role;
  periodLeadsCount: number;
  allTimeLeadsCount: number;
  convertedCount: number;
  sharePercent: number;
}

export interface StaffPerformanceEmployeeOption {
  id: string;
  name: string;
  email: string;
  role: Role;
  sector: string | null;
  branch?: string | null;
}

export interface StaffPerformanceResult {
  startDate: string;
  endDate: string;
  totalDays: number;
  sector: 'EDUCATION' | 'JOBS' | 'ALL';
  branch: string;
  canSelectEmployee: boolean;
  selectedEmployee: {
    id: string;
    name: string;
    email: string;
    role: Role;
  } | null;
  series: StaffPerformancePoint[];
  summary: {
    totalOverallLeads: number;
    totalSelectedEmployeeLeads: number | null;
    allTimeOverallLeads: number;
    allTimeUnattributedLeads: number;
    averagePerPeriod: number;
    employeeAveragePerPeriod: number | null;
    peakBucket: { label: string; count: number } | null;
    activeCreatorsCount: number;
  };
  staffBreakdown: StaffBreakdownItem[];
  employees: StaffPerformanceEmployeeOption[];
}
