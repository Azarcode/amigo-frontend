'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { Building2, ChevronRight, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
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
  useColleges,
  useCourses,
  useFeeLedger,
} from '@/features/education/hooks/useEducation';
import { PaymentStatusBadge } from '@/features/students/components/PaymentStatusBadge';
import {
  PAYMENT_PARTY_LABELS,
  PAYMENT_PARTY_OPTIONS,
} from '@/features/students/utils/paymentDirection';
import { PaymentParty, PaymentStatus } from '@/features/students/types/student.types';
import { formatDate } from '@/lib/utils';
import { getErrorMessage } from '@/lib/api/errors';

export default function CollegeFeeStructuresPage() {
  const router = useRouter();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { isPrivileged } = useAuth();

  const { data: collegesData, isLoading } = useColleges({ limit: 200 });
  const colleges = useMemo(() => collegesData?.data || [], [collegesData?.data]);
  const { data: coursesData } = useCourses({ limit: 200 });
  const courses = useMemo(() => coursesData || [], [coursesData]);
  const { academicYears } = useAcademicYears();

  const [filterCollege, setFilterCollege] = useState('');
  const [filterStudent, setFilterStudent] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterAcademicYear, setFilterAcademicYear] = useState('');
  const [filterFrom, setFilterFrom] = useState<'' | PaymentParty>('');
  const [filterTo, setFilterTo] = useState<'' | PaymentParty>('');
  const [filterPaymentStatus, setFilterPaymentStatus] = useState<'' | PaymentStatus>('');

  const { data: ledgerData, isLoading: isLedgerLoading } = useFeeLedger({
    college: filterCollege || undefined,
    student: filterStudent.trim() || undefined,
    course: filterCourse || undefined,
    academicYear: filterAcademicYear || undefined,
    paymentFrom: filterFrom || undefined,
    paymentTo: filterTo || undefined,
    paymentStatus: filterPaymentStatus || undefined,
  });

  const hasActiveLedgerFilters = Boolean(
    filterCollege ||
      filterStudent.trim() ||
      filterCourse ||
      filterAcademicYear ||
      filterFrom ||
      filterTo ||
      filterPaymentStatus,
  );
  const hasDirectionFilter = Boolean(filterFrom || filterTo);

  const resetLedgerFilters = () => {
    setFilterCollege('');
    setFilterStudent('');
    setFilterCourse('');
    setFilterAcademicYear('');
    setFilterFrom('');
    setFilterTo('');
    setFilterPaymentStatus('');
  };

  const [isCollegeModalOpen, setIsCollegeModalOpen] = useState(false);
  const [editingCollege, setEditingCollege] = useState<any | null>(null);
  const [collegeName, setCollegeName] = useState('');
  const [collegeCity, setCollegeCity] = useState('');
  const [collegeState, setCollegeState] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [collegeEmail, setCollegeEmail] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [collegeToDelete, setCollegeToDelete] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
    const trimmedName = collegeName.trim();
    if (!trimmedName) {
      toast.error('College name is required');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: trimmedName,
        city: collegeCity.trim() || undefined,
        state: collegeState.trim() || undefined,
        contactPerson: contactPerson.trim() || undefined,
        contactNumber: contactNumber.trim() || undefined,
        email: collegeEmail.trim() || undefined,
      };

      if (editingCollege) {
        await educationApi.updateCollege(editingCollege.id, payload);
        toast.success(`College "${trimmedName}" updated`);
        queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
        queryClient.invalidateQueries({ queryKey: ['education', 'college', editingCollege.id] });
        queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
        queryClient.invalidateQueries({ queryKey: ['students'] });
      } else {
        await educationApi.createCollege(payload);
        toast.success(`College "${trimmedName}" added`);
        queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
      }

      setEditingCollege(null);
      setIsCollegeModalOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!collegeToDelete) return;
    setIsDeleting(true);
    try {
      await educationApi.deleteCollege(collegeToDelete.id);
      toast.success(`College "${collegeToDelete.name}" deleted`);
      setCollegeToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] });
      queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5 pb-10">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          College Fee Structure
        </h1>

        {isPrivileged && (
          <Button
            size="sm"
            onClick={openAddCollegeModal}
            className="h-9 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add College
          </Button>
        )}
      </div>

      <Card className="shadow-xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex min-h-[260px] items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : colleges.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <Building2 className="h-9 w-9 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600">No colleges added yet</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {colleges.map((college: any) => {
                const courseCount =
                  college._count?.feeStructures ?? college.feeStructures?.length ?? 0;

                return (
                  <div
                    key={college.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => router.push(`/fees/structures/${college.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        router.push(`/fees/structures/${college.id}`);
                      }
                    }}
                    className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                        <Building2 className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {college.name}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-2">
                          {college.city && <span>{college.city}</span>}
                          {college.city && <span>•</span>}
                          <span>
                            {courseCount} {courseCount === 1 ? 'Course' : 'Courses'}
                          </span>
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

      {/* Fee Records & Multi-Filter Section */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900">Student Fee Records</h2>
          {hasActiveLedgerFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetLedgerFilters}
              className="text-xs text-rose-600 hover:bg-rose-50 h-8 px-2.5 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5 mr-1" />
              Reset
            </Button>
          )}
        </div>

        <Card className="shadow-xs">
          <CardContent className="p-4 space-y-4">
            {/* Multi-Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  College
                </label>
                <select
                  aria-label="Filter by College"
                  value={filterCollege}
                  onChange={(e) => setFilterCollege(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="">All Colleges</option>
                  {colleges.map((c: any) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Student
                </label>
                <input
                  type="text"
                  aria-label="Filter by Student"
                  value={filterStudent}
                  onChange={(e) => setFilterStudent(e.target.value)}
                  placeholder="Name or ID..."
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Course
                </label>
                <select
                  aria-label="Filter by Course"
                  value={filterCourse}
                  onChange={(e) => setFilterCourse(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="">All Courses</option>
                  {courses.map((course: any) => (
                    <option key={course.id} value={course.name}>
                      {course.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Academic Year
                </label>
                <select
                  aria-label="Filter by Academic Year"
                  value={filterAcademicYear}
                  onChange={(e) => setFilterAcademicYear(e.target.value)}
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="">All Years</option>
                  {academicYears.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  From
                </label>
                <select
                  aria-label="Filter Payment From"
                  value={filterFrom}
                  onChange={(e) => setFilterFrom(e.target.value as '' | PaymentParty)}
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="">All</option>
                  <option value="STUDENT">Student</option>
                  <option value="COLLEGE">College</option>
                  {PAYMENT_PARTY_OPTIONS.filter(
                    (o) => o.value !== 'STUDENT' && o.value !== 'COLLEGE',
                  ).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  To
                </label>
                <select
                  aria-label="Filter Payment To"
                  value={filterTo}
                  onChange={(e) => setFilterTo(e.target.value as '' | PaymentParty)}
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="">All</option>
                  <option value="STUDENT">Student</option>
                  <option value="COLLEGE">College</option>
                  {PAYMENT_PARTY_OPTIONS.filter(
                    (o) => o.value !== 'STUDENT' && o.value !== 'COLLEGE',
                  ).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                  Payment Status
                </label>
                <select
                  aria-label="Filter by Payment Status"
                  value={filterPaymentStatus}
                  onChange={(e) =>
                    setFilterPaymentStatus(e.target.value as '' | PaymentStatus)
                  }
                  className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="PARTIALLY_PAID">Partially Paid</option>
                  <option value="PAID">Paid</option>
                </select>
              </div>
            </div>

            {/* Summary Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50 rounded-xl p-3 border border-slate-200/80">
              <div>
                <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                  Total Fee
                </span>
                <span className="text-sm font-bold font-mono text-slate-900">
                  ₹{Number(ledgerData?.summary?.totalFee || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase text-emerald-700 block">
                  Total Paid
                </span>
                <span className="text-sm font-bold font-mono text-emerald-700">
                  ₹{Number(ledgerData?.summary?.totalPaid || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase text-rose-600 block">
                  Balance Due
                </span>
                <span className="text-sm font-bold font-mono text-rose-700">
                  ₹{Number(ledgerData?.summary?.balanceDue || 0).toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-semibold uppercase text-indigo-700 block">
                  {hasDirectionFilter ? 'Filtered Flow Total' : 'Recorded Payments'}
                </span>
                <span className="text-sm font-bold font-mono text-indigo-700">
                  ₹
                  {Number(
                    ledgerData?.summary?.filteredPaymentAmount || 0,
                  ).toLocaleString('en-IN')}{' '}
                  <span className="text-[11px] font-sans font-medium text-slate-500">
                    ({ledgerData?.summary?.totalTransactions || 0} txns)
                  </span>
                </span>
              </div>
            </div>

            {/* Matching Records Table */}
            {isLedgerLoading ? (
              <div className="py-10 flex items-center justify-center">
                <LoadingSpinner />
              </div>
            ) : hasDirectionFilter ? (
              (ledgerData?.transactions || []).length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  No payment transactions match the selected filters.
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3">Date</th>
                        <th className="py-2.5 px-3">Student</th>
                        <th className="py-2.5 px-3">College / Course</th>
                        <th className="py-2.5 px-3">Year</th>
                        <th className="py-2.5 px-3">From → To</th>
                        <th className="py-2.5 px-3 text-right">Amount</th>
                        <th className="py-2.5 px-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(ledgerData?.transactions || []).map((tx: any) => (
                        <tr
                          key={tx.id}
                          onClick={() => router.push(`/students/${tx.studentRecordId}`)}
                          className="hover:bg-slate-50/80 cursor-pointer"
                        >
                          <td className="py-2.5 px-3 whitespace-nowrap text-slate-600">
                            {tx.paymentDate ? formatDate(tx.paymentDate) : '—'}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-900">
                              {tx.studentName}
                            </div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              {tx.studentId}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-700">
                            <div>{tx.collegePreferred || '—'}</div>
                            <div className="text-[11px] text-slate-500">
                              {tx.courseSelected || '—'}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                            {tx.academicYear || '—'}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap font-semibold text-slate-800">
                            {PAYMENT_PARTY_LABELS[tx.paymentFrom as PaymentParty] || tx.paymentFrom}{' '}
                            →{' '}
                            {PAYMENT_PARTY_LABELS[tx.paymentTo as PaymentParty] || tx.paymentTo}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-indigo-700 whitespace-nowrap">
                            ₹{Number(tx.amount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <PaymentStatusBadge status={tx.paymentStatus} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            ) : (ledgerData?.records || []).length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No student fee records match the selected filters.
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Student</th>
                      <th className="py-2.5 px-3">College</th>
                      <th className="py-2.5 px-3">Course</th>
                      <th className="py-2.5 px-3">Year</th>
                      <th className="py-2.5 px-3 text-right">Total Fee</th>
                      <th className="py-2.5 px-3 text-right">Total Paid</th>
                      <th className="py-2.5 px-3 text-right">Balance Due</th>
                      <th className="py-2.5 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(ledgerData?.records || []).map((rec: any) => (
                      <tr
                        key={rec.id}
                        onClick={() => router.push(`/students/${rec.id}`)}
                        className="hover:bg-slate-50/80 cursor-pointer"
                      >
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-900">{rec.name}</div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            {rec.studentId}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">
                          {rec.collegePreferred || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700">
                          {rec.courseSelected || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                          {rec.academicYear || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                          ₹{Number(rec.totalFee || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-emerald-700 whitespace-nowrap">
                          ₹{Number(rec.totalPaid || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono font-semibold text-rose-700 whitespace-nowrap">
                          ₹{Number(rec.balanceDue || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <PaymentStatusBadge status={rec.paymentStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Modal
        isOpen={isCollegeModalOpen}
        onClose={() => {
          setIsCollegeModalOpen(false);
          setEditingCollege(null);
        }}
        title={editingCollege ? 'Edit College' : 'Add College'}
        maxWidth="sm"
      >
        <form onSubmit={handleSaveCollege} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              College Name *
            </label>
            <input
              type="text"
              required
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              placeholder="Enter college name"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                City / Location
              </label>
              <input
                type="text"
                value={collegeCity}
                onChange={(e) => setCollegeCity(e.target.value)}
                placeholder="Optional"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                State
              </label>
              <input
                type="text"
                value={collegeState}
                onChange={(e) => setCollegeState(e.target.value)}
                placeholder="Optional"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Contact Person
              </label>
              <input
                type="text"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Optional"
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
                placeholder="Optional"
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Email
            </label>
            <input
              type="email"
              value={collegeEmail}
              onChange={(e) => setCollegeEmail(e.target.value)}
              placeholder="Optional"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsCollegeModalOpen(false);
                setEditingCollege(null);
              }}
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
              {editingCollege ? 'Save Changes' : 'Add College'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!collegeToDelete}
        onClose={() => setCollegeToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete College"
        message={
          collegeToDelete
            ? `Delete "${collegeToDelete.name}" and its fee structures?`
            : ''
        }
        confirmText="Delete"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
