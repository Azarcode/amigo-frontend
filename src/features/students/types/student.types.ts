import { StudyMode } from '@/features/leads/types/lead.types';

export type { StudyMode };

export type AdmissionStatus =
  | 'LEAD_CONVERTED'
  | 'DOCUMENTS_PENDING'
  | 'DOCUMENTS_SUBMITTED'
  | 'DOCUMENTS_VERIFIED'
  | 'COLLEGE_APPLICATION_SUBMITTED'
  | 'APPLICATION_UNDER_REVIEW'
  | 'ADMISSION_CONFIRMED'
  | 'FEE_PAYMENT_PENDING'
  | 'FEE_PAYMENT_COMPLETED'
  | 'ADMISSION_COMPLETED'
  | 'CANCELLED';

export type PaymentStatus =
  | 'PENDING'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED';

export type PaymentMethod =
  | 'UPI'
  | 'BANK_TRANSFER'
  | 'CASH'
  | 'PAYMENT_GATEWAY'
  | 'OTHER';

export type PaymentParty = 'STUDENT' | 'AGENT' | 'COLLEGE' | 'AMIGO' | 'OTHER';

export type PaymentCategory =
  | 'STUDENT_PAYMENT'
  | 'COLLEGE_PAYMENT'
  | 'AGENT_COLLECTION'
  | 'AMIGO_COLLECTION';

export type CollectionFilterCategory =
  | 'ALL'
  | 'STUDENT_COLLECTION'
  | 'COLLEGE_COLLECTION'
  | 'AGENT_COLLECTION'
  | 'AMIGO_COLLECTION';

export type DocumentType =
  | 'SSLC_CERTIFICATE'
  | 'PLUS_TWO_CERTIFICATE'
  | 'DEGREE_CERTIFICATE'
  | 'TRANSFER_CERTIFICATE'
  | 'ID_PROOF'
  | 'PASSPORT_PHOTO'
  | 'ADMISSION_RECEIPT'
  | 'OTHER';

export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export interface UserSummaryRef {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface LeadSummaryRef {
  id: string;
  serialNumber: number;
  studentName: string;
  phoneNumber: string;
  createdById?: string | null;
  createdByRole?: string | null;
  createdAt?: string | null;
  createdBy?: UserSummaryRef | null;
  referralType?: string | null;
  referralPerson?: {
    id: string;
    name: string;
    referralType: string;
  } | null;
}

export interface StudentDocument {
  id: string;
  studentId: string;
  documentConfigId?: string | null;
  documentType: DocumentType;
  title: string;
  fileKey: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  verificationStatus?: 'PENDING' | 'VERIFIED' | 'REJECTED';
  verificationNotes?: string | null;
  uploadedById?: string | null;
  uploadedBy?: UserSummaryRef | null;
  downloadUrl?: string;
  isStudentUpload?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type FeeYear =
  | 'First Year'
  | 'Second Year'
  | 'Third Year'
  | 'Fourth Year'
  | 'Fifth Year';

export const FEE_YEAR_OPTIONS: FeeYear[] = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
  'Fifth Year',
];

export interface StudentPayment {
  id: string;
  studentId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentFrom?: PaymentParty;
  paymentTo?: PaymentParty;
  paymentCategory?: PaymentCategory | null;
  paymentFromName?: string | null;
  paymentToName?: string | null;
  paymentReference?: string | null;
  paymentDate: string;
  paymentStatus: PaymentStatus;
  feeYear?: FeeYear | string | null;
  receiptUrl?: string | null;
  remarks?: string | null;
  recordedById?: string | null;
  recordedBy?: UserSummaryRef | null;
  createdAt: string;
  updatedAt: string;
}

export interface StudentStatusHistory {
  id: string;
  studentId: string;
  fromStatus: AdmissionStatus;
  toStatus: AdmissionStatus;
  remarks?: string | null;
  changedById?: string | null;
  changedBy?: UserSummaryRef | null;
  createdAt: string;
}

export interface StudentActivity {
  id: string;
  studentId: string;
  action: string;
  description: string;
  performedById?: string | null;
  performedBy?: UserSummaryRef | null;
  createdAt: string;
}

export interface Student {
  id: string;
  studentId: string;
  leadId?: string | null;
  lead?: LeadSummaryRef | null;
  name: string;
  email?: string | null;
  phone: string;
  alternatePhone?: string | null;
  dob?: string | null;
  gender?: Gender | null;
  address?: string | null;
  studentPlace?: string | null;
  educationalQualification?: string | null;
  courseSelected?: string | null;
  collegePreferred?: string | null;
  studyMode?: StudyMode | null;
  admissionDate: string;
  admissionStatus: AdmissionStatus;
  branch?: string | null;
  academicYear?: string | null;
  assignedAgentId?: string | null;
  assignedAgent?: UserSummaryRef | null;
  referredByAgentId?: string | null;
  referredByAgentName?: string | null;
  referredByAgent?: {
    id: string;
    name: string;
    agencyName?: string | null;
    branch?: string | null;
  } | null;

  // Parent / Guardian
  fatherName?: string | null;
  motherName?: string | null;
  parentPhone?: string | null;

  // Financials
  originalFee?: number;
  discountAmount?: number;
  discountReason?: string | null;
  discountAppliedById?: string | null;
  discountAppliedBy?: UserSummaryRef | null;
  discountAppliedAt?: string | null;
  totalFee: number;
  feePaid: number;
  feeBalance: number;
  feeStatus: PaymentStatus;

  remarks?: string | null;
  createdById?: string | null;
  createdBy?: UserSummaryRef | null;
  createdByAt?: string | null;
  convertedById?: string | null;
  convertedBy?: UserSummaryRef | null;
  convertedAt: string;
  createdAt: string;
  updatedAt: string;

  documents?: StudentDocument[];
  payments?: StudentPayment[];
  statusHistory?: StudentStatusHistory[];
  activities?: StudentActivity[];
  assignedAdmins?: UserSummaryRef[];
}

export interface CreateManualStudentDto {
  name: string;
  phone: string;
}

export interface ConvertLeadDto {
  leadId: string;
  name?: string;
  email?: string;
  phone?: string;
  alternatePhone?: string;
  dob?: string;
  gender?: Gender;
  address?: string;
  studentPlace?: string;
  educationalQualification?: string;
  courseSelected?: string;
  collegePreferred?: string;
  studyMode?: StudyMode;
  branch?: string;
  assignedAgentId?: string;
  fatherName?: string;
  motherName?: string;
  parentPhone?: string;
  originalFee?: number;
  totalFee?: number;
  initialPayment?: {
    amount: number;
    paymentMethod: PaymentMethod;
    paymentReference?: string;
    remarks?: string;
  };
  remarks?: string;
}

export interface UpdateStudentDto {
  name?: string;
  email?: string;
  phone?: string;
  alternatePhone?: string;
  dob?: string;
  gender?: Gender;
  address?: string;
  studentPlace?: string;
  educationalQualification?: string;
  courseSelected?: string;
  collegePreferred?: string;
  studyMode?: StudyMode;
  admissionDate?: string;
  branch?: string;
  academicYear?: string;
  fatherName?: string;
  motherName?: string;
  parentPhone?: string;
  originalFee?: number;
  discountAmount?: number;
  discountReason?: string;
  totalFee?: number;
  remarks?: string;
}

export interface RecordPaymentDto {
  amount: number;
  paymentMethod: PaymentMethod;
  paymentCategory?: PaymentCategory;
  paymentFrom?: PaymentParty;
  paymentTo?: PaymentParty;
  paymentFromName?: string;
  paymentToName?: string;
  paymentReference?: string;
  paymentDate?: string;
  feeYear: FeeYear;
  receiptUrl?: string;
  remarks?: string;
}

export interface RecordBatchPaymentDto {
  amount: number;
  paymentMethod: PaymentMethod;
  paymentCategory?: PaymentCategory;
  paymentFroms: PaymentParty[];
  paymentTos: PaymentParty[];
  paymentFromName?: string;
  paymentToName?: string;
  paymentReference?: string;
  paymentDate?: string;
  feeYear: FeeYear;
  receiptUrl?: string;
  remarks?: string;
}

export interface UpdatePaymentDto {
  amount?: number;
  paymentMethod?: PaymentMethod;
  paymentCategory?: PaymentCategory;
  paymentFrom?: PaymentParty;
  paymentTo?: PaymentParty;
  paymentFromName?: string;
  paymentToName?: string;
  paymentReference?: string;
  paymentDate?: string;
  feeYear?: FeeYear;
  receiptUrl?: string;
  remarks?: string;
  paymentStatus?: PaymentStatus;
}

export interface UpdateStatusDto {
  status: AdmissionStatus;
  remarks?: string;
}

export interface ReassignAgentDto {
  agentId?: string | null;
  remarks?: string;
}

export interface ReassignStudentAdminsDto {
  adminIds: string[];
  remarks?: string;
}

export interface AddActivityDto {
  action?: string;
  description: string;
}

export interface CreateDocumentPresignedUrlDto {
  documentType: DocumentType;
  title: string;
  fileName: string;
  contentType: string;
  fileSize: number;
}

export interface ConfirmDocumentUploadDto {
  documentType: DocumentType;
  title: string;
  fileKey: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface QueryStudentsParams {
  search?: string;
  admissionStatus?: AdmissionStatus;
  feeStatus?: PaymentStatus;
  assignedAgentId?: string;
  collegePreferred?: string;
  courseSelected?: string;
  studyMode?: StudyMode;
  branch?: string;
  academicYear?: string;
  feeYear?: FeeYear;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'admissionDate' | 'name' | 'studentId' | 'totalFee';
  sortOrder?: 'asc' | 'desc';
}

export interface QueryStudentPaymentsParams {
  collectionCategory?: CollectionFilterCategory;
  paymentCategory?: PaymentCategory;
  paymentFrom?: PaymentParty;
  paymentTo?: PaymentParty;
  paymentFroms?: string;
  paymentTos?: string;
  paymentMethod?: PaymentMethod;
  feeYear?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface StudentPaymentsResponse {
  payments: StudentPayment[];
  summary: {
    totalFilteredAmount: number;
    totalFilteredCount: number;
    totalTransactions: number;
    totalPaymentAmount: number;
    totalAmountReceived: number;
    totalAmountPaid: number;
    receivedFromStudent: number;
    amigoCollections: number;
    paidToCollege: number;
    paidToAgent: number;
    refundedToStudent: number;
  };
  collectionCounts: {
    ALL: number;
    STUDENT_COLLECTION: number;
    COLLEGE_COLLECTION: number;
    AGENT_COLLECTION: number;
    AMIGO_COLLECTION: number;
  };
  combinationSummary: {
    rows: Array<{
      key: string;
      from: PaymentParty;
      to: PaymentParty;
      fromLabel: string;
      toLabel: string;
      totalAmount: number;
      count: number;
    }>;
    overallTotal: number;
    overallCount: number;
  };
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface PaginatedStudentsResponse {
  data: Student[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
