'use client';

import React, { useState } from 'react';
import { Building2, Calendar, DollarSign, Loader2, Sparkles, UserCheck } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { JobCandidate } from '../types/candidate.types';
import { useMarkCandidateJoined } from '../hooks/useCandidates';
import { useCompanies, useCompanyVacancies } from '@/features/companies/hooks/useCompanies';

export interface MarkJoinedModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: JobCandidate;
  defaultCompanyId?: string;
}

export function MarkJoinedModal({
  isOpen,
  onClose,
  candidate,
  defaultCompanyId,
}: MarkJoinedModalProps) {
  const toast = useToast();
  const markJoinedMutation = useMarkCandidateJoined();
  const { data: companiesData, isLoading: loadingCompanies } = useCompanies({ limit: 100 });

  const [companyId, setCompanyId] = useState(defaultCompanyId || '');
  const { data: vacancies } = useCompanyVacancies(companyId);

  const [vacancyId, setVacancyId] = useState('');
  const [designation, setDesignation] = useState(candidate.jobPreference || '');
  const [department, setDepartment] = useState('');
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().split('T')[0]);
  const [salary, setSalary] = useState('');
  const [notes, setNotes] = useState('');

  const companies = companiesData?.data || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId) {
      toast.error('Please select the hiring company');
      return;
    }
    if (!designation.trim()) {
      toast.error('Please enter the employee designation');
      return;
    }

    try {
      await markJoinedMutation.mutateAsync({
        id: candidate.id,
        dto: {
          companyId,
          vacancyId: vacancyId || undefined,
          designation: designation.trim(),
          department: department.trim() || undefined,
          joiningDate: joiningDate || undefined,
          salary: salary ? parseFloat(salary) : undefined,
          notes: notes.trim() || undefined,
        },
      });

      toast.success(
        `Congratulations! ${candidate.name} has been marked as JOINED and added to company employees!`,
      );
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Mark Candidate as Joined"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 flex items-start gap-3">
          <div className="p-2 bg-emerald-100 rounded-md text-emerald-700 shrink-0">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h4 className="font-semibold text-emerald-950">Successful Placement Workflow</h4>
            <p className="text-[11px] text-emerald-800/80 mt-0.5">
              Marking this candidate as joined will update their stage to <span className="font-semibold">JOINED</span>, record a placement history entry, and automatically onboard them as an active employee of the selected company (flagged as Placed via CRM).
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Hiring Company <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <select
                value={companyId}
                onChange={(e) => {
                  setCompanyId(e.target.value);
                  setVacancyId('');
                }}
                required
                disabled={loadingCompanies}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              >
                <option value="">-- Choose Company --</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.industry ? `(${c.industry})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {companyId && vacancies && vacancies.length > 0 && (
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Associated Vacancy (Optional)
              </label>
              <select
                value={vacancyId}
                onChange={(e) => {
                  setVacancyId(e.target.value);
                  const vac = vacancies.find((v) => v.id === e.target.value);
                  if (vac && !designation) {
                    setDesignation(vac.title);
                  }
                }}
                className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              >
                <option value="">-- Direct Placement / Custom Role --</option>
                {vacancies.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} ({v.employmentType.replace(/_/g, ' ')})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Designation / Job Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Software Engineer"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Department
              </label>
              <input
                type="text"
                placeholder="e.g. Engineering, Sales"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Joining Date <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="date"
                  required
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Annual / Monthly Package (₹)
              </label>
              <div className="relative">
                <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="number"
                  placeholder="e.g. 500000"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Placement Notes & Remarks (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Record any joining terms, bond agreement, or referral incentives..."
              className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={markJoinedMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={markJoinedMutation.isPending}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            {markJoinedMutation.isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                Processing...
              </>
            ) : (
              <>
                <UserCheck className="h-3.5 w-3.5 mr-1.5" />
                Confirm Placement & Join
              </>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
