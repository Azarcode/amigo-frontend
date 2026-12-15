import { useMemo } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';

export const HEAD_OFFICE_BRANCH = 'Kollam (Head Office)';

export const CRM_BRANCHES = [
  'Kollam (Head Office)',
  'Calicut',
  'Perinthalmanna',
  'Changanassery',
  'Perambra',
  'Bangalore',
] as const;

export type CrmBranchName = (typeof CRM_BRANCHES)[number];

const BRANCH_ALIASES: Record<string, CrmBranchName> = {
  'kollam (head office)': 'Kollam (Head Office)',
  kollam: 'Kollam (Head Office)',
  'head office': 'Kollam (Head Office)',
  'main branch': 'Kollam (Head Office)',
  calicut: 'Calicut',
  kozhikode: 'Calicut',
  'kozhikode branch': 'Calicut',
  perinthalmanna: 'Perinthalmanna',
  changanassery: 'Changanassery',
  perambra: 'Perambra',
  bangalore: 'Bangalore',
  bengaluru: 'Bangalore',
  'bangalore branch': 'Bangalore',
};

export function normalizeBranchName(raw?: string | null): CrmBranchName | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed === 'all') return null;
  if (BRANCH_ALIASES[trimmed]) return BRANCH_ALIASES[trimmed];
  const exact = CRM_BRANCHES.find((b) => b.toLowerCase() === trimmed);
  return exact ?? null;
}

export function normalizeBranchList(branches?: Array<string | null | undefined>): CrmBranchName[] {
  if (!Array.isArray(branches)) return [];
  const result: CrmBranchName[] = [];
  for (const item of branches) {
    const normalized = normalizeBranchName(item);
    if (normalized && !result.includes(normalized)) {
      result.push(normalized);
    }
  }
  return result;
}

export function useBranchAccess() {
  const { user, isSuperAdmin } = useAuth();

  return useMemo(() => {
    const authorizedBranches: CrmBranchName[] = isSuperAdmin
      ? [...CRM_BRANCHES]
      : normalizeBranchList(user?.allowedBranches);

    const canViewAllBranches = isSuperAdmin;
    const canSwitchBranch = isSuperAdmin || authorizedBranches.length > 1;
    const defaultFilterBranch = isSuperAdmin ? 'ALL' : (authorizedBranches[0] || '');
    const defaultAssignBranch = isSuperAdmin
      ? HEAD_OFFICE_BRANCH
      : (authorizedBranches[0] || HEAD_OFFICE_BRANCH);

    return {
      isSuperAdmin,
      allBranches: [...CRM_BRANCHES] as string[],
      authorizedBranches: authorizedBranches as string[],
      accessibleBranches: (authorizedBranches.length > 0 ? authorizedBranches : [HEAD_OFFICE_BRANCH]) as string[],
      canViewAllBranches,
      canSwitchBranch,
      defaultFilterBranch: defaultFilterBranch as string,
      defaultAssignBranch: defaultAssignBranch as string,
      defaultBranch: defaultAssignBranch as string,
    };
  }, [user?.allowedBranches, isSuperAdmin]);
}
