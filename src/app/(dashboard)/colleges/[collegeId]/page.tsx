'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { CollegeDetailsPanel } from '@/features/education/components/CollegeDetailsPanel';

export default function CollegeCoursesDetailPage() {
  const params = useParams<{ collegeId: string }>();
  const router = useRouter();
  const collegeId = params.collegeId;

  return (
    <div className="max-w-[1440px] mx-auto pb-10 space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          College &amp; Course Management
        </h1>
      </div>

      <CollegeDetailsPanel
        collegeId={collegeId}
        onBack={() => router.push('/colleges')}
        backLabel="Back to College & Course Management"
        onDeleted={() => router.push('/colleges')}
      />
    </div>
  );
}
