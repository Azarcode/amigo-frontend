'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { Alert } from '@/components/common/Alert';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Input } from '@/components/common/Input';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { UserRoleBadge } from '@/features/users/components/UserRoleBadge';
import { UserStatusBadge } from '@/features/users/components/UserStatusBadge';
import { useUpdateUser } from '@/features/users/hooks/useUsers';
import { UpdateUserFormData, updateUserSchema } from '@/features/users/schemas/user.schema';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const toast = useToast();
  const [successMsg, setSuccessMsg] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const updateUserMutation = useUpdateUser();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateUserFormData>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
    },
  });

  if (!user) return null;

  const onSubmit = async (data: UpdateUserFormData) => {
    setErrorMsg(null);
    setSuccessMsg(false);
    try {
      await updateUserMutation.mutateAsync({
        id: user.id,
        dto: {
          name: data.name,
          phone: data.phone || null,
        },
      });
      await refreshProfile();
      setSuccessMsg(true);
      toast.success('Your profile details have been successfully saved');
      setTimeout(() => setSuccessMsg(false), 4000);
    } catch (err) {
      setErrorMsg(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          My Account
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          View your assigned role, account status, and manage profile information
        </p>
      </div>

      {/* Account Info Banner */}
      <Card className="border border-slate-200/80 shadow-sm">
        <CardContent className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white font-bold text-xl shadow-md shadow-indigo-600/20">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">{user.name}</h2>
              <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                <span className="flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-slate-400" />
                  {user.email}
                </span>
                <span>&bull;</span>
                <span>Joined {formatDate(user.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <UserRoleBadge role={user.role} />
            <UserStatusBadge status={user.status} />
          </div>
        </CardContent>
      </Card>

      {/* Edit Profile Form */}
      <Card className="border border-slate-200 shadow-2xs">
        <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/40">
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">Personal Information</CardTitle>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Keep your display name and contact phone number up to date
          </p>
        </CardHeader>
        <CardContent className="p-4">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
            {successMsg && (
              <Alert variant="success" title="Success">
                Your profile information has been successfully updated.
              </Alert>
            )}

            {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                label="Full Name"
                placeholder="Your full name"
                error={errors.name?.message}
                {...register('name')}
              />

              <Input
                label="Contact Phone"
                type="tel"
                placeholder="+91 9876543210"
                error={errors.phone?.message}
                {...register('phone')}
              />

              <div className="md:col-span-2">
                <Input
                  label="Registered Email"
                  value={user.email}
                  disabled
                  helperText="Email addresses are managed exclusively by system administrators"
                />
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <Button type="submit" size="sm" isLoading={updateUserMutation.isPending}>
                {updateUserMutation.isPending ? 'Saving Changes...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
