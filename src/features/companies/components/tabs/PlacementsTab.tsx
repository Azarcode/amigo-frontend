'use client';

import React from 'react';
import Link from 'next/link';
import { ExternalLink, Sparkles, User } from 'lucide-react';
import { Card, CardContent } from '@/components/common/Card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { formatDate } from '@/lib/utils';
import { Company } from '../../types/company.types';
import { useAuth } from '@/components/providers/AuthProvider';

export interface PlacementsTabProps {
  company: Company;
}

export function PlacementsTab({ company }: PlacementsTabProps) {
  const { isPrivileged } = useAuth();
  const placements = company.placements || [];

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <h3 className="text-xs font-bold text-slate-800">Placement Track Record</h3>
          <p className="text-[11px] text-slate-500">
            Historical log of all candidates placed at {company.name} through AMIGOS recruitment.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold">
            {placements.length} Total Placements
          </span>
        </div>
      </div>

      <Card className="border border-slate-200 overflow-hidden">
        <CardContent className="p-0">
          {placements.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16"># S.No</TableHead>
                  <TableHead>Placed Candidate</TableHead>
                  <TableHead>Designation / Role</TableHead>
                  <TableHead>Placement Date</TableHead>
                  {isPrivileged && <TableHead>Offered Package</TableHead>}
                  <TableHead>Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {placements.map((plc, index) => (
                  <TableRow key={plc.id}>
                    <TableCell className="font-semibold text-xs text-slate-500">
                      {index + 1}
                    </TableCell>

                    <TableCell>
                      <Link
                        href={`/job-candidates/${plc.candidateId}`}
                        className="font-semibold text-xs text-slate-900 hover:text-rose-600 transition-colors flex items-center gap-1.5"
                      >
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        <span>{plc.candidateName}</span>
                        <ExternalLink className="h-3 w-3 text-slate-400" />
                      </Link>
                    </TableCell>

                    <TableCell className="font-medium text-xs text-rose-700">
                      {plc.designation}
                    </TableCell>

                    <TableCell className="text-xs text-slate-700">
                      {formatDate(plc.placedDate)}
                    </TableCell>

                    {isPrivileged && (
                      <TableCell className="text-xs font-semibold text-emerald-700">
                        {plc.packageOffered ? `₹${plc.packageOffered.toLocaleString()}` : '—'}
                      </TableCell>
                    )}

                    <TableCell className="text-xs text-slate-500 italic">
                      {plc.remarks || '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-10">
              <Sparkles className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">No Placements Recorded Yet</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                When candidates progress to JOINED status at this company, their placement records appear here.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
