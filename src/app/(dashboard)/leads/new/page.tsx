'use client';

import React, { Suspense, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { LeadForm } from '@/features/leads/components/LeadForm';
import { Sector } from '@/features/leads/types/lead.types';

function NewLeadPageContent() {
  const searchParams = useSearchParams();
  const { activeSector, setActiveSector, canSwitchSector } = useAuth();
  const rawUrlSector = searchParams.get('sector')?.toUpperCase();
  const urlSector: Sector | undefined =
    rawUrlSector === 'JOBS' || rawUrlSector === 'EDUCATION' ? rawUrlSector : undefined;
  const lastSyncedUrlSectorRef = useRef<Sector | undefined>(undefined);

  useEffect(() => {
    if (urlSector && urlSector !== lastSyncedUrlSectorRef.current) {
      lastSyncedUrlSectorRef.current = urlSector;
      if (canSwitchSector && activeSector !== urlSector) {
        setActiveSector(urlSector);
      }
    } else if (!urlSector) {
      lastSyncedUrlSectorRef.current = undefined;
    }
  }, [urlSector, canSwitchSector, activeSector, setActiveSector]);

  const effectiveSector: Sector = urlSector || activeSector || 'EDUCATION';
  const isJobSector = effectiveSector === 'JOBS';

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Back button */}
      <div className="flex items-center gap-2">
        <Link
          href={`/leads?sector=${effectiveSector}`}
          className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          {isJobSector ? 'Back to Job Enquiries' : 'Back to Student Leads'}
        </Link>
      </div>

      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {isJobSector ? 'Create Job Enquiry' : 'Create Student Lead'}
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          {isJobSector
            ? 'Register a new job recruitment inquiry into the CRM'
            : 'Register a new student admissions inquiry into the CRM'}
        </p>
      </div>

      <LeadForm initialSector={effectiveSector} />
    </div>
  );
}

export default function NewLeadPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading enquiry form...</div>}>
      <NewLeadPageContent />
    </Suspense>
  );
}
