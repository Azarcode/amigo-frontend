'use client';

import React from 'react';
import { FileCheck } from 'lucide-react';
import { DocumentConfigList } from '@/features/documents/components/DocumentConfigList';

export default function DocumentsManagementPage() {
  return (
    <div className="space-y-4 pb-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-rose-50 text-rose-600 rounded-xl border border-rose-100">
            <FileCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">
              Document Management &amp; Configuration
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure student document requirements and upload portal checklists.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-5">
        <div className="p-4 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 rounded-3xl text-white shadow-md relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-2">
            <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider bg-rose-500/20 px-2.5 py-1 rounded-full border border-rose-400/30">
              Admin Document Rules Engine
            </span>
            <h2 className="text-lg font-bold text-white tracking-tight">
              Customizable Document Requirements Checklist
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Define mandatory and optional certificates, photo IDs, and marksheets for Education and Job Recruitment. Changes reflect instantly on student upload links and Student 360 dossiers.
            </p>
          </div>
        </div>

        <DocumentConfigList />
      </div>
    </div>
  );
}
