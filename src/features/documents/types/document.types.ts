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
