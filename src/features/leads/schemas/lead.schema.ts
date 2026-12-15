import { z } from 'zod';

export const sectorEnum = z.enum(['EDUCATION', 'JOBS']);

export const leadStatusEnum = z.enum([
  'NEW',
  'HOT',
  'WARM',
  'COLD',
  'CONTACTED',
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
