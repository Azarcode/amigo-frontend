'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  useAcademicYears,
  useColleges,
  useCourses,
  useFeeTracking,
} from '@/features/education/hooks/useEducation';
import { PaymentStatusBadge } from '@/features/students/components/PaymentStatusBadge';
import { PaymentStatus } from '@/features/students/types/student.types';
import { useBranchAccess } from '@/lib/constants/branches';

export default function StudentFeeTrackingPage() {
  const { hasFeature } = useAuth();
  const { isSuperAdmin, accessibleBranches } = useBranchAccess();
  const { data: collegesData } = useColleges({ limit: 200 });
  const { data: coursesData } = useCourses({ limit: 200 });
  const { academicYears } = useAcademicYears();

  const colleges = useMemo(() => collegesData?.data || [], [collegesData?.data]);
  const courses = useMemo(() => coursesData || [], [coursesData]);

  const [branch, setBranch] = useState('');
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [academicYear, setAcademicYear] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<'' | PaymentStatus>('');

  const { data, isLoading } = useFeeTracking({
    branch: branch || undefined,
    college: college || undefined,
    course: course || undefined,
    academicYear: academicYear || undefined,
    student: studentSearch.trim() || undefined,
    paymentStatus: paymentStatus || undefined,
  });

  const records = useMemo(() => data?.records || [], [data?.records]);

  // All returned students are selected by default; track deselections cleanly
  const [deselectedIds, setDeselectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setDeselectedIds(new Set());
  }, [branch, college, course, academicYear, studentSearch, paymentStatus]);

  const selectedRecords = useMemo(
    () => records.filter((rec: any) => !deselectedIds.has(rec.id)),
    [records, deselectedIds],
  );

  const summary = useMemo(() => {
    let totalFees = 0;
    let totalPaid = 0;
    let totalPending = 0;
    let totalDiscountsApplied = 0;

    for (const rec of selectedRecords) {
      const grossFee = Math.max(0, Number(rec.grossTotalFee ?? rec.courseTotalFee ?? 0));
      const discount = Math.max(0, Number(rec.discountAmount || 0));
      const paid = Math.max(0, Number(rec.totalPaid || 0));
      const balanceDue = Math.max(0, grossFee - discount - paid);

      totalFees += grossFee;
      totalDiscountsApplied += discount;
      totalPaid += paid;
      totalPending += balanceDue;
    }

    return {
      totalStudents: selectedRecords.length,
      totalFees,
      totalPaid,
      totalPending,
      totalDiscountsApplied,
    };
  }, [selectedRecords]);

  const hasActiveFilters = Boolean(
    branch ||
      college ||
      course ||
      academicYear ||
      studentSearch.trim() ||
      paymentStatus,
  );

  const handleResetFilters = () => {
    setBranch('');
    setCollege('');
    setCourse('');
    setAcademicYear('');
    setStudentSearch('');
    setPaymentStatus('');
  };

  const toggleStudent = (id: string) => {
    setDeselectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllStudents = () => {
    setDeselectedIds(new Set());
  };

  const deselectAllStudents = () => {
    setDeselectedIds(new Set(records.map((r: any) => r.id)));
  };

  const allSelected = records.length > 0 && deselectedIds.size === 0;

  return (
    <div className="space-y-5 pb-10">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Student Fee Tracking
        </h1>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleResetFilters}
            className="text-xs text-rose-600 hover:bg-rose-50 h-8 px-2.5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1" />
            Reset Filters
          </Button>
        )}
      </div>

      {/* 1. Summary Boxes */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <Card className="shadow-2xs">
          <CardContent className="p-3.5">
            <span className="text-[11px] font-semibold uppercase text-slate-500 block">
              Total Students
            </span>
            <span className="text-xl font-bold text-slate-900 mt-1 block">
              {summary.totalStudents}
            </span>
          </CardContent>
        </Card>

        <Card className="shadow-2xs">
          <CardContent className="p-3.5">
            <span className="text-[11px] font-semibold uppercase text-slate-500 block">
              Total Fees
            </span>
            <span className="text-xl font-bold font-mono text-slate-900 mt-1 block">
              ₹{summary.totalFees.toLocaleString('en-IN')}
            </span>
          </CardContent>
        </Card>

        <Card className="shadow-2xs">
          <CardContent className="p-3.5">
            <span className="text-[11px] font-semibold uppercase text-emerald-700 block">
              Total Paid
            </span>
            <span className="text-xl font-bold font-mono text-emerald-700 mt-1 block">
              ₹{summary.totalPaid.toLocaleString('en-IN')}
            </span>
          </CardContent>
        </Card>

        <Card className="shadow-2xs">
          <CardContent className="p-3.5">
            <span className="text-[11px] font-semibold uppercase text-rose-600 block">
              Total Pending
            </span>
            <span className="text-xl font-bold font-mono text-rose-700 mt-1 block">
              ₹{summary.totalPending.toLocaleString('en-IN')}
            </span>
          </CardContent>
        </Card>

        <Card className="shadow-2xs">
          <CardContent className="p-3.5">
            <span className="text-[11px] font-semibold uppercase text-amber-700 block">
              Total Discounts Applied
            </span>
            <span className="text-xl font-bold font-mono text-amber-700 mt-1 block">
              ₹{summary.totalDiscountsApplied.toLocaleString('en-IN')}
            </span>
          </CardContent>
        </Card>
      </div>

      {/* 2. Filters */}
      <Card className="shadow-2xs">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Branch
              </label>
              <select
                aria-label="Filter by Branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                disabled={!isSuperAdmin && accessibleBranches.length <= 1}
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500 disabled:bg-slate-50"
              >
                {(isSuperAdmin || accessibleBranches.length > 1) && (
                  <option value="">All Branches</option>
                )}
                {accessibleBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                College
              </label>
              <select
                aria-label="Filter by College"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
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
                Course
              </label>
              <select
                aria-label="Filter by Course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="">All Courses</option>
                {courses.map((c: any) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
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
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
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
                Student
              </label>
              <input
                type="text"
                aria-label="Filter by Student"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Name or ID..."
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                Payment Status
              </label>
              <select
                aria-label="Filter by Payment Status"
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as '' | PaymentStatus)}
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="">All Statuses</option>
                <option value="PAID">Paid</option>
                <option value="PARTIALLY_PAID">Partially Paid</option>
                <option value="PENDING">Pending</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Fee Tracking Table with Inline Student Checklist */}
      <Card className="shadow-2xs overflow-hidden">
        {records.length > 0 && !isLoading && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/50">
            <span className="text-xs font-semibold text-slate-700">
              {selectedRecords.length} of {records.length} selected
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={selectAllStudents}
                disabled={allSelected}
                className="text-xs cursor-pointer"
              >
                Select All
              </Button>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={deselectAllStudents}
                disabled={selectedRecords.length === 0}
                className="text-xs cursor-pointer"
              >
                Deselect All
              </Button>
            </div>
          </div>
        )}

        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-12 flex justify-center">
              <LoadingSpinner />
            </div>
          ) : records.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No student fee records match the selected filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-3.5">
                      <label className="inline-flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          onChange={() =>
                            allSelected ? deselectAllStudents() : selectAllStudents()
                          }
                          aria-label="Select or deselect all students"
                          className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
                        />
                        <span>Student Name</span>
                      </label>
                    </th>
                    <th className="py-3 px-3.5">Branch</th>
                    <th className="py-3 px-3.5">College</th>
                    <th className="py-3 px-3.5">Course</th>
                    <th className="py-3 px-3.5 text-right">Total Fee</th>
                    <th className="py-3 px-3.5 text-right">Discount</th>
                    <th className="py-3 px-3.5 text-right">Total Paid</th>
                    <th className="py-3 px-3.5 text-right">Balance Due</th>
                    <th className="py-3 px-3.5 text-right">Payment Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((rec: any) => {
                    const checked = !deselectedIds.has(rec.id);
                    const grossFee = Math.max(
                      0,
                      Number(rec.grossTotalFee ?? rec.courseTotalFee ?? 0),
                    );
                    const discount = Math.max(0, Number(rec.discountAmount || 0));
                    const paid = Math.max(0, Number(rec.totalPaid || 0));
                    const balanceDue = Math.max(0, grossFee - discount - paid);

                    return (
                      <tr
                        key={rec.id}
                        className={
                          checked
                            ? 'hover:bg-slate-50/80'
                            : 'bg-slate-50/40 opacity-55 hover:opacity-80'
                        }
                      >
                        <td className="py-3 px-3.5 font-semibold text-slate-900">
                          <div className="inline-flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleStudent(rec.id)}
                              aria-label={`Select ${rec.name}`}
                              className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 cursor-pointer"
                            />
                            {hasFeature('students') ? (
                              <Link
                                href={`/students/${rec.id}`}
                                className="hover:text-rose-600 transition-colors"
                              >
                                {rec.name}
                              </Link>
                            ) : (
                              <span>{rec.name}</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3.5 text-slate-600 whitespace-nowrap">
                          {rec.branch || '—'}
                        </td>
                        <td className="py-3 px-3.5 text-slate-700">
                          {rec.collegePreferred || '—'}
                        </td>
                        <td className="py-3 px-3.5 text-slate-700">
                          {rec.courseSelected || '—'}
                        </td>
                        <td className="py-3 px-3.5 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                          ₹{grossFee.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-3.5 text-right font-mono font-semibold text-amber-700 whitespace-nowrap">
                          ₹{discount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-3.5 text-right font-mono font-semibold text-emerald-700 whitespace-nowrap">
                          ₹{paid.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-3.5 text-right font-mono font-bold text-rose-700 whitespace-nowrap">
                          ₹{balanceDue.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 px-3.5 text-right">
                          <PaymentStatusBadge status={rec.paymentStatus} />
                        </td>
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
  );
}
