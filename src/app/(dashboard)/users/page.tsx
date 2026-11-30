'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Download, Plus, Printer, Search } from 'lucide-react';
import { Alert } from '@/components/common/Alert';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { Pagination } from '@/components/common/Pagination';
import { Select } from '@/components/common/Select';
import { useAuth } from '@/components/providers/AuthProvider';
import { Role, SafeUser, UserStatus } from '@/features/auth/types/auth.types';
import { usersApi } from '@/features/users/api/users.api';
import { ChangeRoleModal } from '@/features/users/components/ChangeRoleModal';
import { ChangeStatusModal } from '@/features/users/components/ChangeStatusModal';
import { UserTable } from '@/features/users/components/UserTable';
import { useDeleteUser, useUsers } from '@/features/users/hooks/useUsers';
import { QueryUsersDto } from '@/features/users/types/user.types';
import { getErrorMessage, isAuthError } from '@/lib/api/errors';
import { useBranchAccess } from '@/lib/constants/branches';
import { exportToCsv, formatDate } from '@/lib/utils';
import { useToast } from '@/components/common/Toast';

export default function UsersPage() {
  const { isPrivileged } = useAuth();
  const { isSuperAdmin, accessibleBranches } = useBranchAccess();
  const toast = useToast();
  const [isExporting, setIsExporting] = useState(false);

  const [filters, setFilters] = useState<QueryUsersDto>({
    page: 1,
    limit: 10,
  });

  const [statusUser, setStatusUser] = useState<SafeUser | null>(null);
  const [roleUser, setRoleUser] = useState<SafeUser | null>(null);
  const [userToDelete, setUserToDelete] = useState<SafeUser | null>(null);

  const deleteUserMutation = useDeleteUser();
  const { data, isLoading, isError, error, refetch } = useUsers(filters);

  if (!isPrivileged) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Alert variant="warning" title="Restricted Access">
          You do not have permission to access the user and staff management directory.
          Please contact a System Administrator or Manager if you need access.
        </Alert>
      </div>
    );
  }

  const handleFilterChange = (newFilters: Partial<QueryUsersDto>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      // 1. Fetch first batch of records
      const firstBatch = await usersApi.getUsers({
        ...filters,
        page: 1,
        limit: 5000,
      });

      if (!firstBatch?.data || firstBatch.data.length === 0) {
        toast.error('No users available to export matching current filters');
        return;
      }

      let allRecords = [...firstBatch.data];

      // 2. If records span across multiple pages, fetch remaining pages
      if (firstBatch.meta.totalPages > 1) {
        const remainingPagePromises = [];
        for (let p = 2; p <= firstBatch.meta.totalPages; p++) {
          remainingPagePromises.push(
            usersApi.getUsers({
              ...filters,
              page: p,
              limit: 5000,
            }),
          );
        }
        const remainingBatches = await Promise.all(remainingPagePromises);
        for (const batch of remainingBatches) {
          if (batch?.data) {
            allRecords = allRecords.concat(batch.data);
          }
        }
      }

      const exportRows = allRecords.map((u, index) => ({
        'S.No': index + 1,
        'Staff / User Name': u.name,
        'Email Address': u.email,
        'Phone Number': u.phone || '',
        'System Role': u.role,
        'Account Status': u.status,
        'Created Date': formatDate(u.createdAt),
      }));

      exportToCsv(`users_export_${new Date().toISOString().slice(0, 10)}`, exportRows);
      toast.success(`Successfully exported ${exportRows.length} users to CSV`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Official Print Header */}
      <div className="print-only mb-6 border-b-2 border-slate-900 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">AMIGOS CRM</h1>
            <p className="text-xs uppercase font-bold text-slate-600 tracking-wider">
              System Staff & User Access Directory Report
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">
              Printed: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-[11px] text-slate-500">Total Users: {data?.meta.total || 0}</p>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Users & Staff Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage CRM system users, assign roles, and configure account access
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            disabled={isLoading || !data?.data?.length}
            className="h-10 px-4 text-sm font-medium rounded-xl cursor-pointer"
            title="Print Users Report / Save as PDF"
          >
            <Printer className="h-4 w-4 mr-1.5 text-slate-500" />
            Print Report
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={isLoading || isExporting || !data?.data?.length}
            isLoading={isExporting}
            className="h-10 px-4 text-sm font-medium rounded-xl"
          >
            <Download className="h-4 w-4 mr-1.5 text-slate-500" />
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </Button>

          <Link href="/users/new">
            <Button size="sm" className="h-10 px-4 text-sm font-semibold rounded-xl shadow-xs">
              <Plus className="h-4 w-4 mr-1.5" />
              Add User
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter Row */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row items-center gap-3 no-print">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={filters.search || ''}
            onChange={(e) => handleFilterChange({ search: e.target.value, page: 1 })}
            placeholder="Search users by name, email, or phone..."
            className="h-10 w-full pl-10 pr-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full md:w-auto shrink-0">
          {(isSuperAdmin || accessibleBranches.length > 1) && (
            <Select
              containerClassName="w-full sm:w-44 shrink-0"
              value={filters.branch || ''}
              onChange={(e) =>
                handleFilterChange({
                  branch: e.target.value || undefined,
                  page: 1,
                })
              }
              options={[
                { label: 'All Branches', value: '' },
                ...accessibleBranches.map((b) => ({ label: b, value: b })),
              ]}
              className="h-10 text-xs rounded-xl"
            />
          )}

          <Select
            containerClassName="w-[calc(50%-0.3125rem)] sm:w-36 shrink-0"
            value={filters.role || ''}
            onChange={(e) =>
              handleFilterChange({
                role: (e.target.value as Role) || undefined,
                page: 1,
              })
            }
            options={[
              { label: 'All Roles', value: '' },
              { label: 'Admin', value: 'ADMIN' },
              { label: 'Manager', value: 'MANAGER' },
              { label: 'Staff', value: 'STAFF' },
              { label: 'Agent', value: 'AGENT' },
            ]}
            className="h-10 text-xs rounded-xl"
          />

          <Select
            containerClassName="w-[calc(50%-0.3125rem)] sm:w-36 shrink-0"
            value={filters.status || ''}
            onChange={(e) =>
              handleFilterChange({
                status: (e.target.value as UserStatus) || undefined,
                page: 1,
              })
            }
            options={[
              { label: 'All Statuses', value: '' },
              { label: 'Active', value: 'ACTIVE' },
              { label: 'Inactive', value: 'INACTIVE' },
              { label: 'Suspended', value: 'SUSPENDED' },
            ]}
            className="h-10 text-xs rounded-xl"
          />
        </div>
      </div>

      {/* Table Card */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <TableSkeleton rows={6} cols={6} />
          ) : isError ? (
            <div className="p-8 text-center text-xs space-y-3">
              <p className="text-rose-600 font-medium">
                {getErrorMessage(error)}
              </p>
              {isAuthError(error) ? (
                <Link
                  href="/login"
                  className="inline-block px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors text-xs"
                >
                  Sign In to Your Account
                </Link>
              ) : (
                <button
                  onClick={() => refetch()}
                  className="underline font-semibold text-slate-700 hover:text-slate-900 ml-1"
                >
                  Retry
                </button>
              )}
            </div>
          ) : !data?.data.length ? (
            <EmptyState
              title="No Users Found"
              description="No user accounts match your criteria."
              actionLabel="Create User"
              onAction={() => (window.location.href = '/users/new')}
            />
          ) : (
            <>
              <UserTable
                users={data.data}
                currentPage={data.meta.page}
                pageSize={data.meta.limit}
                onOpenStatusModal={(user) => setStatusUser(user)}
                onOpenRoleModal={(user) => setRoleUser(user)}
                onDeleteUser={(user) => setUserToDelete(user)}
              />
              <Pagination
                page={data.meta.page}
                limit={data.meta.limit}
                total={data.meta.total}
                totalPages={data.meta.totalPages}
                onPageChange={(page) => handleFilterChange({ page })}
                onLimitChange={(limit) => handleFilterChange({ limit, page: 1 })}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Status Modal */}
      <ChangeStatusModal
        user={statusUser}
        isOpen={!!statusUser}
        onClose={() => setStatusUser(null)}
      />

      {/* Role Modal */}
      <ChangeRoleModal
        user={roleUser}
        isOpen={!!roleUser}
        onClose={() => setRoleUser(null)}
      />

      {/* Delete User Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        onConfirm={async () => {
          if (!userToDelete) return;
          try {
            await deleteUserMutation.mutateAsync(userToDelete.id);
            toast.success(`User "${userToDelete.name}" deleted successfully`);
            setUserToDelete(null);
            refetch();
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete user');
          }
        }}
        title="Delete User Account"
        message={
          userToDelete ? (
            <span>
              Are you sure you want to permanently delete user account{' '}
              <strong className="text-slate-900">{userToDelete.name}</strong> ({userToDelete.email})?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                This action is irreversible and removes system access for this user.
              </span>
            </span>
          ) : null
        }
        confirmText="Delete User"
        variant="danger"
        isLoading={deleteUserMutation.isPending}
      />
    </div>
  );
}
