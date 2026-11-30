'use client';

import React, { useEffect, useState, useMemo } from 'react';
import {
  Briefcase,
  Check,
  ChevronDown,
  GraduationCap,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Search,
  User,
  X,
} from 'lucide-react';
import { candidatesApi } from '@/features/candidates/api/candidates.api';
import { JobCandidate } from '@/features/candidates/types/candidate.types';
import { studentsApi } from '@/features/students/api/students.api';
import { Student } from '@/features/students/types/student.types';
import { Badge } from './Badge';
import { Button } from './Button';

export interface SelectedRecord {
  id: string;
  name: string;
  displayId?: string;
  phone?: string;
  email?: string;
  courseOrRole?: string;
  courseSelected?: string;
  academicYear?: string;
  collegePreferred?: string;
  sector: 'EDUCATION' | 'JOBS';
}

export interface StudentCandidateSelectProps {
  selectedId?: string;
  onSelect: (record: SelectedRecord | null) => void;
  defaultSector?: 'EDUCATION' | 'JOBS';
  allowSectorSwitch?: boolean;
  label?: string;
  error?: string;
  required?: boolean;
  className?: string;
}

export function StudentCandidateSelect({
  selectedId,
  onSelect,
  defaultSector = 'EDUCATION',
  allowSectorSwitch = true,
  label = 'Select Student / Candidate',
  error,
  required = false,
  className = '',
}: StudentCandidateSelectProps) {
  const [sector, setSector] = useState<'EDUCATION' | 'JOBS'>(defaultSector);
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(!selectedId);
  const [selectedRecord, setSelectedRecord] = useState<SelectedRecord | null>(null);

  // Data fetching
  const [students, setStudents] = useState<Student[]>([]);
  const [candidates, setCandidates] = useState<JobCandidate[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Sync sector with prop if prop changes
  useEffect(() => {
    if (defaultSector) setSector(defaultSector);
  }, [defaultSector]);

  // Load students/candidates whenever sector or search changes
  useEffect(() => {
    let isCancelled = false;
    const fetchRecords = async () => {
      setIsLoading(true);
      try {
        if (sector === 'EDUCATION') {
          const res = await studentsApi.getStudents({
            search: search.trim() || undefined,
            limit: 25,
            page: 1,
          });
          if (!isCancelled) {
            setStudents(res.data || []);
            // If we have selectedId but no selectedRecord yet, attempt to find it
            if (selectedId && !selectedRecord) {
              const found = (res.data || []).find(
                (s) => s.id === selectedId || s.studentId === selectedId,
              );
              if (found) {
                setSelectedRecord({
                  id: found.id,
                  name: found.name,
                  displayId: found.studentId,
                  phone: found.phone,
                  email: found.email || undefined,
                  courseOrRole: found.courseSelected || undefined,
                  sector: 'EDUCATION',
                });
                setIsOpen(false);
              }
            }
          }
        } else {
          const res = await candidatesApi.getCandidates({
            search: search.trim() || undefined,
            limit: 25,
            page: 1,
          });
          if (!isCancelled) {
            const list = res.data || [];
            setCandidates(list);
            if (selectedId && !selectedRecord) {
              const found = list.find((c) => c.id === selectedId);
              if (found) {
                setSelectedRecord({
                  id: found.id,
                  name: found.name,
                  displayId: `CAN-${found.id.slice(-4).toUpperCase()}`,
                  phone: found.phone,
                  email: found.email || undefined,
                  courseOrRole: found.jobPreference || undefined,
                  sector: 'JOBS',
                });
                setIsOpen(false);
              }
            }
          }
        }
      } catch (e) {
        // quiet error on search fetch
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchRecords, search ? 250 : 0);
    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [sector, search, selectedId, selectedRecord]);

  const handleSelectStudent = (student: Student) => {
    const record: SelectedRecord = {
      id: student.id,
      name: student.name,
      displayId: student.studentId,
      phone: student.phone,
      email: student.email || undefined,
      courseOrRole: student.courseSelected || undefined,
      courseSelected: student.courseSelected || undefined,
      academicYear: (student as any).academicYear || undefined,
      collegePreferred: student.collegePreferred || undefined,
      sector: 'EDUCATION',
    };
    setSelectedRecord(record);
    onSelect(record);
    setIsOpen(false);
  };

  const handleSelectCandidate = (candidate: JobCandidate) => {
    const record: SelectedRecord = {
      id: candidate.id,
      name: candidate.name,
      displayId: `CAN-${candidate.id.slice(-4).toUpperCase()}`,
      phone: candidate.phone,
      email: candidate.email || undefined,
      courseOrRole: candidate.jobPreference || undefined,
      sector: 'JOBS',
    };
    setSelectedRecord(record);
    onSelect(record);
    setIsOpen(false);
  };

  const handleClearSelection = () => {
    setSelectedRecord(null);
    onSelect(null);
    setIsOpen(true);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="text-xs font-bold text-slate-700 block">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      {/* Selected Card View */}
      {selectedRecord && !isOpen ? (
        <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-200/90 flex items-center justify-between gap-3 transition-all">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="h-10 w-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
              {selectedRecord.sector === 'EDUCATION' ? (
                <GraduationCap className="h-5 w-5" />
              ) : (
                <Briefcase className="h-5 w-5" />
              )}
            </div>
            <div className="truncate">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-slate-900 truncate">
                  {selectedRecord.name}
                </span>
                {selectedRecord.displayId && (
                  <Badge variant="info" size="sm" className="font-mono text-[10px]">
                    {selectedRecord.displayId}
                  </Badge>
                )}
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
                  {selectedRecord.sector === 'EDUCATION' ? 'Education' : 'Jobs'}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                {selectedRecord.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="h-3 w-3 text-slate-400" />
                    {selectedRecord.phone}
                  </span>
                )}
                {selectedRecord.courseOrRole && (
                  <span className="truncate text-slate-600 font-medium">
                    • {selectedRecord.courseOrRole}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
              <Check className="h-3.5 w-3.5" /> Selected
            </span>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => setIsOpen(true)}
              className="text-xs font-semibold cursor-pointer"
            >
              Change
            </Button>
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={handleClearSelection}
              className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
              title="Clear selection"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      ) : (
        /* Search & Select Dropdown Panel */
        <div className="border border-slate-200 rounded-xl bg-white shadow-xs overflow-hidden">
          {/* Sector Switch Tabs (if enabled) */}
          {allowSectorSwitch && (
            <div className="flex border-b border-slate-200 bg-slate-50/80 p-1 gap-1">
              <button
                type="button"
                onClick={() => setSector('EDUCATION')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  sector === 'EDUCATION'
                    ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Education Students</span>
              </button>
              <button
                type="button"
                onClick={() => setSector('JOBS')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  sector === 'JOBS'
                    ? 'bg-white text-indigo-700 shadow-2xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span>Job Candidates</span>
              </button>
            </div>
          )}

          {/* Search Input Bar */}
          <div className="p-2.5 border-b border-slate-100 flex items-center gap-2 bg-white">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                sector === 'EDUCATION'
                  ? 'Search by student name, ID (e.g. STU-...), phone number, or course...'
                  : 'Search by candidate name, phone number, or job preference...'
              }
              className="w-full text-xs bg-transparent outline-none text-slate-800 placeholder-slate-400"
              autoFocus
            />
            {isLoading && <Loader2 className="h-3.5 w-3.5 text-indigo-600 animate-spin shrink-0" />}
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Scrollable Results List */}
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
            {sector === 'EDUCATION' ? (
              students.length > 0 ? (
                students.map((student) => {
                  const isSelected = selectedRecord?.id === student.id;
                  return (
                    <div
                      key={student.id}
                      onClick={() => handleSelectStudent(student)}
                      className={`p-2.5 flex items-center justify-between gap-2.5 cursor-pointer transition-all hover:bg-indigo-50/50 ${
                        isSelected ? 'bg-indigo-50/80 font-semibold' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <div className="h-8 w-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                          {student.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="truncate">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-slate-900 truncate">
                              {student.name}
                            </span>
                            <span className="font-mono text-[10px] text-indigo-700 font-semibold px-1 py-0.2 rounded bg-indigo-50 border border-indigo-200">
                              {student.studentId}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                            <span>{student.phone}</span>
                            {student.courseSelected && (
                              <span className="text-slate-600 font-medium truncate">
                                • {student.courseSelected}
                              </span>
                            )}
                            {student.collegePreferred && (
                              <span className="text-slate-400 truncate">({student.collegePreferred})</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Badge
                          variant={student.admissionStatus === 'ADMISSION_CONFIRMED' || student.admissionStatus === 'ADMISSION_COMPLETED' ? 'success' : 'default'}
                          size="sm"
                          className="text-[10px]"
                        >
                          {student.admissionStatus}
                        </Badge>
                        {isSelected && <Check className="h-4 w-4 text-emerald-600" />}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-6 px-4 text-center text-xs text-slate-400 space-y-1">
                  <p className="font-medium text-slate-600">
                    {isLoading ? 'Searching students...' : 'No matching students found'}
                  </p>
                  <p className="text-[11px]">
                    {search ? `No records match "${search}"` : 'Type to search or select a student'}
                  </p>
                </div>
              )
            ) : candidates.length > 0 ? (
              candidates.map((candidate) => {
                const isSelected = selectedRecord?.id === candidate.id;
                return (
                  <div
                    key={candidate.id}
                    onClick={() => handleSelectCandidate(candidate)}
                    className={`p-2.5 flex items-center justify-between gap-2.5 cursor-pointer transition-all hover:bg-indigo-50/50 ${
                      isSelected ? 'bg-indigo-50/80 font-semibold' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <div className="h-8 w-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xs shrink-0">
                        {candidate.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-slate-900 truncate">
                            {candidate.name}
                          </span>
                          <span className="font-mono text-[10px] text-teal-700 font-semibold px-1 py-0.2 rounded bg-teal-50 border border-teal-200">
                            CAN-{candidate.id.slice(-4).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          <span>{candidate.phone}</span>
                          {candidate.jobPreference && (
                            <span className="text-slate-600 font-medium truncate">
                              • {candidate.jobPreference}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge variant="default" size="sm" className="text-[10px]">
                        {candidate.status}
                      </Badge>
                      {isSelected && <Check className="h-4 w-4 text-emerald-600" />}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-6 px-4 text-center text-xs text-slate-400 space-y-1">
                <p className="font-medium text-slate-600">
                  {isLoading ? 'Searching candidates...' : 'No matching candidates found'}
                </p>
                <p className="text-[11px]">
                  {search ? `No records match "${search}"` : 'Type to search or select a candidate'}
                </p>
              </div>
            )}
          </div>

          {selectedRecord && (
            <div className="p-2 border-t border-slate-100 bg-slate-50 text-right">
              <Button
                type="button"
                size="xs"
                variant="ghost"
                onClick={() => setIsOpen(false)}
                className="text-xs text-slate-600 cursor-pointer"
              >
                Close list
              </Button>
            </div>
          )}
        </div>
      )}

      {error && <p className="text-xs text-rose-600 font-semibold mt-1">{error}</p>}
    </div>
  );
}
