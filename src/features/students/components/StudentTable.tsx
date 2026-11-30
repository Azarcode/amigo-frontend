'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowUpDown,
  ExternalLink,
  Mail,
  Phone,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/common/Table';
import { useAuth } from '@/components/providers/AuthProvider';
import { formatDate } from '@/lib/utils';
import { QueryStudentsParams, Student } from '../types/student.types';
import { AdmissionStatusBadge } from './AdmissionStatusBadge';
import { PaymentStatusBadge } from './PaymentStatusBadge';

export interface StudentTableProps {
  students: Student[];
  onSortChange?: (field: NonNullable<QueryStudentsParams['sortBy']>) => void;
  currentSortBy?: QueryStudentsParams['sortBy'];
  currentSortOrder?: QueryStudentsParams['sortOrder'];
  currentPage?: number;
  pageSize?: number;
  onDeleteStudent?: (student: Student) => void;
}

export function StudentTable({
  students,
  onSortChange,
  currentSortBy,
  currentSortOrder,
  currentPage = 1,
  pageSize = 10,
  onDeleteStudent,
}: StudentTableProps) {
  const { isPrivileged } = useAuth();
  if (students.length === 0) {
    return (
      <EmptyState
        title="No students found matching query"
        description="Try adjusting your search keywords, clearing filters, or converting qualified leads into students."
      />
    );
  }

  const renderSortIndicator = (field: NonNullable<QueryStudentsParams['sortBy']>) => {
    if (currentSortBy !== field) {
      return <ArrowUpDown className="ml-1 h-3 w-3 inline text-slate-300" />;
    }
    return (
      <span className="ml-1 text-rose-600 font-bold inline">
        {currentSortOrder === 'asc' ? '↑' : '↓'}
      </span>
    );
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50/80 border-b border-slate-200">
            <TableHead className="w-14 text-center text-xs font-bold text-slate-500 uppercase">
              # S.No
            </TableHead>
            <TableHead
              className="cursor-pointer hover:text-slate-900 select-none text-xs font-bold text-slate-600 uppercase"
              onClick={() => onSortChange?.('name')}
            >
              Student Name & ID {renderSortIndicator('name')}
            </TableHead>
            <TableHead className="text-xs font-bold text-slate-600 uppercase">
              Contact
            </TableHead>
            <TableHead className="text-xs font-bold text-slate-600 uppercase">
              Course & College
            </TableHead>
            <TableHead className="text-xs font-bold text-slate-600 uppercase">
              Assigned Staff
            </TableHead>
            <TableHead className="text-xs font-bold text-slate-600 uppercase">
              Admission Stage
            </TableHead>
            <TableHead
              className="cursor-pointer hover:text-slate-900 select-none text-xs font-bold text-slate-600 uppercase"
              onClick={() => onSortChange?.('totalFee')}
            >
              Fee / Balance {renderSortIndicator('totalFee')}
            </TableHead>
            <TableHead
              className="cursor-pointer hover:text-slate-900 select-none text-xs font-bold text-slate-600 uppercase"
              onClick={() => onSortChange?.('createdAt')}
            >
              Converted {renderSortIndicator('createdAt')}
            </TableHead>
            <TableHead className="text-right no-print text-xs font-bold text-slate-600 uppercase">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-slate-100">
          {students.map((student, index) => {
            const serial = (currentPage - 1) * pageSize + index + 1;

            return (
              <TableRow key={student.id} className="hover:bg-slate-50/70 transition-colors">
                {/* Dynamic Serial Number */}
                <TableCell className="font-bold text-xs text-slate-400 text-center">
                  {serial}
                </TableCell>

                {/* Candidate Name & ID */}
                <TableCell>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/students/${student.id}`}
                        className="font-bold text-sm text-slate-900 hover:text-rose-600 transition-colors"
                      >
                        {student.name}
                      </Link>
                      <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {student.studentId}
                      </span>
                    </div>
                    {student.email ? (
                      <span className="text-xs text-slate-500 truncate max-w-[200px] mt-0.5 flex items-center gap-1">
                        <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                        {student.email}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 italic mt-0.5">No email registered</span>
                    )}
                  </div>
                </TableCell>

                {/* Contact */}
                <TableCell>
                  <div className="flex items-center gap-1.5 text-xs text-slate-900 font-semibold">
                    <Phone className="h-3.5 w-3.5 text-rose-600 shrink-0" />
                    <span>{student.phone}</span>
                  </div>
                  {student.studentPlace && (
                    <span className="text-xs text-slate-500 block truncate max-w-[140px] mt-0.5">
                      {student.studentPlace}
                    </span>
                  )}
                </TableCell>

                {/* Course & College */}
                <TableCell>
                  <div className="flex flex-col max-w-[180px] text-xs">
                    <span className="font-bold text-slate-800 truncate" title={student.courseSelected || 'Not selected'}>
                      {student.courseSelected || '—'}
                    </span>
                    <span className="text-slate-500 truncate mt-0.5 text-[11px]" title={student.collegePreferred || 'Not specified'}>
                      {student.collegePreferred || '—'}
                    </span>
                  </div>
                </TableCell>

                {/* Assigned Staff & Agent */}
                <TableCell>
                  <div className="flex flex-col gap-1 max-w-[160px] text-xs">
                    {student.assignedAgent ? (
                      <div className="flex items-center gap-1 text-slate-800 font-medium">
                        <User className="h-3 w-3 text-slate-400 shrink-0" />
                        <span className="truncate" title={student.assignedAgent.name}>
                          {student.assignedAgent.name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic text-[11px]">No agent assigned</span>
                    )}

                    {student.assignedAdmins && student.assignedAdmins.length > 0 && (
                      <div className="flex items-center gap-1 flex-wrap">
                        <ShieldCheck className="h-3 w-3 text-rose-500 shrink-0" />
                        {student.assignedAdmins.slice(0, 2).map((a) => (
                          <span
                            key={a.id}
                            className="bg-slate-100 text-slate-700 px-1.5 py-0.2 rounded text-[10px] font-semibold truncate max-w-[80px]"
                            title={a.name}
                          >
                            {a.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </TableCell>

                {/* Admission Stage */}
                <TableCell>
                  <AdmissionStatusBadge status={student.admissionStatus} size="sm" />
                </TableCell>

                {/* Fee & Payment Status */}
                <TableCell>
                  <div className="flex flex-col gap-1 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-slate-900 font-mono">
                        ₹{Number(student.totalFee || 0).toLocaleString('en-IN')}
                      </span>
                      <PaymentStatusBadge status={student.feeStatus} />
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono">
                      Paid: ₹{Number(student.feePaid || 0).toLocaleString('en-IN')} | Bal: ₹{Number(student.feeBalance || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </TableCell>

                {/* Converted Date */}
                <TableCell className="text-slate-500 text-xs whitespace-nowrap">
                  {formatDate(student.convertedAt || student.createdAt)}
                </TableCell>

                {/* Actions */}
                <TableCell className="text-right no-print">
                  <div className="flex items-center justify-end gap-1.5">
                    <Link href={`/students/${student.id}`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-2.5 text-xs border-slate-200 text-slate-700 hover:text-rose-600 hover:border-rose-300 font-semibold"
                        title="View 360° Profile"
                      >
                        <ExternalLink className="h-3.5 w-3.5 mr-1" />
                        View 360°
                      </Button>
                    </Link>

                    {isPrivileged && onDeleteStudent && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDeleteStudent(student)}
                        title="Delete Student"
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
