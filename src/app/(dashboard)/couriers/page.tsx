'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function CouriersRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/status-tracking');
  }, [router]);

  return (
    <div className="py-20 flex justify-center">
      <LoadingSpinner size="lg" message="Redirecting to Status Tracking..." />
    </div>
  );
}
