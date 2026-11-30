'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  MapPin,
  Phone,
  Printer,
  Sparkles,
  Trash2,
  User,
  UserCheck,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ProfileSkeleton } from '@/components/common/Skeleton';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { formatDate } from '@/lib/utils';
import { useCandidate, useDeleteCandidate } from '@/features/candidates/hooks/useCandidates';
import { CandidateStatusBadge } from '@/features/candidates/components/CandidateStatusBadge';
import { UpdateCandidateStatusModal } from '@/features/candidates/components/UpdateCandidateStatusModal';
import { MarkJoinedModal } from '@/features/candidates/components/MarkJoinedModal';
import { ScheduleInterviewModal } from '@/features/candidates/components/ScheduleInterviewModal';
import { ApplyVacancyModal } from '@/features/candidates/components/ApplyVacancyModal';

import { BasicDetailsTab } from '@/features/candidates/components/tabs/BasicDetailsTab';
import { ResumeDocumentsTab } from '@/features/candidates/components/tabs/ResumeDocumentsTab';
import { JobApplicationsTab } from '@/features/candidates/components/tabs/JobApplicationsTab';
import { InterviewHistoryTab } from '@/features/candidates/components/tabs/InterviewHistoryTab';
import { ActivityTab } from '@/features/candidates/components/tabs/ActivityTab';

type TabKey = 'details' | 'resume' | 'applications' | 'interviews' | 'activity';

export default function CandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const candidateId = resolvedParams.id;
  const router = useRouter();
  const toast = useToast();
  const { isPrivileged } = useAuth();

  const { data: candidate, isLoading, isError } = useCandidate(candidateId);
  const deleteCandidateMutation = useDeleteCandidate();

  const [activeTab, setActiveTab] = useState<TabKey>('details');
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isJoinedModalOpen, setIsJoinedModalOpen] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <ProfileSkeleton />
      </div>
    );
  }

  if (isError || !candidate) {
    return (
      <div className="py-16 text-center space-y-3">
        <p className="text-sm font-semibold text-rose-600">
          Candidate record not found or inaccessible.
        </p>
        <Link href="/job-candidates">
          <Button size="sm" variant="outline">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Candidates
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Official Print Dossier Structure */}
      <div className="print-only space-y-4 text-xs">
        <div className="border-b-2 border-slate-900 pb-3 flex justify-between items-start">
          <div>
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">
              AMIGOS CRM — CANDIDATE DOSSIER
            </h1>
            <p className="text-[11px] text-slate-600 font-semibold mt-0.5">
              Candidate Profile, Screening & Placement Summary
            </p>
          </div>
          <div className="text-right text-[11px] text-slate-600">
            <p className="font-semibold">Printed on {new Date().toLocaleDateString('en-IN')}</p>
            <p className="text-slate-500">Stage: {candidate.status.replace(/_/g, ' ')}</p>
          </div>
        </div>

        <table className="w-full border-collapse border border-slate-300 text-xs">
          <tbody>
            <tr className="bg-slate-100 font-bold">
              <td colSpan={4} className="border border-slate-300 p-2 text-slate-900 uppercase">
                1. Candidate Profile & Contact Information
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600 w-1/4">Full Name</td>
              <td className="border border-slate-300 p-2 text-slate-900 w-1/4">{candidate.name}</td>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600 w-1/4">Gender / DOB</td>
              <td className="border border-slate-300 p-2 text-slate-900 w-1/4">
                {[candidate.gender, candidate.dob ? formatDate(candidate.dob) : ''].filter(Boolean).join(' / ') || '—'}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Mobile Phone</td>
              <td className="border border-slate-300 p-2 text-slate-900">{candidate.phone}</td>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Alternate Phone</td>
              <td className="border border-slate-300 p-2 text-slate-900">{candidate.alternatePhone || '—'}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Email Address</td>
              <td className="border border-slate-300 p-2 text-slate-900">{candidate.email || '—'}</td>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Current Location</td>
              <td className="border border-slate-300 p-2 text-slate-900">{candidate.currentLocation || '—'}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Residential Address</td>
              <td colSpan={3} className="border border-slate-300 p-2 text-slate-900">{candidate.address || '—'}</td>
            </tr>

            <tr className="bg-slate-100 font-bold">
              <td colSpan={4} className="border border-slate-300 p-2 text-slate-900 uppercase">
                2. Professional Credentials & Preferences
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Target Role</td>
              <td className="border border-slate-300 p-2 text-slate-900 font-bold">{candidate.jobPreference || '—'}</td>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Preferred Industry</td>
              <td className="border border-slate-300 p-2 text-slate-900">{candidate.preferredIndustry || '—'}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Qualification</td>
              <td className="border border-slate-300 p-2 text-slate-900">{candidate.educationalQualification || '—'}</td>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Work Experience</td>
              <td className="border border-slate-300 p-2 text-slate-900">{candidate.workExperience || 'Fresher'}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Current Employment</td>
              <td className="border border-slate-300 p-2 text-slate-900">{candidate.currentEmploymentStatus || '—'}</td>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Expected Location</td>
              <td className="border border-slate-300 p-2 text-slate-900">{candidate.expectedJobLocation || '—'}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Current / Expected CTC</td>
              <td className="border border-slate-300 p-2 text-slate-900">
                {candidate.currentSalary || '—'} / {candidate.expectedSalary || '—'}
              </td>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Assigned Agent</td>
              <td className="border border-slate-300 p-2 text-slate-900">{candidate.assignedAgent?.name || 'Unassigned'}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Technical Skills</td>
              <td colSpan={3} className="border border-slate-300 p-2 text-slate-900">{candidate.skills || '—'}</td>
            </tr>
          </tbody>
        </table>

        {/* Interviews print summary */}
        {candidate.interviewHistories && candidate.interviewHistories.length > 0 && (
          <div className="mt-3">
            <h4 className="font-bold text-xs uppercase text-slate-800 mb-1">
              Interview Evaluation Rounds
            </h4>
            <table className="w-full border-collapse border border-slate-300 text-[11px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-1.5 text-left">Round</th>
                  <th className="border border-slate-300 p-1.5 text-left">Scheduled Date</th>
                  <th className="border border-slate-300 p-1.5 text-left">Interviewer</th>
                  <th className="border border-slate-300 p-1.5 text-left">Status</th>
                  <th className="border border-slate-300 p-1.5 text-left">Feedback</th>
                </tr>
              </thead>
              <tbody>
                {candidate.interviewHistories.map((iv) => (
                  <tr key={iv.id}>
                    <td className="border border-slate-300 p-1.5 font-semibold">{iv.interviewRound}</td>
                    <td className="border border-slate-300 p-1.5">{formatDate(iv.scheduledAt)}</td>
                    <td className="border border-slate-300 p-1.5">{iv.interviewer || '—'}</td>
                    <td className="border border-slate-300 p-1.5">{iv.status}</td>
                    <td className="border border-slate-300 p-1.5">{iv.feedback || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Interactive Dashboard UI (no-print) */}
      <div className="no-print space-y-6">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/job-candidates" className="hover:text-slate-800 flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Job Candidates</span>
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-medium">{candidate.name}</span>
        </div>

        {/* Top Profile Header Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="h-14 w-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <Briefcase className="h-7 w-7" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    {candidate.name}
                  </h1>
                  <CandidateStatusBadge status={candidate.status} />
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2">
                  <span className="flex items-center gap-1 text-slate-700 font-medium">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {candidate.phone}
                  </span>
                  {candidate.email && (
                    <span className="flex items-center gap-1 text-slate-700">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      {candidate.email}
                    </span>
                  )}
                  {candidate.jobPreference && (
                    <span className="flex items-center gap-1 font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                      <Briefcase className="h-3 w-3" />
                      {candidate.jobPreference}
                    </span>
                  )}
                  {candidate.currentLocation && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {candidate.currentLocation}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="border-slate-200 text-slate-700 hover:bg-slate-50 text-xs"
              >
                <Printer className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                Print Dossier
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsScheduleModalOpen(true)}
                className="border-slate-200 text-slate-700 hover:bg-slate-50 text-xs"
              >
                <Calendar className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                Schedule Interview
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsApplyModalOpen(true)}
                className="border-slate-200 text-slate-700 hover:bg-slate-50 text-xs"
              >
                <Briefcase className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                Apply Vacancy
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsStatusModalOpen(true)}
                className="border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold"
              >
                <UserCheck className="h-3.5 w-3.5 mr-1.5" />
                Update Stage
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsJoinedModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                Mark as Joined
              </Button>

              {isPrivileged && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="text-xs text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300 font-semibold"
                  title="Delete Candidate"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                  Delete
                </Button>
              )}
            </div>
          </div>

          {/* Interactive Navigation Tabs */}
          <div className="flex border-b border-slate-200 mt-6 gap-6 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('details')}
              className={`pb-3 -mb-px flex items-center gap-2 transition-colors ${
                activeTab === 'details'
                  ? 'border-b-2 border-rose-600 text-rose-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <User className="h-4 w-4" />
              Basic Details
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('resume')}
              className={`pb-3 -mb-px flex items-center gap-2 transition-colors ${
                activeTab === 'resume'
                  ? 'border-b-2 border-rose-600 text-rose-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileText className="h-4 w-4" />
              Resume & Documents
              {candidate.resumeUrl && (
                <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('applications')}
              className={`pb-3 -mb-px flex items-center gap-2 transition-colors ${
                activeTab === 'applications'
                  ? 'border-b-2 border-rose-600 text-rose-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              Job Applications
              {candidate.applications && candidate.applications.length > 0 && (
                <span className="px-1.5 py-0.2 bg-slate-100 text-slate-700 rounded-full text-[10px]">
                  {candidate.applications.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('interviews')}
              className={`pb-3 -mb-px flex items-center gap-2 transition-colors ${
                activeTab === 'interviews'
                  ? 'border-b-2 border-rose-600 text-rose-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Clock className="h-4 w-4" />
              Interview History
              {candidate.interviewHistories && candidate.interviewHistories.length > 0 && (
                <span className="px-1.5 py-0.2 bg-slate-100 text-slate-700 rounded-full text-[10px]">
                  {candidate.interviewHistories.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('activity')}
              className={`pb-3 -mb-px flex items-center gap-2 transition-colors ${
                activeTab === 'activity'
                  ? 'border-b-2 border-rose-600 text-rose-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              Activity & Placements
            </button>
          </div>
        </div>

        {/* Tab Content Display */}
        <div>
          {activeTab === 'details' && <BasicDetailsTab candidate={candidate} />}
          {activeTab === 'resume' && <ResumeDocumentsTab candidate={candidate} />}
          {activeTab === 'applications' && <JobApplicationsTab candidate={candidate} />}
          {activeTab === 'interviews' && <InterviewHistoryTab candidate={candidate} />}
          {activeTab === 'activity' && <ActivityTab candidate={candidate} />}
        </div>
      </div>

      {/* Modals */}
      {isStatusModalOpen && (
        <UpdateCandidateStatusModal
          isOpen={isStatusModalOpen}
          onClose={() => setIsStatusModalOpen(false)}
          candidate={candidate}
          onJoinedSelected={() => {
            setIsStatusModalOpen(false);
            setIsJoinedModalOpen(true);
          }}
        />
      )}

      {isJoinedModalOpen && (
        <MarkJoinedModal
          isOpen={isJoinedModalOpen}
          onClose={() => setIsJoinedModalOpen(false)}
          candidate={candidate}
        />
      )}

      {isScheduleModalOpen && (
        <ScheduleInterviewModal
          isOpen={isScheduleModalOpen}
          onClose={() => setIsScheduleModalOpen(false)}
          candidate={candidate}
        />
      )}

      {isApplyModalOpen && (
        <ApplyVacancyModal
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          candidate={candidate}
        />
      )}

      {/* Delete Candidate Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={async () => {
          if (!candidate) return;
          try {
            await deleteCandidateMutation.mutateAsync(candidate.id);
            toast.success(`Candidate "${candidate.name}" deleted successfully`);
            setIsDeleteModalOpen(false);
            router.push('/job-candidates');
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete candidate');
          }
        }}
        title="Delete Job Candidate"
        message={
          candidate ? (
            <span>
              Are you sure you want to permanently delete job candidate{' '}
              <strong className="text-slate-900">{candidate.name}</strong> ({candidate.phone})?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                This will delete the candidate file, resume references, and all associated interview logs.
              </span>
            </span>
          ) : null
        }
        confirmText="Delete Candidate"
        variant="danger"
        isLoading={deleteCandidateMutation.isPending}
      />
    </div>
  );
}
