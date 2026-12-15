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
          <TableRow className="bg-slate-50/90 border-b border-slate-200">
            <TableHead className="w-12 text-center text-[11px] font-bold tracking-wider text-slate-500 uppercase whitespace-nowrap">
              #
            </TableHead>
            <TableHead
              className="min-w-[220px] cursor-pointer hover:text-slate-900 select-none text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap"
              onClick={() => onSortChange?.('name')}
            >
              Student Name &amp; ID {renderSortIndicator('name')}
            </TableHead>
            <TableHead className="min-w-[150px] text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Contact
            </TableHead>
            <TableHead className="min-w-[170px] text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Course &amp; College
            </TableHead>
            <TableHead className="min-w-[140px] text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Assigned Staff
            </TableHead>
            <TableHead className="text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Admission Stage
            </TableHead>
            <TableHead
              className="cursor-pointer hover:text-slate-900 select-none text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap"
              onClick={() => onSortChange?.('createdAt')}
            >
              Converted {renderSortIndicator('createdAt')}
            </TableHead>
            <TableHead className="text-right no-print text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-slate-100">
          {students.map((student, index) => {
            const serial = (currentPage - 1) * pageSize + index + 1;

            return (
              <TableRow key={student.id} className="hover:bg-slate-50/80 transition-colors">
                {/* Dynamic Serial Number */}
                <TableCell className="py-3.5 font-semibold text-xs text-slate-400 text-center">
                  {serial}
                </TableCell>

                {/* Candidate Name & ID */}
                <TableCell className="py-3.5">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/students/${student.id}`}
                        className="font-semibold text-sm text-slate-900 hover:text-rose-600 transition-colors whitespace-nowrap"
                      >
                        {student.name}
                      </Link>
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200/80 whitespace-nowrap shrink-0">
                        {student.studentId}
                      </span>
                    </div>
                    {student.email ? (
                      <span className="text-xs text-slate-500 truncate max-w-[220px] flex items-center gap-1">
                        <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                        {student.email}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic">No email registered</span>
                    )}
                  </div>
                </TableCell>

                {/* Contact */}
                <TableCell className="py-3.5">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-1.5 text-xs text-slate-900 font-semibold whitespace-nowrap">
                      <Phone className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                      <span>{student.phone}</span>
                    </div>
                    {student.studentPlace && (
                      <span className="text-[11px] text-slate-500 truncate max-w-[160px]">
                        {student.studentPlace}
                      </span>
                    )}
                  </div>
                </TableCell>

                {/* Course & College */}
                <TableCell className="py-3.5">
                  <div className="flex flex-col gap-0.5 max-w-[200px] text-xs">
                    <span className="font-semibold text-slate-800 truncate" title={student.courseSelected || 'Not selected'}>
                      {student.courseSelected || '—'}
                    </span>
                    <span className="text-slate-500 truncate text-[11px]" title={student.collegePreferred || 'Not specified'}>
                      {student.collegePreferred || '—'}
                    </span>
                  </div>
                </TableCell>

                {/* Assigned Staff & Agent */}
                <TableCell className="py-3.5">
                  <div className="flex flex-col gap-1 max-w-[160px] text-xs">
                    {student.assignedAgent ? (
                      <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                        <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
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
                            className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px] font-semibold truncate max-w-[80px]"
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
                <TableCell className="py-3.5 whitespace-nowrap">
                  <AdmissionStatusBadge status={student.admissionStatus} size="sm" />
                </TableCell>

                {/* Converted Date */}
                <TableCell className="py-3.5 text-slate-500 text-xs whitespace-nowrap">
                  {formatDate(student.convertedAt || student.createdAt)}
                </TableCell>

                {/* Actions */}
                <TableCell className="py-3.5 text-right no-print whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <Link href={`/students/${student.id}`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-xs border-slate-200 text-slate-700 hover:text-rose-600 hover:border-rose-300 font-semibold whitespace-nowrap cursor-pointer"
                        title="View 360° Profile"
                      >
                        <ExternalLink className="h-3.5 w-3.5 mr-1.5 shrink-0" />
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
