'use client';

import React, { useState } from 'react';
import { Briefcase, Calendar, DollarSign, MapPin, Users, Loader2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { useCreateVacancy } from '../hooks/useCompanies';
import { EmploymentType, JobVacancyStatus } from '../types/company.types';

export interface AddVacancyModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyId: string;
  companyName: string;
}

export function AddVacancyModal({
  isOpen,
  onClose,
  companyId,
  companyName,
}: AddVacancyModalProps) {
  const toast = useToast();
  const createVacancyMutation = useCreateVacancy();

  const [title, setTitle] = useState('');
  const [jobCategory, setJobCategory] = useState('');
  const [description, setDescription] = useState('');
  const [requiredQualification, setRequiredQualification] = useState('');
  const [requiredExperience, setRequiredExperience] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('FULL_TIME');
  const [vacanciesCount, setVacanciesCount] = useState<number>(1);
  const [applicationDeadline, setApplicationDeadline] = useState('');
  const [status, setStatus] = useState<JobVacancyStatus>('OPEN');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Vacancy title is required');
      return;
    }

    try {
      await createVacancyMutation.mutateAsync({
        companyId,
        dto: {
          title: title.trim(),
          jobCategory: jobCategory.trim() || undefined,
          description: description.trim() || undefined,
          requiredQualification: requiredQualification.trim() || undefined,
          requiredExperience: requiredExperience.trim() || undefined,
          requiredSkills: requiredSkills.trim() || undefined,
          salaryRange: salaryRange.trim() || undefined,
          location: location.trim() || undefined,
          employmentType,
          vacanciesCount: Number(vacanciesCount) || 1,
          applicationDeadline: applicationDeadline || undefined,
          status,
        },
      });

      toast.success(`Job vacancy "${title}" created for ${companyName}!`);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Post New Job Vacancy"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="p-2.5 bg-rose-50/60 rounded-lg border border-rose-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-rose-500 font-semibold uppercase tracking-wider block">
              Company
            </span>
            <p className="font-semibold text-rose-950">{companyName}</p>
          </div>
          <span className="text-[11px] font-medium text-slate-500">Recruitment Vacancy</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">
              Job Title <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Briefcase className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                placeholder="e.g. Senior Frontend Engineer, Business Analyst"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Category / Domain</label>
            <input
              type="text"
              placeholder="e.g. Software, Accounting, Sales"
              value={jobCategory}
              onChange={(e) => setJobCategory(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Employment Type</label>
            <select
              value={employmentType}
              onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="CONTRACT">Contract</option>
              <option value="REMOTE">Remote</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Location / Office</label>
            <div className="relative">
              <MapPin className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. Bangalore / Hybrid"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Salary Range / Package</label>
            <div className="relative">
              <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. ₹6,00,000 - ₹9,00,000 PA"
                value={salaryRange}
                onChange={(e) => setSalaryRange(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Required Experience</label>
            <input
              type="text"
              placeholder="e.g. 2-4 Years"
              value={requiredExperience}
              onChange={(e) => setRequiredExperience(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Required Qualification</label>
            <input
              type="text"
              placeholder="e.g. B.Tech, MCA, Any Graduate"
              value={requiredQualification}
              onChange={(e) => setRequiredQualification(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Number of Openings</label>
            <div className="relative">
              <Users className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="number"
                min={1}
                value={vacanciesCount}
                onChange={(e) => setVacanciesCount(parseInt(e.target.value, 10) || 1)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Application Deadline</label>
            <div className="relative">
              <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="date"
                value={applicationDeadline}
                onChange={(e) => setApplicationDeadline(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Vacancy Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as JobVacancyStatus)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="OPEN">Open / Active</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Required Skills</label>
            <input
              type="text"
              placeholder="e.g. React, Next.js, Node.js, SQL"
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Job Description & Responsibilities</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Outline role responsibilities, deliverables and team overview..."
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
            disabled={createVacancyMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={createVacancyMutation.isPending}
            className="bg-rose-600 hover:bg-rose-700 text-white"
          >
            {createVacancyMutation.isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                Posting...
              </>
            ) : (
              'Post Vacancy'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
