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
  const { isPrivileged } = useAuth();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>Candidate & Sector</TableHead>
          <TableHead>Program / Preference</TableHead>
          <TableHead>Assigned Staff & Admins</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Next Follow-Up</TableHead>
          <TableHead>Source</TableHead>
          <TableHead className="text-right no-print">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {leads.map((lead, index) => {
          const serial = (currentPage - 1) * pageSize + index + 1;
          const isOverdue =
            lead.nextFollowUp &&
            new Date(lead.nextFollowUp).getTime() < new Date().setHours(0, 0, 0, 0);

          const isJobLead = lead.sector === 'JOBS';

          return (
            <TableRow key={lead.id}>
              {/* Dynamic Serial Number */}
              <TableCell className="font-semibold text-xs text-slate-500">
                {serial}
              </TableCell>

              {/* Candidate / Contact Details */}
              <TableCell>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/leads/${lead.id}`}
                      className="font-semibold text-sm text-slate-900 hover:text-rose-600 transition-colors"
                    >
                      {lead.studentName}
                    </Link>
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        isJobLead
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {isJobLead ? 'Jobs' : 'Edu'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1 font-medium">
                      <Phone className="h-3 w-3 text-slate-400" />
                      {lead.phoneNumber}
                    </span>
                    {lead.branch && (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                        <Building2 className="h-2.5 w-2.5 text-slate-400" />
                        {lead.branch}
                      </span>
                    )}
                    {(lead.studentPlace || lead.currentLocation) && (
                      <>
                        <span>&bull;</span>
                        <span className="truncate max-w-[120px]">
                          {lead.studentPlace || lead.currentLocation}
                        </span>
                      </>
                    )}
                  </div>
                  {lead.createdBy && (
                    <div className="text-[11px] text-slate-400 mt-0.5 truncate max-w-[220px]">
                      Added by{' '}
                      <span className="font-medium text-slate-600">{lead.createdBy.name}</span>
                      {(lead.createdByRole || lead.createdBy.role) && (
                        <span>
                          {' '}
                          ({(lead.createdByRole || lead.createdBy.role).replace('_', ' ')})
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </TableCell>

              {/* Program or Job Preference */}
              <TableCell>
                {isJobLead ? (
                  <div className="flex flex-col text-sm">
                    <span className="font-medium text-slate-800 truncate max-w-[150px]">
                      {lead.jobPreference || 'Job Seeker'}
                    </span>
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                      {lead.workExperience && (
                        <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-md font-medium text-xs">
                          {lead.workExperience}
                        </span>
                      )}
                      {lead.expectedSalary && (
                        <span className="truncate max-w-[110px]" title={lead.expectedSalary}>
                          &bull; Exp: {lead.expectedSalary}
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col text-sm">
                    <span className="font-medium text-slate-800 truncate max-w-[150px]">
                      {lead.courseDemanded || '—'}
                    </span>
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                      {lead.studyMode && (
                        <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-md font-medium text-xs">
                          {lead.studyMode}
                        </span>
                      )}
                      {lead.areaPreferred && (
                        <span className="truncate max-w-[110px]" title={lead.areaPreferred}>
                          &bull; {lead.areaPreferred}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </TableCell>

              {/* Assigned Staff & Admins */}
              <TableCell>
                <div className="flex flex-col gap-1.5">
                  {lead.calledBy ? (
                    <div className="flex items-center gap-1.5 text-sm text-slate-800">
                      <User className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                      <span className="font-medium truncate max-w-[130px]">{lead.calledBy.name}</span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 italic">Unassigned</span>
                  )}

                  {lead.assignedAdmins && lead.assignedAdmins.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200/80 rounded-md px-2 py-0.5">
                        <ShieldCheck className="h-3 w-3 text-rose-500" />
                        {lead.assignedAdmins.length} Admin{lead.assignedAdmins.length > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                </div>
              </TableCell>

              {/* Lead Status */}
              <TableCell>
                <LeadStatusBadge status={lead.leadStatus} />
              </TableCell>

              {/* Next Follow Up */}
              <TableCell>
                {lead.nextFollowUp ? (
                  <div className="flex items-center gap-1.5 text-xs">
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
                  <span className="text-slate-300 text-sm">—</span>
                )}
              </TableCell>

              {/* Source */}
              <TableCell>
                <div className="flex flex-col items-start gap-1">
                  <Badge variant="default" size="sm">
                    {lead.source}
                  </Badge>
                  {(lead.referredByAgent?.name || lead.referredByAgentName) && (
                    <span
                      className="text-[11px] text-indigo-700 font-medium truncate max-w-[140px]"
                      title={`Referred by ${lead.referredByAgent?.name || lead.referredByAgentName}`}
                    >
                      Ref: {lead.referredByAgent?.name || lead.referredByAgentName}
                    </span>
                  )}
                </div>
              </TableCell>

              {/* Actions */}
              <TableCell className="text-right no-print">
                <div className="flex items-center justify-end gap-1.5">
                  {/* Converted indicators or Convert actions */}
                  {lead.leadStatus === 'CONVERTED' ? (
                    lead.student?.id ? (
                      <Link href={`/students/${lead.student.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          title="View Enrolled Student"
                          className="h-8 px-2 text-xs text-rose-700 hover:bg-rose-50 font-medium"
                        >
                          <GraduationCap className="h-3.5 w-3.5 mr-1" />
                          Student
                        </Button>
                      </Link>
                    ) : lead.candidate?.id ? (
                      <Link href={`/job-candidates/${lead.candidate.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          title="View Candidate Dossier"
                          className="h-8 px-2 text-xs text-amber-700 hover:bg-amber-50 font-medium"
                        >
                          <Briefcase className="h-3.5 w-3.5 mr-1" />
                          Candidate
                        </Button>
                      </Link>
                    ) : lead.company?.id ? (
                      <Link href={`/companies/${lead.company.id}`}>
                        <Button
                          variant="ghost"
                          size="sm"
                          title="View Company Profile"
                          className="h-8 px-2 text-xs text-emerald-700 hover:bg-emerald-50 font-medium"
                        >
                          <Building2 className="h-3.5 w-3.5 mr-1" />
                          Company
                        </Button>
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium px-2">Converted</span>
                    )
                  ) : (
                    <>
                      {/* Education Conversion */}
                      {!isJobLead && onConvertLead && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onConvertLead(lead)}
                          title="Convert to Student"
                          className="h-8 px-2 text-xs text-emerald-700 hover:bg-emerald-50 font-semibold"
                        >
                          <UserCheck className="h-3.5 w-3.5 mr-1" />
                          Convert
                        </Button>
                      )}

                      {/* Jobs Conversion: Candidate */}
                      {isJobLead && onConvertCandidate && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onConvertCandidate(lead)}
                          title="Convert to Job Candidate"
                          className="h-8 px-2 text-xs text-amber-700 hover:bg-amber-50 font-semibold"
                        >
                          <Briefcase className="h-3.5 w-3.5 mr-1" />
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
                      className="h-8 px-2 text-xs text-indigo-700 hover:bg-indigo-50 font-medium"
                    >
                      <UserPlus className="h-3.5 w-3.5 mr-1" />
                      Assign
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenStatusModal(lead)}
                    title="Update Status / Follow-up"
                    className="h-8 px-2 text-xs text-slate-700 hover:text-slate-900 font-medium"
                  >
                    <RefreshCw className="h-3.5 w-3.5 mr-1 text-slate-500" />
                    Status
                  </Button>

                  <Link href={`/leads/${lead.id}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 w-8 p-0 rounded-lg"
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
                      className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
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
  );
}
