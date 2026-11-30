export type ReminderPresetValue =
  | '1_DAY'
  | '2_DAYS'
  | '3_DAYS'
  | '1_WEEK'
  | 'CUSTOM'
  | 'AT_DEADLINE';

export type ReminderTaskTypeValue =
  | 'FOLLOW_UP'
  | 'DOCUMENT_SUBMISSION'
  | 'FEE_PAYMENT'
  | 'TASK'
  | 'ANNOUNCEMENT'
  | 'OTHER';

export type ReminderStateValue = 'UPCOMING' | 'OVERDUE' | 'COMPLETED';

export interface NotificationReminderItem {
  id: string;
  title: string;
  category: string;
  taskType: string;
  sector?: 'EDUCATION' | 'JOBS' | null;
  eventDate: string;
  expiryDate?: string | null;
  reminderPreset?: string | null;
  reminderAt?: string | null;
  triggeredAt?: string | null;
  completedAt?: string | null;
  description?: string | null;
  linkUrl?: string | null;
  status: string;
  priority: string;
  leadId?: string | null;
  studentId?: string | null;
  assignedToId?: string | null;
  createdById?: string | null;
  reminderState?: ReminderStateValue;
  isTriggered?: boolean;
  isApproaching?: boolean;
  lead?: {
    id: string;
    serialNumber: number;
    studentName: string;
    phoneNumber: string;
    sector: 'EDUCATION' | 'JOBS';
    leadStatus: string;
    calledBy?: { id: string; name: string; email: string; role: string } | null;
    createdBy?: { id: string; name: string; email: string; role: string } | null;
  } | null;
  student?: {
    id: string;
    studentId: string;
    name: string;
    phone: string;
    courseSelected?: string | null;
    feeStatus?: string;
    assignedAgent?: { id: string; name: string; email: string; role: string } | null;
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

export const REMINDER_PRESET_OPTIONS: {
  value: ReminderPresetValue;
  label: string;
}[] = [
  { value: '1_DAY', label: '1 day before deadline' },
  { value: '2_DAYS', label: '2 days before deadline' },
  { value: '3_DAYS', label: '3 days before deadline' },
  { value: '1_WEEK', label: '1 week before deadline' },
  { value: 'AT_DEADLINE', label: 'On deadline date/time' },
  { value: 'CUSTOM', label: 'Custom reminder date/time' },
];

export const REMINDER_TASK_TYPE_OPTIONS: {
  value: ReminderTaskTypeValue;
  label: string;
  defaultCategory: string;
}[] = [
  { value: 'FOLLOW_UP', label: 'Follow-up', defaultCategory: 'FOLLOW_UP' },
  {
    value: 'DOCUMENT_SUBMISSION',
    label: 'Document Submission',
    defaultCategory: 'DOCUMENT_DEADLINE',
  },
  { value: 'FEE_PAYMENT', label: 'Fee Payment', defaultCategory: 'FEE_DEADLINE' },
  { value: 'TASK', label: 'Task / Action Item', defaultCategory: 'TASK' },
  {
    value: 'ANNOUNCEMENT',
    label: 'Entrance Exam / Milestone',
    defaultCategory: 'ENTRANCE_EXAM',
  },
  { value: 'OTHER', label: 'Other Activity', defaultCategory: 'OTHER' },
];

export function formatDateTimeLocalInput(value?: string | Date | null): string {
  if (!value) return '';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function computeClientReminderTriggerDate(
  deadlineValue: string,
  preset: ReminderPresetValue,
  customValue?: string,
): Date | null {
  if (!deadlineValue) return null;
  const deadline = new Date(deadlineValue);
  if (Number.isNaN(deadline.getTime())) return null;

  switch (preset) {
    case '1_DAY':
      return new Date(deadline.getTime() - 24 * 60 * 60 * 1000);
    case '2_DAYS':
      return new Date(deadline.getTime() - 2 * 24 * 60 * 60 * 1000);
    case '3_DAYS':
      return new Date(deadline.getTime() - 3 * 24 * 60 * 60 * 1000);
    case '1_WEEK':
      return new Date(deadline.getTime() - 7 * 24 * 60 * 60 * 1000);
    case 'AT_DEADLINE':
      return deadline;
    case 'CUSTOM': {
      if (!customValue) return null;
      const custom = new Date(customValue);
      return Number.isNaN(custom.getTime()) ? null : custom;
    }
    default:
      return null;
  }
}

export function getReminderPresetLabel(preset?: string | null): string {
  switch (preset) {
    case '1_DAY':
      return '1 day before';
    case '2_DAYS':
      return '2 days before';
    case '3_DAYS':
      return '3 days before';
    case '1_WEEK':
      return '1 week before';
    case 'AT_DEADLINE':
      return 'At deadline';
    case 'CUSTOM':
      return 'Custom schedule';
    default:
      return '1 day before';
  }
}

export function getTaskTypeLabel(taskType?: string | null, category?: string | null): string {
  const found = REMINDER_TASK_TYPE_OPTIONS.find((opt) => opt.value === taskType);
  if (found) return found.label;
  return (category || 'OTHER').replace(/_/g, ' ');
}

export function deriveReminderState(item: NotificationReminderItem): {
  state: ReminderStateValue;
  isTriggered: boolean;
} {
  if (item.reminderState) {
    return {
      state: item.reminderState,
      isTriggered: Boolean(item.isTriggered),
    };
  }
  if (item.status === 'COMPLETED' || Boolean(item.completedAt)) {
    return { state: 'COMPLETED', isTriggered: false };
  }
  const now = Date.now();
  const deadline = new Date(item.eventDate).getTime();
  const triggerAt = item.reminderAt ? new Date(item.reminderAt).getTime() : deadline;
  if (now > deadline) {
    return { state: 'OVERDUE', isTriggered: true };
  }
  return {
    state: 'UPCOMING',
    isTriggered: Boolean(item.triggeredAt) || triggerAt <= now,
  };
}
