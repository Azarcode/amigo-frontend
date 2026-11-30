'use client';

import React, { useState } from 'react';
import {
  FileText,
  Download,
  ExternalLink,
  Plus,
  Upload,
  FileCheck,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { formatDate } from '@/lib/utils';
import { JobCandidate } from '../../types/candidate.types';
import { useUpdateCandidate } from '../../hooks/useCandidates';
import { getErrorMessage } from '@/lib/api/errors';

export interface ResumeDocumentsTabProps {
  candidate: JobCandidate;
}

export function ResumeDocumentsTab({ candidate }: ResumeDocumentsTabProps) {
  const toast = useToast();
  const updateCandidateMutation = useUpdateCandidate();
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [resumeUrlInput, setResumeUrlInput] = useState(candidate.resumeUrl || '');

  const handleSaveResumeUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateCandidateMutation.mutateAsync({
        id: candidate.id,
        dto: {
          resumeUrl: resumeUrlInput.trim() || undefined,
        },
      });
      toast.success('Resume link updated successfully');
      setIsResumeModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      {/* Resume Card */}
      <Card className="border border-slate-200">
        <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center justify-between bg-slate-50/40">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-rose-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Curriculum Vitae / Resume
            </CardTitle>
          </div>
          <Button
            size="xs"
            variant="outline"
            onClick={() => setIsResumeModalOpen(true)}
            className="text-xs no-print"
          >
            {candidate.resumeUrl ? 'Update Resume Link' : 'Add Resume Link'}
          </Button>
        </CardHeader>

        <CardContent className="p-4">
          {candidate.resumeUrl ? (
            <div className="flex items-center justify-between p-3.5 bg-rose-50/40 rounded-xl border border-rose-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-rose-100 text-rose-700 rounded-lg">
                  <FileCheck className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900">
                    {candidate.name} - Resume / CV
                  </h4>
                  <p className="text-[11px] text-slate-500 truncate max-w-md">
                    {candidate.resumeUrl}
                  </p>
                </div>
              </div>
              <a
                href={candidate.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium rounded-lg transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Resume
              </a>
            </div>
          ) : (
            <div className="text-center py-6 border-2 border-dashed border-slate-200 rounded-xl">
              <FileText className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-medium text-slate-700">No Resume Attached</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Attach a Google Drive, Dropbox, or hosted resume link for easy candidate evaluation.
              </p>
              <Button
                size="xs"
                variant="outline"
                onClick={() => setIsResumeModalOpen(true)}
                className="mt-3 text-xs"
              >
                <Plus className="h-3 w-3 mr-1" />
                Attach Resume Link
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Candidate Documents */}
      <Card className="border border-slate-200">
        <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center justify-between bg-slate-50/40">
          <div className="flex items-center gap-2">
            <Upload className="h-4 w-4 text-rose-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Supporting Credentials & Documents
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="p-4">
          {candidate.documents && candidate.documents.length > 0 ? (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg overflow-hidden">
              {candidate.documents.map((doc) => (
                <div key={doc.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50">
                  <div className="flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-slate-400" />
                    <div>
                      <p className="font-semibold text-slate-900">{doc.title}</p>
                      <span className="text-[10px] text-slate-400">
                        {doc.documentType} • {formatDate(doc.createdAt)}
                      </span>
                    </div>
                  </div>
                  <a
                    href={`/api/documents/${doc.fileKey}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 hover:bg-slate-100 rounded text-slate-600"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 text-center py-4">
              No additional credentials or certificates uploaded yet.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Resume Link Modal */}
      <Modal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
        title="Update Resume URL"
        maxWidth="sm"
      >
        <form onSubmit={handleSaveResumeUrl} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Resume Link (Google Drive, Cloud Storage, or PDF URL)
            </label>
            <input
              type="url"
              required
              placeholder="https://drive.google.com/..."
              value={resumeUrlInput}
              onChange={(e) => setResumeUrlInput(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsResumeModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={updateCandidateMutation.isPending}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {updateCandidateMutation.isPending ? 'Saving...' : 'Save Link'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
