'use client';

import React, { useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  ChevronRight,
  Eye,
  GraduationCap,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { educationApi } from '@/features/education/api/education.api';
import {
  CollegeDetailsPanel,
  formatCollegeLocation,
} from '@/features/education/components/CollegeDetailsPanel';
import { CollegeFormModal } from '@/features/education/components/CollegeFormModal';
import { useColleges, useCourses } from '@/features/education/hooks/useEducation';
import {
  calculateStructureTotalFee,
  getStructureAgentCollectionAmount,
} from '@/features/students/utils/feeStructure';
import { getErrorMessage } from '@/lib/api/errors';
import { cn } from '@/lib/utils';

interface CourseOfferingRow {
  structureId: string;
  courseId: string;
  courseName: string;
  courseCode?: string | null;
  stream?: string | null;
  level?: string | null;
  durationLabel: string;
  academicYear: string;
  totalFee: number;
  agentCollection: number;
  collegeId: string;
  collegeName: string;
  collegeCode?: string | null;
  collegeLocation: string;
  contactPerson?: string | null;
  contactNumber?: string | null;
}

export default function CollegeCourseManagementPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { isPrivileged } = useAuth();

  const [selectedCollegeId, setSelectedCollegeId] = useState<string | null>(null);
  const [collegeSearch, setCollegeSearch] = useState('');

  // Section B — Find a Course state (same page, never navigates away)
  const [isFindCourseOpen, setIsFindCourseOpen] = useState(false);
  const [findCourseSearch, setFindCourseSearch] = useState('');
  const [selectedCourseName, setSelectedCourseName] = useState('');
  const findCourseInputRef = useRef<HTMLInputElement | null>(null);

  // Add / Edit / Delete College State
  const [isCollegeModalOpen, setIsCollegeModalOpen] = useState(false);
  const [editingCollege, setEditingCollege] = useState<any | null>(null);
  const [collegeToDelete, setCollegeToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeletingCollege, setIsDeletingCollege] = useState(false);

  const { data: collegesData, isLoading: isLoadingColleges } = useColleges({
    limit: 500,
    search: collegeSearch.trim() || undefined,
  });
  const { data: allCourses = [], isLoading: isLoadingCourses } = useCourses();

  const colleges = useMemo(() => collegesData?.data || [], [collegesData?.data]);

  // Distinct course dropdown options with count of colleges offering each course
  const courseDropdownOptions = useMemo(() => {
    const map = new Map<string, { name: string; collegeIds: Set<string> }>();
    for (const course of allCourses) {
      const name = course.name?.trim();
      if (!name) continue;
      const structures = (course.feeStructures || []).filter((fs: any) => fs.college?.id);
      if (structures.length === 0) continue;

      const key = name.toLowerCase();
      const entry = map.get(key) || { name, collegeIds: new Set<string>() };
      for (const fs of structures) {
        entry.collegeIds.add(fs.college.id);
      }
      map.set(key, entry);
    }

    return Array.from(map.values())
      .map((entry) => ({
        name: entry.name,
        collegeCount: entry.collegeIds.size,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [allCourses]);

  // Flattened course -> offering college records for Find a Course
  const allOfferings = useMemo<CourseOfferingRow[]>(() => {
    const rows: CourseOfferingRow[] = [];
    for (const course of allCourses) {
      const structures = course.feeStructures || [];
      for (const fs of structures) {
        if (!fs.college?.id) continue;
        const durationCount = Number(fs.durationYears || course.durationYears || 1);
        rows.push({
          structureId: fs.id,
          courseId: course.id,
          courseName: course.name,
          courseCode: course.code,
          stream: course.stream,
          level: course.level,
          durationLabel: `${durationCount} ${durationCount === 1 ? 'Year' : 'Years'}`,
          academicYear: fs.academicYear || '2026-2027',
          totalFee: calculateStructureTotalFee(fs),
          agentCollection: getStructureAgentCollectionAmount(fs),
          collegeId: fs.college.id,
          collegeName: fs.college.name,
          collegeCode: fs.college.code,
          collegeLocation: formatCollegeLocation(fs.college),
          contactPerson: fs.college.contactPerson,
          contactNumber: fs.college.contactNumber,
        });
      }
    }
    return rows.sort(
      (a, b) =>
        a.courseName.localeCompare(b.courseName) || a.collegeName.localeCompare(b.collegeName),
    );
  }, [allCourses]);

  const matchingOfferings = useMemo(() => {
    const selectedNorm = selectedCourseName.trim().toLowerCase();
    const searchNorm = findCourseSearch.trim().toLowerCase();

    return allOfferings.filter((row) => {
      if (selectedNorm && row.courseName.trim().toLowerCase() !== selectedNorm) {
        return false;
      }
      if (!searchNorm) return true;

      return (
        row.courseName.toLowerCase().includes(searchNorm) ||
        (row.courseCode || '').toLowerCase().includes(searchNorm) ||
        (row.stream || '').toLowerCase().includes(searchNorm) ||
        (row.level || '').toLowerCase().includes(searchNorm) ||
        row.collegeName.toLowerCase().includes(searchNorm) ||
        row.collegeLocation.toLowerCase().includes(searchNorm)
      );
    });
  }, [allOfferings, selectedCourseName, findCourseSearch]);

  const matchingCollegeCount = useMemo(
    () => new Set(matchingOfferings.map((r) => r.collegeId)).size,
    [matchingOfferings],
  );

  const openAddCollegeModal = () => {
    setEditingCollege(null);
    setIsCollegeModalOpen(true);
  };

  const openEditCollegeModal = (college: any) => {
    setEditingCollege(college);
    setIsCollegeModalOpen(true);
  };

  const handleConfirmDeleteCollege = async () => {
    if (!collegeToDelete) return;
    setIsDeletingCollege(true);
    try {
      await educationApi.deleteCollege(collegeToDelete.id);
      toast.success('College deleted');
      if (selectedCollegeId === collegeToDelete.id) {
        setSelectedCollegeId(null);
      }
      setCollegeToDelete(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'courses'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] }),
      ]);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeletingCollege(false);
    }
  };

  const handleToggleFindCourse = () => {
    setIsFindCourseOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => findCourseInputRef.current?.focus(), 60);
      }
      return next;
    });
  };

  const handleSelectCollegeFromResult = (collegeId: string) => {
    setSelectedCollegeId(collegeId);
    setIsFindCourseOpen(false);
  };

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto pb-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            College &amp; Course Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a college to manage its courses and fees, or use Find a Course to locate colleges offering a course.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            type="button"
            size="sm"
            variant={isFindCourseOpen ? 'primary' : 'outline'}
            onClick={handleToggleFindCourse}
            className={cn(
              'h-9 text-xs font-semibold cursor-pointer',
              isFindCourseOpen
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600'
                : 'border-indigo-200 text-indigo-700 hover:bg-indigo-50',
            )}
          >
            <Search className="h-3.5 w-3.5 mr-1.5" />
            Find a Course
          </Button>

          {isPrivileged && (
            <Button
              type="button"
              size="sm"
              onClick={openAddCollegeModal}
              className="h-9 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add College
            </Button>
          )}
        </div>
      </div>

      {/* SECTION B — FIND A COURSE (On the Same Page) */}
      {isFindCourseOpen && (
        <section aria-label="Find a Course">
          <Card className="shadow-sm border-indigo-200/80 overflow-hidden">
            <div className="px-5 py-4 bg-indigo-50/70 border-b border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Find a Course</h2>
                  <p className="text-[11px] text-slate-600">
                    Search or select a course to see all colleges offering it and open any college&apos;s details.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsFindCourseOpen(false)}
                className="h-7 px-2 text-xs text-slate-500 hover:text-slate-800 self-start sm:self-center cursor-pointer"
              >
                <X className="h-3.5 w-3.5 mr-1" />
                Close
              </Button>
            </div>

            <CardContent className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-6 relative">
                  <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    ref={findCourseInputRef}
                    type="text"
                    value={findCourseSearch}
                    onChange={(e) => setFindCourseSearch(e.target.value)}
                    placeholder="Search course name, stream, level, college, or location..."
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>

                <div className="md:col-span-4">
                  <select
                    aria-label="Select a Course"
                    value={selectedCourseName}
                    onChange={(e) => setSelectedCourseName(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="">All Courses ({courseDropdownOptions.length})</option>
                    {courseDropdownOptions.map((opt) => (
                      <option key={opt.name} value={opt.name}>
                        {opt.name} ({opt.collegeCount}{' '}
                        {opt.collegeCount === 1 ? 'College' : 'Colleges'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2 flex items-center">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFindCourseSearch('');
                      setSelectedCourseName('');
                    }}
                    disabled={!findCourseSearch && !selectedCourseName}
                    className="h-10 w-full text-xs font-semibold cursor-pointer"
                  >
                    Clear Filter
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>
                  Showing <strong>{matchingOfferings.length}</strong>{' '}
                  {matchingOfferings.length === 1 ? 'offering' : 'offerings'} across{' '}
                  <strong>{matchingCollegeCount}</strong>{' '}
                  {matchingCollegeCount === 1 ? 'college' : 'colleges'}
                  {selectedCourseName ? ` for "${selectedCourseName}"` : ''}
                </span>
              </div>

              {isLoadingCourses ? (
                <div className="py-10 flex items-center justify-center">
                  <LoadingSpinner />
                </div>
              ) : matchingOfferings.length === 0 ? (
                <div className="py-10 px-4 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 space-y-2">
                  <GraduationCap className="h-8 w-8 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold text-slate-700">
                    No matching colleges found for this course
                  </p>
                  <p className="text-xs text-slate-500">
                    Try another course name or add the course under a college in Section A below.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">Course Name</th>
                        <th className="py-3 px-4">College Name</th>
                        <th className="py-3 px-4">College Location</th>
                        <th className="py-3 px-4">Duration / Year</th>
                        <th className="py-3 px-4 text-right">Total Course Fee</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {matchingOfferings.map((row) => (
                        <tr
                          key={row.structureId}
                          onClick={() => handleSelectCollegeFromResult(row.collegeId)}
                          className="hover:bg-indigo-50/40 transition-colors cursor-pointer"
                        >
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900">{row.courseName}</div>
                            {(row.stream || row.level) && (
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {[row.stream, row.level].filter(Boolean).join(' • ')}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900">{row.collegeName}</div>
                            {row.contactPerson && (
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {row.contactPerson}
                                {row.contactNumber ? ` • ${row.contactNumber}` : ''}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                              <span>{row.collegeLocation}</span>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                            <span>{row.durationLabel}</span>
                            <span className="ml-1.5 text-[11px] text-slate-500">
                              ({row.academicYear})
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <div className="font-mono font-bold text-slate-900">
                              ₹{row.totalFee.toLocaleString('en-IN')}
                            </div>
                            {row.agentCollection > 0 && (
                              <div className="text-[10px] text-amber-700 font-semibold">
                                Agent: ₹{row.agentCollection.toLocaleString('en-IN')}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectCollegeFromResult(row.collegeId);
                              }}
                              className="h-7 px-2.5 text-[11px] font-semibold text-indigo-700 border-indigo-200 hover:bg-indigo-50 cursor-pointer"
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              View College
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      )}

      {/* SECTION A — COLLEGE MANAGEMENT (College List or Selected College Details + Courses) */}
      <section aria-label="College Management">
        {selectedCollegeId ? (
          <CollegeDetailsPanel
            collegeId={selectedCollegeId}
            onBack={() => setSelectedCollegeId(null)}
            backLabel="Back to All Colleges"
            onDeleted={() => setSelectedCollegeId(null)}
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Registered Colleges</h2>
                <Badge variant="default" size="sm">
                  {colleges.length}
                </Badge>
              </div>

              <div className="relative w-full sm:max-w-md">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={collegeSearch}
                  onChange={(e) => setCollegeSearch(e.target.value)}
                  placeholder="Search colleges by name, city, state, or code..."
                  className="flex h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>

            <Card className="shadow-xs overflow-hidden">
              <CardContent className="p-0">
                {isLoadingColleges ? (
                  <div className="py-12 flex items-center justify-center">
                    <LoadingSpinner />
                  </div>
                ) : colleges.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 space-y-2">
                    <Building2 className="h-9 w-9 text-slate-300 mx-auto" />
                    <p className="text-sm font-semibold text-slate-600">No colleges found</p>
                    {isPrivileged && !collegeSearch.trim() && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={openAddCollegeModal}
                        className="mt-2 text-xs font-semibold cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5 mr-1.5" />
                        Add First College
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {colleges.map((college: any) => {
                      const structures = college.feeStructures || [];
                      const uniqueCourses = Array.from(
                        new Map(
                          structures
                            .filter((s: any) => s.course?.name)
                            .map((s: any) => [s.course.id, s.course.name]),
                        ).values(),
                      ) as string[];
                      const location = [college.city, college.state, college.country]
                        .filter(Boolean)
                        .join(', ');

                      return (
                        <div
                          key={college.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => setSelectedCollegeId(college.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedCollegeId(college.id);
                            }
                          }}
                          className="flex items-center justify-between gap-4 px-4 py-4 hover:bg-slate-50/80 transition-colors cursor-pointer"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 mt-0.5 border border-rose-100">
                              <Building2 className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 space-y-1.5">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-bold text-slate-900">
                                  {college.name}
                                </span>
                                {college.code && (
                                  <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                    {college.code}
                                  </span>
                                )}
                                {location && (
                                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                    <MapPin className="h-3 w-3 text-slate-400" />
                                    {location}
                                  </span>
                                )}
                              </div>

                              {(college.contactPerson || college.contactNumber || college.email) && (
                                <div className="flex items-center gap-3 flex-wrap text-[11px] text-slate-500">
                                  {college.contactPerson && (
                                    <span className="inline-flex items-center gap-1">
                                      <User className="h-3 w-3" />
                                      {college.contactPerson}
                                    </span>
                                  )}
                                  {college.contactNumber && (
                                    <span className="inline-flex items-center gap-1">
                                      <Phone className="h-3 w-3" />
                                      {college.contactNumber}
                                    </span>
                                  )}
                                  {college.email && <span>{college.email}</span>}
                                </div>
                              )}

                              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                                <Badge variant="default" size="sm">
                                  {uniqueCourses.length}{' '}
                                  {uniqueCourses.length === 1 ? 'Course' : 'Courses'}
                                </Badge>
                                {uniqueCourses.slice(0, 5).map((cname) => (
                                  <span
                                    key={cname}
                                    className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 text-[11px] font-medium"
                                  >
                                    {cname}
                                  </span>
                                ))}
                                {uniqueCourses.length > 5 && (
                                  <span className="text-[11px] text-slate-500">
                                    +{uniqueCourses.length - 5} more
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isPrivileged && (
                              <>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openEditCollegeModal(college);
                                  }}
                                  className="h-8 w-8 p-0 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                                  title="Edit College"
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setCollegeToDelete({ id: college.id, name: college.name });
                                  }}
                                  className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                  title="Delete College"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                            <ChevronRight className="h-4 w-4 text-slate-400" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </section>

      <CollegeFormModal
        isOpen={isCollegeModalOpen}
        onClose={() => setIsCollegeModalOpen(false)}
        editingCollege={editingCollege}
      />

      <ConfirmDialog
        isOpen={!!collegeToDelete}
        onClose={() => setCollegeToDelete(null)}
        onConfirm={handleConfirmDeleteCollege}
        title="Delete College"
        message={
          collegeToDelete
            ? `Delete college "${collegeToDelete.name}" and its courses and fee structures?`
            : ''
        }
        confirmText="Delete"
        variant="danger"
        isLoading={isDeletingCollege}
      />
    </div>
  );
}
