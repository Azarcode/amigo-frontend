'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { CRM_FEATURE_LABEL_MAP, getRequiredFeatureForPath } from '@/lib/constants/features';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoading, isSuperAdmin, hasFeature } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const requiredFeature = getRequiredFeatureForPath(pathname);
  const requiresSuperAdmin =
    pathname === '/permissions' ||
    pathname.startsWith('/permissions/') ||
    pathname === '/service-charges' ||
    pathname.startsWith('/service-charges/');
  const isAuthorizedForRoute =
    (!requiresSuperAdmin || isSuperAdmin) && (!requiredFeature || hasFeature(requiredFeature));

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50/80">
        <LoadingSpinner size="lg" message="Loading workspace..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-slate-50/80 font-sans">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        <main className="flex-1 p-3 sm:p-4 lg:p-5 max-w-[1440px] w-full mx-auto">
          {isAuthorizedForRoute ? (
            children
          ) : (
            <div className="max-w-lg mx-auto my-12 rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <ShieldAlert className="h-7 w-7" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">Access Restricted</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                You do not have permission to access{' '}
                <strong>
                  {requiredFeature ? CRM_FEATURE_LABEL_MAP[requiredFeature] : 'this feature'}
                </strong>
                . Please contact a Super Administrator if you need access.
              </p>
              <div className="pt-2">
                <Link
                  href="/"
                  className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors"
                >
                  Return to Dashboard
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
