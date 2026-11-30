'use client';

import React, { useState } from 'react';
import {
  Briefcase,
  Edit2,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { formatDate } from '@/lib/utils';
import { JobCandidate } from '../../types/candidate.types';
import { EditCandidateModal } from '../EditCandidateModal';

export interface BasicDetailsTabProps {
  candidate: JobCandidate;
}

export function BasicDetailsTab({ candidate }: BasicDetailsTabProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  return (
    <div className="space-y-4">
      {/* Top Banner Quick Actions */}
      <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <h3 className="text-xs font-bold text-slate-800">Recruitment Candidate Overview</h3>
          <p className="text-[11px] text-slate-500">
            Enrolled into candidate pipeline on {formatDate(candidate.convertedAt || candidate.createdAt)}
          </p>
        </div>
        <Button
          size="xs"
          variant="outline"
          onClick={() => setIsEditModalOpen(true)}
          className="text-xs no-print border-rose-200 text-rose-700 hover:bg-rose-50"
        >
          <Edit2 className="h-3 w-3 mr-1" />
          Edit Basic Details
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Personal & Contact Details */}
        <Card className="border border-slate-200">
          <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
            <User className="h-3.5 w-3.5 text-rose-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 text-xs space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Candidate Name</span>
                <span className="font-semibold text-slate-900">{candidate.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Gender</span>
                <span className="font-medium text-slate-900">{candidate.gender || '—'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Primary Phone</span>
                <span className="font-semibold text-slate-900 flex items-center gap-1 mt-0.5">
                  <Phone className="h-3 w-3 text-rose-600" />
                  {candidate.phone}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Alternate Phone</span>
                <span className="text-slate-800">{candidate.alternatePhone || '—'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Email</span>
                <span className="text-slate-800 truncate block mt-0.5">
                  {candidate.email ? (
                    <span className="flex items-center gap-1">
                      <Mail className="h-3 w-3 text-slate-400" />
                      {candidate.email}
                    </span>
                  ) : (
                    '—'
                  )}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Date of Birth</span>
                <span className="text-slate-800">{candidate.dob ? formatDate(candidate.dob) : '—'}</span>
              </div>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Current Location</span>
              <span className="text-slate-800 flex items-center gap-1 mt-0.5">
                <MapPin className="h-3 w-3 text-slate-400" />
                {candidate.currentLocation || '—'}
              </span>
            </div>

            {candidate.address && (
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Full Address</span>
                <span className="text-slate-700 text-[11px] block mt-0.5">{candidate.address}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Professional & Qualifications */}
        <Card className="border border-slate-200">
          <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
            <Briefcase className="h-3.5 w-3.5 text-rose-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Professional & Skills
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 text-xs space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Target Job Role</span>
                <span className="font-semibold text-rose-700">{candidate.jobPreference || '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Industry</span>
                <span className="text-slate-800">{candidate.preferredIndustry || '—'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Work Experience</span>
                <span className="font-medium text-slate-900">{candidate.workExperience || 'Fresher'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Current Status</span>
                <span className="text-slate-800">{candidate.currentEmploymentStatus || '—'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Current CTC</span>
                <span className="text-slate-800">{candidate.currentSalary || '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Expected CTC</span>
                <span className="font-semibold text-emerald-700">{candidate.expectedSalary || '—'}</span>
              </div>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Educational Qualification</span>
              <span className="text-slate-800 flex items-center gap-1 mt-0.5">
                <GraduationCap className="h-3 w-3 text-slate-400" />
                {candidate.educationalQualification || '—'}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Preferred Locations</span>
              <span className="text-slate-800">{candidate.expectedJobLocation || '—'}</span>
            </div>
          </CardContent>
        </Card>

        {/* Skills & Badges */}
        <Card className="border border-slate-200 md:col-span-2">
          <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
            <FileText className="h-3.5 w-3.5 text-rose-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Skills, Assigned Staff & Remarks
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 text-xs space-y-3">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold mb-1">
                Candidate Skills
              </span>
              {candidate.skills ? (
                <div className="flex flex-wrap gap-1.5">
                  {candidate.skills.split(/[,;\n]/).map((skill, idx) => {
                    const trimmed = skill.trim();
                    if (!trimmed) return null;
                    return (
                      <span
                        key={idx}
                        className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded-md text-[11px] font-medium border border-slate-200"
                      >
                        {trimmed}
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-400 italic">No skills listed yet.</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Assigned Agent</span>
                <span className="font-medium text-slate-800 flex items-center gap-1.5 mt-0.5">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  {candidate.assignedAgent ? `${candidate.assignedAgent.name} (${candidate.assignedAgent.role})` : 'Unassigned'}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Assigned Admins</span>
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {candidate.assignedAdmins && candidate.assignedAdmins.length > 0 ? (
                    candidate.assignedAdmins.map((adm) => (
                      <span
                        key={adm.id}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 text-rose-700 rounded text-[11px] border border-rose-200 font-medium"
                      >
                        <ShieldCheck className="h-3 w-3 text-rose-500" />
                        {adm.name}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </div>
              </div>
            </div>

            {candidate.remarks && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Internal Remarks</span>
                <p className="text-slate-700 text-xs mt-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100 whitespace-pre-wrap">
                  {candidate.remarks}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <EditCandidateModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        candidate={candidate}
      />
    </div>
  );
}
