import {
  Gender,
  Lead,
  LeadSource,
  LeadStatus,
  QueryLeadsParams,
  StudyMode,
} from '../types/lead.types';

export const LEAD_EXCEL_GROUPS = [
  {
    id: 'group1',
    title: 'Group 1 — Student Profile and Educational Details',
    startIndex: 0,
    endIndex: 13,
  },
  {
    id: 'group2',
    title: 'Group 2 — Education Interest, Budget & Preferences',
    startIndex: 14,
    endIndex: 19,
  },
  {
    id: 'group3',
    title: 'Group 3 — Status, Follow-up & Other Details',
    startIndex: 20,
    endIndex: 37,
  },
] as const;

export const LEAD_EXCEL_COLUMNS = [
  // Group 1 (A–N)
  'Lead / Application ID',
  'Student Name',
  'Student Phone',
  'Parent Phone',
  'Address (City, District, etc.)',
  'Educational Qualification',
  'Stream / Specialisation',
  'Passout Year',
  'Percentage',
  'University / Board',
  'Mode (Online / Distance / Regular)',
  'Additional Qualifications',
  'Age',
  'Gender',
  // Group 2 (O–T)
  'Interested Course',
  'Preferred College',
  'Country / State / Area',
  'Academic Year',
  'Budget Range',
  'Study Mode',
  // Group 3 (U–AL)
  'Branch',
  'Assigned Telecaller',
  'Assigned Counsellor',
  'Lead Status',
  'Lead Source',
  'Last Call Date',
  'Call Outcome',
  'Next Follow-up Date & Time',
  'Follow-up Priority',
  'Application Status',
  'Documents Pending',
  'Fee Discussion',
  'College Visit Date',
  'Admission Deadline',
  'Admission Confirmed Date',
  'Lost Reason',
  'Next Action',
  'Remarks',
] as const;

export const LEAD_EXCEL_BRANCH_OPTIONS = [
  { label: 'Kollam', value: 'Kollam (Head Office)' },
  { label: 'Calicut', value: 'Calicut' },
  { label: 'Changanassery', value: 'Changanassery' },
  { label: 'Perinthalmanna', value: 'Perinthalmanna' },
  { label: 'Perambra', value: 'Perambra' },
  { label: 'Bangalore', value: 'Bangalore' },
] as const;

export const LEAD_EXCEL_STATUS_OPTIONS: { label: string; value: LeadStatus }[] = [
  { label: 'New', value: 'NEW' },
  { label: 'Contacted', value: 'CONTACTED' },
  { label: 'Counselling Done', value: 'COUNSELLING_DONE' },
  { label: 'Parent Contacted', value: 'PARENT_CONTACTED' },
  { label: 'Interested', value: 'INTERESTED' },
  { label: 'College Visit Planned', value: 'COLLEGE_VISIT_PLANNED' },
  { label: 'Application Started', value: 'APPLICATION_STARTED' },
  { label: 'Admission Processing', value: 'ADMISSION_PROCESSING' },
  { label: 'Admission Confirmed', value: 'ADMISSION_CONFIRMED' },
  { label: 'Not Interested', value: 'NOT_INTERESTED' },
  { label: 'Lost', value: 'LOST' },
];

export const LEAD_LEGACY_STATUS_OPTIONS: { label: string; value: LeadStatus }[] = [
  { label: 'Hot', value: 'HOT' },
  { label: 'Warm', value: 'WARM' },
  { label: 'Cold', value: 'COLD' },
  { label: 'Follow Up', value: 'FOLLOW_UP' },
  { label: 'Converted', value: 'CONVERTED' },
];

export const LEAD_ALL_STATUS_OPTIONS: { label: string; value: LeadStatus }[] = [
  ...LEAD_EXCEL_STATUS_OPTIONS,
  ...LEAD_LEGACY_STATUS_OPTIONS,
];

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  COUNSELLING_DONE: 'Counselling Done',
  PARENT_CONTACTED: 'Parent Contacted',
  INTERESTED: 'Interested',
  COLLEGE_VISIT_PLANNED: 'College Visit Planned',
  APPLICATION_STARTED: 'Application Started',
  ADMISSION_PROCESSING: 'Admission Processing',
  ADMISSION_CONFIRMED: 'Admission Confirmed',
  NOT_INTERESTED: 'Not Interested',
  LOST: 'Lost',
  HOT: 'Hot',
  WARM: 'Warm',
  COLD: 'Cold',
  FOLLOW_UP: 'Follow Up',
  CONVERTED: 'Converted',
};

export const LEAD_SOURCE_OPTIONS: { label: string; value: LeadSource }[] = [
  { label: 'Website', value: 'WEBSITE' },
  { label: 'Facebook', value: 'FACEBOOK' },
  { label: 'Instagram', value: 'INSTAGRAM' },
  { label: 'Referral', value: 'REFERRAL' },
  { label: 'Other', value: 'OTHER' },
];

export const LEAD_CALL_OUTCOME_OPTIONS = [
  'No Answer',
  'Spoke to Student',
  'Spoke to Parent',
  'Callback Requested',
  'Meeting Fixed',
  'Information Sent',
] as const;

export const LEAD_FOLLOW_UP_PRIORITY_OPTIONS = ['High', 'Medium', 'Low'] as const;

export const LEAD_APPLICATION_STATUS_OPTIONS = [
  'Not Started',
  'In Progress',
  'Submitted',
  'Approved',
  'Rejected',
] as const;

export const LEAD_FEE_DISCUSSION_OPTIONS = [
  'Not Discussed',
  'Discussed',
  'Quote Shared',
  'Payment Pending',
  'Paid',
] as const;

export const LEAD_GENDER_OPTIONS: { label: string; value: Gender }[] = [
  { label: 'Male', value: 'MALE' },
  { label: 'Female', value: 'FEMALE' },
  { label: 'Other', value: 'OTHER' },
];

export const LEAD_STUDY_MODE_OPTIONS: { label: string; value: StudyMode }[] = [
  { label: 'Regular', value: 'REGULAR' },
  { label: 'Online', value: 'ONLINE' },
  { label: 'Distance', value: 'DISTANCE' },
];

export function formatLeadStatusLabel(status?: LeadStatus | string | null): string {
  if (!status) return '';
  return LEAD_STATUS_LABELS[status as LeadStatus] ?? status;
}

export function formatBranchForExcel(branch?: string | null): string {
  if (!branch) return '';
  if (branch.trim().toLowerCase() === 'kollam (head office)') {
    return 'Kollam';
  }
  return branch;
}

export function formatGenderLabel(gender?: Gender | string | null): string {
  if (!gender) return '';
  if (gender === 'MALE') return 'Male';
  if (gender === 'FEMALE') return 'Female';
  if (gender === 'OTHER') return 'Other';
  return gender;
}

export function formatStudyModeLabel(mode?: StudyMode | string | null): string {
  if (!mode) return '';
  if (mode === 'REGULAR') return 'Regular';
  if (mode === 'ONLINE') return 'Online';
  if (mode === 'DISTANCE') return 'Distance';
  return mode;
}

export function getQualificationSubfieldMeta(qualification?: string | null): {
  label: string;
  placeholder: string;
} {
  const normalized = (qualification || '').trim().toLowerCase();
  if (
    normalized.includes('plus two') ||
    normalized.includes('plustwo') ||
    normalized.includes('+2') ||
    normalized.includes('12th') ||
    normalized.includes('hsc') ||
    normalized.includes('higher secondary')
  ) {
    return {
      label: 'Stream',
      placeholder: 'e.g. Science, Commerce, Humanities',
    };
  }
  if (
    normalized.includes('post graduation') ||
    normalized.includes('postgraduate') ||
    normalized.includes('pg') ||
    normalized.includes('master') ||
    normalized.includes('ug') ||
    normalized.includes('degree') ||
    normalized.includes('bachelor') ||
    normalized.includes('graduate') ||
    normalized.includes('diploma') ||
    /\b[bm]\.?\s?(sc|com|a|tech|ba|ca|ed)\b/i.test(normalized)
  ) {
    return {
      label: 'Specialisation',
      placeholder: 'e.g. BSc, BCom, MBA, Computer Science',
    };
  }
  return {
    label: 'Stream / Specialisation',
    placeholder: 'Stream or Specialisation',
  };
}

function formatExcelDate(value?: string | Date | null): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatExcelDateTime(value?: string | Date | null): string {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatLeadAddressForExcel(lead: Lead): string {
  const parts = [lead.address?.trim(), lead.studentPlace?.trim()].filter(
    (part): part is string => Boolean(part),
  );
  if (parts.length === 2 && parts[0].toLowerCase().includes(parts[1].toLowerCase())) {
    return parts[0];
  }
  return parts.join(', ');
}

interface RawFormulaTextCell {
  readonly __csvPhoneText: string;
}

function makePhoneTextCell(phone?: string | null): RawFormulaTextCell | string {
  const cleaned = (phone || '').trim().replace(/[\r\n]+/g, ' ').replace(/"/g, '');
  if (!cleaned) return '';
  return { __csvPhoneText: `="${cleaned}"` };
}

function formatAcademicYearForCsv(academicYear?: string | null): string {
  const trimmed = (academicYear || '').trim();
  if (!trimmed) return '';
  return trimmed.replace(/(\d{4})\s*-\s*(\d{2,4})/g, '$1\u2013$2');
}

function sanitizeCsvFormula(value: string): string {
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

function formatCsvCell(value: unknown): string {
  if (value === null || value === undefined || value === '') return '';
  if (
    typeof value === 'object' &&
    value !== null &&
    '__csvPhoneText' in value &&
    typeof (value as RawFormulaTextCell).__csvPhoneText === 'string'
  ) {
    return `"${(value as RawFormulaTextCell).__csvPhoneText.replace(/"/g, '""')}"`;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : '';
  }
  const safeStr = sanitizeCsvFormula(String(value));
  return `"${safeStr.replace(/"/g, '""')}"`;
}

function formatLeadDocumentsForCsv(lead: Lead): string {
  if (!lead.documents || lead.documents.length === 0) return '';
  return lead.documents
    .map((doc) => {
      const copyLabel = doc.documentType === 'HARD_COPY' ? 'Hard Copy' : 'Soft Copy';
      const statusLabel = doc.status === 'SUBMITTED' ? 'Submitted' : 'Pending';
      return `${doc.documentName} (${copyLabel} - ${statusLabel})`;
    })
    .join(', ');
}

export function buildLeadCsvRow(lead: Lead): (string | number | RawFormulaTextCell)[] {
  return [
    lead.serialNumber ? `LD-${lead.serialNumber}` : lead.id,
    lead.studentName || '',
    makePhoneTextCell(lead.phoneNumber),
    makePhoneTextCell(lead.parentPhone),
    formatLeadAddressForExcel(lead),
    lead.educationalQualification || '',
    lead.streamSpecialisation || '',
    lead.passoutYear ?? '',
    lead.percentage ?? '',
    lead.universityBoard || '',
    lead.qualificationMode || '',
    lead.additionalQualifications || '',
    lead.age ?? '',
    formatGenderLabel(lead.gender),
    // Group 2 (O–T)
    lead.courseDemanded || '',
    lead.preferredCollege || '',
    lead.areaPreferred || '',
    formatAcademicYearForCsv(lead.academicYear),
    lead.budgetRange || '',
    formatStudyModeLabel(lead.studyMode),
    // Group 3 (U–AL)
    formatBranchForExcel(lead.branch),
    lead.calledBy?.name || '',
    lead.assignedCounsellor || '',
    formatLeadStatusLabel(lead.leadStatus),
    lead.source || '',
    formatExcelDate(lead.previousFollowUp),
    lead.callOutcome || '',
    formatExcelDateTime(lead.nextFollowUp),
    lead.followUpPriority || '',
    lead.applicationStatus || '',
    formatLeadDocumentsForCsv(lead),
    lead.feeDiscussion || '',
    formatExcelDate(lead.collegeVisitDate),
    formatExcelDate(lead.admissionDeadline),
    formatExcelDate(lead.admissionConfirmedDate),
    lead.lostReason || '',
    lead.nextAction || '',
    lead.remarks || '',
  ];
}

function sanitizeFilenamePart(value: string): string {
  return value
    .trim()
    .replace(/[–—]/g, '-')
    .replace(/[^a-zA-Z0-9-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function buildLeadsCsvFilename(filters?: QueryLeadsParams): string {
  if (!filters) return 'Amigo_All_Leads.csv';

  const parts: string[] = [];

  if (filters.academicYear) {
    const cleanedYear = sanitizeFilenamePart(filters.academicYear);
    if (cleanedYear) parts.push(cleanedYear);
  }
  if (filters.branch) {
    const cleanedBranch = sanitizeFilenamePart(formatBranchForExcel(filters.branch));
    if (cleanedBranch) parts.push(cleanedBranch);
  }
  if (filters.sector) {
    parts.push(filters.sector === 'EDUCATION' ? 'Education' : 'Jobs');
  }
  if (filters.leadStatus) {
    const cleanedStatus = sanitizeFilenamePart(formatLeadStatusLabel(filters.leadStatus));
    if (cleanedStatus) parts.push(cleanedStatus);
  }
  if (filters.source) {
    const sourceMatch = LEAD_SOURCE_OPTIONS.find((s) => s.value === filters.source);
    const cleanedSource = sanitizeFilenamePart(sourceMatch?.label || filters.source);
    if (cleanedSource) parts.push(cleanedSource);
  }
  if (filters.studyMode) {
    const cleanedMode = sanitizeFilenamePart(formatStudyModeLabel(filters.studyMode));
    if (cleanedMode) parts.push(cleanedMode);
  }
  if (filters.assignedCounsellor) {
    const cleanedCounsellor = sanitizeFilenamePart(filters.assignedCounsellor);
    if (cleanedCounsellor) parts.push(cleanedCounsellor);
  }
  if (filters.calledById) {
    parts.push('Telecaller');
  }
  if (filters.createdFrom || filters.createdTo) {
    parts.push(`Created_${filters.createdFrom || 'Start'}_to_${filters.createdTo || 'Now'}`);
  }
  if (filters.nextFollowUpFrom || filters.nextFollowUpTo) {
    parts.push(
      `FollowUp_${filters.nextFollowUpFrom || 'Start'}_to_${filters.nextFollowUpTo || 'Now'}`,
    );
  }
  if (filters.courseDemanded) {
    const cleanedCourse = sanitizeFilenamePart(filters.courseDemanded);
    if (cleanedCourse) parts.push(cleanedCourse);
  }
  if (filters.search) {
    const cleanedSearch = sanitizeFilenamePart(filters.search);
    if (cleanedSearch) parts.push(`Search_${cleanedSearch.slice(0, 20)}`);
  }

  if (parts.length === 0) {
    return 'Amigo_All_Leads.csv';
  }

  return `Amigo_Leads_${parts.join('_')}.csv`;
}

export function generateLeadsCsvContent(leads: Lead[]): string {
  const groupRow = new Array<string>(LEAD_EXCEL_COLUMNS.length).fill('');
  for (const group of LEAD_EXCEL_GROUPS) {
    groupRow[group.startIndex] = group.title;
  }

  const lines = [
    groupRow.map(formatCsvCell).join(','),
    LEAD_EXCEL_COLUMNS.map(formatCsvCell).join(','),
    ...leads.map((lead) => buildLeadCsvRow(lead).map(formatCsvCell).join(',')),
  ];

  return `\uFEFF${lines.join('\r\n')}`;
}

export function exportLeadsCsv(filename: string, leads: Lead[]): void {
  if (!leads.length) return;
  const csvContent = generateLeadsCsvContent(leads);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
