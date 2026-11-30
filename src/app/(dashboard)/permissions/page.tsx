'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Building,
  CheckCircle2,
  CreditCard,
  Edit,
  Eye,
  EyeOff,
  Filter,
  GraduationCap,
  KeyRound,
  Lock,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  User,
  UserPlus,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCreateUser, useUsers } from '@/features/users/hooks/useUsers';
import { educationApi } from '@/features/education/api/education.api';
import { Role, SafeUser, SectorType } from '@/features/auth/types/auth.types';
import { UserRoleBadge } from '@/features/users/components/UserRoleBadge';
import { getErrorMessage } from '@/lib/api/errors';
import {
  CRM_BRANCHES,
  HEAD_OFFICE_BRANCH,
  normalizeBranchList,
} from '@/lib/constants/branches';

export default function PermissionsManagementPage() {
  const { user: currentUser, isSuperAdmin } = useAuth();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);

  // Active user for permissions editing
  const [editingUser, setEditingUser] = useState<SafeUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role>('STAFF');
  const [educationSector, setEducationSector] = useState(true);
  const [jobsSector, setJobsSector] = useState(false);
  const [canAccessAmigo, setCanAccessAmigo] = useState(false);
  const [canAccessCollege, setCanAccessCollege] = useState(false);
  const [canAccessGroupChat, setCanAccessGroupChat] = useState(false);
  const [selectedBranches, setSelectedBranches] = useState<string[]>([HEAD_OFFICE_BRANCH]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Create Admin / User modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [newPhone, setNewPhone] = useState('');
  const [newRole, setNewRole] = useState<Role>('ADMIN');
  const [newEducationSector, setNewEducationSector] = useState(true);
  const [newJobsSector, setNewJobsSector] = useState(false);
  const [newCanAccessAmigo, setNewCanAccessAmigo] = useState(false);
  const [newCanAccessCollege, setNewCanAccessCollege] = useState(false);
  const [newCanAccessGroupChat, setNewCanAccessGroupChat] = useState(false);
  const [newSelectedBranches, setNewSelectedBranches] = useState<string[]>([HEAD_OFFICE_BRANCH]);

  const createUserMutation = useCreateUser();

  const { data: usersData, isLoading, refetch, isRefetching } = useUsers({
    page,
    limit: 25,
    search: search || undefined,
    role: roleFilter ? (roleFilter as Role) : undefined,
  });

  const allBranches = [...CRM_BRANCHES];

  const users: SafeUser[] = (usersData?.data as any) || [];
  const meta = usersData?.meta || { total: 0, totalPages: 1 };

  if (!isSuperAdmin) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center px-4">
        <div className="h-16 w-16 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 mb-4">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Restricted Access</h2>
        <p className="text-xs text-slate-500 max-w-md mt-1">
          The Central Permissions Panel is strictly governed by Super Administrators. You do not have sufficient permissions to view or edit system credentials.
        </p>
      </div>
    );
  }

  const handleOpenEdit = (user: SafeUser) => {
    setEditingUser(user);
    setSelectedRole(user.role);
    const sectors = user.allowedSectors || ['EDUCATION'];
    setEducationSector(sectors.includes('EDUCATION'));
    setJobsSector(sectors.includes('JOBS'));
    setCanAccessAmigo(Boolean(user.canAccessAmigoFees));
    setCanAccessCollege(Boolean(user.canAccessCollegeFees));
    setCanAccessGroupChat(Boolean(user.canAccessGroupChat));
    const normalized = normalizeBranchList(user.allowedBranches);
    setSelectedBranches(
      normalized.length > 0 ? normalized : [HEAD_OFFICE_BRANCH],
    );
  };

  const handleToggleBranch = (branch: string) => {
    if (selectedBranches.includes(branch)) {
      if (selectedBranches.length > 1) {
        setSelectedBranches(selectedBranches.filter((b) => b !== branch));
      }
    } else {
      setSelectedBranches([...selectedBranches, branch]);
    }
  };

  const handleSavePermissions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    if (!educationSector && !jobsSector) {
      toast.error('At least one sector (Education or Jobs) must be selected.');
      return;
    }

    const allowedSectors: SectorType[] = [];
    if (educationSector) allowedSectors.push('EDUCATION');
    if (jobsSector) allowedSectors.push('JOBS');

    setIsSubmitting(true);
    try {
      await educationApi.updateUserPermissions(editingUser.id, {
        role: selectedRole,
        allowedSectors,
        canAccessAmigoFees: canAccessAmigo,
        canAccessCollegeFees: canAccessCollege,
        canAccessGroupChat,
        allowedBranches: selectedBranches,
      });

      toast.success(`Permissions updated for ${editingUser.name}`);
      setEditingUser(null);
      refetch();
    } catch (err: any) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenCreateAdmin = () => {
    setNewName('');
    setNewEmail('');
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setNewPhone('');
    setNewRole('ADMIN');
    setNewEducationSector(true);
    setNewJobsSector(false);
    setNewCanAccessAmigo(false);
    setNewCanAccessCollege(false);
    setNewCanAccessGroupChat(false);
    setNewSelectedBranches([HEAD_OFFICE_BRANCH]);
    setIsCreateModalOpen(true);
  };

  const handleToggleNewBranch = (branch: string) => {
    if (newSelectedBranches.includes(branch)) {
      if (newSelectedBranches.length > 1) {
        setNewSelectedBranches(newSelectedBranches.filter((b) => b !== branch));
      }
    } else {
      setNewSelectedBranches([...newSelectedBranches, branch]);
    }
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim() || !newPassword || !confirmPassword) {
      toast.error('Name, email, password, and confirm password are required.');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Password and Confirm Password do not match.');
      return;
    }
    if (!newEducationSector && !newJobsSector) {
      toast.error('At least one sector (Education or Jobs) must be selected.');
      return;
    }

    const allowedSectors: SectorType[] = [];
    if (newEducationSector) allowedSectors.push('EDUCATION');
    if (newJobsSector) allowedSectors.push('JOBS');

    try {
      const created = await createUserMutation.mutateAsync({
        name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        phone: newPhone.trim() || undefined,
        role: newRole,
        status: 'ACTIVE',
        allowedSectors,
        canAccessAmigoFees: newCanAccessAmigo,
        canAccessCollegeFees: newCanAccessCollege,
        canAccessGroupChat: newCanAccessGroupChat,
        allowedBranches: newSelectedBranches,
      });

      toast.success(`Admin account created for ${created.name} (${created.role})`);
      setIsCreateModalOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-rose-600" />
            Super Admin Permission & Sector Access Panel
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Centralized role governance: configure dual-sector access (Education/Jobs), AMIGO vs College fee rights, and branch assignments.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={handleOpenCreateAdmin}
            className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5 mr-1.5" />
            Add Admin / User
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="border border-slate-200/80 shadow-2xs">
        <CardContent className="p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search user by name, email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-rose-500 bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                setPage(1);
              }}
              className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              <option value="">All Roles</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              <option value="ADMIN">ADMIN</option>
              <option value="MANAGER">MANAGER</option>
              <option value="STAFF">STAFF</option>
              <option value="AGENT">AGENT</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Users Permissions Table */}
      <Card className="border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">User</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Permitted Sectors</th>
                <th className="py-2.5 px-3">AMIGO Fees</th>
                <th className="py-2.5 px-3">College Fees</th>
                <th className="py-2.5 px-3">Group Chat</th>
                <th className="py-2.5 px-3">Branches</th>
                <th className="py-2.5 px-3 text-right">Configure</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center">
                    <LoadingSpinner />
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400 text-xs">
                    No users matching criteria.
                  </td>
                </tr>
              ) : (
                users.map((u, idx) => {
                  const serialNum = (page - 1) * 25 + (idx + 1);
                  const sectors = u.allowedSectors || ['EDUCATION'];
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-slate-400">
                        {serialNum}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-slate-900">{u.name}</div>
                        <div className="text-[11px] text-slate-400">{u.email}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <UserRoleBadge role={u.role} />
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1">
                          {sectors.includes('EDUCATION') && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                              <GraduationCap className="h-3 w-3" />
                              Education
                            </span>
                          )}
                          {sectors.includes('JOBS') && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                              <Briefcase className="h-3 w-3" />
                              Jobs
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        {u.role === 'SUPER_ADMIN' || u.canAccessAmigoFees ? (
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-1 w-fit">
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            Granted
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded flex items-center gap-1 w-fit">
                            <XCircle className="h-3 w-3 text-slate-400" />
                            Denied
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        {u.role === 'SUPER_ADMIN' || u.canAccessCollegeFees ? (
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-1 w-fit">
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            Granted
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded flex items-center gap-1 w-fit">
                            <XCircle className="h-3 w-3 text-slate-400" />
                            Denied
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        {u.role === 'SUPER_ADMIN' || u.canAccessGroupChat ? (
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded flex items-center gap-1 w-fit">
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            Granted
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded flex items-center gap-1 w-fit">
                            <XCircle className="h-3 w-3 text-slate-400" />
                            Denied
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-[11px] text-slate-600 truncate max-w-[140px] block">
                          {u.allowedBranches && u.allowedBranches.length > 0
                            ? u.allowedBranches.join(', ')
                            : 'All Branches'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => handleOpenEdit(u)}
                          className="h-6 px-2 text-[11px]"
                        >
                          <Edit className="h-3 w-3 mr-1 text-slate-600" />
                          Permissions
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="p-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page {page} of {meta.totalPages} ({meta.total} users)
            </span>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="xs"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="xs"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Permissions Configuration Modal */}
      <Modal
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        title={`Configure Permissions: ${editingUser?.name}`}
        size="md"
      >
        {editingUser && (
          <form onSubmit={handleSavePermissions} className="space-y-4">
            {/* User Details Callout */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-900">{editingUser.name}</h4>
                <p className="text-[11px] text-slate-500">{editingUser.email}</p>
              </div>
              <UserRoleBadge role={editingUser.role} />
            </div>

            {/* 1. System Role */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                System Role *
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as Role)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="SUPER_ADMIN">SUPER_ADMIN (Unrestricted Dual Sector & Governance)</option>
                <option value="ADMIN">ADMIN (Assigned Sectors & Branch Operations)</option>
                <option value="MANAGER">MANAGER (Sector Team Oversight)</option>
                <option value="STAFF">STAFF (Counsellor / Data Operations)</option>
                <option value="AGENT">AGENT (External Partner Portal)</option>
              </select>
            </div>

            {/* 2. Permitted Sectors */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Sector Permissions (Select At Least One) *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={educationSector}
                    onChange={(e) => setEducationSector(e.target.checked)}
                    className="h-4 w-4 rounded text-rose-600 focus:ring-rose-500 border-slate-300"
                  />
                  <div>
                    <div className="text-xs font-semibold text-slate-900 flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5 text-rose-600" />
                      Education Sector
                    </div>
                    <div className="text-[10px] text-slate-500">Admissions & Colleges</div>
                  </div>
                </label>

                <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
                  <input
                    type="checkbox"
                    checked={jobsSector}
                    onChange={(e) => setJobsSector(e.target.checked)}
                    className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                  />
                  <div>
                    <div className="text-xs font-semibold text-slate-900 flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-blue-600" />
                      Job Recruitment
                    </div>
                    <div className="text-[10px] text-slate-500">Candidates & Vacancies</div>
                  </div>
                </label>
              </div>
            </div>

            {/* 3. Fee Module Privileges */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Financial Access Control (Strict Separation)
              </label>
              <div className="space-y-2">
                <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-emerald-600" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        AMIGO Fees Access (Consultancy & Service Charges)
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Can record receipts, view consultancy collections, and issue statements
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={canAccessAmigo}
                    onChange={(e) => setCanAccessAmigo(e.target.checked)}
                    className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-indigo-600" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        College Institutional Fees Access
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Can log college remittances, view institutional balances, and print college receipts
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={canAccessCollege}
                    onChange={(e) => setCanAccessCollege(e.target.checked)}
                    className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-rose-600" />
                    <div>
                      <div className="text-xs font-semibold text-slate-900">
                        CRM Group Chat Access (Internal Messaging)
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Can participate in the shared CRM text &amp; emoji group chat
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedRole === 'SUPER_ADMIN' ? true : canAccessGroupChat}
                    disabled={selectedRole === 'SUPER_ADMIN'}
                    onChange={(e) => setCanAccessGroupChat(e.target.checked)}
                    className="h-4 w-4 rounded text-rose-600 focus:ring-rose-500 border-slate-300"
                  />
                </label>
              </div>
            </div>

            {/* 4. Branch Allocations */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Allocated Branches / Locations
              </label>
              <div className="grid grid-cols-2 gap-2">
                {allBranches.map((branch) => {
                  const isChecked = selectedBranches.includes(branch);
                  return (
                    <label
                      key={branch}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                        isChecked
                          ? 'border-rose-300 bg-rose-50/50 text-rose-900 font-semibold'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleBranch(branch)}
                        className="h-3.5 w-3.5 rounded text-rose-600 focus:ring-rose-500 border-slate-300"
                      />
                      <span>{branch}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingUser(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                isLoading={isSubmitting}
                disabled={isSubmitting}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                {isSubmitting ? 'Saving...' : 'Save Permissions'}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Create Admin / User Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Register New Admin & Assign Permissions"
        size="lg"
      >
        <form onSubmit={handleCreateAdmin} className="space-y-4 max-h-[80vh] overflow-y-auto px-1">
          {/* 1. Account Credentials */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
            <span className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              1. Admin Account Credentials
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Rahul Menon"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="admin@amigos.com"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="e.g. +91 9876543210"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password (min 8 chars) *
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full text-xs p-2 pr-8 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    tabIndex={-1}
                  >
                    {showNewPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className={`w-full text-xs p-2 pr-8 rounded-lg border bg-white focus:outline-none focus:ring-1 ${
                      confirmPassword && newPassword !== confirmPassword
                        ? 'border-rose-400 focus:ring-rose-500'
                        : 'border-slate-300 focus:ring-rose-500'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
                {confirmPassword && newPassword !== confirmPassword && (
                  <p className="text-[11px] text-rose-600 font-medium mt-0.5">
                    Passwords do not match
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 2. System Role */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              2. System Role *
            </label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as Role)}
              className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              <option value="ADMIN">ADMIN (Assigned Sectors & Branch Operations)</option>
              <option value="MANAGER">MANAGER (Sector Team Oversight)</option>
              <option value="STAFF">STAFF (Counsellor / Data Operations)</option>
              <option value="AGENT">AGENT (External Partner Portal)</option>
              <option value="SUPER_ADMIN">SUPER_ADMIN (Unrestricted Dual Sector & Governance)</option>
            </select>
          </div>

          {/* 3. Permitted Sectors */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              3. Sector Permissions (Select At Least One) *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
                <input
                  type="checkbox"
                  checked={newEducationSector}
                  onChange={(e) => setNewEducationSector(e.target.checked)}
                  className="h-4 w-4 rounded text-rose-600 focus:ring-rose-500 border-slate-300"
                />
                <div>
                  <div className="text-xs font-semibold text-slate-900 flex items-center gap-1">
                    <GraduationCap className="h-3.5 w-3.5 text-rose-600" />
                    Education Sector
                  </div>
                  <div className="text-[10px] text-slate-500">Admissions & Colleges</div>
                </div>
              </label>

              <label className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
                <input
                  type="checkbox"
                  checked={newJobsSector}
                  onChange={(e) => setNewJobsSector(e.target.checked)}
                  className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                />
                <div>
                  <div className="text-xs font-semibold text-slate-900 flex items-center gap-1">
                    <Briefcase className="h-3.5 w-3.5 text-blue-600" />
                    Job Recruitment
                  </div>
                  <div className="text-[10px] text-slate-500">Candidates & Vacancies</div>
                </div>
              </label>
            </div>
          </div>

          {/* 4. Financial Access Control */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              4. Financial Access Control
            </label>
            <div className="space-y-2">
              <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-emerald-600" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      AMIGO Fees Access (Consultancy & Service Charges)
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Can record receipts, view consultancy collections, and issue statements
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={newCanAccessAmigo}
                  onChange={(e) => setNewCanAccessAmigo(e.target.checked)}
                  className="h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4 text-indigo-600" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      College Institutional Fees Access
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Can log college remittances, view institutional balances, and print college receipts
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={newCanAccessCollege}
                  onChange={(e) => setNewCanAccessCollege(e.target.checked)}
                  className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-white cursor-pointer hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-rose-600" />
                  <div>
                    <div className="text-xs font-semibold text-slate-900">
                      CRM Group Chat Access (Internal Messaging)
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Can participate in the shared CRM text &amp; emoji group chat
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={newRole === 'SUPER_ADMIN' ? true : newCanAccessGroupChat}
                  disabled={newRole === 'SUPER_ADMIN'}
                  onChange={(e) => setNewCanAccessGroupChat(e.target.checked)}
                  className="h-4 w-4 rounded text-rose-600 focus:ring-rose-500 border-slate-300"
                />
              </label>
            </div>
          </div>

          {/* 5. Branch Allocations */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              5. Allocated Branches / Locations
            </label>
            <div className="grid grid-cols-2 gap-2">
              {allBranches.map((branch) => {
                const isChecked = newSelectedBranches.includes(branch);
                return (
                  <label
                    key={branch}
                    className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                      isChecked
                        ? 'border-rose-300 bg-rose-50/50 text-rose-900 font-semibold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleNewBranch(branch)}
                      className="h-3.5 w-3.5 rounded text-rose-600 focus:ring-rose-500 border-slate-300"
                    />
                    <span>{branch}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCreateModalOpen(false)}
              disabled={createUserMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={createUserMutation.isPending}
              disabled={createUserMutation.isPending}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              <UserPlus className="h-3.5 w-3.5 mr-1.5" />
              {createUserMutation.isPending ? 'Creating...' : 'Create Admin Account'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
