'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Mail, Phone, Printer, ShieldAlert, Trash2, UserCog } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { ChangeRoleModal } from '@/features/users/components/ChangeRoleModal';
import { ChangeStatusModal } from '@/features/users/components/ChangeStatusModal';
import { UserForm } from '@/features/users/components/UserForm';
import { UserRoleBadge } from '@/features/users/components/UserRoleBadge';
import { UserStatusBadge } from '@/features/users/components/UserStatusBadge';
import { useDeleteUser, useUser } from '@/features/users/hooks/useUsers';

export default function UserDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user: currentUser, isAdmin, isPrivileged } = useAuth();
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const deleteUserMutation = useDeleteUser();
  const { data: targetUser, isLoading, isError } = useUser(params.id);

  if (isLoading) {
    return <LoadingSpinner size="lg" message="Loading user details..." />;
  }

  if (isError || !targetUser) {
    return (
      <div className="p-8 text-center text-xs text-rose-600">
        User account not found or access denied.
      </div>
    );
  }

  const isSelf = targetUser.id === currentUser?.id;

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Official Print Header */}
      <div className="print-only mb-6 border-b-2 border-slate-900 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">AMIGOS CRM</h1>
            <p className="text-xs uppercase font-bold text-slate-600 tracking-wider">
              Staff & System User Account Profile Dossier
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">
              Printed: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-[11px] text-slate-500">Account Role: {targetUser.role}</p>
          </div>
        </div>
      </div>

      {/* Back button & Action bar */}
      <div className="flex items-center justify-between no-print">
        <Link
          href="/users"
          className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back to Users Directory
        </Link>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => window.print()}
            className="text-xs font-medium cursor-pointer"
            title="Print User Dossier / Save as PDF"
          >
            <Printer className="h-3 w-3 mr-1 text-slate-600" />
            Print / PDF
          </Button>

          {isPrivileged && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => setStatusModalOpen(true)}
              className="text-xs"
            >
              <ShieldAlert className="h-3 w-3 mr-1 text-amber-600" />
              Change Status
            </Button>
          )}

          {isAdmin && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => setRoleModalOpen(true)}
              className="text-xs"
            >
              <UserCog className="h-3 w-3 mr-1 text-indigo-600" />
              Change Role
            </Button>
          )}

          {isAdmin && !isSelf && targetUser.role !== 'SUPER_ADMIN' && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => setIsDeleteModalOpen(true)}
              className="text-xs text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Delete User
            </Button>
          )}
        </div>
      </div>

      {/* Profile Overview Card */}
      <Card className="border border-slate-200 shadow-2xs">
        <CardContent className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold text-lg shadow-xs">
              {targetUser.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-slate-900">{targetUser.name}</h1>
                {isSelf && (
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.2 rounded font-medium border border-indigo-200">
                    You
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                <span className="flex items-center gap-1">
                  <Mail className="h-3 w-3 text-slate-400" />
                  {targetUser.email}
                </span>
                {targetUser.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3 w-3 text-slate-400" />
                    {targetUser.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <UserRoleBadge role={targetUser.role} />
            <UserStatusBadge status={targetUser.status} />
          </div>
        </CardContent>
      </Card>

      {/* Edit Form */}
      <Card className="border border-slate-200 shadow-2xs">
        <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/40">
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">Edit Account Information</CardTitle>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Update personal name or contact phone for this user
          </p>
        </CardHeader>
        <CardContent className="p-4">
          <UserForm initialData={targetUser} isEditing />
        </CardContent>
      </Card>

      {/* Modals */}
      <ChangeStatusModal
        user={targetUser}
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
      />

      <ChangeRoleModal
        user={targetUser}
        isOpen={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
      />

      {/* Delete User Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={async () => {
          if (!targetUser) return;
          try {
            await deleteUserMutation.mutateAsync(targetUser.id);
            toast.success(`User "${targetUser.name}" deleted successfully`);
            setIsDeleteModalOpen(false);
            router.push('/users');
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete user');
          }
        }}
        title="Delete User Account"
        message={
          targetUser ? (
            <span>
              Are you sure you want to permanently delete user account{' '}
              <strong className="text-slate-900">{targetUser.name}</strong> ({targetUser.email})?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                This will delete the user account and revoke all access credentials immediately.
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
