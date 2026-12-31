import { Role } from '@/features/auth/types/auth.types';

export type Sector = 'EDUCATION' | 'JOBS';

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export type LeadStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'COUNSELLING_DONE'
  | 'PARENT_CONTACTED'
  | 'INTERESTED'
  | 'COLLEGE_VISIT_PLANNED'
  | 'APPLICATION_STARTED'
  | 'ADMISSION_PROCESSING'
  | 'ADMISSION_CONFIRMED'
  | 'NOT_INTERESTED'
  | 'HOT'
  | 'WARM'
  | 'COLD'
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

export type LeadDocumentCopyType = 'SOFT_COPY' | 'HARD_COPY';
export type LeadDocumentSubmissionStatus = 'SUBMITTED' | 'PENDING';
export type ReferralType = 'AGENT' | 'STAFF' | 'OTHER';

export interface LeadDocumentItem {
  id: string;
  leadId: string;
  documentName: string;
  documentType: LeadDocumentCopyType;
  status: LeadDocumentSubmissionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface LeadDocumentInput {
  documentName: string;
  documentType: LeadDocumentCopyType;
  status: LeadDocumentSubmissionStatus;
}

export interface ReferralPersonRef {
  id: string;
  name: string;
  referralType: ReferralType;
  branch?: string | null;
  leadsCount?: number;
}

export interface LeadReferralItem {
  leadId: string;
  leadCode: string;
  serialNumber: number;
  studentName: string;
  phoneNumber: string;
  referralType: ReferralType;
  referringPersonId: string;
  referringPersonName: string;
  enquiryDate: string;
  branch: string | null;
  leadStatus: string;
  courseDemanded: string | null;
}

export interface QueryReferralsParams {
  page?: number;
  limit?: number;
  search?: string;
  referralType?: ReferralType;
  referralPersonId?: string;
  branch?: string;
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
  parentPhone?: string | null;
  email?: string | null;
  sector: Sector;
  leadStatus: LeadStatus;
  studentPlace?: string | null;
  address?: string | null;

  // Education fields
  courseDemanded?: string | null;
  educationalQualification?: string | null;
  streamSpecialisation?: string | null;
  passoutYear?: number | null;
  percentage?: number | null;
  universityBoard?: string | null;
  qualificationMode?: string | null;
  additionalQualifications?: string | null;
  age?: number | null;
  gender?: Gender | null;
  preferredCollege?: string | null;
  collegeLocation?: string | null;
  budgetRange?: string | null;
  studyMode?: StudyMode | null;
  areaPreferred?: string | null;
  academicYear?: string | null;
  assignedCounsellor?: string | null;
  callOutcome?: string | null;
  followUpPriority?: string | null;
  applicationStatus?: string | null;
  documents?: LeadDocumentItem[];
  feeDiscussion?: string | null;
  collegeVisitDate?: string | null;
  admissionDeadline?: string | null;
  admissionConfirmedDate?: string | null;
  lostReason?: string | null;
  nextAction?: string | null;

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
  referralType?: ReferralType | null;
  referralPersonId?: string | null;
  referralPerson?: ReferralPersonRef | null;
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
    convertedAt?: string | null;
    convertedById?: string | null;
    convertedBy?: AssignedStaff | null;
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
  parentPhone?: string;
  email?: string;
  sector?: Sector;
  leadStatus?: LeadStatus;
  studentPlace?: string;
  address?: string;

  // Education fields
  courseDemanded?: string;
  educationalQualification?: string;
  streamSpecialisation?: string;
  passoutYear?: number;
  percentage?: number;
  universityBoard?: string;
  qualificationMode?: string;
  additionalQualifications?: string;
  age?: number;
  gender?: Gender;
  preferredCollege?: string;
  collegeLocation?: string;
  budgetRange?: string;
  studyMode?: StudyMode;
  areaPreferred?: string;
  academicYear?: string;
  assignedCounsellor?: string;
  callOutcome?: string;
  followUpPriority?: string;
  applicationStatus?: string;
  documents?: LeadDocumentInput[];
  feeDiscussion?: string;
  collegeVisitDate?: string;
  admissionDeadline?: string;
  admissionConfirmedDate?: string;
  lostReason?: string;
  nextAction?: string;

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
  referralType?: ReferralType | null;
  referralPersonId?: string | null;
  referralPersonName?: string | null;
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
  parentPhone?: string;
  email?: string;
  sector?: Sector;
  leadStatus?: LeadStatus;
  studentPlace?: string;
  address?: string;

  // Education fields
  courseDemanded?: string;
  educationalQualification?: string;
  streamSpecialisation?: string;
  passoutYear?: number | null;
  percentage?: number | null;
  universityBoard?: string;
  qualificationMode?: string;
  additionalQualifications?: string;
  age?: number | null;
  gender?: Gender | null;
  preferredCollege?: string;
  collegeLocation?: string;
  budgetRange?: string;
  studyMode?: StudyMode;
  areaPreferred?: string;
  academicYear?: string;
  assignedCounsellor?: string;
  callOutcome?: string;
  followUpPriority?: string;
  applicationStatus?: string;
  documents?: LeadDocumentInput[];
  feeDiscussion?: string;
  collegeVisitDate?: string;
  admissionDeadline?: string;
  admissionConfirmedDate?: string;
  lostReason?: string;
  nextAction?: string;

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
  referralType?: ReferralType | null;
  referralPersonId?: string | null;
  referralPersonName?: string | null;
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
  assignedCounsellor?: string;
  referredByAgentId?: string;
  referredByAgentName?: string;
  referralType?: ReferralType | null;
  referralPersonId?: string | null;
  referralPersonName?: string | null;
  branch?: string;
  academicYear?: string;
  search?: string;
  nextFollowUpFrom?: string;
  nextFollowUpTo?: string;
  createdFrom?: string;
  createdTo?: string;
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
  branch?: string;
  periodLeadsCount: number;
  allTimeLeadsCount: number;
  convertedCount: number;
  followUpsCompleted?: number;
  admissionsConfirmed?: number;
  presentDays?: number;
  absentDays?: number;
  leaveDays?: number;
  halfDays?: number;
  attendancePercentage?: number;
  performanceScore?: number;
  sharePercent: number;
}

export interface BestPerformerSummary {
  userId: string;
  name: string;
  role: Role;
  branch: string;
  periodLabel: string;
  leadsCreated: number;
  followUpsCompleted: number;
  admissionsConfirmed: number;
  attendancePercentage: number;
  performanceScore: number;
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
    totalLeadsCreated?: number;
    totalFollowUpsCompleted?: number;
    totalAdmissionsConfirmed?: number;
    totalPresentDays?: number;
    totalAbsentDays?: number;
    totalLeaveDays?: number;
    averageAttendancePercentage?: number;
    averagePerformanceScore?: number;
  };
  bestPerformer?: BestPerformerSummary | null;
  staffBreakdown: StaffBreakdownItem[];
  employees: StaffPerformanceEmployeeOption[];
}

export type ImportPreviewRowStatus = 'NEW' | 'UPDATE' | 'DUPLICATE' | 'INVALID';

export interface DuplicateLeadMatchSummary {
  id: string;
  leadIdLabel: string;
  studentName: string;
  phoneNumber: string;
  branch: string | null;
}

export interface LeadCsvImportPreviewRow {
  rowNumber: number;
  leadIdInput: string;
  studentName: string;
  phoneNumber: string;
  branch: string;
  leadStatus: string;
  status: ImportPreviewRowStatus;
  existingLeadId?: string;
  existingLeadLabel?: string;
  existingStudentName?: string;
  changedFields: string[];
  duplicateMatches: DuplicateLeadMatchSummary[];
  errors: string[];
}

export interface LeadCsvImportPreviewResult {
  fileName: string;
  headerWarnings: {
    missingColumns: string[];
    unexpectedColumns: string[];
  };
  summary: {
    totalRows: number;
    newLeads: number;
    existingLeadsToUpdate: number;
    duplicateRecords: number;
    invalidRows: number;
  };
  rows: LeadCsvImportPreviewRow[];
}

export interface LeadCsvImportFailedRow {
  rowNumber: number;
  leadIdInput: string;
  studentName: string;
  reason: string;
}

export interface LeadCsvImportSkippedDuplicateRow {
  rowNumber: number;
  leadIdInput: string;
  studentName: string;
  phoneNumber: string;
  reason: string;
  matchedLeads: DuplicateLeadMatchSummary[];
}

export interface LeadCsvImportConfirmResult {
  importLogId: string;
  fileName: string;
  totalRows: number;
  createdCount: number;
  updatedCount: number;
  skippedDuplicates: number;
  failedCount: number;
  createdLeads: Array<{ rowNumber: number; id: string; leadIdLabel: string; studentName: string }>;
  updatedLeads: Array<{ rowNumber: number; id: string; leadIdLabel: string; studentName: string }>;
  skippedDuplicateRows: LeadCsvImportSkippedDuplicateRow[];
  failedRows: LeadCsvImportFailedRow[];
}
