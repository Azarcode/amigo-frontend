'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Alert } from '@/components/common/Alert';
import { Card, CardContent } from '@/components/common/Card';
import { useAuth } from '@/components/providers/AuthProvider';
import { UserForm } from '@/features/users/components/UserForm';

export default function NewUserPage() {
  const { isPrivileged } = useAuth();

  if (!isPrivileged) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Alert variant="warning" title="Restricted Access">
          Only Administrators and Managers can register new users.
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div className="flex items-center gap-2">
        <Link
          href="/users"
          className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back to Users Directory
        </Link>
      </div>

      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Add New Team Member
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Create a new user account with role-based permissions
        </p>
      </div>

      <Card className="border border-slate-200 shadow-2xs">
        <CardContent className="p-4 sm:p-5">
          <UserForm />
        </CardContent>
      </Card>
    </div>
  );
}
