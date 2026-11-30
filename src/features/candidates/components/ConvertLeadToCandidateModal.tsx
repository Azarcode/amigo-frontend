'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Briefcase,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Building2,
  User,
  Loader2,
  DollarSign,
  GraduationCap,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { Lead } from '@/features/leads/types/lead.types';
import { getErrorMessage } from '@/lib/api/errors';
import { useConvertLeadToCandidate } from '../hooks/useCandidates';
import { JobCandidate } from '../types/candidate.types';

export interface ConvertLeadToCandidateModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead;
}

export function ConvertLeadToCandidateModal({
  isOpen,
  onClose,
  lead,
}: ConvertLeadToCandidateModalProps) {
  const router = useRouter();
  const toast = useToast();
  const convertMutation = useConvertLeadToCandidate();
  const [convertedCandidate, setConvertedCandidate] = useState<JobCandidate | null>(null);

  const isAlreadyConverted =
    lead.leadStatus === 'CONVERTED' || !!lead.candidate || !!convertedCandidate;

  const activeCandidateId = convertedCandidate?.id || lead.candidate?.id;

  const handleConvert = async () => {
    try {
      const candidate = await convertMutation.mutateAsync({
        leadId: lead.id,
        name: lead.studentName,
        phone: lead.phoneNumber,
        email: lead.email || undefined,
        currentLocation: lead.currentLocation || lead.studentPlace || undefined,
        address: lead.address || undefined,
        educationalQualification: lead.educationalQualification || undefined,
        jobPreference: lead.jobPreference || undefined,
        preferredIndustry: lead.preferredIndustry || undefined,
        workExperience: lead.workExperience || undefined,
        currentEmploymentStatus: lead.currentEmploymentStatus || undefined,
        expectedSalary: lead.expectedSalary || undefined,
        expectedJobLocation: lead.expectedJobLocation || undefined,
        skills: lead.skills || undefined,
        resumeUrl: lead.resumeUrl || undefined,
        assignedAgentId: lead.calledById || undefined,
        branch: lead.branch || undefined,
        remarks: lead.remarks || undefined,
        adminIds: lead.assignedAdmins?.map((a) => a.id) || undefined,
      });

      setConvertedCandidate(candidate);
      toast.success(
        `"${candidate.name}" successfully converted to Job Candidate!`,
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleManage = () => {
    onClose();
    if (activeCandidateId) {
      router.push(`/job-candidates/${activeCandidateId}`);
    } else {
      router.push('/job-candidates');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isAlreadyConverted ? 'Converted to Job Candidate' : 'Convert to Job Candidate'}
      maxWidth="md"
    >
      <div className="space-y-4">
        {isAlreadyConverted ? (
          /* Converted Success View */
          <div className="flex flex-col items-center text-center py-2 space-y-3">
            <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="h-3 w-3" />
                Converted to Job Candidate
              </div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                {lead.studentName}
              </h3>
            </div>

            <p className="text-xs text-slate-500 max-w-sm">
              This lead has been successfully registered as an active recruitment candidate. You can now manage applications, schedule interviews, and track placement.
            </p>

            <div className="w-full pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <Button variant="outline" size="sm" onClick={onClose}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleManage}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                View Candidate Profile
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </div>
          </div>
        ) : (
          /* Confirmation & Pre-conversion Details View */
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3 bg-rose-50/50 rounded-lg border border-rose-100">
              <div className="p-2 bg-rose-100 rounded-md text-rose-700">
                <Briefcase className="h-5 w-5" />
              </div>
              <div className="text-xs">
                <p className="font-semibold text-rose-950">
                  Ready to enroll candidate into the recruitment pipeline?
                </p>
                <p className="text-rose-700/80 mt-0.5">
                  This will convert enquiry for {lead.studentName} into a Job Candidate. The profile will track applications, interviews, and company placements.
                </p>
              </div>
            </div>

            {/* Candidate Details Summary */}
            <div className="rounded-lg border border-slate-200 divide-y divide-slate-100 text-xs">
              <div className="px-3 py-2 bg-slate-50/80 font-medium text-slate-700 flex items-center justify-between">
                <span>Profile Snapshot</span>
                <span className="text-[11px] font-normal text-slate-500">
                  {lead.studentName}
                </span>
              </div>

              <div className="p-3 grid grid-cols-2 gap-2.5">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Candidate Name</span>
                  <div className="font-semibold text-slate-900 flex items-center gap-1.5 mt-0.5">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    <span>{lead.studentName}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Contact Phone</span>
                  <div className="font-medium text-slate-700 flex items-center gap-1.5 mt-0.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span>{lead.phoneNumber}</span>
                  </div>
                </div>

                {lead.email && (
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">Email Address</span>
                    <div className="font-medium text-slate-700 flex items-center gap-1.5 mt-0.5 truncate">
                      <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{lead.email}</span>
                    </div>
                  </div>
                )}

                {lead.jobPreference && (
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">Job Preference</span>
                    <div className="font-medium text-slate-800 flex items-center gap-1.5 mt-0.5 truncate">
                      <Briefcase className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                      <span className="truncate">{lead.jobPreference}</span>
                    </div>
                  </div>
                )}

                {lead.workExperience && (
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">Experience</span>
                    <div className="font-medium text-slate-700 flex items-center gap-1.5 mt-0.5">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      <span>{lead.workExperience}</span>
                    </div>
                  </div>
                )}

                {lead.expectedSalary && (
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">Expected Salary</span>
                    <div className="font-medium text-slate-700 flex items-center gap-1.5 mt-0.5">
                      <DollarSign className="h-3.5 w-3.5 text-slate-400" />
                      <span>{lead.expectedSalary}</span>
                    </div>
                  </div>
                )}

                {(lead.currentLocation || lead.studentPlace) && (
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">Location</span>
                    <div className="font-medium text-slate-700 flex items-center gap-1.5 mt-0.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{lead.currentLocation || lead.studentPlace}</span>
                    </div>
                  </div>
                )}

                {lead.educationalQualification && (
                  <div>
                    <span className="text-[10px] uppercase font-semibold text-slate-400 block">Education</span>
                    <div className="font-medium text-slate-700 flex items-center gap-1.5 mt-0.5">
                      <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                      <span>{lead.educationalQualification}</span>
                    </div>
                  </div>
                )}
              </div>

              {lead.skills && (
                <div className="px-3 py-2 bg-slate-50/50">
                  <span className="text-[10px] uppercase font-semibold text-slate-400 block">Skills</span>
                  <p className="text-slate-700 mt-0.5">{lead.skills}</p>
                </div>
              )}
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={convertMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConvert}
                disabled={convertMutation.isPending}
                className="bg-rose-600 hover:bg-rose-700 text-white"
              >
                {convertMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                    Converting...
                  </>
                ) : (
                  <>
                    <Briefcase className="h-3.5 w-3.5 mr-1.5" />
                    Confirm & Convert to Candidate
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
