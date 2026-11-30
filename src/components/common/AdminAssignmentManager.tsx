'use client';

import React, { useMemo } from 'react';
import { ShieldCheck, UserPlus, Users, X } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { SearchableSelect, SelectOption } from '@/components/common/SearchableSelect';
import { UserRoleBadge } from '@/features/users/components/UserRoleBadge';
import { SafeUser } from '@/features/auth/types/auth.types';

export interface AdminAssignmentManagerProps {
  assignedAdminIds: string[];
  onChange: (adminIds: string[]) => void;
  users: SafeUser[];
  isLoading?: boolean;
  disabled?: boolean;
  label?: string;
  helperText?: string;
  allowStaff?: boolean;
}

export function AdminAssignmentManager({
  assignedAdminIds,
  onChange,
  users,
  isLoading = false,
  disabled = false,
  label = 'Assign Managing Admins & Supervisors',
  helperText = 'Selected administrators and managers will have oversight and status monitoring over this record.',
  allowStaff = true,
}: AdminAssignmentManagerProps) {
  // Filter active eligible users: Admins, Managers, and optionally Staff
  const eligibleUsers = useMemo(() => {
    return users.filter((u) => {
      if (u.status !== 'ACTIVE') return false;
      if (allowStaff) {
        return u.role === 'ADMIN' || u.role === 'MANAGER' || u.role === 'STAFF';
      }
      return u.role === 'ADMIN' || u.role === 'MANAGER';
    });
  }, [users, allowStaff]);

  // Options that are NOT yet assigned
  const availableOptions: SelectOption[] = useMemo(() => {
    return eligibleUsers
      .filter((u) => !assignedAdminIds.includes(u.id))
      .map((u) => ({
        label: u.name,
        value: u.id,
        subLabel: u.email,
        badge: u.role,
      }));
  }, [eligibleUsers, assignedAdminIds]);

  // List of currently assigned user objects
  const assignedUsers = useMemo(() => {
    return assignedAdminIds
      .map((id) => users.find((u) => u.id === id))
      .filter((u): u is SafeUser => Boolean(u));
  }, [assignedAdminIds, users]);

  const handleAdd = (userId: string) => {
    if (!userId || assignedAdminIds.includes(userId)) return;
    onChange([...assignedAdminIds, userId]);
  };

  const handleRemove = (userId: string) => {
    onChange(assignedAdminIds.filter((id) => id !== userId));
  };

  const handleClearAll = () => {
    onChange([]);
  };

  const handleSelectAllAdmins = () => {
    const adminIds = eligibleUsers
      .filter((u) => u.role === 'ADMIN')
      .map((u) => u.id);
    const combined = Array.from(new Set([...assignedAdminIds, ...adminIds]));
    onChange(combined);
  };

  return (
    <div className="space-y-4">
      {/* Header and Quick Add Selector */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <label className="text-sm font-semibold text-slate-800 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            {label}
          </label>
          {eligibleUsers.some((u) => u.role === 'ADMIN' && !assignedAdminIds.includes(u.id)) && (
            <button
              type="button"
              onClick={handleSelectAllAdmins}
              disabled={disabled || isLoading}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
            >
              <UserPlus className="h-3.5 w-3.5" />
              <span>Select All Admins</span>
            </button>
          )}
        </div>

        <SearchableSelect
          options={availableOptions}
          value=""
          onChange={handleAdd}
          isLoading={isLoading}
          disabled={disabled || availableOptions.length === 0}
          placeholder={
            availableOptions.length === 0
              ? 'All eligible administrators are already assigned'
              : 'Search and select an administrator or manager to assign...'
          }
          searchPlaceholder="Search by name, email, or role..."
        />

        {helperText && <p className="text-xs text-slate-400">{helperText}</p>}
      </div>

      {/* Currently Assigned List */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-slate-500" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Assigned Admins & Collaborators ({assignedUsers.length})
            </span>
          </div>

          {assignedUsers.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              disabled={disabled}
              className="text-xs font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2 py-0.5 rounded-md transition-colors cursor-pointer"
            >
              Remove All
            </button>
          )}
        </div>

        {assignedUsers.length === 0 ? (
          <div className="py-6 text-center text-slate-400 text-sm space-y-1">
            <ShieldCheck className="h-8 w-8 mx-auto text-slate-300 stroke-[1.5]" />
            <p className="font-medium text-slate-600">No administrators assigned yet</p>
            <p className="text-xs text-slate-400">
              Select one or more administrators above to grant management oversight.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {assignedUsers.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors shadow-2xs gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700 font-bold text-xs shrink-0 border border-indigo-100 shadow-2xs">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {u.name}
                      </span>
                      <UserRoleBadge role={u.role} />
                    </div>
                    <span className="text-xs text-slate-500 truncate">{u.email}</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={() => handleRemove(u.id)}
                  disabled={disabled}
                  className="h-8 px-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 border border-rose-100 shrink-0 rounded-lg transition-colors cursor-pointer"
                  title={`Remove ${u.name}`}
                >
                  <X className="h-3.5 w-3.5 mr-1" />
                  <span>Remove</span>
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
