'use client';

import React from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Building2,
  Calendar,
  Eye,
  GraduationCap,
  Phone,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { useAuth } from '@/components/providers/AuthProvider';
import { formatDate } from '@/lib/utils';
import { Lead } from '../types/lead.types';
import { LeadStatusBadge } from './LeadStatusBadge';

export interface LeadTableProps {
  leads: Lead[];
  onOpenStatusModal: (lead: Lead) => void;
  onOpenAssignModal?: (lead: Lead) => void;
  onDeleteLead: (lead: Lead) => void;
  onConvertLead?: (lead: Lead) => void;
  onConvertCandidate?: (lead: Lead) => void;
  currentPage?: number;
  pageSize?: number;
}

export function LeadTable({
  leads,
  onOpenStatusModal,
  onOpenAssignModal,
  onDeleteLead,
  onConvertLead,
  onConvertCandidate,
  currentPage = 1,
  pageSize = 10,
}: LeadTableProps) {
  const { isPrivileged, hasFeature } = useAuth();
  const canAccessStudents = hasFeature('students');
  const canAccessCandidates = hasFeature('job_candidates');
  const canAccessCompanies = hasFeature('companies');

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50/90 border-b border-slate-200">
            <TableHead className="w-12 text-center text-[11px] font-bold tracking-wider text-slate-500 uppercase whitespace-nowrap">
              #
            </TableHead>
            <TableHead className="min-w-[230px] text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Candidate &amp; Contact
            </TableHead>
            <TableHead className="min-w-[180px] text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Program / Preference
            </TableHead>
            <TableHead className="min-w-[150px] text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Assigned Staff
            </TableHead>
            <TableHead className="text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Status
            </TableHead>
            <TableHead className="min-w-[120px] text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Follow-Up
            </TableHead>
            <TableHead className="min-w-[115px] text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Source
            </TableHead>
            <TableHead className="text-right no-print text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-slate-100">
          {leads.map((lead, index) => {
            const serial = (currentPage - 1) * pageSize + index + 1;
            const isOverdue =
              lead.nextFollowUp &&
              new Date(lead.nextFollowUp).getTime() < new Date().setHours(0, 0, 0, 0);

            const isJobLead = lead.sector === 'JOBS';

            return (
              <TableRow key={lead.id} className="hover:bg-slate-50/80 transition-colors">
                {/* Dynamic Serial Number */}
                <TableCell className="py-3.5 font-semibold text-xs text-slate-400 text-center">
                  {serial}
                </TableCell>

                {/* Candidate / Contact Details */}
                <TableCell className="py-3.5">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/leads/${lead.id}`}
                        className="font-semibold text-sm text-slate-900 hover:text-rose-600 transition-colors whitespace-nowrap"
                      >
                        {lead.studentName}
                      </Link>
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                          isJobLead
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {isJobLead ? 'Jobs' : 'Edu'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700 whitespace-nowrap">
                        <Phone className="h-3 w-3 text-rose-500 shrink-0" />
                        {lead.phoneNumber}
                      </span>
                      {lead.branch && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 whitespace-nowrap">
                          <Building2 className="h-2.5 w-2.5 text-slate-400 shrink-0" />
                          {lead.branch}
                        </span>
                      )}
                      {(lead.studentPlace || lead.currentLocation) && (
                        <span className="text-[11px] text-slate-500 truncate max-w-[120px]">
                          {lead.studentPlace || lead.currentLocation}
                        </span>
                      )}
                    </div>
                  </div>
                </TableCell>

                {/* Program or Job Preference */}
                <TableCell className="py-3.5">
                  {isJobLead ? (
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="font-semibold text-slate-800 truncate max-w-[180px]">
                        {lead.jobPreference || 'Job Seeker'}
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap text-slate-500">
                        {lead.workExperience && (
                          <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap">
                            {lead.workExperience}
                          </span>
                        )}
                        {lead.expectedSalary && (
                          <span className="truncate max-w-[120px] text-[11px]" title={lead.expectedSalary}>
                            {lead.expectedSalary}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1 text-xs">
                      <span className="font-semibold text-slate-800 truncate max-w-[180px]">
                        {lead.courseDemanded || '—'}
                      </span>
                      <div className="flex items-center gap-1.5 flex-wrap text-slate-500">
                        {lead.studyMode && (
                          <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px] font-medium whitespace-nowrap">
                            {lead.studyMode}
                          </span>
                        )}
                        {(lead.preferredCollege || lead.areaPreferred) && (
                          <span
                            className="truncate max-w-[140px] text-[11px]"
                            title={lead.preferredCollege || lead.areaPreferred || ''}
                          >
                            {lead.preferredCollege || lead.areaPreferred}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </TableCell>

                {/* Assigned Staff & Admins */}
                <TableCell className="py-3.5">
                  <div className="flex flex-col gap-1">
                    {lead.calledBy ? (
                      <div className="flex items-center gap-1.5 text-xs text-slate-800 whitespace-nowrap">
                        <User className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                        <span className="font-medium truncate max-w-[140px]">{lead.calledBy.name}</span>
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">Unassigned</span>
                    )}

                    {lead.assignedAdmins && lead.assignedAdmins.length > 0 && (
                      <span className="inline-flex items-center gap-1 w-fit text-[10px] font-semibold text-rose-700 bg-rose-50 border border-rose-200/80 rounded px-1.5 py-0.5 whitespace-nowrap">
                        <ShieldCheck className="h-3 w-3 text-rose-500 shrink-0" />
                        {lead.assignedAdmins.length} Admin{lead.assignedAdmins.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </TableCell>

                {/* Lead Status */}
                <TableCell className="py-3.5 whitespace-nowrap">
                  <LeadStatusBadge status={lead.leadStatus} />
                </TableCell>

                {/* Next Follow Up */}
                <TableCell className="py-3.5 whitespace-nowrap">
                  {lead.nextFollowUp ? (
                    <div className="inline-flex items-center gap-1.5 text-xs">
                      <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                      <span
                        className={
                          isOverdue
                            ? 'font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100'
                            : 'text-slate-600 font-medium'
                        }
                      >
                        {formatDate(lead.nextFollowUp)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-slate-300 text-xs">—</span>
                  )}
                </TableCell>

                {/* Source */}
                <TableCell className="py-3.5">
                  <div className="flex flex-col items-start gap-1">
                    <Badge variant="default" size="sm">
                      {lead.source}
                    </Badge>
                    {(lead.referralPerson?.name || lead.referredByAgent?.name || lead.referredByAgentName) && (
                      <span
                        className="text-[11px] text-indigo-700 font-medium truncate max-w-[140px]"
                        title={`Referred by ${lead.referralPerson?.name || lead.referredByAgent?.name || lead.referredByAgentName}${lead.referralType ? ` (${lead.referralType})` : ''}`}
                      >
                        Ref: {lead.referralPerson?.name || lead.referredByAgent?.name || lead.referredByAgentName}
                      </span>
                    )}
                  </div>
                </TableCell>

                {/* Actions */}
                <TableCell className="py-3.5 text-right no-print whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-1">
                    {lead.leadStatus === 'CONVERTED' ? (
                      lead.student?.id ? (
                        canAccessStudents ? (
                          <Link href={`/students/${lead.student.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              title="View Enrolled Student"
                              className="h-8 px-2.5 text-xs text-rose-700 hover:bg-rose-50 font-semibold whitespace-nowrap cursor-pointer"
                            >
                              <GraduationCap className="h-3.5 w-3.5 mr-1 shrink-0" />
                              Student
                            </Button>
                          </Link>
                        ) : (
                          <span className="text-xs text-slate-400 font-medium px-2">Converted</span>
                        )
                      ) : lead.candidate?.id ? (
                        canAccessCandidates ? (
                          <Link href={`/job-candidates/${lead.candidate.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              title="View Candidate Dossier"
                              className="h-8 px-2.5 text-xs text-amber-700 hover:bg-amber-50 font-semibold whitespace-nowrap cursor-pointer"
                            >
                              <Briefcase className="h-3.5 w-3.5 mr-1 shrink-0" />
                              Candidate
                            </Button>
                          </Link>
                        ) : (
                          <span className="text-xs text-slate-400 font-medium px-2">Converted</span>
                        )
                      ) : lead.company?.id ? (
                        canAccessCompanies ? (
                          <Link href={`/companies/${lead.company.id}`}>
                            <Button
                              variant="ghost"
                              size="sm"
                              title="View Company Profile"
                              className="h-8 px-2.5 text-xs text-emerald-700 hover:bg-emerald-50 font-semibold whitespace-nowrap cursor-pointer"
                            >
                              <Building2 className="h-3.5 w-3.5 mr-1 shrink-0" />
                              Company
                            </Button>
                          </Link>
                        ) : (
                          <span className="text-xs text-slate-400 font-medium px-2">Converted</span>
                        )
                      ) : (
                        <span className="text-xs text-slate-400 font-medium px-2">Converted</span>
                      )
                    ) : (
                      <>
                        {!isJobLead && onConvertLead && canAccessStudents && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onConvertLead(lead)}
                            title="Convert to Student"
                            className="h-8 px-2.5 text-xs text-emerald-700 hover:bg-emerald-50 font-semibold whitespace-nowrap cursor-pointer"
                          >
                            <UserCheck className="h-3.5 w-3.5 mr-1 shrink-0" />
                            Convert
                          </Button>
                        )}

                        {isJobLead && onConvertCandidate && canAccessCandidates && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onConvertCandidate(lead)}
                            title="Convert to Job Candidate"
                            className="h-8 px-2.5 text-xs text-amber-700 hover:bg-amber-50 font-semibold whitespace-nowrap cursor-pointer"
                          >
                            <Briefcase className="h-3.5 w-3.5 mr-1 shrink-0" />
                            Candidate
                          </Button>
                        )}
                      </>
                    )}

                    {isPrivileged && onOpenAssignModal && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenAssignModal(lead)}
                        title="Assign Staff & Collaborators"
                        className="h-8 px-2 text-xs text-indigo-700 hover:bg-indigo-50 font-medium whitespace-nowrap cursor-pointer"
                      >
                        <UserPlus className="h-3.5 w-3.5 mr-1 shrink-0" />
                        Assign
                      </Button>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onOpenStatusModal(lead)}
                      title="Update Status / Follow-up"
                      className="h-8 px-2 text-xs text-slate-700 hover:text-slate-900 font-medium whitespace-nowrap cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5 mr-1 text-slate-500 shrink-0" />
                      Status
                    </Button>

                    <Link href={`/leads/${lead.id}`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0 rounded-lg cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4 text-slate-600" />
                      </Button>
                    </Link>

                    {isPrivileged && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteLead(lead)}
                        title="Delete Lead"
                        className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
