'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert } from '@/components/common/Alert';
import { AllowedFeaturesDropdown } from '@/components/common/AllowedFeaturesDropdown';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { useToast } from '@/components/common/Toast';
import { SafeUser } from '@/features/auth/types/auth.types';
import { educationApi } from '@/features/education/api/education.api';
import { useCreateUser, useUpdateUser } from '../hooks/useUsers';
import { CreateUserFormData, createUserSchema } from '../schemas/user.schema';
import { getErrorMessage } from '@/lib/api/errors';
import { useAuth } from '@/components/providers/AuthProvider';
import { normalizeBranchList, useBranchAccess } from '@/lib/constants/branches';
import {
  FeatureKey,
  buildMenuPermissionsPayload,
  extractSelectedFeatureKeys,
} from '@/lib/constants/features';

export interface UserFormProps {
  initialData?: SafeUser;
  isEditing?: boolean;
}

export function UserForm({ initialData, isEditing = false }: UserFormProps) {
  const router = useRouter();
  const toast = useToast();
  const { user: currentUser, isAdmin, isSuperAdmin, refreshProfile } = useAuth();
  const { accessibleBranches, defaultBranch } = useBranchAccess();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedFeatures, setSelectedFeatures] = useState<FeatureKey[]>(() =>
    initialData ? extractSelectedFeatureKeys(initialData) : [],
  );

  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();

  const initialBranch = initialData
    ? normalizeBranchList(initialData.allowedBranches)[0] || defaultBranch
    : defaultBranch;

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: initialData?.name || '',
      email: initialData?.email || '',
      password: '',
      phone: initialData?.phone || '',
      role: initialData?.role || 'STAFF',
      status: initialData?.status || 'ACTIVE',
      branch: initialBranch,
    },
  });

  const watchedRole = watch('role');

  const onSubmit = async (data: CreateUserFormData) => {
    setErrorMsg(null);
    const chosenBranch = data.branch || defaultBranch;
    try {
      if (isEditing && initialData) {
        await updateUserMutation.mutateAsync({
          id: initialData.id,
          dto: {
            name: data.name,
            phone: data.phone || null,
            ...(isSuperAdmin ? { allowedBranches: [chosenBranch] } : {}),
          },
        });
        if (isSuperAdmin && initialData.role !== 'SUPER_ADMIN') {
          await educationApi.updateUserPermissions(initialData.id, {
            menuPermissions: buildMenuPermissionsPayload(selectedFeatures),
            canAccessGroupChat: selectedFeatures.includes('group_chat'),
          });
        }
        if (initialData.id === currentUser?.id) {
          await refreshProfile();
        }
        toast.success(`User profile for ${data.name} updated successfully`);
      } else {
        await createUserMutation.mutateAsync({
          name: data.name,
          email: data.email,
          password: data.password,
          phone: data.phone || null,
          role: data.role,
          status: data.status,
          allowedBranches: [chosenBranch],
          ...(isSuperAdmin && data.role !== 'SUPER_ADMIN'
            ? {
                menuPermissions: buildMenuPermissionsPayload(selectedFeatures),
                canAccessGroupChat: selectedFeatures.includes('group_chat'),
              }
            : {}),
        });
        toast.success(`User account for ${data.name} created successfully`);
      }
      router.push('/users');
    } catch (err) {
      setErrorMsg(getErrorMessage(err));
    }
  };

  const isPending = createUserMutation.isPending || updateUserMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Full Name"
          placeholder="e.g. John Doe"
          error={errors.name?.message}
          required
          {...register('name')}
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="e.g. staff@amigos.com"
          disabled={isEditing}
          helperText={isEditing ? 'Email address cannot be modified after registration' : undefined}
          error={errors.email?.message}
          required={!isEditing}
          {...register('email')}
        />

        {(!isEditing || isSuperAdmin) && (
          <Select
            label="Assigned Branch *"
            disabled={!isSuperAdmin && accessibleBranches.length <= 1}
            error={errors.branch?.message}
            options={accessibleBranches.map((b) => ({ label: b, value: b }))}
            {...register('branch')}
          />
        )}

        {!isEditing && (
          <Input
            label="Initial Password"
            type="password"
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            error={errors.password?.message}
            required
            {...register('password')}
          />
        )}

        <Input
          label="Contact Number"
          type="tel"
          placeholder="+91 9876543210"
          error={errors.phone?.message}
          {...register('phone')}
        />

        {!isEditing && (
          <>
            <Select
              label="Assigned System Role"
              error={errors.role?.message}
              options={[
                { label: 'Staff — Handles assigned student leads', value: 'STAFF' },
                { label: 'Manager — Supervises leads and team', value: 'MANAGER' },
                { label: 'Agent — External recruitment / caller', value: 'AGENT' },
                ...(isAdmin || isSuperAdmin
                  ? [{ label: 'Admin — Full administrative rights', value: 'ADMIN' }]
                  : []),
                ...(isSuperAdmin
                  ? [{ label: 'Super Admin — Full dual-sector governance', value: 'SUPER_ADMIN' }]
                  : []),
              ]}
              {...register('role')}
            />

            <Select
              label="Initial Account Status"
              error={errors.status?.message}
              options={[
                { label: 'Active', value: 'ACTIVE' },
                { label: 'Inactive', value: 'INACTIVE' },
                { label: 'Suspended', value: 'SUSPENDED' },
              ]}
              {...register('status')}
            />
          </>
        )}
      </div>

      {isSuperAdmin && (isEditing ? initialData?.role !== 'SUPER_ADMIN' : watchedRole !== 'SUPER_ADMIN') && (
        <AllowedFeaturesDropdown
          selectedFeatures={selectedFeatures}
          onChange={setSelectedFeatures}
        />
      )}

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
        <Button
          variant="outline"
          type="button"
          onClick={() => router.push('/users')}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={isPending}
        >
          {isPending
            ? isEditing
              ? 'Saving Changes...'
              : 'Creating User...'
            : isEditing
            ? 'Update Profile Details'
            : 'Create User Account'}
        </Button>
      </div>
    </form>
  );
}
