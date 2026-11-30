'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { LeadForm } from '@/features/leads/components/LeadForm';

export default function NewLeadPage() {
  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Back button */}
      <div className="flex items-center gap-2">
        <Link
          href="/leads"
          className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back to Student Leads
        </Link>
      </div>

      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Create Student Lead
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Register a new student admissions inquiry into the CRM
        </p>
      </div>

      <LeadForm />
    </div>
  );
}
