export type DailyWorkStatus = 'COMPLETED' | 'PARTIALLY_COMPLETED' | 'PENDING';

export type WorkTaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';
export type WorkTaskStatus = 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'OVERDUE';

export interface DailyWorkUpdate {
  id: string;
  employeeId: string;
  employeeName: string;
  branch: string;
  designation: string;
  workDate: string;
  todaysWorkActivities: string[];
  workSummary: string;
  completedDescription: string;
  formsCompleted: number;
  otherCompletedDetails?: string | null;
  hasPendingWork: boolean;
  pendingDescription?: string | null;
  pendingReason?: string | null;
  expectedCompletionDate?: string | null;
  totalCalls: number;
  followUpsCount: number;
  positiveResponses: number;
  hasNoMajorChallenges: boolean;
  challengesDescription?: string | null;
  tomorrowsPlannedActivities: string;
  tomorrowsTasks?: string | null;
  tomorrowsOtherPlanned?: string | null;
  workStatus: DailyWorkStatus;
  submittedAt: string;
  lastEditedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DailyWorkEmployeeProfile {
  employeeId: string;
  employeeName: string;
  email: string;
  role: string;
  branch: string;
  designation: string;
  todayDate: string;
  todaySubmitted: boolean;
  todaySubmission?: DailyWorkUpdate | null;
}

export interface ScopedDailyWorkEmployee {
  id: string;
  name: string;
  email: string;
  role: string;
  branch: string;
  designation: string;
  allowedBranches: string[];
}

export interface CreateDailyWorkUpdateDto {
  workDate?: string;
  todaysWorkActivities: string[];
  completedDescription: string;
  formsCompleted?: number;
  otherCompletedDetails?: string;
  hasPendingWork?: boolean;
  pendingDescription?: string;
  pendingReason?: string;
  expectedCompletionDate?: string;
  totalCalls?: number;
  followUpsCount?: number;
  positiveResponses?: number;
  hasNoMajorChallenges?: boolean;
  challengesDescription?: string;
  tomorrowsPlannedActivities: string;
  tomorrowsTasks?: string;
  tomorrowsOtherPlanned?: string;
  workStatus?: DailyWorkStatus;
}

export interface UpdateDailyWorkUpdateDto {
  todaysWorkActivities?: string[];
  completedDescription?: string;
  formsCompleted?: number;
  otherCompletedDetails?: string;
  hasPendingWork?: boolean;
  pendingDescription?: string;
  pendingReason?: string;
  expectedCompletionDate?: string | null;
  totalCalls?: number;
  followUpsCount?: number;
  positiveResponses?: number;
  hasNoMajorChallenges?: boolean;
  challengesDescription?: string;
  tomorrowsPlannedActivities?: string;
  tomorrowsTasks?: string;
  tomorrowsOtherPlanned?: string;
  workStatus?: DailyWorkStatus;
}

export interface QueryDailyWorkUpdatesParams {
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
  missingDate?: string;
  branch?: string;
  employeeId?: string;
  designation?: string;
  workStatus?: DailyWorkStatus;
  search?: string;
}

export interface ManagementUpdatesResult {
  data: DailyWorkUpdate[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  summary: {
    totalSubmissions: number;
    workStatusCounts: Record<DailyWorkStatus, number>;
    missingDate: string;
    missingCount: number;
    missingEmployees: ScopedDailyWorkEmployee[];
  };
}

export interface WorkTask {
  id: string;
  title: string;
  description: string;
  assignedToId: string;
  assignedToName: string;
  branch: string;
  priority: WorkTaskPriority;
  assignedDate: string;
  deadline: string;
  additionalInstructions?: string | null;
  status: WorkTaskStatus;
  progressNote?: string | null;
  completionNote?: string | null;
  completedAt?: string | null;
  batchGroupId?: string | null;
  assignedById?: string | null;
  assignedByName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWorkTaskDto {
  title: string;
  description: string;
  assignedToIds: string[];
  branch?: string;
  priority?: WorkTaskPriority;
  assignedDate?: string;
  deadline: string;
  additionalInstructions?: string;
}

export interface UpdateWorkTaskDto {
  title?: string;
  description?: string;
  assignedToId?: string;
  branch?: string;
  priority?: WorkTaskPriority;
  deadline?: string;
  additionalInstructions?: string;
  status?: WorkTaskStatus;
}

export interface UpdateWorkTaskProgressDto {
  status: 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';
  progressNote?: string;
  completionNote?: string;
}

export interface QueryWorkTasksParams {
  page?: number;
  limit?: number;
  status?: WorkTaskStatus;
  priority?: WorkTaskPriority;
  branch?: string;
  assignedToId?: string;
  search?: string;
  overdueOnly?: boolean;
}

export interface WorkTasksListResult {
  data: WorkTask[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  summary: {
    assignedCount: number;
    inProgressCount: number;
    completedCount: number;
    overdueCount: number;
  };
}

export interface WorkNotification {
  id: string;
  recipientId: string;
  type: string;
  title: string;
  message: string;
  linkUrl: string;
  referenceId?: string | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
}
