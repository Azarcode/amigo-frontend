'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Edit2, GraduationCap, Plus, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { educationApi } from '@/features/education/api/education.api';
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
];

function getYearOrdinalLabel(index: number): string {
  const yearNum = index + 1;
  if (yearNum === 1) return '1st Year Fee';
  if (yearNum === 2) return '2nd Year Fee';
  if (yearNum === 3) return '3rd Year Fee';
  return `${yearNum}th Year Fee`;
}

export default function CollegeCoursesDetailPage() {
  const params = useParams<{ collegeId: string }>();
  const collegeId = params.collegeId;
  const toast = useToast();
  const queryClient = useQueryClient();
  const { isPrivileged } = useAuth();

  const { data: college, isLoading, isError } = useCollege(collegeId);
  const { data: allCourses = [] } = useCourses();
  const { academicYears } = useAcademicYears();

  const [courseSearch, setCourseSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [courseName, setCourseName] = useState('');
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
  const [isDeleting, setIsDeleting] = useState(false);

  const feeStructures = useMemo(() => {
    const raw = college?.feeStructures || [];
    const term = courseSearch.trim().toLowerCase();
    if (!term) return raw;
    return raw.filter((s: any) =>
      (s.course?.name || '').toLowerCase().includes(term) ||
      (s.academicYear || '').toLowerCase().includes(term),
    );
  }, [college?.feeStructures, courseSearch]);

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

  const handleOpenAddModal = () => {
    setEditingId(null);
    setCourseName('');
    setDurationYears(3);
    setAcademicYear(
      academicYears.includes('2026-2027') ? '2026-2027' : academicYears[0] || '2026-2027',
    );
    setYearlyFees(['', '', '']);
    setAdditionalCosts([]);
    setAgentCollectionAmount('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (structure: any) => {
    const yearsCount = Math.min(
      5,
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
    setDurationYears(yearsCount);
    setAcademicYear(structure.academicYear || '2026-2027');
    setYearlyFees(existingFees);
    setAdditionalCosts(existingAdditional);
    setAgentCollectionAmount(
      structure.agentCollectionAmount !== undefined && structure.agentCollectionAmount !== null
        ? String(structure.agentCollectionAmount)
        : '',
    );
    setIsModalOpen(true);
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

  const handleSave = async (e: React.FormEvent) => {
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
        durationYears,
        academicYear: academicYear || '2026-2027',
        yearlyFees: numericFees,
        additionalCosts: sanitizedAdditionalCosts,
        agentCollectionAmount:
          Number.isFinite(parsedAgentCollection) && parsedAgentCollection >= 0
            ? parsedAgentCollection
            : 0,
      };

      if (editingId) {
        await educationApi.updateFeeStructure(editingId, payload);
        toast.success('Course fee structure updated');
      } else {
        await educationApi.createFeeStructure(payload);
        toast.success('Course added to college');
      }

      setIsModalOpen(false);
      queryClient.invalidateQueries({ queryKey: ['education', 'colleges', collegeId] });
      queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'courses'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'academic-years'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'agent-collections'] });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!structureToDelete) return;
    setIsDeleting(true);
    try {
      await educationApi.deleteFeeStructure(structureToDelete.id);
      toast.success(`Removed "${structureToDelete.name}"`);
      setStructureToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['education', 'colleges', collegeId] });
      queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'agent-collections'] });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (isError || !college) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-sm text-rose-600 font-medium">College not found.</p>
        <Link href="/colleges" className="text-xs font-semibold text-slate-700 underline">
          Back to College &amp; Course Management
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto pb-10">
      <div className="flex items-center gap-2">
        <Link
          href="/colleges"
          className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back to College &amp; Course Management
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {college.name}
          </h1>
          {(college.city || college.state) && (
            <p className="text-xs text-slate-500 mt-0.5">
              {[college.city, college.state].filter(Boolean).join(', ')}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 flex-wrap">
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
              onClick={handleOpenAddModal}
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
            <div className="p-12 text-center text-slate-400">
              <GraduationCap className="h-9 w-9 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600">No courses added yet</p>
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
                        <td className="py-3.5 px-4 font-semibold text-slate-900">
                          {s.course?.name || 'Course'}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">
                          {durationCount} {durationCount === 1 ? 'Year' : 'Years'}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">{s.academicYear}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-2">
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
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-amber-700">
                          ₹{agentEntitlement.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 text-right font-bold font-mono text-sm text-slate-900">
                          ₹{computedTotal.toLocaleString('en-IN')}
                        </td>
                        {isPrivileged && (
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => handleOpenEditModal(s)}
                                className="h-7 px-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50"
                                title="Edit"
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Course Fee Structure' : `Add Course to ${college.name}`}
        maxWidth="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Course Name *
              </label>
              <input
                type="text"
                required
                list="existing-courses-datalist"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="Select existing or enter course name (e.g. B.Com, BCA)"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
              <datalist id="existing-courses-datalist">
                {allCourses.map((c: any) => (
                  <option key={c.id} value={c.name} />
                ))}
              </datalist>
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

          {/* Agent Collection Entitlement */}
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

          {/* Additional Costs Section */}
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
              onClick={() => setIsModalOpen(false)}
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

      <ConfirmDialog
        isOpen={!!structureToDelete}
        onClose={() => setStructureToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Course Fee Structure"
        message={
          structureToDelete
            ? `Delete fee structure for "${structureToDelete.name}"?`
            : ''
        }
        confirmText="Delete"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
