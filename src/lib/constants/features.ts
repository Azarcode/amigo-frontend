import { SafeUser } from '@/features/auth/types/auth.types';

export const CRM_FEATURE_KEYS = [
  'leads',
  'students',
  'fees',
  'agents',
  'documents',
  'document_tracking',
  'office_reception',
  'notifications',
  'group_chat',
  'hr',
  'expenses',
  'reports',
  'staff_performance',
  'daily_work_update',
  'job_candidates',
  'companies',
] as const;

export type FeatureKey = (typeof CRM_FEATURE_KEYS)[number];

export interface CrmFeatureDefinition {
  key: FeatureKey;
  label: string;
  group: 'CRM Modules' | 'Office Activities' | 'Recruitment';
}

export const CRM_FEATURES: CrmFeatureDefinition[] = [
  { key: 'leads', label: 'Leads', group: 'CRM Modules' },
  { key: 'students', label: 'Student 360', group: 'CRM Modules' },
  { key: 'fees', label: 'Fee Management', group: 'CRM Modules' },
  { key: 'agents', label: 'Referrals', group: 'CRM Modules' },
  { key: 'documents', label: 'Documents', group: 'CRM Modules' },
  { key: 'document_tracking', label: 'Document Tracking', group: 'CRM Modules' },
  { key: 'office_reception', label: 'Office & Reception', group: 'Office Activities' },
  { key: 'notifications', label: 'Notifications', group: 'Office Activities' },
  { key: 'group_chat', label: 'Group Chat', group: 'Office Activities' },
  { key: 'hr', label: 'HR & Staff', group: 'Office Activities' },
  { key: 'expenses', label: 'Expenses', group: 'Office Activities' },
  { key: 'reports', label: 'Reports & Analytics', group: 'Office Activities' },
  { key: 'staff_performance', label: 'Staff Performance', group: 'Office Activities' },
  { key: 'daily_work_update', label: 'Daily Work Update', group: 'Office Activities' },
  { key: 'job_candidates', label: 'Job Candidates', group: 'Recruitment' },
  { key: 'companies', label: 'Companies', group: 'Recruitment' },
];

export const OFFICE_ACTIVITY_FEATURE_KEYS: FeatureKey[] = [
  'office_reception',
  'notifications',
  'group_chat',
  'hr',
  'expenses',
  'reports',
  'staff_performance',
  'daily_work_update',
];

const FEATURE_KEY_SET = new Set<string>(CRM_FEATURE_KEYS);

export const CRM_FEATURE_LABEL_MAP: Record<FeatureKey, string> = CRM_FEATURES.reduce(
  (acc, item) => {
    acc[item.key] = item.label;
    return acc;
  },
  {} as Record<FeatureKey, string>,
);

export function hasConfiguredFeaturePermissions(
  menuPermissions?: Record<string, boolean> | null,
): boolean {
  if (!menuPermissions || typeof menuPermissions !== 'object') {
    return false;
  }
  return Object.keys(menuPermissions).some((key) => FEATURE_KEY_SET.has(key));
}

export function hasFeatureAccess(
  user: SafeUser | null | undefined,
  feature: FeatureKey,
): boolean {
  if (!user) return false;
  if (user.role === 'SUPER_ADMIN' || user.email === 'admin@crm.local') {
    return true;
  }

  const perms = user.menuPermissions;
  if (feature === 'group_chat') {
    if (perms && typeof perms === 'object' && typeof perms.group_chat === 'boolean') {
      return perms.group_chat;
    }
    return Boolean(user.canAccessGroupChat);
  }

  // Existing users without configured feature permissions retain their current access
  if (!hasConfiguredFeaturePermissions(perms)) {
    return true;
  }

  if (feature === 'daily_work_update' && perms && !Object.prototype.hasOwnProperty.call(perms, 'daily_work_update')) {
    return true;
  }

  return Boolean(perms?.[feature]);
}

export function extractSelectedFeatureKeys(user?: SafeUser | null): FeatureKey[] {
  if (!user) return [...CRM_FEATURE_KEYS];
  if (user.role === 'SUPER_ADMIN' || user.email === 'admin@crm.local') {
    return [...CRM_FEATURE_KEYS];
  }
  if (!hasConfiguredFeaturePermissions(user.menuPermissions)) {
    return CRM_FEATURE_KEYS.filter((key) =>
      key === 'group_chat' ? Boolean(user.canAccessGroupChat) : true,
    );
  }
  return CRM_FEATURE_KEYS.filter((key) => {
    if (key === 'daily_work_update' && user.menuPermissions && !Object.prototype.hasOwnProperty.call(user.menuPermissions, 'daily_work_update')) {
      return true;
    }
    return Boolean(user.menuPermissions?.[key]);
  });
}

export function buildMenuPermissionsPayload(
  selectedKeys: FeatureKey[],
): Record<FeatureKey, boolean> {
  const selectedSet = new Set<string>(selectedKeys);
  const payload = {} as Record<FeatureKey, boolean>;
  for (const key of CRM_FEATURE_KEYS) {
    payload[key] = selectedSet.has(key);
  }
  return payload;
}

export function getRequiredFeatureForPath(pathname: string): FeatureKey | null {
  if (!pathname) return null;
  if (pathname === '/leads' || pathname.startsWith('/leads/')) return 'leads';
  if (
    pathname === '/students' ||
    pathname.startsWith('/students/') ||
    pathname === '/admissions' ||
    pathname.startsWith('/admissions/')
  ) {
    return 'students';
  }
  if (
    pathname === '/fees' ||
    pathname.startsWith('/fees/') ||
    pathname === '/colleges' ||
    pathname.startsWith('/colleges/')
  ) {
    return 'fees';
  }
  if (
    pathname === '/referrals' ||
    pathname.startsWith('/referrals/') ||
    pathname === '/agents' ||
    pathname.startsWith('/agents/')
  ) {
    return 'agents';
  }
  if (pathname === '/documents' || pathname.startsWith('/documents/')) return 'documents';
  if (
    pathname === '/document-tracking' ||
    pathname.startsWith('/document-tracking/') ||
    pathname === '/couriers' ||
    pathname.startsWith('/couriers/')
  ) {
    return 'document_tracking';
  }
  if (
    pathname === '/visitors' ||
    pathname.startsWith('/visitors/') ||
    pathname === '/activities' ||
    pathname.startsWith('/activities/')
  ) {
    return 'office_reception';
  }
  if (pathname === '/notifications' || pathname.startsWith('/notifications/')) {
    return 'notifications';
  }
  if (pathname === '/chat' || pathname.startsWith('/chat/')) return 'group_chat';
  if (pathname === '/hr' || pathname.startsWith('/hr/')) return 'hr';
  if (pathname === '/expenses' || pathname.startsWith('/expenses/')) return 'expenses';
  if (pathname === '/reports' || pathname.startsWith('/reports/')) return 'reports';
  if (
    pathname === '/staff-performance' ||
    pathname.startsWith('/staff-performance/')
  ) {
    return 'staff_performance';
  }
  if (pathname === '/daily-work' || pathname.startsWith('/daily-work/')) {
    return 'daily_work_update';
  }
  if (pathname === '/job-candidates' || pathname.startsWith('/job-candidates/')) {
    return 'job_candidates';
  }
  if (pathname === '/companies' || pathname.startsWith('/companies/')) {
    return 'companies';
  }
  return null;
}
