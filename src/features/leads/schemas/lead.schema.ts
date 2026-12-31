import { z } from 'zod';

export const leadDocumentCopyTypeEnum = z.enum(['SOFT_COPY', 'HARD_COPY']);
export const leadDocumentSubmissionStatusEnum = z.enum(['SUBMITTED', 'PENDING']);
export const referralTypeEnum = z.enum(['AGENT', 'STAFF', 'OTHER']);

export const leadDocumentItemSchema = z.object({
  documentName: z.string().trim().min(1, 'Document name is required'),
  documentType: leadDocumentCopyTypeEnum,
  status: leadDocumentSubmissionStatusEnum,
});

export const sectorEnum = z.enum(['EDUCATION', 'JOBS']);

export const leadStatusEnum = z.enum([
  'NEW',
  'CONTACTED',
  'COUNSELLING_DONE',
  'PARENT_CONTACTED',
  'INTERESTED',
  'COLLEGE_VISIT_PLANNED',
  'APPLICATION_STARTED',
  'ADMISSION_PROCESSING',
  'ADMISSION_CONFIRMED',
  'NOT_INTERESTED',
  'HOT',
  'WARM',
  'COLD',
  'FOLLOW_UP',
  'CONVERTED',
  'LOST',
]);

export const createLeadSchema = z.object({
  studentName: z.string().trim().min(2, 'Name is required'),
  phoneNumber: z.string().trim().min(7, 'Valid contact number is required'),
  email: z.string().trim().email('Valid email is required').optional().or(z.literal('')),
  sector: sectorEnum.default('EDUCATION'),
  leadStatus: leadStatusEnum.default('NEW'),
  studentPlace: z.string().trim().optional().or(z.literal('')),
  address: z.string().trim().optional().or(z.literal('')),

  // Education Sector
  courseDemanded: z.string().trim().optional().or(z.literal('')),
  educationalQualification: z.string().trim().optional().or(z.literal('')),
  studyMode: z
    .enum([
      'REGULAR',
      'ONLINE',
      'DISTANCE',
      'NIOS',
      'BOSSE',
      'IRREGULAR',
      'LATERAL_ENTRY',
    ])
    .optional()
    .or(z.literal('')),
  areaPreferred: z.string().trim().optional().or(z.literal('')),
  academicYear: z.string().trim().optional().or(z.literal('')),
  parentPhone: z.string().trim().optional().or(z.literal('')),
  streamSpecialisation: z.string().trim().optional().or(z.literal('')),
  passoutYear: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((v) => !v || (/^\d{4}$/.test(v) && Number(v) >= 1950 && Number(v) <= 2100), {
      message: 'Enter a valid 4-digit passout year',
    }),
  percentage: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((v) => !v || (!Number.isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 100), {
      message: 'Percentage must be between 0 and 100',
    }),
  universityBoard: z.string().trim().optional().or(z.literal('')),
  qualificationMode: z.string().trim().optional().or(z.literal('')),
  additionalQualifications: z.string().trim().optional().or(z.literal('')),
  age: z
    .string()
    .trim()
    .optional()
    .or(z.literal(''))
    .refine((v) => !v || (/^\d+$/.test(v) && Number(v) >= 5 && Number(v) <= 100), {
      message: 'Age must be between 5 and 100',
    }),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional().or(z.literal('')),
  preferredCollege: z.string().trim().optional().or(z.literal('')),
  collegeLocation: z.string().trim().optional().or(z.literal('')),
  budgetRange: z.string().trim().optional().or(z.literal('')),
  assignedCounsellor: z.string().trim().optional().or(z.literal('')),
  callOutcome: z.string().trim().optional().or(z.literal('')),
  followUpPriority: z.string().trim().optional().or(z.literal('')),
  applicationStatus: z.string().trim().optional().or(z.literal('')),
  documents: z.array(leadDocumentItemSchema).optional(),
  feeDiscussion: z.string().trim().optional().or(z.literal('')),
  collegeVisitDate: z.string().optional().or(z.literal('')),
  admissionDeadline: z.string().optional().or(z.literal('')),
  admissionConfirmedDate: z.string().optional().or(z.literal('')),
  lostReason: z.string().trim().optional().or(z.literal('')),
  nextAction: z.string().trim().optional().or(z.literal('')),

  // Job Sector
  currentLocation: z.string().trim().optional().or(z.literal('')),
  jobPreference: z.string().trim().optional().or(z.literal('')),
  preferredIndustry: z.string().trim().optional().or(z.literal('')),
  workExperience: z.string().trim().optional().or(z.literal('')),
  currentEmploymentStatus: z.string().trim().optional().or(z.literal('')),
  expectedSalary: z.string().trim().optional().or(z.literal('')),
  expectedJobLocation: z.string().trim().optional().or(z.literal('')),
  skills: z.string().trim().optional().or(z.literal('')),
  resumeUrl: z.string().trim().optional().or(z.literal('')),
  companyId: z.string().trim().optional().or(z.literal('')),

  feedback: z.string().trim().optional().or(z.literal('')),
  calledById: z.string().trim().optional().or(z.literal('')),
  referredByAgentId: z.string().trim().optional().or(z.literal('')),
  referredByAgentName: z.string().trim().optional().or(z.literal('')),
  referralType: referralTypeEnum.optional().or(z.literal('')),
  referralPersonId: z.string().trim().optional().or(z.literal('')),
  referralPersonName: z.string().trim().optional().or(z.literal('')),
  branch: z.string().trim().optional().or(z.literal('')),
  adminIds: z.array(z.string()).optional(),
  remarks: z.string().trim().optional().or(z.literal('')),
  source: z
    .enum(['FACEBOOK', 'INSTAGRAM', 'WEBSITE', 'REFERRAL', 'OTHER'])
    .optional()
    .or(z.literal('')),
  previousFollowUp: z.string().optional().or(z.literal('')),
  nextFollowUp: z.string().optional().or(z.literal('')),
});

export type CreateLeadFormData = z.infer<typeof createLeadSchema>;

export const updateLeadSchema = createLeadSchema.partial();
export type UpdateLeadFormData = z.infer<typeof updateLeadSchema>;

export const updateLeadStatusSchema = z.object({
  leadStatus: leadStatusEnum,
  remarks: z.string().trim().optional().or(z.literal('')),
  feedback: z.string().trim().optional().or(z.literal('')),
  nextFollowUp: z.string().optional().or(z.literal('')),
});

export type UpdateLeadStatusFormData = z.infer<typeof updateLeadStatusSchema>;
