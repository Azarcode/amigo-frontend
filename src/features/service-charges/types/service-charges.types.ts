import type { PaymentMethod } from '@/features/students/types/student.types';

export type ScStatus = 'ACTIVE' | 'INACTIVE';
export type ScAdmissionType = 'DIRECT' | 'AGENT';
export type ScTransactionType = 'COLLEGE_COLLECTION' | 'AGENT_PAYMENT';

export interface SelectableScAgent {
  id: string;
  name: string;
  agencyName?: string | null;
  phone?: string | null;
  email?: string | null;
  branch?: string | null;
  status: string;
}

export interface CollegeServiceCharge {
  id: string;
  collegeId: string;
  courseId: string;
  offeredAmount: number;
  effectiveFrom: string;
  status: ScStatus;
  notes?: string | null;
  college: {
    id: string;
    name: string;
    city?: string | null;
    state?: string | null;
  };
  course: {
    id: string;
    name: string;
    duration?: string | null;
    durationYears?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface AgentServiceCharge {
  id: string;
  agentId?: string | null;
  collegeId: string;
  courseId: string;
  offeredAmount: number;
  effectiveFrom: string;
  status: ScStatus;
  notes?: string | null;
  applicableCollegeScAmount?: number | null;
  agent?: {
    id: string;
    name: string;
    phone?: string | null;
    branch?: string | null;
  } | null;
  college: {
    id: string;
    name: string;
    city?: string | null;
    state?: string | null;
  };
  course: {
    id: string;
    name: string;
    duration?: string | null;
    durationYears?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ResolvedScRate {
  collegeId: string | null;
  collegeName: string;
  courseId: string | null;
  courseName: string;
  admissionType: ScAdmissionType;
  agentId: string | null;
  agentName: string | null;
  collegeScConfigId: string | null;
  agentScConfigId: string | null;
  collegeScOffered: number;
  agentScOffered: number;
  amigoScExpected: number;
  collegeScConfigured: boolean;
  agentScConfigured: boolean;
  missingWarnings: string[];
}

export interface ServiceChargeTransaction {
  id: string;
  studentServiceChargeId: string;
  studentId: string;
  type: ScTransactionType;
  amount: number;
  transactionDate: string;
  paymentMode: PaymentMethod;
  referenceNumber?: string | null;
  remarks?: string | null;
  recordedById?: string | null;
  recordedBy?: {
    id: string;
    name: string;
  } | null;
  createdAt: string;
}

export interface StudentServiceCharge {
  id: string;
  studentId: string;
  collegeId?: string | null;
  collegeName: string;
  courseId?: string | null;
  courseName: string;
  admissionType: ScAdmissionType;
  agentId?: string | null;
  agentName?: string | null;
  agent?: {
    id: string;
    name: string;
    phone?: string | null;
  } | null;
  collegeScConfigId?: string | null;
  agentScConfigId?: string | null;
  collegeScOffered: number;
  collegeScCollected: number;
  collegeScBalance: number;
  agentScOffered: number;
  agentScPaid: number;
  agentScBalance: number;
  amigoScExpected: number;
  actualAmigoScCollected: number;
  amigoScPending: number;
  remarks?: string | null;
  transactions: ServiceChargeTransaction[];
  createdAt: string;
  updatedAt: string;
}

export interface ScReportsResponse {
  report1CollegeSc: Array<{
    collegeName: string;
    courseName: string;
    totalStudents: number;
    totalScOffered: number;
    totalScCollected: number;
    totalScBalance: number;
  }>;
  report2AgentSc: Array<{
    agentId: string | null;
    agentName: string;
    totalStudents: number;
    totalAgentScOffered: number;
    totalAgentScPaid: number;
    totalAgentScBalance: number;
  }>;
  report3AmigoSc: {
    totalCollegeScOffered: number;
    totalAgentScOffered: number;
    totalExpectedAmigoSc: number;
    totalActualAmigoScCollected: number;
    totalAmigoScPending: number;
    totalAdmissions: number;
  };
  report4StudentWise: Array<{
    id: string;
    studentRecordId: string;
    studentId: string;
    studentName: string;
    branch: string;
    admissionDate: string;
    admissionType: ScAdmissionType;
    agentId: string | null;
    agentName: string;
    collegeName: string;
    courseName: string;
    collegeScOffered: number;
    collegeScCollected: number;
    collegeScBalance: number;
    agentScOffered: number;
    agentScPaid: number;
    agentScBalance: number;
    amigoSc: number;
    expectedAmigoSc: number;
    actualAmigoScCollected: number;
    amigoScPending: number;
  }>;
  report5DirectAdmissions: Array<{
    studentRecordId: string;
    studentId: string;
    studentName: string;
    branch: string;
    collegeName: string;
    courseName: string;
    collegeScOffered: number;
    collegeScCollected: number;
    collegeScBalance: number;
    amigoSc: number;
    actualAmigoScCollected: number;
    amigoScPending: number;
  }>;
  report6AgentAdmissions: Array<{
    studentRecordId: string;
    studentId: string;
    studentName: string;
    branch: string;
    agentName: string;
    collegeName: string;
    courseName: string;
    collegeScOffered: number;
    agentScOffered: number;
    agentScPaid: number;
    agentScBalance: number;
    amigoSc: number;
    actualAmigoScCollected: number;
    amigoScPending: number;
  }>;
}
