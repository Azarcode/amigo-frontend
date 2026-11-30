'use client';

import React from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { NeonDatabaseUsageSection } from '@/features/system/components/NeonDatabaseUsageSection';
import ProfilePage from '../profile/page';

export default function SettingsPage() {
  const { user } = useAuth();
  const canViewSystemUsage = user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN';

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <ProfilePage />
      {canViewSystemUsage && <NeonDatabaseUsageSection />}
    </div>
  );
}
