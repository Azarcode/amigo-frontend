'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { LeadForm } from '@/features/leads/components/LeadForm';
import { useLead } from '@/features/leads/hooks/useLeads';

export default function EditLeadPage() {
  const params = useParams<{ id: string }>();
  const { data: lead, isLoading, isError } = useLead(params.id);

  if (isLoading) {
    return <LoadingSpinner size="lg" message="Loading lead details..." />;
  }

  if (isError || !lead) {
    return (
      <div className="p-8 text-center text-sm text-rose-600">
        Lead not found or access denied.
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="flex items-center gap-2">
        <Link
          href={`/leads/${lead.id}`}
          className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back to Lead Details
        </Link>
      </div>

      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Edit Enquiry: {lead.studentName}
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Update student information, course interest, or follow-up schedule
        </p>
      </div>

      <LeadForm initialData={lead} isEditing />
    </div>
  );
}
