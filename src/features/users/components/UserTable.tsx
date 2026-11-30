'use client';

import React from 'react';
import Link from 'next/link';
import { Edit2, ShieldAlert, Trash2, UserCog } from 'lucide-react';
import { Button } from '@/components/common/Button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { SafeUser } from '@/features/auth/types/auth.types';
import { useAuth } from '@/components/providers/AuthProvider';
import { UserRoleBadge } from './UserRoleBadge';
import { UserStatusBadge } from './UserStatusBadge';
import { formatDate } from '@/lib/utils';

export interface UserTableProps {
  users: SafeUser[];
  onOpenStatusModal: (user: SafeUser) => void;
  onOpenRoleModal: (user: SafeUser) => void;
  onDeleteUser?: (user: SafeUser) => void;
  currentPage?: number;
  pageSize?: number;
}

export function UserTable({
  users,
  onOpenStatusModal,
  onOpenRoleModal,
  onDeleteUser,
  currentPage = 1,
  pageSize = 10,
}: UserTableProps) {
  const { user: currentUser, isAdmin, isPrivileged } = useAuth();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16"># S.No</TableHead>
          <TableHead>User Details</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Created</TableHead>
          <TableHead className="text-right no-print">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user, index) => {
          const serial = (currentPage - 1) * pageSize + index + 1;
          const isSelf = user.id === currentUser?.id;

          return (
            <TableRow key={user.id}>
              {/* Dynamic Serial Number */}
              <TableCell className="font-semibold text-xs text-slate-500">
                {serial}
              </TableCell>

              <TableCell>
                <div className="flex flex-col">
                  <span className="font-semibold text-sm text-slate-900 flex items-center gap-1.5">
                    {user.name}
                    {isSelf && (
                      <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md font-semibold border border-indigo-200">
                        You
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-slate-400 mt-0.5">{user.email}</span>
                </div>
              </TableCell>

              <TableCell className="text-sm text-slate-700 font-medium">
                {user.phone || '—'}
              </TableCell>

              <TableCell>
                <UserRoleBadge role={user.role} />
              </TableCell>

              <TableCell>
                <UserStatusBadge status={user.status} />
              </TableCell>

              <TableCell className="text-xs text-slate-500">
                {formatDate(user.createdAt)}
              </TableCell>

              <TableCell className="text-right no-print">
                <div className="flex items-center justify-end gap-1.5">
                  {/* Status update (ADMIN & MANAGER) */}
                  {isPrivileged && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onOpenStatusModal(user)}
                      title="Change Account Status"
                      className="h-8 px-2.5 text-xs text-slate-700 hover:text-amber-700 font-medium rounded-lg"
                    >
                      <ShieldAlert className="h-3.5 w-3.5 mr-1 text-amber-600" />
                      Status
                    </Button>
                  )}

                  {/* Role update (ADMIN only) */}
                  {isAdmin && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onOpenRoleModal(user)}
                      title="Change User Role"
                      className="h-8 px-2.5 text-xs text-slate-700 hover:text-indigo-700 font-medium rounded-lg"
                    >
                      <UserCog className="h-3.5 w-3.5 mr-1 text-indigo-600" />
                      Role
                    </Button>
                  )}

                  {/* Edit User */}
                  <Link href={`/users/${user.id}`}>
                    <Button
                      variant="outline"
                      size="xs"
                      className="h-7 px-2 text-xs text-slate-700 hover:text-indigo-600"
                    >
                      <Edit2 className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                  </Link>

                  {/* Delete User (Admin/SuperAdmin only, cannot delete self or superadmin) */}
                  {isAdmin && !isSelf && user.role !== 'SUPER_ADMIN' && onDeleteUser && (
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => onDeleteUser(user)}
                      className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete User"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
