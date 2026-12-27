'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function LegacyFeeStructuresRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/colleges');
  }, [router]);

  return (
    <div className="min-h-[40vh] flex items-center justify-center">
      <LoadingSpinner />
    </div>
  );
}
