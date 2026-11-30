'use client';

import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Building2,
  Calendar,
  CheckCircle2,
  DollarSign,
  Edit2,
  FileSpreadsheet,
  GraduationCap,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  useColleges,
  useCourses,
  useFeeStructures,
  useUpdateFeeStructure,
} from '@/features/education/hooks/useEducation';
import { educationApi } from '@/features/education/api/education.api';

interface FeeStructureFormState {
  collegeMode: 'SELECT' | 'MANUAL';
  collegeId: string;
  customCollegeName: string;
  courseMode: 'SELECT' | 'MANUAL';
  courseId: string;
  customCourseName: string;
  academicYear: string;
  admissionFee: string;
  tuitionFee: string;
  universityFee: string;
  eligibilityFee: string;
  registrationFee: string;
  examFee: string;
  otherFee: string;
  notes: string;
}

const DEFAULT_FORM: FeeStructureFormState = {
  collegeMode: 'SELECT',
  collegeId: '',
  customCollegeName: '',
  courseMode: 'SELECT',
  courseId: '',
  customCourseName: '',
  academicYear: '2026-2027',
  admissionFee: '',
  tuitionFee: '',
  universityFee: '',
  eligibilityFee: '',
  registrationFee: '',
  examFee: '',
  otherFee: '',
  notes: '',
};

const DEFAULT_COLLEGE_FORM = {
  name: '',
  city: '',
  state: '',
  contactPerson: '',
  contactPhone: '',
  contactEmail: '',
  website: '',
  configureFee: true,
  courseMode: 'MANUAL' as 'SELECT' | 'MANUAL',
  courseId: '',
  customCourseName: '',
  academicYear: '2026-2027',
  admissionFee: '',
  tuitionFee: '',
  universityFee: '',
  eligibilityFee: '',
  registrationFee: '',
  examFee: '',
  otherFee: '',
  notes: '',
};

export default function FeeStructuresPage() {
  const { isPrivileged } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();

  const [collegeFilter, setCollegeFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FeeStructureFormState>(DEFAULT_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [structureToDelete, setStructureToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Manage Colleges Modal State
  const [isCollegeModalOpen, setIsCollegeModalOpen] = useState(false);
  const [editingCollegeId, setEditingCollegeId] = useState<string | null>(null);
  const [collegeForm, setCollegeForm] = useState(DEFAULT_COLLEGE_FORM);
  const [isSavingCollege, setIsSavingCollege] = useState(false);
  const [collegeToDelete, setCollegeToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeletingCollege, setIsDeletingCollege] = useState(false);

  const { data: structures, isLoading, refetch, isRefetching } = useFeeStructures({
    collegeId: collegeFilter || undefined,
    courseId: courseFilter || undefined,
    academicYear: yearFilter || undefined,
  });

  const { data: collegesData } = useColleges({ limit: 100 });
  const { data: coursesData } = useCourses({ limit: 100 });

  const colleges = collegesData?.data || [];
  const courses = coursesData || [];

  const updateFeeStructureMutation = useUpdateFeeStructure();

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setFormData(DEFAULT_FORM);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (structure: any) => {
    setEditingId(structure.id);
    setFormData({
      collegeMode: 'SELECT',
      collegeId: structure.collegeId || '',
      customCollegeName: structure.college?.name || '',
      courseMode: 'SELECT',
      courseId: structure.courseId || '',
      customCourseName: structure.course?.name || '',
      academicYear: structure.academicYear || '2026-2027',
      admissionFee: structure.admissionFee != null ? String(structure.admissionFee) : '',
      tuitionFee: structure.tuitionFee != null ? String(structure.tuitionFee) : '',
      universityFee: structure.universityFee != null ? String(structure.universityFee) : '',
      eligibilityFee: structure.eligibilityFee != null ? String(structure.eligibilityFee) : '',
      registrationFee: structure.registrationFee != null ? String(structure.registrationFee) : '',
      examFee: structure.examFee != null ? String(structure.examFee) : '',
      otherFee: structure.otherFee != null ? String(structure.otherFee) : '',
      notes: structure.notes || '',
    });
    setIsModalOpen(true);
  };

  const calculatedTotal =
    Number(formData.admissionFee || 0) +
    Number(formData.tuitionFee || 0) +
    Number(formData.universityFee || 0) +
    Number(formData.eligibilityFee || 0) +
    Number(formData.registrationFee || 0) +
    Number(formData.examFee || 0) +
    Number(formData.otherFee || 0);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveCollegeId = formData.collegeMode === 'SELECT' ? formData.collegeId : undefined;
    const effectiveCollegeName = formData.collegeMode === 'MANUAL' ? formData.customCollegeName.trim() : undefined;

    const effectiveCourseId = formData.courseMode === 'SELECT' ? formData.courseId : undefined;
    const effectiveCourseName = formData.courseMode === 'MANUAL' ? formData.customCourseName.trim() : undefined;

    if (!effectiveCollegeId && !effectiveCollegeName) {
      toast.error('Please select an existing college or enter a college name');
      return;
    }

    if (!effectiveCourseId && !effectiveCourseName) {
      toast.error('Please select an existing course or enter a course name');
      return;
    }

    if (!formData.academicYear.trim()) {
      toast.error('Please specify the academic year');
      return;
    }

    const payload: any = {
      academicYear: formData.academicYear.trim(),
      admissionFee: Number(formData.admissionFee || 0),
      tuitionFee: Number(formData.tuitionFee || 0),
      universityFee: Number(formData.universityFee || 0),
      eligibilityFee: Number(formData.eligibilityFee || 0),
      registrationFee: Number(formData.registrationFee || 0),
      examFee: Number(formData.examFee || 0),
      otherFee: Number(formData.otherFee || 0),
      notes: formData.notes.trim() || undefined,
    };

    if (effectiveCollegeId) payload.collegeId = effectiveCollegeId;
    if (effectiveCollegeName) payload.collegeName = effectiveCollegeName;
    if (effectiveCourseId) payload.courseId = effectiveCourseId;
    if (effectiveCourseName) payload.courseName = effectiveCourseName;

    setIsSaving(true);
    try {
      if (editingId) {
        await updateFeeStructureMutation.mutateAsync({ id: editingId, data: payload });
        toast.success('Fee structure updated successfully');
      } else {
        await educationApi.createFeeStructure(payload);
        toast.success('New fee structure created successfully');
      }
      setIsModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'courses'] });
      refetch();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save fee structure');
    } finally {
      setIsSaving(false);
    }
  };

  const collegeFeeTotal =
    Number(collegeForm.admissionFee || 0) +
    Number(collegeForm.tuitionFee || 0) +
    Number(collegeForm.universityFee || 0) +
    Number(collegeForm.eligibilityFee || 0) +
    Number(collegeForm.registrationFee || 0) +
    Number(collegeForm.examFee || 0) +
    Number(collegeForm.otherFee || 0);

  const handleOpenManageColleges = () => {
    setEditingCollegeId(null);
    setCollegeForm(DEFAULT_COLLEGE_FORM);
    setIsCollegeModalOpen(true);
  };

  const handleEditCollege = (col: any) => {
    setEditingCollegeId(col.id);
    setCollegeForm({
      ...DEFAULT_COLLEGE_FORM,
      name: col.name || '',
      city: col.city || '',
      state: col.state || '',
      contactPerson: col.contactPerson || '',
      contactPhone: col.contactPhone || '',
      contactEmail: col.contactEmail || '',
      website: col.website || '',
      configureFee: false,
    });
  };

  const handleSaveCollege = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collegeForm.name.trim()) {
      toast.error('College name is required');
      return;
    }

    const effectiveCourseId =
      collegeForm.configureFee && collegeForm.courseMode === 'SELECT'
        ? collegeForm.courseId
        : undefined;
    const effectiveCourseName =
      collegeForm.configureFee && collegeForm.courseMode === 'MANUAL'
        ? collegeForm.customCourseName.trim()
        : undefined;

    if (collegeForm.configureFee && !effectiveCourseId && !effectiveCourseName) {
      toast.error('Select or enter a course name to attach the college fee structure');
      return;
    }

    setIsSavingCollege(true);
    try {
      const collegePayload = {
        name: collegeForm.name.trim(),
        city: collegeForm.city.trim() || undefined,
        state: collegeForm.state.trim() || undefined,
        contactPerson: collegeForm.contactPerson.trim() || undefined,
        contactPhone: collegeForm.contactPhone.trim() || undefined,
        contactEmail: collegeForm.contactEmail.trim() || undefined,
        website: collegeForm.website.trim() || undefined,
      };

      const savedCollege = editingCollegeId
        ? await educationApi.updateCollege(editingCollegeId, collegePayload)
        : await educationApi.createCollege(collegePayload);

      if (collegeForm.configureFee && (effectiveCourseId || effectiveCourseName)) {
        await educationApi.createFeeStructure({
          collegeId: savedCollege.id,
          ...(effectiveCourseId ? { courseId: effectiveCourseId } : { courseName: effectiveCourseName }),
          academicYear: collegeForm.academicYear.trim() || '2026-2027',
          admissionFee: Number(collegeForm.admissionFee || 0),
          tuitionFee: Number(collegeForm.tuitionFee || 0),
          universityFee: Number(collegeForm.universityFee || 0),
          eligibilityFee: Number(collegeForm.eligibilityFee || 0),
          registrationFee: Number(collegeForm.registrationFee || 0),
          examFee: Number(collegeForm.examFee || 0),
          otherFee: Number(collegeForm.otherFee || 0),
          notes: collegeForm.notes.trim() || undefined,
        });
        toast.success(
          editingCollegeId
            ? 'College updated and fee structure saved'
            : 'College & complete fee structure saved successfully',
        );
      } else {
        toast.success(editingCollegeId ? 'College details updated' : 'Partner college added');
      }

      setEditingCollegeId(null);
      setCollegeForm(DEFAULT_COLLEGE_FORM);
      queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'courses'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
      refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to save college');
    } finally {
      setIsSavingCollege(false);
    }
  };

  const handleDelete = (id: string, name: string) => {
    setStructureToDelete({ id, name });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              College Fee Structures
            </h1>
            <Badge variant="purple">Centralized Database</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Maintain historical and current academic year fee schedules across partnered colleges and courses.
          </p>
        </div>

        <div className="flex items-center gap-2.5 no-print">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="h-9 text-xs font-semibold"
          >
            <Printer className="h-4 w-4 mr-1.5" />
            Print / PDF
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="h-9 text-xs font-semibold"
          >
            <RefreshCw className={`h-4 w-4 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>

          {isPrivileged && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenManageColleges}
                className="h-9 text-xs font-semibold border-indigo-200 text-indigo-700 hover:bg-indigo-50 cursor-pointer"
              >
                <Building2 className="h-4 w-4 mr-1.5" />
                Manage Colleges
              </Button>
              <Button
                size="sm"
                onClick={handleOpenCreateModal}
                className="h-9 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-xs cursor-pointer"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                New Fee Structure
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Filter Toolbar */}
      <Card className="no-print shadow-2xs">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Filter by College</label>
              <select
                value={collegeFilter}
                onChange={(e) => setCollegeFilter(e.target.value)}
                className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="">All Partner Colleges</option>
                {colleges.map((c: any) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.city ? `(${c.city})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Filter by Course</label>
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="">All Academic Courses</option>
                {courses.map((cr: any) => (
                  <option key={cr.id} value={cr.id}>
                    {cr.name} ({cr.duration || 'Standard'})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">Academic Year</label>
                <select
                  value={yearFilter}
                  onChange={(e) => setYearFilter(e.target.value)}
                  className="w-full py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="">All Academic Years</option>
                  <option value="2026-2027">2026-2027</option>
                  <option value="2025-2026">2025-2026</option>
                  <option value="2024-2025">2024-2025</option>
                </select>
              </div>

              {(collegeFilter || courseFilter || yearFilter) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCollegeFilter('');
                    setCourseFilter('');
                    setYearFilter('');
                  }}
                  className="text-xs text-rose-600 font-semibold h-9 px-2"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fee Structures Table */}
      <Card className="shadow-xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : !structures || structures.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <FileSpreadsheet className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600">No fee structures configured</p>
              <p className="text-xs text-slate-400 mt-1">
                Configure fee schedules for colleges and courses to establish transparent quotes.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3.5 w-12 text-center">#</th>
                    <th className="py-3 px-3.5">College</th>
                    <th className="py-3 px-3.5">Course</th>
                    <th className="py-3 px-3.5 text-center">Year</th>
                    <th className="py-3 px-3.5 text-right">Tuition Fee</th>
                    <th className="py-3 px-3.5 text-right">Admission Fee</th>
                    <th className="py-3 px-3.5 text-right">Univ & Reg</th>
                    <th className="py-3 px-3.5 text-right">Exam & Other</th>
                    <th className="py-3 px-3.5 text-right font-extrabold text-slate-900">Total Annual Fee</th>
                    {isPrivileged && <th className="py-3 px-3.5 text-right no-print">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {structures.map((s: any, idx: number) => {
                    const univAndReg = (s.universityFee || 0) + (s.registrationFee || 0) + (s.eligibilityFee || 0);
                    const examAndOther = (s.examFee || 0) + (s.otherFee || 0);

                    return (
                      <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-3.5 text-center font-bold text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-3.5 px-3.5 font-bold text-slate-900">
                          {s.college?.name}
                          {s.college?.city && (
                            <span className="text-[11px] text-slate-400 block font-normal">
                              {s.college.city}, {s.college.state}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-3.5">
                          <span className="font-semibold text-slate-800 block">{s.course?.name}</span>
                          <span className="text-[11px] text-slate-500 block">{s.course?.duration || 'Standard'}</span>
                        </td>
                        <td className="py-3.5 px-3.5 text-center">
                          <Badge variant="purple" className="text-[10px]">
                            {s.academicYear}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-3.5 text-right font-mono font-medium text-slate-800">
                          ₹{Number(s.tuitionFee || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-3.5 text-right font-mono text-slate-600">
                          ₹{Number(s.admissionFee || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-3.5 text-right font-mono text-slate-600">
                          ₹{univAndReg.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-3.5 text-right font-mono text-slate-600">
                          ₹{examAndOther.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-3.5 text-right font-extrabold text-slate-900 text-sm font-mono">
                          ₹{Number(s.totalFee || 0).toLocaleString('en-IN')}
                        </td>
                        {isPrivileged && (
                          <td className="py-3.5 px-3.5 text-right no-print">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleOpenEditModal(s)}
                                className="h-7 px-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50"
                                title="Edit Fee Structure"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(s.id, `${s.college?.name} - ${s.course?.name}`)}
                                className="h-7 px-2 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                title="Delete"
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

      {/* Modal: Create or Edit Fee Structure */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingId ? 'Edit College Fee Structure' : 'Create New Fee Structure'}
        >
          <form onSubmit={handleSave} className="space-y-4 max-h-[80vh] overflow-y-auto px-1">
            {/* Section 1: Academic Scope */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                1. Academic Scope & Affiliation
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* College Input (Dropdown or Manual Text Entry) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Partner College *
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          collegeMode: prev.collegeMode === 'SELECT' ? 'MANUAL' : 'SELECT',
                        }))
                      }
                      className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer"
                    >
                      {formData.collegeMode === 'SELECT' ? '+ Type College Name' : '← Select from List'}
                    </button>
                  </div>

                  {formData.collegeMode === 'SELECT' ? (
                    <select
                      value={formData.collegeId}
                      onChange={(e) => {
                        if (e.target.value === '__NEW__') {
                          setFormData((prev) => ({ ...prev, collegeMode: 'MANUAL', collegeId: '' }));
                        } else {
                          setFormData((prev) => ({ ...prev, collegeId: e.target.value }));
                        }
                      }}
                      className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                    >
                      <option value="">Select College...</option>
                      {colleges.map((c: any) => (
                        <option key={c.id} value={c.id}>
                          {c.name} {c.city ? `(${c.city})` : ''}
                        </option>
                      ))}
                      <option value="__NEW__">+ Enter New College Manually...</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={formData.customCollegeName}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, customCollegeName: e.target.value }))
                      }
                      placeholder="Type college name (e.g. Oxford Institute of Technology)"
                      className="w-full p-2 text-xs rounded-xl border border-rose-300 bg-rose-50/20 font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                    />
                  )}
                </div>

                {/* Course Input (Dropdown or Manual Text Entry) */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Academic Course *
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          courseMode: prev.courseMode === 'SELECT' ? 'MANUAL' : 'SELECT',
                        }))
                      }
                      className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer"
                    >
                      {formData.courseMode === 'SELECT' ? '+ Type Course Name' : '← Select from List'}
                    </button>
                  </div>

                  {formData.courseMode === 'SELECT' ? (
                    <select
                      value={formData.courseId}
                      onChange={(e) => {
                        if (e.target.value === '__NEW__') {
                          setFormData((prev) => ({ ...prev, courseMode: 'MANUAL', courseId: '' }));
                        } else {
                          setFormData((prev) => ({ ...prev, courseId: e.target.value }));
                        }
                      }}
                      className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                    >
                      <option value="">Select Course...</option>
                      {courses.map((cr: any) => (
                        <option key={cr.id} value={cr.id}>
                          {cr.name} ({cr.duration || 'Standard'})
                        </option>
                      ))}
                      <option value="__NEW__">+ Enter New Course Manually...</option>
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={formData.customCourseName}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, customCourseName: e.target.value }))
                      }
                      placeholder="Type course name (e.g. B.Tech Computer Science)"
                      className="w-full p-2 text-xs rounded-xl border border-rose-300 bg-rose-50/20 font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Academic Year *
                </label>
                <input
                  type="text"
                  required
                  value={formData.academicYear}
                  onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                  placeholder="e.g. 2026-2027"
                  className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>
            </div>

            {/* Section 2: Primary Academic Fees */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                2. Primary Tuition & Admission Fees
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Tuition Fee (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formData.tuitionFee}
                    onChange={(e) => setFormData({ ...formData, tuitionFee: e.target.value })}
                    placeholder="e.g. 85000"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Admission Fee (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.admissionFee}
                    onChange={(e) => setFormData({ ...formData, admissionFee: e.target.value })}
                    placeholder="e.g. 15000"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    University / Affiliation (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.universityFee}
                    onChange={(e) => setFormData({ ...formData, universityFee: e.target.value })}
                    placeholder="e.g. 10000"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Ancillary & Registration Fees */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                3. Ancillary, Eligibility & Exam Fees
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Registration (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.registrationFee}
                    onChange={(e) => setFormData({ ...formData, registrationFee: e.target.value })}
                    placeholder="0"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Eligibility (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.eligibilityFee}
                    onChange={(e) => setFormData({ ...formData, eligibilityFee: e.target.value })}
                    placeholder="0"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Exam Fee (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.examFee}
                    onChange={(e) => setFormData({ ...formData, examFee: e.target.value })}
                    placeholder="0"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Other Fee (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={formData.otherFee}
                    onChange={(e) => setFormData({ ...formData, otherFee: e.target.value })}
                    placeholder="0"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
              </div>
            </div>

            {/* Total Fee Highlight Banner */}
            <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 flex justify-between items-center text-xs">
              <div>
                <span className="font-bold text-rose-800 block">Calculated Total Annual Fee:</span>
                <span className="text-[11px] text-rose-600">Sum of all tuition, admission, and ancillary components</span>
              </div>
              <span className="font-black text-rose-950 text-base font-mono">
                ₹{calculatedTotal.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Notes */}
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Fee Structure Notes & Terms
              </label>
              <textarea
                rows={2}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Include installment milestones, hostel inclusion/exclusion, refund policy..."
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                isLoading={isSaving}
                disabled={isSaving}
                className="bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
              >
                {isSaving ? 'Saving...' : editingId ? 'Update Fee Structure' : 'Create Fee Structure'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Fee Structure Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!structureToDelete}
        onClose={() => setStructureToDelete(null)}
        onConfirm={async () => {
          if (!structureToDelete) return;
          setIsDeleting(true);
          try {
            await educationApi.deleteFeeStructure(structureToDelete.id);
            toast.success('Fee structure removed successfully');
            setStructureToDelete(null);
            refetch();
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete fee structure');
          } finally {
            setIsDeleting(false);
          }
        }}
        title="Delete Fee Structure"
        message={
          structureToDelete ? (
            <span>
              Are you sure you want to delete the fee structure for{' '}
              <strong className="text-slate-900">&quot;{structureToDelete.name}&quot;</strong>?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                This will remove course fee schedules and installment structures for this configuration.
              </span>
            </span>
          ) : null
        }
        confirmText="Delete Structure"
        variant="danger"
        isLoading={isDeleting}
      />

      {/* Modal: Manage Partner Colleges & Default Fee Structures */}
      {isCollegeModalOpen && (
        <Modal
          isOpen={isCollegeModalOpen}
          onClose={() => {
            setIsCollegeModalOpen(false);
            setEditingCollegeId(null);
            setCollegeForm(DEFAULT_COLLEGE_FORM);
          }}
          title="Manage Partner Colleges & Fee Schedules"
          size="lg"
        >
          <div className="space-y-5 max-h-[82vh] overflow-y-auto px-1">
            <form onSubmit={handleSaveCollege} className="space-y-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  {editingCollegeId ? 'Edit Partner College' : 'Add New Partner College & Fee Structure'}
                </h3>
                {editingCollegeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCollegeId(null);
                      setCollegeForm(DEFAULT_COLLEGE_FORM);
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                  >
                    + Create New Instead
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    College / University Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={collegeForm.name}
                    onChange={(e) => setCollegeForm({ ...collegeForm, name: e.target.value })}
                    placeholder="e.g. Yenepoya University, Mangalore"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">City</label>
                  <input
                    type="text"
                    value={collegeForm.city}
                    onChange={(e) => setCollegeForm({ ...collegeForm, city: e.target.value })}
                    placeholder="e.g. Mangalore"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">State</label>
                  <input
                    type="text"
                    value={collegeForm.state}
                    onChange={(e) => setCollegeForm({ ...collegeForm, state: e.target.value })}
                    placeholder="e.g. Karnataka"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={collegeForm.contactPerson}
                    onChange={(e) => setCollegeForm({ ...collegeForm, contactPerson: e.target.value })}
                    placeholder="Admission Coordinator"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={collegeForm.contactPhone}
                    onChange={(e) => setCollegeForm({ ...collegeForm, contactPhone: e.target.value })}
                    placeholder="+91 9876543210"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={collegeForm.configureFee}
                    onChange={(e) => setCollegeForm({ ...collegeForm, configureFee: e.target.checked })}
                    className="w-4 h-4 accent-rose-600 rounded"
                  />
                  <span className="text-xs font-bold text-slate-800">
                    Store complete course fee structure with this college (auto-fetched when selecting college for students)
                  </span>
                </label>
              </div>

              {collegeForm.configureFee && (
                <div className="p-3 rounded-xl bg-white border border-indigo-100 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700">Course *</label>
                        <button
                          type="button"
                          onClick={() =>
                            setCollegeForm((prev) => ({
                              ...prev,
                              courseMode: prev.courseMode === 'SELECT' ? 'MANUAL' : 'SELECT',
                            }))
                          }
                          className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
                        >
                          {collegeForm.courseMode === 'SELECT' ? '+ Type Course' : '← Select Existing'}
                        </button>
                      </div>
                      {collegeForm.courseMode === 'SELECT' ? (
                        <select
                          value={collegeForm.courseId}
                          onChange={(e) => setCollegeForm({ ...collegeForm, courseId: e.target.value })}
                          className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
                        >
                          <option value="">Select Course...</option>
                          {courses.map((cr: any) => (
                            <option key={cr.id} value={cr.id}>
                              {cr.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={collegeForm.customCourseName}
                          onChange={(e) => setCollegeForm({ ...collegeForm, customCourseName: e.target.value })}
                          placeholder="e.g. B.Sc Nursing"
                          className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
                        />
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Academic Year *</label>
                      <input
                        type="text"
                        value={collegeForm.academicYear}
                        onChange={(e) => setCollegeForm({ ...collegeForm, academicYear: e.target.value })}
                        placeholder="e.g. 2026-2027"
                        className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { key: 'tuitionFee', label: 'Tuition Fee' },
                      { key: 'admissionFee', label: 'Admission Fee' },
                      { key: 'universityFee', label: 'University Fee' },
                      { key: 'eligibilityFee', label: 'Eligibility Fee' },
                      { key: 'registrationFee', label: 'Registration Fee' },
                      { key: 'examFee', label: 'Exam Fee' },
                      { key: 'otherFee', label: 'Other / Misc' },
                    ].map((f) => (
                      <div key={f.key}>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">{f.label} (₹)</label>
                        <input
                          type="number"
                          min="0"
                          value={(collegeForm as any)[f.key]}
                          onChange={(e) => setCollegeForm({ ...collegeForm, [f.key]: e.target.value })}
                          placeholder="0"
                          className="w-full p-1.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800"
                        />
                      </div>
                    ))}
                    <div className="flex flex-col justify-end p-2 rounded-lg bg-slate-900 text-white">
                      <span className="text-[10px] uppercase tracking-wider text-slate-400">Package Total</span>
                      <span className="text-sm font-black">₹{collegeFeeTotal.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2">
                <Button
                  type="submit"
                  size="sm"
                  isLoading={isSavingCollege}
                  disabled={isSavingCollege}
                  className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                >
                  {editingCollegeId ? 'Save College Changes' : 'Save Partner College'}
                </Button>
              </div>
            </form>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                Configured Partner Colleges ({colleges.length})
              </h4>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white overflow-hidden">
                {colleges.length === 0 ? (
                  <p className="text-xs text-slate-500 p-4 text-center">No partner colleges configured yet.</p>
                ) : (
                  colleges.map((col: any) => (
                    <div key={col.id} className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50/70">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{col.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {[col.city, col.state].filter(Boolean).join(', ') || 'Location not set'}
                          {col._count?.feeStructures ? ` • ${col._count.feeStructures} fee structure(s)` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEditCollege(col)}
                          className="px-2 py-1 text-[11px] font-semibold rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          Edit / Add Fee
                        </button>
                        <button
                          type="button"
                          onClick={() => setCollegeToDelete({ id: col.id, name: col.name })}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                          title="Delete College"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Confirm Delete College */}
      <ConfirmDialog
        isOpen={!!collegeToDelete}
        onClose={() => setCollegeToDelete(null)}
        onConfirm={async () => {
          if (!collegeToDelete) return;
          setIsDeletingCollege(true);
          try {
            await educationApi.deleteCollege(collegeToDelete.id);
            toast.success('Partner college deleted');
            setCollegeToDelete(null);
            queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
            queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
            refetch();
          } catch (err: any) {
            toast.error(err?.response?.data?.message || err?.message || 'Failed to delete college');
          } finally {
            setIsDeletingCollege(false);
          }
        }}
        title="Delete Partner College"
        message={
          collegeToDelete
            ? `Are you sure you want to delete "${collegeToDelete.name}"? Colleges with linked fee structures or admissions may need those removed first.`
            : null
        }
        confirmText="Delete College"
        variant="danger"
        isLoading={isDeletingCollege}
      />
    </div>
  );
}
