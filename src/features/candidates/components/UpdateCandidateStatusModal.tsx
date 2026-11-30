'use client';

import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { CandidateStatus, JobCandidate } from '../types/candidate.types';
import { useUpdateCandidateStatus } from '../hooks/useCandidates';
import { CandidateStatusBadge } from './CandidateStatusBadge';
import { Loader2 } from 'lucide-react';

export interface UpdateCandidateStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: JobCandidate;
  onJoinedSelected?: () => void;
}

const STAGES: { value: CandidateStatus; label: string; description: string }[] = [
  { value: 'REGISTERED', label: 'Registered', description: 'Initial profile recorded' },
  { value: 'PROFILE_REVIEWED', label: 'Profile Reviewed', description: 'Verified candidate credentials' },
  { value: 'SHORTLISTED', label: 'Shortlisted', description: 'Matched with potential openings' },
  { value: 'INTERVIEW_SCHEDULED', label: 'Interview Scheduled', description: 'Interview date/time assigned' },
  { value: 'INTERVIEW_COMPLETED', label: 'Interview Completed', description: 'Interview rounds concluded' },
  { value: 'SELECTED', label: 'Selected', description: 'Selected by company' },
  { value: 'OFFER_RELEASED', label: 'Offer Released', description: 'Offer letter issued to candidate' },
  { value: 'JOINED', label: 'Joined', description: 'Candidate formally joined company' },
  { value: 'REJECTED', label: 'Rejected', description: 'Not moving forward at this time' },
];

export function UpdateCandidateStatusModal({
  isOpen,
  onClose,
  candidate,
  onJoinedSelected,
}: UpdateCandidateStatusModalProps) {
  const toast = useToast();
  const updateStatusMutation = useUpdateCandidateStatus();

  const [selectedStatus, setSelectedStatus] = useState<CandidateStatus>(candidate.status);
  const [remarks, setRemarks] = useState('');

  const handleSave = async () => {
    // If user selected JOINED, they can trigger the full mark-joined workflow which handles company placement
    if (selectedStatus === 'JOINED' && onJoinedSelected) {
      onClose();
      onJoinedSelected();
      return;
    }

    try {
      await updateStatusMutation.mutateAsync({
        id: candidate.id,
        dto: {
          status: selectedStatus,
          remarks: remarks.trim() || undefined,
        },
      });
      toast.success(`Candidate status updated to ${selectedStatus.replace(/_/g, ' ')}`);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Recruitment Stage"
      maxWidth="md"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h4 className="font-semibold text-slate-900 text-sm">{candidate.name}</h4>
            <p className="text-xs text-slate-500">{candidate.phone}</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block mb-1">Current Stage</span>
            <CandidateStatusBadge status={candidate.status} />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Select New Stage
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
            {STAGES.map((s) => {
              const isSelected = selectedStatus === s.value;
              return (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setSelectedStatus(s.value)}
                  className={`text-left p-2.5 rounded-lg border transition-all ${
                    isSelected
                      ? 'border-rose-500 bg-rose-50/60 ring-2 ring-rose-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-semibold ${isSelected ? 'text-rose-900' : 'text-slate-800'}`}>
                      {s.label}
                    </span>
                    {isSelected && (
                      <span className="h-2 w-2 rounded-full bg-rose-600" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                    {s.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            Stage Remarks / Feedback (Optional)
          </label>
          <textarea
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            rows={3}
            placeholder="Add relevant notes about this stage update..."
            className="w-full text-xs rounded-lg border border-slate-200 p-2.5 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={updateStatusMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            disabled={updateStatusMutation.isPending}
            className="bg-rose-600 hover:bg-rose-700 text-white"
          >
            {updateStatusMutation.isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                Updating...
              </>
            ) : (
              'Save Stage'
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
