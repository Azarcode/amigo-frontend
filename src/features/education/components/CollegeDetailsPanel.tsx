'use client';

import React, { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Building2,
  Edit2,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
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
import { CollegeFormModal } from '@/features/education/components/CollegeFormModal';
import {
  useAcademicYears,
  useCollege,
  useCourses,
} from '@/features/education/hooks/useEducation';
import {
  calculateStructureTotalFee,
  getStructureAgentCollectionAmount,
  normalizeAdditionalCosts,
} from '@/features/students/utils/feeStructure';
import { getErrorMessage } from '@/lib/api/errors';

const DURATION_OPTIONS = [
  { value: 1, label: '1 Year' },
  { value: 2, label: '2 Years' },
  { value: 3, label: '3 Years' },
  { value: 4, label: '4 Years' },
  { value: 5, label: '5 Years' },
  { value: 6, label: '6 Years' },
];

function getYearOrdinalLabel(index: number): string {
  const yearNum = index + 1;
  if (yearNum === 1) return '1st Year Fee';
  if (yearNum === 2) return '2nd Year Fee';
  if (yearNum === 3) return '3rd Year Fee';
  return `${yearNum}th Year Fee`;
}

export function formatCollegeLocation(college: any): string {
  const cityState = [college?.city, college?.state, college?.country].filter(Boolean).join(', ');
  if (college?.address && cityState) {
    return `${college.address}, ${cityState}`;
  }
  return college?.address || cityState || 'Location not specified';
}

export interface CollegeDetailsPanelProps {
  collegeId: string;
  onBack?: () => void;
  backLabel?: string;
  onDeleted?: () => void;
}

export function CollegeDetailsPanel({
  collegeId,
  onBack,
  backLabel = 'Back to All Colleges',
  onDeleted,
}: CollegeDetailsPanelProps) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { isPrivileged } = useAuth();

  const { data: college, isLoading, isError } = useCollege(collegeId);
  const { data: allCourses = [] } = useCourses();
  const { academicYears } = useAcademicYears();

  const [courseSearch, setCourseSearch] = useState('');
  const [isEditCollegeOpen, setIsEditCollegeOpen] = useState(false);
  const [isDeleteCollegeOpen, setIsDeleteCollegeOpen] = useState(false);
  const [isDeletingCollege, setIsDeletingCollege] = useState(false);

  // Add / Edit Course under Selected College Modal State
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [courseName, setCourseName] = useState('');
  const [courseStream, setCourseStream] = useState('');
  const [courseLevel, setCourseLevel] = useState('');
  const [durationYears, setDurationYears] = useState<number>(3);
  const [academicYear, setAcademicYear] = useState<string>('2026-2027');
  const [yearlyFees, setYearlyFees] = useState<string[]>(['', '', '']);
  const [additionalCosts, setAdditionalCosts] = useState<Array<{ title: string; price: string }>>(
    [],
  );
  const [agentCollectionAmount, setAgentCollectionAmount] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);

  const [structureToDelete, setStructureToDelete] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeletingStructure, setIsDeletingStructure] = useState(false);

  const feeStructures = useMemo(() => {
    const raw = college?.feeStructures || [];
    const term = courseSearch.trim().toLowerCase();
    if (!term) return raw;
    return raw.filter(
      (s: any) =>
        (s.course?.name || '').toLowerCase().includes(term) ||
        (s.course?.stream || '').toLowerCase().includes(term) ||
        (s.course?.level || '').toLowerCase().includes(term) ||
        (s.academicYear || '').toLowerCase().includes(term),
    );
  }, [college?.feeStructures, courseSearch]);

  const uniqueCourseSuggestions = useMemo(() => {
    const seen = new Set<string>();
    const names: string[] = [];
    for (const c of allCourses) {
      const name = c.name?.trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      names.push(name);
    }
    return names;
  }, [allCourses]);

  const yearlyTotal = useMemo(
    () =>
      yearlyFees
        .slice(0, durationYears)
        .reduce((sum, val) => sum + (Number(val) || 0), 0),
    [yearlyFees, durationYears],
  );

  const additionalCostsTotal = useMemo(
    () =>
      additionalCosts.reduce((sum, item) => sum + Math.max(0, Number(item.price) || 0), 0),
    [additionalCosts],
  );

  const totalFee = yearlyTotal + additionalCostsTotal;

  const handleOpenAddCourseModal = () => {
    setEditingId(null);
    setCourseName('');
    setCourseStream('');
    setCourseLevel('');
    setDurationYears(3);
    setAcademicYear(
      academicYears.includes('2026-2027') ? '2026-2027' : academicYears[0] || '2026-2027',
    );
    setYearlyFees(['', '', '']);
    setAdditionalCosts([]);
    setAgentCollectionAmount('');
    setIsCourseModalOpen(true);
  };

  const handleOpenEditCourseModal = (structure: any) => {
    const yearsCount = Math.min(
      6,
      Math.max(1, Number(structure.durationYears || structure.yearlyFees?.length || 1)),
    );
    const existingFees = Array.from({ length: yearsCount }, (_, idx) => {
      const amt = structure.yearlyFees?.[idx];
      return amt !== undefined && amt !== null ? String(amt) : '';
    });
    const existingAdditional = normalizeAdditionalCosts(structure.additionalCosts).map((item) => ({
      title: item.title,
      price: String(item.price),
    }));

    setEditingId(structure.id);
    setCourseName(structure.course?.name || '');
    setCourseStream(structure.course?.stream || '');
    setCourseLevel(structure.course?.level || '');
    setDurationYears(yearsCount);
    setAcademicYear(structure.academicYear || '2026-2027');
    setYearlyFees(existingFees);
    setAdditionalCosts(existingAdditional);
    setAgentCollectionAmount(
      structure.agentCollectionAmount !== undefined && structure.agentCollectionAmount !== null
        ? String(structure.agentCollectionAmount)
        : '',
    );
    setIsCourseModalOpen(true);
  };

  const handleDurationChange = (nextYears: number) => {
    setDurationYears(nextYears);
    setYearlyFees((prev) => Array.from({ length: nextYears }, (_, idx) => prev[idx] ?? ''));
  };

  const handleYearFeeChange = (index: number, value: string) => {
    setYearlyFees((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleAddAdditionalCost = () => {
    setAdditionalCosts((prev) => [...prev, { title: '', price: '' }]);
  };

  const handleAdditionalCostChange = (
    index: number,
    field: 'title' | 'price',
    value: string,
  ) => {
    setAdditionalCosts((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item)),
    );
  };

  const handleRemoveAdditionalCost = (index: number) => {
    setAdditionalCosts((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedCourse = courseName.trim();
    if (!trimmedCourse) {
      toast.error('Course name is required');
      return;
    }

    for (const item of additionalCosts) {
      if ((item.price.trim() !== '' || item.title.trim() !== '') && !item.title.trim()) {
        toast.error('Please enter a title for every additional cost entry');
        return;
      }
    }

    const numericFees = yearlyFees.slice(0, durationYears).map((v) => {
      const parsed = Number(v || 0);
      return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    });

    const sanitizedAdditionalCosts = additionalCosts
      .filter((item) => item.title.trim().length > 0)
      .map((item) => {
        const parsedPrice = Number(item.price || 0);
        return {
          title: item.title.trim(),
          price: Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0,
        };
      });

    const parsedAgentCollection = Number(agentCollectionAmount || 0);

    setIsSaving(true);
    try {
      const payload = {
        collegeId,
        courseName: trimmedCourse,
        stream: courseStream.trim() || undefined,
        level: courseLevel.trim() || undefined,
        durationYears,
        academicYear: academicYear || '2026-2027',
        yearlyFees: numericFees,
        additionalCosts: sanitizedAdditionalCosts,
        ...(editingId
          ? {
              agentCollectionAmount:
                Number.isFinite(parsedAgentCollection) && parsedAgentCollection >= 0
                  ? parsedAgentCollection
                  : 0,
            }
          : {}),
      };

      if (editingId) {
        await educationApi.updateFeeStructure(editingId, payload);
        toast.success('Course details updated');
      } else {
        await educationApi.createFeeStructure(payload);
        toast.success(`Course added under ${college?.name || 'college'}`);
      }

      setIsCourseModalOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['education', 'colleges', collegeId] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'courses'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'academic-years'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'agent-collections'] }),
        queryClient.invalidateQueries({ queryKey: ['students'] }),
      ]);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDeleteStructure = async () => {
    if (!structureToDelete) return;
    setIsDeletingStructure(true);
    try {
      await educationApi.deleteFeeStructure(structureToDelete.id);
      toast.success(`Removed "${structureToDelete.name}" from ${college?.name || 'college'}`);
      setStructureToDelete(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['education', 'colleges', collegeId] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'courses'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'agent-collections'] }),
      ]);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeletingStructure(false);
    }
  };

  const handleConfirmDeleteCollege = async () => {
    if (!college) return;
    setIsDeletingCollege(true);
    try {
      await educationApi.deleteCollege(college.id);
      toast.success(`Deleted college "${college.name}"`);
      setIsDeleteCollegeOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'courses'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] }),
      ]);
      onDeleted?.();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeletingCollege(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[260px] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (isError || !college) {
    return (
      <Card className="shadow-xs">
        <CardContent className="p-8 text-center space-y-3">
          <p className="text-sm text-rose-600 font-medium">College not found.</p>
          {onBack && (
            <Button variant="outline" size="sm" onClick={onBack}>
              <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
              {backLabel}
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  const locationDisplay = formatCollegeLocation(college);
  const allStructuresCount = (college.feeStructures || []).length;

  return (
    <div className="space-y-5">
      {onBack && (
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center text-xs font-semibold text-slate-600 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
            {backLabel}
          </button>
        </div>
      )}

      {/* College Details Section */}
      <Card className="shadow-xs border-slate-200/80">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
                <Building2 className="h-5 w-5" />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                    {college.name}
                  </h2>
                  {college.code && (
                    <Badge variant="default" size="sm">
                      {college.code}
                    </Badge>
                  )}
                  <Badge variant={college.status === 'INACTIVE' ? 'default' : 'success'} size="sm">
                    {college.status || 'ACTIVE'}
                  </Badge>
                </div>
                <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                  <span>{locationDisplay}</span>
                </p>
              </div>
            </div>

            {isPrivileged && (
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditCollegeOpen(true)}
                  className="h-8 text-xs font-semibold cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5 mr-1.5 text-indigo-600" />
                  Edit College
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDeleteCollegeOpen(true)}
                  className="h-8 text-xs font-semibold text-rose-600 border-rose-200 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                  Delete
                </Button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                  Contact Person
                </span>
                <span className="font-medium text-slate-800 truncate block">
                  {college.contactPerson || '—'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-600">
              <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                  Contact Number
                </span>
                <span className="font-medium text-slate-800 truncate block">
                  {college.contactNumber || '—'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-600">
              <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                  Email
                </span>
                <span className="font-medium text-slate-800 truncate block">
                  {college.email || '—'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-600">
              <Globe className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                  Website
                </span>
                <span className="font-medium text-slate-800 truncate block">
                  {college.website || '—'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Associated Courses Section */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Associated Courses ({allStructuresCount})
            </h3>
            <p className="text-xs text-slate-500">
              All courses and fee structures offered by {college.name}.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative w-64">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                placeholder="Search courses in this college..."
                className="flex h-9 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none"
              />
            </div>

            {isPrivileged && (
              <Button
                size="sm"
                onClick={handleOpenAddCourseModal}
                className="h-9 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Add Course
              </Button>
            )}
          </div>
        </div>

        <Card className="shadow-xs overflow-hidden">
          <CardContent className="p-0">
            {feeStructures.length === 0 ? (
              <div className="p-12 text-center text-slate-400 space-y-2">
                <GraduationCap className="h-9 w-9 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-600">
                  {courseSearch.trim()
                    ? 'No courses match your search in this college'
                    : `No courses added for ${college.name} yet`}
                </p>
                {isPrivileged && !courseSearch.trim() && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleOpenAddCourseModal}
                    className="mt-2 text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 mr-1.5" />
                    Add First Course
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Course</th>
                      <th className="py-3 px-4">Duration</th>
                      <th className="py-3 px-4">Academic Year</th>
                      <th className="py-3 px-4">Year-wise Fees</th>
                      <th className="py-3 px-4">Additional Costs</th>
                      <th className="py-3 px-4 text-right">Agent Collection</th>
                      <th className="py-3 px-4 text-right">Total Course Fee</th>
                      {isPrivileged && <th className="py-3 px-4 text-right">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {feeStructures.map((s: any) => {
                      const years: number[] = Array.isArray(s.yearlyFees) ? s.yearlyFees : [];
                      const extras = normalizeAdditionalCosts(s.additionalCosts);
                      const durationCount = s.durationYears || years.length || 1;
                      const computedTotal = calculateStructureTotalFee(s);
                      const agentEntitlement = getStructureAgentCollectionAmount(s);

                      return (
                        <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-slate-900">
                              {s.course?.name || 'Course'}
                            </div>
                            {(s.course?.stream || s.course?.level) && (
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                {[s.course?.stream, s.course?.level].filter(Boolean).join(' • ')}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                            {durationCount} {durationCount === 1 ? 'Year' : 'Years'}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                            {s.academicYear}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex flex-wrap gap-1.5">
                              {years.map((amt, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px]"
                                >
                                  <span>{getYearOrdinalLabel(idx)}:</span>
                                  <strong className="font-mono text-slate-900">
                                    ₹{Number(amt || 0).toLocaleString('en-IN')}
                                  </strong>
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            {extras.length === 0 ? (
                              <span className="text-slate-400">—</span>
                            ) : (
                              <div className="flex flex-wrap gap-1.5">
                                {extras.map((item, idx) => (
                                  <span
                                    key={idx}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200/70 text-amber-900 text-[11px]"
                                  >
                                    <span>{item.title}:</span>
                                    <strong className="font-mono">
                                      ₹{item.price.toLocaleString('en-IN')}
                                    </strong>
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono font-semibold text-amber-700 whitespace-nowrap">
                            ₹{agentEntitlement.toLocaleString('en-IN')}
                          </td>
                          <td className="py-3.5 px-4 text-right font-bold font-mono text-sm text-slate-900 whitespace-nowrap">
                            ₹{computedTotal.toLocaleString('en-IN')}
                          </td>
                          {isPrivileged && (
                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleOpenEditCourseModal(s)}
                                  className="h-7 px-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50"
                                  title="Edit Course"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() =>
                                    setStructureToDelete({
                                      id: s.id,
                                      name: s.course?.name || 'Course',
                                    })
                                  }
                                  className="h-7 px-2 text-rose-600 hover:bg-rose-50"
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

      {/* Add / Edit Course Modal (automatically linked to selected college) */}
      <Modal
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        title={editingId ? `Edit Course — ${college.name}` : `Add Course to ${college.name}`}
        maxWidth="md"
      >
        <form onSubmit={handleSaveCourse} className="space-y-4">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <Building2 className="h-4 w-4 text-rose-600 shrink-0" />
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 block">
                Selected College
              </span>
              <span className="font-semibold text-slate-800 truncate block">
                {college.name}
                {[college.city, college.state].filter(Boolean).length > 0 && (
                  <span className="text-slate-500 font-normal">
                    {' '}
                    ({[college.city, college.state].filter(Boolean).join(', ')})
                  </span>
                )}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Course Name *
              </label>
              <input
                type="text"
                required
                list="college-existing-courses-datalist"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="e.g. BSc Computer Science, BSc Nursing, B.Com"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
              <datalist id="college-existing-courses-datalist">
                {uniqueCourseSuggestions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Stream</label>
              <input
                type="text"
                value={courseStream}
                onChange={(e) => setCourseStream(e.target.value)}
                placeholder="e.g. Computer Science, Nursing"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Level</label>
              <input
                type="text"
                value={courseLevel}
                onChange={(e) => setCourseLevel(e.target.value)}
                placeholder="e.g. UG, PG, Diploma"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Course Duration *
              </label>
              <select
                value={durationYears}
                onChange={(e) => handleDurationChange(Number(e.target.value))}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              >
                {DURATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Academic Year
              </label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              >
                {academicYears.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {Array.from({ length: durationYears }, (_, idx) => (
              <div key={idx}>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  {getYearOrdinalLabel(idx)} (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={yearlyFees[idx] ?? ''}
                  onChange={(e) => handleYearFeeChange(idx, e.target.value)}
                  placeholder="0"
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                />
              </div>
            ))}
          </div>

          {editingId && (
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Agent Collection Amount (₹)
              </label>
              <input
                type="number"
                min={0}
                step="any"
                value={agentCollectionAmount}
                onChange={(e) => setAgentCollectionAmount(e.target.value)}
                placeholder="Amount agent is entitled to collect (0 if none)"
                className="w-full p-2.5 text-xs rounded-xl border border-amber-200 bg-amber-50/40 font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>
          )}

          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Additional Costs</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddAdditionalCost}
                className="h-7 px-2.5 text-[11px] font-semibold cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add Additional Cost
              </Button>
            </div>

            {additionalCosts.length > 0 && (
              <div className="space-y-2">
                {additionalCosts.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-6">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) => handleAdditionalCostChange(idx, 'title', e.target.value)}
                        placeholder="Title (e.g. Registration Fee)"
                        aria-label={`Additional Cost Title ${idx + 1}`}
                        className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                      />
                    </div>
                    <div className="col-span-5">
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={item.price}
                        onChange={(e) => handleAdditionalCostChange(idx, 'price', e.target.value)}
                        placeholder="Amount (₹)"
                        aria-label={`Additional Cost Price ${idx + 1}`}
                        className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                      />
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveAdditionalCost(idx)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Remove additional cost"
                        aria-label={`Remove additional cost ${idx + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-[11px] text-slate-600">
              <span>Year-wise Fees Subtotal</span>
              <span className="font-mono">₹{yearlyTotal.toLocaleString('en-IN')}</span>
            </div>
            {additionalCosts.length > 0 && (
              <div className="flex items-center justify-between text-[11px] text-slate-600">
                <span>Additional Costs Subtotal</span>
                <span className="font-mono">₹{additionalCostsTotal.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/80">
              <span className="text-xs font-semibold text-slate-700">Total Course Fee</span>
              <span className="text-base font-bold font-mono text-slate-900">
                ₹{totalFee.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCourseModalOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isSaving}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {editingId ? 'Save Changes' : 'Save Course'}
            </Button>
          </div>
        </form>
      </Modal>

      <CollegeFormModal
        isOpen={isEditCollegeOpen}
        onClose={() => setIsEditCollegeOpen(false)}
        editingCollege={college}
      />

      <ConfirmDialog
        isOpen={!!structureToDelete}
        onClose={() => setStructureToDelete(null)}
        onConfirm={handleConfirmDeleteStructure}
        title="Remove Course"
        message={
          structureToDelete
            ? `Remove "${structureToDelete.name}" from "${college.name}"?`
            : ''
        }
        confirmText="Delete"
        variant="danger"
        isLoading={isDeletingStructure}
      />

      <ConfirmDialog
        isOpen={isDeleteCollegeOpen}
        onClose={() => setIsDeleteCollegeOpen(false)}
        onConfirm={handleConfirmDeleteCollege}
        title="Delete College"
        message={`Delete college "${college.name}" and all of its associated courses?`}
        confirmText="Delete"
        variant="danger"
        isLoading={isDeletingCollege}
      />
    </div>
  );
}
