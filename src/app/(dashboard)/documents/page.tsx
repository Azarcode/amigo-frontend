'use client';

import React from 'react';
import { FileCheck } from 'lucide-react';
import { DocumentConfigList } from '@/features/documents/components/DocumentConfigList';

export default function DocumentsManagementPage() {
  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-2.5 pb-2 border-b border-slate-200">
        <div className="p-2 bg-rose-50 text-rose-600 rounded-xl border border-rose-100">
          <FileCheck className="h-5 w-5" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Documents
        </h1>
      </div>

      <DocumentConfigList />
    </div>
  );
}
