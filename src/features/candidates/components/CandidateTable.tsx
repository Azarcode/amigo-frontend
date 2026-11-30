'use client';

import React from 'react';
import Link from 'next/link';
import { Eye, Phone, RefreshCw, User, Briefcase, GraduationCap, Building2, Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { JobCandidate } from '../types/candidate.types';
import { CandidateStatusBadge } from './CandidateStatusBadge';
import { useAuth } from '@/components/providers/AuthProvider';

export interface CandidateTableProps {
  candidates: JobCandidate[];
  onOpenStatusModal: (candidate: JobCandidate) => void;
  onOpenMarkJoinedModal: (candidate: JobCandidate) => void;
  onDeleteCandidate?: (candidate: JobCandidate) => void;
  currentPage?: number;
  pageSize?: number;
}

export function CandidateTable({
  candidates,
  onOpenStatusModal,
  onOpenMarkJoinedModal,
  onDeleteCandidate,
  currentPage = 1,
  pageSize = 10,
}: CandidateTableProps) {
  const { isPrivileged } = useAuth();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16"># S.No</TableHead>
          <TableHead>Candidate</TableHead>
          <TableHead>Qualification & Experience</TableHead>
          <TableHead>Preferred Job / Role</TableHead>
          <TableHead>Assigned Agent</TableHead>
          <TableHead>Application Stage</TableHead>
          <TableHead className="text-right no-print">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {candidates.map((candidate, index) => {
          const serial = (currentPage - 1) * pageSize + index + 1;

          return (
            <TableRow key={candidate.id}>
              {/* Dynamic Serial Number */}
              <TableCell className="font-semibold text-xs text-slate-500">
                {serial}
              </TableCell>

              {/* Candidate Info */}
              <TableCell>
                <div className="flex flex-col">
                  <Link
                    href={`/job-candidates/${candidate.id}`}
                    className="font-semibold text-sm text-slate-900 hover:text-rose-600 transition-colors"
                  >
                    {candidate.name}
                  </Link>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1 font-medium">
                      <Phone className="h-3 w-3 text-slate-400" />
                      {candidate.phone}
                    </span>
                    {candidate.currentLocation && (
                      <>
                        <span>&bull;</span>
                        <span className="truncate max-w-[120px]">{candidate.currentLocation}</span>
                      </>
                    )}
                  </div>
                </div>
              </TableCell>

              {/* Qualification & Experience */}
              <TableCell>
                <div className="flex flex-col text-sm">
                  <div className="flex items-center gap-1 text-slate-800 font-medium">
                    <GraduationCap className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate max-w-[160px]">
                      {candidate.educationalQualification || '—'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                    {candidate.workExperience ? (
                      <span className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-medium text-xs">
                        {candidate.workExperience}
                      </span>
                    ) : (
                      <span className="text-slate-400 italic">Fresher</span>
                    )}
                    {candidate.expectedSalary && (
                      <span className="truncate max-w-[110px]" title={candidate.expectedSalary}>
                        &bull; {candidate.expectedSalary}
                      </span>
                    )}
                  </div>
                </div>
              </TableCell>

              {/* Preferred Job */}
              <TableCell>
                <div className="flex flex-col text-sm">
                  <div className="flex items-center gap-1.5 font-medium text-slate-900">
                    <Briefcase className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                    <span className="truncate max-w-[160px]">
                      {candidate.jobPreference || 'Any Matching Role'}
                    </span>
                  </div>
                  {candidate.preferredIndustry && (
                    <span className="text-xs text-slate-500 truncate max-w-[140px] mt-0.5">
                      {candidate.preferredIndustry}
                    </span>
                  )}
                </div>
              </TableCell>

              {/* Assigned Agent */}
              <TableCell>
                {candidate.assignedAgent ? (
                  <div className="flex items-center gap-1.5 text-sm text-slate-800">
                    <User className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                    <span className="font-medium truncate max-w-[130px]">
                      {candidate.assignedAgent.name}
                    </span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 italic">Unassigned</span>
                )}
              </TableCell>

              {/* Stage */}
              <TableCell>
                <CandidateStatusBadge status={candidate.status} />
              </TableCell>

              {/* Actions */}
              <TableCell className="text-right no-print">
                <div className="flex items-center justify-end gap-1.5">
                  {candidate.status !== 'JOINED' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onOpenMarkJoinedModal(candidate)}
                      title="Mark as Joined Company"
                      className="h-8 px-2 text-xs text-emerald-700 hover:bg-emerald-50 font-semibold"
                    >
                      <Building2 className="h-3.5 w-3.5 mr-1" />
                      Mark Joined
                    </Button>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onOpenStatusModal(candidate)}
                    title="Update Stage"
                    className="h-8 px-2 text-xs text-slate-700 hover:text-slate-900 font-medium"
                  >
                    <RefreshCw className="h-3.5 w-3.5 mr-1 text-slate-500" />
                    Stage
                  </Button>

                  <Link href={`/job-candidates/${candidate.id}`}>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 w-8 p-0 rounded-lg cursor-pointer"
                      title="View Dossier"
                    >
                      <Eye className="h-4 w-4 text-slate-600" />
                    </Button>
                  </Link>

                  {isPrivileged && onDeleteCandidate && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onDeleteCandidate(candidate)}
                      className="h-8 w-8 p-0 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      title="Delete Candidate"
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
