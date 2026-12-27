'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  Building2,
  ChevronRight,
  Edit2,
  GraduationCap,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { educationApi } from '@/features/education/api/education.api';
import { useColleges, useCourses } from '@/features/education/hooks/useEducation';
import {
  calculateStructureTotalFee,
  getStructureAgentCollectionAmount,
} from '@/features/students/utils/feeStructure';
import { getErrorMessage } from '@/lib/api/errors';
import { cn } from '@/lib/utils';

export default function CollegeCourseManagementPage() {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { isPrivileged } = useAuth();

  const [activeTab, setActiveTab] = useState<'colleges' | 'courses'>('colleges');
  const [collegeSearch, setCollegeSearch] = useState('');
  const [courseSearch, setCourseSearch] = useState('');

  const { data: collegesData, isLoading: isLoadingColleges } = useColleges({
    limit: 300,
    search: collegeSearch.trim() || undefined,
  });
  const { data: coursesList = [], isLoading: isLoadingCourses } = useCourses({
    search: courseSearch.trim() || undefined,
  });

  const colleges = useMemo(() => collegesData?.data || [], [collegesData?.data]);

  // College Modal State
  const [isCollegeModalOpen, setIsCollegeModalOpen] = useState(false);
  const [editingCollege, setEditingCollege] = useState<any | null>(null);
  const [collegeName, setCollegeName] = useState('');
  const [collegeCity, setCollegeCity] = useState('');
  const [collegeState, setCollegeState] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [collegeEmail, setCollegeEmail] = useState('');
  const [isSavingCollege, setIsSavingCollege] = useState(false);
  const [collegeToDelete, setCollegeToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeletingCollege, setIsDeletingCollege] = useState(false);

  // Course Modal State
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any | null>(null);
  const [courseName, setCourseName] = useState('');
  const [courseDurationYears, setCourseDurationYears] = useState<number>(3);
  const [courseStream, setCourseStream] = useState('');
  const [courseLevel, setCourseLevel] = useState('');
  const [isSavingCourse, setIsSavingCourse] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeletingCourse, setIsDeletingCourse] = useState(false);

  const openAddCollegeModal = () => {
    setEditingCollege(null);
    setCollegeName('');
    setCollegeCity('');
    setCollegeState('');
    setContactPerson('');
    setContactNumber('');
    setCollegeEmail('');
    setIsCollegeModalOpen(true);
  };

  const openEditCollegeModal = (college: any) => {
    setEditingCollege(college);
    setCollegeName(college.name || '');
    setCollegeCity(college.city || '');
    setCollegeState(college.state || '');
    setContactPerson(college.contactPerson || '');
    setContactNumber(college.contactNumber || '');
    setCollegeEmail(college.email || '');
    setIsCollegeModalOpen(true);
  };

  const handleSaveCollege = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collegeName.trim()) return;
    setIsSavingCollege(true);
    try {
      const payload = {
        name: collegeName.trim(),
        city: collegeCity.trim() || undefined,
        state: collegeState.trim() || undefined,
        contactPerson: contactPerson.trim() || undefined,
        contactNumber: contactNumber.trim() || undefined,
        email: collegeEmail.trim() || undefined,
      };
      if (editingCollege) {
        await educationApi.updateCollege(editingCollege.id, payload);
        toast.success('College updated');
      } else {
        await educationApi.createCollege(payload);
        toast.success('College added');
      }
      setIsCollegeModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
      await queryClient.invalidateQueries({ queryKey: ['education', 'courses'] });
      await queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSavingCollege(false);
    }
  };

  const handleConfirmDeleteCollege = async () => {
    if (!collegeToDelete) return;
    setIsDeletingCollege(true);
    try {
      await educationApi.deleteCollege(collegeToDelete.id);
      toast.success('College deleted');
      setCollegeToDelete(null);
      await queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
      await queryClient.invalidateQueries({ queryKey: ['education', 'courses'] });
      await queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeletingCollege(false);
    }
  };

  const openAddCourseModal = () => {
    setEditingCourse(null);
    setCourseName('');
    setCourseDurationYears(3);
    setCourseStream('');
    setCourseLevel('');
    setIsCourseModalOpen(true);
  };

  const openEditCourseModal = (course: any) => {
    setEditingCourse(course);
    setCourseName(course.name || '');
    setCourseDurationYears(Number(course.durationYears || 1));
    setCourseStream(course.stream || '');
    setCourseLevel(course.level || '');
    setIsCourseModalOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseName.trim()) return;
    setIsSavingCourse(true);
    try {
      const payload = {
        name: courseName.trim(),
        durationYears: courseDurationYears,
        stream: courseStream.trim() || undefined,
        level: courseLevel.trim() || undefined,
      };
      if (editingCourse) {
        await educationApi.updateCourse(editingCourse.id, payload);
        toast.success('Course updated');
      } else {
        await educationApi.createCourse(payload);
        toast.success('Course added');
      }
      setIsCourseModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ['education', 'courses'] });
      await queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
      await queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSavingCourse(false);
    }
  };

  const handleConfirmDeleteCourse = async () => {
    if (!courseToDelete) return;
    setIsDeletingCourse(true);
    try {
      await educationApi.deleteCourse(courseToDelete.id);
      toast.success('Course deleted');
      setCourseToDelete(null);
      await queryClient.invalidateQueries({ queryKey: ['education', 'courses'] });
      await queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
      await queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeletingCourse(false);
    }
  };

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto pb-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            College &amp; Course Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage partner colleges, offered courses, year-wise fees, and agent collection entitlements.
          </p>
        </div>

        {isPrivileged && (
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              size="sm"
              variant="outline"
              onClick={openAddCourseModal}
              className="h-9 text-xs font-semibold cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 mr-1.5 text-indigo-600" />
              Add Course
            </Button>
            <Button
              size="sm"
              onClick={openAddCollegeModal}
              className="h-9 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add College
            </Button>
          </div>
        )}
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('colleges')}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer',
            activeTab === 'colleges'
              ? 'border-rose-600 text-rose-600'
              : 'border-transparent text-slate-500 hover:text-slate-800',
          )}
        >
          <Building2 className="h-4 w-4" />
          Colleges ({colleges.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('courses')}
          className={cn(
            'inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-colors cursor-pointer',
            activeTab === 'courses'
              ? 'border-rose-600 text-rose-600'
              : 'border-transparent text-slate-500 hover:text-slate-800',
          )}
        >
          <GraduationCap className="h-4 w-4" />
          Courses &amp; Offering Colleges ({coursesList.length})
        </button>
      </div>

      {activeTab === 'colleges' ? (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={collegeSearch}
              onChange={(e) => setCollegeSearch(e.target.value)}
              placeholder="Search colleges by name, city, or code..."
              className="flex h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <Card className="shadow-xs overflow-hidden">
            <CardContent className="p-0">
              {isLoadingColleges ? (
                <div className="py-12 flex items-center justify-center">
                  <LoadingSpinner />
                </div>
              ) : colleges.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <Building2 className="h-9 w-9 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-600">No colleges found</p>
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

                    return (
                      <div
                        key={college.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => router.push(`/colleges/${college.id}`)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            router.push(`/colleges/${college.id}`);
                          }
                        }}
                        className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-slate-50/80 transition-colors cursor-pointer"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 mt-0.5">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-semibold text-slate-900">
                                {college.name}
                              </span>
                              {college.city && (
                                <span className="text-xs text-slate-500">
                                  • {college.city}
                                  {college.state ? `, ${college.state}` : ''}
                                </span>
                              )}
                            </div>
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
      ) : (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              placeholder="Search courses by name, stream, or offering college..."
              className="flex h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <Card className="shadow-xs overflow-hidden">
            <CardContent className="p-0">
              {isLoadingCourses ? (
                <div className="py-12 flex items-center justify-center">
                  <LoadingSpinner />
                </div>
              ) : coursesList.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <GraduationCap className="h-9 w-9 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-600">No courses found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">Course Name</th>
                        <th className="py-3 px-4">Duration</th>
                        <th className="py-3 px-4">Stream / Level</th>
                        <th className="py-3 px-4">Colleges Offering This Course</th>
                        {isPrivileged && <th className="py-3 px-4 text-right">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {coursesList.map((course: any) => {
                        const structures = course.feeStructures || [];
                        return (
                          <tr key={course.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4 font-semibold text-slate-900">
                              {course.name}
                              {course.code && (
                                <span className="ml-2 text-[10px] font-mono text-slate-400">
                                  {course.code}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-slate-700">
                              {course.duration || `${course.durationYears || 1} Year`}
                            </td>
                            <td className="py-3 px-4 text-slate-600">
                              {[course.stream, course.level].filter(Boolean).join(' • ') || '—'}
                            </td>
                            <td className="py-3 px-4">
                              {structures.length === 0 ? (
                                <span className="text-slate-400 italic">
                                  Not linked to a college yet
                                </span>
                              ) : (
                                <div className="flex flex-wrap gap-1.5">
                                  {structures.map((fs: any) => {
                                    const fee = calculateStructureTotalFee(fs);
                                    const agentAmt = getStructureAgentCollectionAmount(fs);
                                    return (
                                      <button
                                        key={fs.id}
                                        type="button"
                                        onClick={() =>
                                          fs.college?.id &&
                                          router.push(`/colleges/${fs.college.id}`)
                                        }
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200/80 text-[11px] font-semibold cursor-pointer transition-colors"
                                      >
                                        <span>{fs.college?.name || 'College'}</span>
                                        <span className="text-indigo-500">({fs.academicYear})</span>
                                        <span className="font-mono text-slate-900">
                                          ₹{fee.toLocaleString('en-IN')}
                                        </span>
                                        {agentAmt > 0 && (
                                          <span className="text-[10px] text-amber-700 font-semibold">
                                            • Agent: ₹{agentAmt.toLocaleString('en-IN')}
                                          </span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </td>
                            {isPrivileged && (
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openEditCourseModal(course)}
                                    className="h-7 px-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                                    title="Edit Course"
                                  >
                                    <Edit2 className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      setCourseToDelete({ id: course.id, name: course.name })
                                    }
                                    className="h-7 px-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                                    title="Delete Course"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Add / Edit College Modal */}
      <Modal
        isOpen={isCollegeModalOpen}
        onClose={() => setIsCollegeModalOpen(false)}
        title={editingCollege ? `Edit College — ${editingCollege.name}` : 'Add College'}
        maxWidth="md"
      >
        <form onSubmit={handleSaveCollege} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                College Name *
              </label>
              <input
                type="text"
                required
                value={collegeName}
                onChange={(e) => setCollegeName(e.target.value)}
                placeholder="e.g. Yenepoya University, Christ University"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">City</label>
              <input
                type="text"
                value={collegeCity}
                onChange={(e) => setCollegeCity(e.target.value)}
                placeholder="e.g. Bangalore, Mangalore"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">State</label>
              <input
                type="text"
                value={collegeState}
                onChange={(e) => setCollegeState(e.target.value)}
                placeholder="e.g. Karnataka, Kerala"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Contact Person
              </label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Admissions coordinator"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Contact Number
              </label>
              <input
                type="text"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="Phone number"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 block mb-1">Email</label>
              <input
                type="email"
                value={collegeEmail}
                onChange={(e) => setCollegeEmail(e.target.value)}
                placeholder="admissions@college.edu"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCollegeModalOpen(false)}
              disabled={isSavingCollege}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isSavingCollege}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {editingCollege ? 'Save Changes' : 'Save College'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add / Edit Course Modal */}
      <Modal
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        title={editingCourse ? `Edit Course — ${editingCourse.name}` : 'Add Course'}
        maxWidth="md"
      >
        <form onSubmit={handleSaveCourse} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Course Name *
              </label>
              <input
                type="text"
                required
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="e.g. BSc Nursing, BCA, MBA"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Duration</label>
              <select
                value={courseDurationYears}
                onChange={(e) => setCourseDurationYears(Number(e.target.value))}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              >
                {[1, 2, 3, 4, 5].map((yrs) => (
                  <option key={yrs} value={yrs}>
                    {yrs} {yrs === 1 ? 'Year' : 'Years'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Stream</label>
              <input
                type="text"
                value={courseStream}
                onChange={(e) => setCourseStream(e.target.value)}
                placeholder="e.g. Nursing, Engineering, Commerce"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 block mb-1">Level</label>
              <input
                type="text"
                value={courseLevel}
                onChange={(e) => setCourseLevel(e.target.value)}
                placeholder="e.g. UG, PG, Diploma"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCourseModalOpen(false)}
              disabled={isSavingCourse}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isSavingCourse}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {editingCourse ? 'Save Changes' : 'Save Course'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!collegeToDelete}
        onClose={() => setCollegeToDelete(null)}
        onConfirm={handleConfirmDeleteCollege}
        title="Delete College"
        message={
          collegeToDelete
            ? `Delete college "${collegeToDelete.name}" and its fee structures?`
            : ''
        }
        confirmText="Delete"
        variant="danger"
        isLoading={isDeletingCollege}
      />

      <ConfirmDialog
        isOpen={!!courseToDelete}
        onClose={() => setCourseToDelete(null)}
        onConfirm={handleConfirmDeleteCourse}
        title="Delete Course"
        message={
          courseToDelete
            ? `Delete course "${courseToDelete.name}"?`
            : ''
        }
        confirmText="Delete"
        variant="danger"
        isLoading={isDeletingCourse}
      />
    </div>
  );
}
