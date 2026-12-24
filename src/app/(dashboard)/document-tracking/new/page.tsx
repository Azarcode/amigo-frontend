'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCreateDocumentBatch } from '@/features/education/hooks/useEducation';
import { useBranchAccess } from '@/lib/constants/branches';
import { getErrorMessage } from '@/lib/api/errors';

export default function CreateDocumentBatchPage() {
  const router = useRouter();
  const toast = useToast();
  const { user } = useAuth();
  const { accessibleBranches, defaultBranch } = useBranchAccess();
  const createBatchMutation = useCreateDocumentBatch();

  const [batchName, setBatchName] = useState('');
  const [sendingBranch, setSendingBranch] = useState('');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (!sendingBranch && (defaultBranch || accessibleBranches.length > 0)) {
      setSendingBranch(defaultBranch || accessibleBranches[0]);
    }
  }, [accessibleBranches, defaultBranch, sendingBranch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = batchName.trim();
    if (!trimmedName) {
      toast.error('Batch Name is required');
      return;
    }
    if (!sendingBranch) {
      toast.error('Sending Branch is required');
      return;
    }

    try {
      const created = await createBatchMutation.mutateAsync({
        batchName: trimmedName,
        sendingBranch,
        remarks: remarks.trim() || undefined,
      });
      toast.success('Batch created. Now add students to this batch.');
      router.push(`/document-tracking/${created.id}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-12">
      <div className="flex items-center gap-3">
        <Link
          href="/document-tracking"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </Link>
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 block">
            Step 1 of 6
          </span>
          <h1 className="text-xl font-bold text-slate-900">Create Document Batch</h1>
        </div>
      </div>

      <Card className="border-slate-200/80 shadow-xs">
        <CardContent className="p-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="batchName"
                className="text-xs font-semibold text-slate-700 block mb-1"
              >
                Batch Name *
              </label>
              <input
                id="batchName"
                type="text"
                required
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                placeholder="e.g. April College Dispatch Batch 1"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="sendingBranch"
                  className="text-xs font-semibold text-slate-700 block mb-1"
                >
                  Sending Branch *
                </label>
                <select
                  id="sendingBranch"
                  required
                  value={sendingBranch}
                  onChange={(e) => setSendingBranch(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                >
                  {accessibleBranches.map((branchOption) => (
                    <option key={branchOption} value={branchOption}>
                      {branchOption}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="createdBy"
                  className="text-xs font-semibold text-slate-700 block mb-1"
                >
                  Created By
                </label>
                <input
                  id="createdBy"
                  type="text"
                  readOnly
                  value={user?.name || user?.email || ''}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-600 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="batchRemarks"
                className="text-xs font-semibold text-slate-700 block mb-1"
              >
                Remarks (Optional)
              </label>
              <textarea
                id="batchRemarks"
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Optional notes for this batch..."
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <Link href="/document-tracking">
                <Button type="button" variant="outline" size="sm">
                  Cancel
                </Button>
              </Link>
              <Button
                type="submit"
                size="sm"
                isLoading={createBatchMutation.isPending}
                className="bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              >
                Create &amp; Add Students
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
