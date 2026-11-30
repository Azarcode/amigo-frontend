export type DocumentSector = 'EDUCATION' | 'JOBS' | 'BOTH';
export type DocumentRequirementType = 'REQUIRED' | 'OPTIONAL';
export type DocumentVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface DocumentConfig {
  id: string;
  name: string;
  code?: string | null;
  description?: string | null;
  sector: DocumentSector;
  requirementType: DocumentRequirementType;
  applicableCourse?: string | null;
  category?: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    studentDocuments: number;
  };
}

export interface CreateDocumentConfigInput {
  name: string;
  code?: string;
  description?: string;
  sector?: DocumentSector;
  requirementType?: DocumentRequirementType;
  applicableCourse?: string;
  category?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface UpdateDocumentConfigInput {
  name?: string;
  code?: string;
  description?: string;
  sector?: DocumentSector;
  requirementType?: DocumentRequirementType;
  applicableCourse?: string;
  category?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface QueryDocumentConfigsParams {
  sector?: DocumentSector;
  isActive?: boolean;
  course?: string;
  search?: string;
}

export interface DocumentUploadLink {
  id: string;
  token: string;
  studentId: string;
  expiresAt: string;
  isRevoked: boolean;
  showLogo?: boolean;
  accessCount: number;
  lastAccessedAt?: string | null;
  createdAt: string;
  isExpired?: boolean;
  isActive?: boolean;
  createdBy?: {
    id: string;
    name: string;
    email: string;
  } | null;
}

export interface DocumentRequirementDetail {
  id: string;
  name: string;
  category?: string | null;
  isUploaded: boolean;
  verificationStatus: DocumentVerificationStatus | 'MISSING';
  rejectionNotes?: string | null;
  uploadedAt?: string | null;
  docId?: string | null;
  fileKey?: string | null;
  fileName?: string | null;
}

export interface StudentStatusTrackingItem {
  id: string;
  studentId: string;
  name: string;
  phone: string;
  email?: string | null;
  branch: string;
  course: string;
  college: string;
  admissionStatus: string;
  assignedAgent?: {
    id: string;
    name: string;
    email: string;
  } | null;
  statusCategory: 'VERIFIED' | 'SUBMITTED' | 'PARTIAL' | 'PENDING' | 'REJECTED';
  stats: {
    totalRequired: number;
    uploadedRequired: number;
    verifiedRequired: number;
    rejectedRequired: number;
    missingRequired: number;
    totalOptional: number;
    uploadedOptional: number;
    completionPercent: number;
  };
  requiredDetails: DocumentRequirementDetail[];
  activeUploadToken?: string | null;
  activeUploadExpiresAt?: string | null;
  lead?: {
    id: string;
    leadStatus: string;
    source?: string | null;
    feedback?: string | null;
    remarks?: string | null;
    nextFollowUp?: string | null;
    previousFollowUp?: string | null;
    isFollowUpOverdue: boolean;
    calledBy?: { id: string; name: string } | null;
  } | null;
  financials: {
    totalFee: number;
    feePaid: number;
    feeBalance: number;
    feeStatus: string;
    dueDate?: string | null;
    lastPayment?: {
      amount: number;
      paymentDate: string;
      paymentMethod: string;
      receiptNumber: string;
    } | null;
  };
  recentActivities?: Array<{
    id: string;
    action: string;
    description: string;
    performedBy?: { id: string; name: string } | null;
    createdAt: string;
  }>;
  statusHistory?: Array<{
    id: string;
    fromStatus: string;
    toStatus: string;
    remarks?: string | null;
    changedBy?: { id: string; name: string } | null;
    createdAt: string;
  }>;
  pendingActionAlerts: {
    hasOverdueFollowUp: boolean;
    hasMissingDocuments: boolean;
    hasUnverifiedDocuments: boolean;
    hasRejectedDocuments: boolean;
    hasPendingFee: boolean;
    issuesList: string[];
  };
  lastActivity?: {
    id: string;
    action: string;
    description: string;
    createdAt: string;
  } | null;
  createdAt: string;
}

export interface DocumentStatusTrackingResponse {
  kpis: {
    totalStudents: number;
    verifiedCount: number;
    submittedCount: number;
    pendingCount: number;
    overdueFollowUpsCount?: number;
    feePendingCount?: number;
    confirmedAdmissionsCount?: number;
  };
  data: StudentStatusTrackingItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface PublicRequirementItem {
  id: string;
  name: string;
  code?: string | null;
  category: string;
  description?: string | null;
  requirementType: DocumentRequirementType;
  isUploaded: boolean;
  uploadedDoc?: {
    id: string;
    title: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    verificationStatus: DocumentVerificationStatus;
    verificationNotes?: string | null;
    createdAt: string;
  } | null;
}

export interface PublicPortalData {
  valid: boolean;
  showLogo?: boolean;
  studentName: string;
  course: string;
  branch: string;
  academicYear?: string;
  expiresAt: string;
  summary: {
    totalRequired: number;
    uploadedRequired: number;
    totalOptional: number;
    uploadedOptional: number;
    isComplete: boolean;
    progressPercent: number;
  };
  requirements: PublicRequirementItem[];
}
