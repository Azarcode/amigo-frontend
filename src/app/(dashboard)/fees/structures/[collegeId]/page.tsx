'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export default function LegacyCollegeFeeStructureRedirectPage() {
  const params = useParams<{ collegeId: string }>();
  const router = useRouter();

  useEffect(() => {
    if (params.collegeId) {
      router.replace(`/colleges/${params.collegeId}`);
    } else {
      router.replace('/colleges');
    }
  }, [params.collegeId, router]);

  return (
    <div className="min-h-[40vh] flex items-center justify-center">
      <LoadingSpinner />
    </div>
  );
}
