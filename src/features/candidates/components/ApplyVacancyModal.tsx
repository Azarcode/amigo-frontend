'use client';

import React, { useState } from 'react';
import { Loader2, MapPin } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { JobCandidate } from '../types/candidate.types';
import { useApplyJobVacancy } from '../hooks/useCandidates';
import { useCompanies, useCompanyVacancies } from '@/features/companies/hooks/useCompanies';

export interface ApplyVacancyModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: JobCandidate;
}

export function ApplyVacancyModal({ isOpen, onClose, candidate }: ApplyVacancyModalProps) {
  const toast = useToast();
  const applyMutation = useApplyJobVacancy();
  const { data: companiesData, isLoading: loadingCompanies } = useCompanies({ limit: 100 });

  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const { data: vacancies, isLoading: loadingVacancies } = useCompanyVacancies(selectedCompanyId);

  const [selectedVacancyId, setSelectedVacancyId] = useState<string>('');
  const [notes, setNotes] = useState('');

  const companies = companiesData?.data || [];
  const openVacancies = (vacancies || []).filter((v) => v.status === 'OPEN');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVacancyId) {
      toast.error('Please select an active job vacancy');
      return;
    }

    try {
      await applyMutation.mutateAsync({
        id: candidate.id,
        vacancyId: selectedVacancyId,
        notes: notes.trim() || undefined,
      });

      toast.success(`Application submitted for ${candidate.name}!`);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Apply for Job Vacancy"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="p-2.5 bg-rose-50/60 rounded-lg border border-rose-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-rose-500 font-semibold uppercase tracking-wider block">
              Candidate
            </span>
            <p className="font-semibold text-rose-950">{candidate.name}</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block">Preference</span>
            <span className="font-medium text-slate-700">{candidate.jobPreference || 'Any'}</span>
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            1. Select Target Company <span className="text-rose-500">*</span>
          </label>
          <select
            value={selectedCompanyId}
            onChange={(e) => {
              setSelectedCompanyId(e.target.value);
              setSelectedVacancyId('');
            }}
            required
            disabled={loadingCompanies}
            className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
          >
            <option value="">-- Choose Company --</option>
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} {c.industry ? `(${c.industry})` : ''}
              </option>
            ))}
          </select>
        </div>

        {selectedCompanyId && (
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              2. Select Open Vacancy <span className="text-rose-500">*</span>
            </label>
            {loadingVacancies ? (
              <div className="flex items-center gap-2 p-3 text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Loading company openings...</span>
              </div>
            ) : openVacancies.length === 0 ? (
              <p className="text-slate-500 p-3 bg-slate-50 rounded-lg border border-dashed border-slate-200">
                No active openings found for this company. You can post a new vacancy in the Companies module.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {openVacancies.map((v) => {
                  const isSelected = selectedVacancyId === v.id;
                  return (
                    <div
                      key={v.id}
                      onClick={() => setSelectedVacancyId(v.id)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        isSelected
                          ? 'border-rose-500 bg-rose-50/60 ring-2 ring-rose-500/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900">{v.title}</span>
                        {v.salaryRange && (
                          <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                            {v.salaryRange}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-[11px] text-slate-500">
                        {v.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {v.location}
                          </span>
                        )}
                        <span>{v.employmentType.replace(/_/g, ' ')}</span>
                        <span>{v.vacanciesCount} opening(s)</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Application Notes / Referrals (Optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Add relevant notes about why the candidate is a strong fit..."
            className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={applyMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={applyMutation.isPending || !selectedVacancyId}
            className="bg-rose-600 hover:bg-rose-700 text-white"
          >
            {applyMutation.isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                Submitting...
              </>
            ) : (
              'Submit Application'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
