'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  FileSpreadsheet,
  GraduationCap,
  Lock,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { Pagination } from '@/components/common/Pagination';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { StudentCandidateSelect } from '@/components/common/StudentCandidateSelect';
import {
  useCollegeFees,
  useColleges,
  useDeleteCollegePayment,
  useFeeStructures,
  useRecordCollegePayment,
} from '@/features/education/hooks/useEducation';
import { educationApi } from '@/features/education/api/education.api';
import { formatDate } from '@/lib/utils';
import { useBranchAccess } from '@/lib/constants/branches';
import { PaymentProofUpload } from '@/features/students/components/PaymentProofUpload';
import { PaymentProofViewerModal } from '@/features/students/components/PaymentProofViewerModal';

export default function CollegeFeeManagementPage() {
  const { user, isSuperAdmin, canAccessCollegeFees } = useAuth();
  const { isSuperAdmin: isBranchSuperAdmin, accessibleBranches } = useBranchAccess();
  const toast = useToast();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');

  // Payment recording modal
  const [activeFee, setActiveFee] = useState<any>(null);
  const [feeType, setFeeType] = useState('TUITION');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentReceiptUrl, setPaymentReceiptUrl] = useState('');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [proofKeyToView, setProofKeyToView] = useState<string | null>(null);

  // Statement modal
  const [statementFee, setStatementFee] = useState<any>(null);

  // Setup fee modal
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [setupStudentId, setSetupStudentId] = useState('');
  const [setupStudentRecord, setSetupStudentRecord] = useState<any>(null);
  const [setupStudentError, setSetupStudentError] = useState('');
  const [setupCollegeId, setSetupCollegeId] = useState('');
  const [setupCourseName, setSetupCourseName] = useState('');
  const [setupAcademicYear, setSetupAcademicYear] = useState('2026-2027');
  const [setupTuitionFee, setSetupTuitionFee] = useState('');
  const [setupAdmissionFee, setSetupAdmissionFee] = useState('');
  const [setupUniversityFee, setSetupUniversityFee] = useState('');
  const [setupEligibilityFee, setSetupEligibilityFee] = useState('');
  const [setupRegistrationFee, setSetupRegistrationFee] = useState('');
  const [setupExamFee, setSetupExamFee] = useState('');
  const [setupOtherFee, setSetupOtherFee] = useState('');
  const [setupDueDate, setSetupDueDate] = useState('');
  const [setupRemarks, setSetupRemarks] = useState('');
  const [matchedFeeStructure, setMatchedFeeStructure] = useState<any>(null);
  const [isAdjustMode, setIsAdjustMode] = useState(false);
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [isSavingSetup, setIsSavingSetup] = useState(false);

  const { data: collegesData } = useColleges({ limit: 100 });
  const colleges = React.useMemo(() => collegesData?.data || [], [collegesData?.data]);

  const { data: collegeFeeStructures = [], isLoading: isLoadingStructures } = useFeeStructures(
    setupCollegeId ? { collegeId: setupCollegeId } : undefined,
  );

  const { data, isLoading, refetch, isRefetching } = useCollegeFees({
    page,
    limit: 10,
    search: search || undefined,
    status: statusFilter || undefined,
    branch: branchFilter || undefined,
  });

  const recordPaymentMutation = useRecordCollegePayment();
  const deleteCollegePaymentMutation = useDeleteCollegePayment();
  const [paymentToDelete, setPaymentToDelete] = useState<any>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const handleConfirmDeletePayment = async () => {
    if (!paymentToDelete) return;
    if (!deleteReason.trim()) {
      setDeleteError('Reason is required for financial audit tracking');
      return;
    }

    try {
      await deleteCollegePaymentMutation.mutateAsync({
        paymentId: paymentToDelete.id,
        reason: deleteReason.trim(),
      });
      toast.success(`College remittance of ₹${paymentToDelete.amount?.toLocaleString()} successfully deleted`);
      if (statementFee) {
        setStatementFee((prev: any) => {
          if (!prev) return null;
          const updatedPayments = (prev.payments || []).filter((p: any) => p.id !== paymentToDelete.id);
          const newPaid = updatedPayments.reduce((sum: number, p: any) => sum + (p.amount || 0), 0);
          const newPending = Math.max(0, (prev.totalFee || 0) - newPaid);
          return {
            ...prev,
            paidAmount: newPaid,
            pendingAmount: newPending,
            payments: updatedPayments,
          };
        });
      }
      setPaymentToDelete(null);
      setDeleteReason('');
      setDeleteError('');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete payment');
    }
  };

  const applyFeeStructureToForm = React.useCallback((structure: any) => {
    if (!structure) {
      setMatchedFeeStructure(null);
      setIsAdjustMode(true);
      return;
    }
    setMatchedFeeStructure(structure);
    setIsAdjustMode(false);
    setAdjustmentReason('');
    setSetupTuitionFee(String(structure.tuitionFee || 0));
    setSetupAdmissionFee(String(structure.admissionFee || 0));
    setSetupUniversityFee(String(structure.universityFee || 0));
    setSetupEligibilityFee(String(structure.eligibilityFee || 0));
    setSetupRegistrationFee(String(structure.registrationFee || 0));
    setSetupExamFee(String(structure.examFee || 0));
    setSetupOtherFee(String(structure.otherFee || 0));
    if (structure.course?.name) {
      setSetupCourseName((prev) => prev || structure.course.name);
    }
    if (structure.academicYear) {
      setSetupAcademicYear(structure.academicYear);
    }
    if (structure.notes) {
      setSetupRemarks((prev) => prev || structure.notes);
    }
  }, []);

  React.useEffect(() => {
    if (!isSetupOpen || !setupCollegeId) {
      if (!setupCollegeId) {
        setMatchedFeeStructure(null);
      }
      return;
    }
    const list = Array.isArray(collegeFeeStructures) ? collegeFeeStructures : [];
    const collegeObj = colleges.find((c: any) => c.id === setupCollegeId);
    const availableStructures = list.length > 0 ? list : (collegeObj?.feeStructures || []);

    if (availableStructures.length === 0) {
      setMatchedFeeStructure(null);
      setIsAdjustMode(true);
      return;
    }

    const courseLower = setupCourseName.trim().toLowerCase();
    const yearLower = setupAcademicYear.trim().toLowerCase();

    const exactMatch =
      availableStructures.find(
        (fs: any) =>
          (!courseLower || fs.course?.name?.toLowerCase() === courseLower) &&
          (!yearLower || fs.academicYear?.toLowerCase() === yearLower),
      ) ||
      availableStructures.find(
        (fs: any) => courseLower && fs.course?.name?.toLowerCase().includes(courseLower),
      ) ||
      availableStructures[0];

    applyFeeStructureToForm(exactMatch);
  }, [
    isSetupOpen,
    setupCollegeId,
    collegeFeeStructures,
    colleges,
    setupCourseName,
    setupAcademicYear,
    applyFeeStructureToForm,
  ]);

  // Guard access
  if (!canAccessCollegeFees && !isSuperAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[450px] p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 mb-4 border border-indigo-200">
          <Lock className="h-8 w-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
        <p className="text-sm text-slate-500 max-w-md mt-1 mb-6">
          You do not have authorization to access the College & University Fee Management module.
          Permissions are governed by the Super Administrator.
        </p>
        <Link href="/">
          <Button variant="outline" size="sm">
            Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  const feesList = data?.data || [];
  const totals = data?.totals || { totalPayableToColleges: 0, totalCollectedForColleges: 0, totalPendingCollegeFees: 0 };
  const meta = data?.meta || { total: 0, page: 1, limit: 10, totalPages: 1 };

  const handleOpenPayment = (fee: any) => {
    setActiveFee(fee);
    setFeeType('TUITION');
    setPaymentAmount(fee.pendingAmount > 0 ? String(fee.pendingAmount) : '');
    setPaymentMethod('BANK_TRANSFER');
    setPaymentReference('');
    setPaymentReceiptUrl('');
    setPaymentNotes('');
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeFee || !paymentAmount) return;

    try {
      await recordPaymentMutation.mutateAsync({
        studentId: activeFee.studentId,
        data: {
          feeType,
          amount: Number(paymentAmount),
          paymentMethod,
          paymentReference: paymentReference || undefined,
          receiptUrl: paymentReceiptUrl || undefined,
          notes: paymentNotes || undefined,
        },
      });
      toast.success('College fee payment recorded successfully');
      setActiveFee(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to record payment');
    }
  };

  const handleOpenSetup = () => {
    setSetupStudentId('');
    setSetupStudentRecord(null);
    setSetupStudentError('');
    setSetupCollegeId('');
    setSetupCourseName('');
    setSetupAcademicYear('2026-2027');
    setSetupTuitionFee('');
    setSetupAdmissionFee('');
    setSetupUniversityFee('');
    setSetupEligibilityFee('');
    setSetupRegistrationFee('');
    setSetupExamFee('');
    setSetupOtherFee('');
    setSetupDueDate('');
    setSetupRemarks('');
    setMatchedFeeStructure(null);
    setIsAdjustMode(false);
    setAdjustmentReason('');
    setIsSetupOpen(true);
  };

  const setupCalculatedTotal =
    Number(setupTuitionFee || 0) +
    Number(setupAdmissionFee || 0) +
    Number(setupUniversityFee || 0) +
    Number(setupEligibilityFee || 0) +
    Number(setupRegistrationFee || 0) +
    Number(setupExamFee || 0) +
    Number(setupOtherFee || 0);

  const isAdjustedFromStandard =
    matchedFeeStructure &&
    Math.abs((matchedFeeStructure.totalFee || 0) - setupCalculatedTotal) > 0.01;

  const handleSaveSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setupStudentId) {
      setSetupStudentError('Please select a student');
      return;
    }
    if (!setupCollegeId) {
      toast.error('Please select a partnered college');
      return;
    }
    if (setupCalculatedTotal <= 0) {
      toast.error('Please configure valid fee amounts (total must be greater than ₹0)');
      return;
    }
    if (isAdjustedFromStandard && !adjustmentReason.trim()) {
      toast.error('Please provide an adjustment reason when overriding the college fee structure');
      return;
    }

    setIsSavingSetup(true);
    try {
      await educationApi.setCollegeFeeStructure(setupStudentId, {
        collegeId: setupCollegeId,
        courseName: setupCourseName.trim() || undefined,
        academicYear: setupAcademicYear.trim() || undefined,
        tuitionFee: Number(setupTuitionFee || 0),
        admissionFee: Number(setupAdmissionFee || 0),
        universityFee: Number(setupUniversityFee || 0),
        eligibilityFee: Number(setupEligibilityFee || 0),
        registrationFee: Number(setupRegistrationFee || 0),
        examFee: Number(setupExamFee || 0),
        otherFee: Number(setupOtherFee || 0),
        dueDate: setupDueDate || undefined,
        remarks: setupRemarks.trim() || undefined,
        adjustmentReason: isAdjustedFromStandard ? adjustmentReason.trim() : undefined,
      });
      toast.success('College fee structure applied to student successfully');
      setIsSetupOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to save college fee structure');
    } finally {
      setIsSavingSetup(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              College & University Fee Management
            </h1>
            <Badge variant="info">Institution Accounts</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Student-wise tracking of tuition fees, college admission fees, university exam dues, and college payments.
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

          <Button
            size="sm"
            onClick={handleOpenSetup}
            className="h-9 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Set College Fee
          </Button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="shadow-xs border-slate-200">
          <CardContent className="p-4 sm:p-5">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Total Payable to Colleges
            </span>
            <span className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5 block">
              ₹{Number(totals.totalPayableToColleges || 0).toLocaleString()}
            </span>
            <span className="text-xs text-slate-400 mt-1 block">Institutional fee liabilities</span>
          </CardContent>
        </Card>

        <Card className="shadow-xs border-indigo-200 bg-indigo-50/20">
          <CardContent className="p-4 sm:p-5">
            <span className="text-xs font-semibold text-indigo-700 uppercase tracking-wider block">
              Total Collected / Remitted
            </span>
            <span className="text-2xl sm:text-3xl font-black text-indigo-700 mt-1.5 block">
              ₹{Number(totals.totalCollectedForColleges || 0).toLocaleString()}
            </span>
            <span className="text-xs text-indigo-600/80 mt-1 block">Paid toward colleges</span>
          </CardContent>
        </Card>

        <Card className="shadow-xs border-amber-200 bg-amber-50/20">
          <CardContent className="p-4 sm:p-5">
            <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider block">
              Pending College Dues
            </span>
            <span className="text-2xl sm:text-3xl font-black text-amber-700 mt-1.5 block">
              ₹{Number(totals.totalPendingCollegeFees || 0).toLocaleString()}
            </span>
            <span className="text-xs text-amber-600/80 mt-1 block">Unpaid installments</span>
          </CardContent>
        </Card>
      </div>

      {/* Filter Toolbar */}
      <Card className="no-print shadow-2xs">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search student name, phone, or college..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              {(isBranchSuperAdmin || accessibleBranches.length > 1) && (
                <select
                  value={branchFilter}
                  onChange={(e) => {
                    setBranchFilter(e.target.value);
                    setPage(1);
                  }}
                  className="py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none"
                >
                  <option value="">All Branches</option>
                  {accessibleBranches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700 focus:outline-none"
              >
                <option value="">All Payment Statuses</option>
                <option value="PAID">Fully Paid</option>
                <option value="PARTIALLY_PAID">Partially Paid</option>
                <option value="PENDING">Pending Payment</option>
              </select>

              {(search || statusFilter || branchFilter) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('');
                    setBranchFilter('');
                    setPage(1);
                  }}
                  className="text-xs text-indigo-600 font-medium"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* College Fee Table */}
      <Card className="shadow-xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : feesList.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <Building2 className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600">No college fee records found</p>
              <p className="text-xs text-slate-400 mt-1">Setup college fee schedules to track university remittances.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 w-12 text-center">#</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4">College & Course</th>
                    <th className="py-3 px-4">Tuition Fee</th>
                    <th className="py-3 px-4">Total College Fee</th>
                    <th className="py-3 px-4 text-indigo-700">Remitted</th>
                    <th className="py-3 px-4 text-amber-700">Due Balance</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right no-print">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {feesList.map((f: any, idx: number) => {
                    const serial = (page - 1) * 10 + idx + 1;
                    const isPaid = f.paymentStatus === 'PAID';

                    return (
                      <tr key={f.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 text-center font-bold text-slate-400">
                          {serial}
                        </td>
                        <td className="py-3.5 px-4">
                          <Link href={`/students/${f.studentId}`} className="font-bold text-slate-900 hover:text-indigo-600">
                            {f.student?.name || '—'}
                          </Link>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {f.student?.phone}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-800 block">
                            {f.college?.name || f.student?.collegePreferred || 'Direct Admission'}
                          </span>
                          <span className="text-[11px] text-slate-500 mt-0.5 block">
                            {f.courseName || f.student?.courseSelected || '—'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-700">
                          ₹{Number(f.tuitionFee || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          ₹{Number(f.totalFee || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-indigo-700">
                          ₹{Number(f.paidAmount || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-amber-700">
                          ₹{Number(f.pendingAmount || 0).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              isPaid
                                ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                : f.paidAmount > 0
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {f.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right no-print">
                          <div className="flex items-center justify-end gap-1.5">
                            {f.pendingAmount > 0 && (
                              <Button
                                size="sm"
                                onClick={() => handleOpenPayment(f)}
                                className="h-8 px-2.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                              >
                                Record Payment
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setStatementFee(f)}
                              className="h-8 px-2 text-xs text-slate-700 hover:bg-slate-100"
                              title="View College Fee Statement"
                            >
                              <Receipt className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {meta.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 no-print">
              <Pagination
                page={meta.page}
                limit={meta.limit}
                total={meta.total}
                totalPages={meta.totalPages}
                onPageChange={(p) => setPage(p)}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Record College Fee Payment Modal */}
      {activeFee && (
        <Modal
          isOpen={!!activeFee}
          onClose={() => setActiveFee(null)}
          title={`Remit College Fee: ${activeFee.student?.name}`}
        >
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl flex justify-between items-center text-xs">
              <span className="font-semibold text-indigo-800">Remaining Balance Due:</span>
              <span className="font-bold text-indigo-900 text-sm">₹{activeFee.pendingAmount?.toLocaleString()}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Fee Type *
                </label>
                <select
                  value={feeType}
                  onChange={(e) => setFeeType(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800"
                >
                  <option value="TUITION">Tuition Fee</option>
                  <option value="ADMISSION">Admission Fee</option>
                  <option value="UNIVERSITY">University Exam / Reg Fee</option>
                  <option value="ELIGIBILITY">Eligibility Fee</option>
                  <option value="OTHER">Other College Fee</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Amount Remitted (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={activeFee.pendingAmount}
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  placeholder="Amount..."
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Payment Method *
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800"
                >
                  <option value="BANK_TRANSFER">Bank Transfer / NEFT</option>
                  <option value="UPI">UPI Transfer</option>
                  <option value="CASH">Cash Deposit</option>
                  <option value="PAYMENT_GATEWAY">Online Portal</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  College Receipt / Txn ID
                </label>
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder="e.g. UTR / Txn ID..."
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>

            <PaymentProofUpload
              studentId={activeFee.studentId}
              value={paymentReceiptUrl}
              onChange={setPaymentReceiptUrl}
              disabled={recordPaymentMutation.isPending}
            />

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Notes
              </label>
              <textarea
                rows={2}
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                placeholder="Semester details, challan numbers, or remarks..."
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setActiveFee(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={recordPaymentMutation.isPending}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
              >
                {recordPaymentMutation.isPending ? 'Processing...' : 'Confirm College Remittance'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Student College Statement Modal */}
      {statementFee && (
        <Modal
          isOpen={!!statementFee}
          onClose={() => setStatementFee(null)}
          title={`College Remittance Statement: ${statementFee.student?.name}`}
        >
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Student:</span>
                <span className="font-bold text-slate-900">{statementFee.student?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">College:</span>
                <span className="font-semibold text-slate-800">{statementFee.college?.name || statementFee.student?.collegePreferred || '—'}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <span className="text-slate-500">Total College Fees:</span>
                <span className="font-bold text-slate-900">₹{statementFee.totalFee?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Remitted:</span>
                <span className="font-bold text-indigo-700">₹{statementFee.paidAmount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pending Remittance:</span>
                <span className="font-bold text-amber-700">₹{statementFee.pendingAmount?.toLocaleString()}</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                College Remittance Records
              </h4>
              {statementFee.payments?.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 border border-dashed rounded-xl">
                  No remittances logged yet.
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {statementFee.payments?.map((p: any) => (
                    <div key={p.id} className="p-3 bg-white rounded-xl border border-slate-200 text-xs flex justify-between items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{p.receiptNumber}</span>
                          <Badge variant="purple" className="text-[9px]">{p.feeType}</Badge>
                        </div>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {formatDate(p.paymentDate)} • via {p.paymentMethod}
                          {p.paymentReference && ` (Ref: ${p.paymentReference})`}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-extrabold text-indigo-700">
                          ₹{p.amount?.toLocaleString()}
                        </span>
                        {p.receiptUrl && (
                          <button
                            type="button"
                            onClick={() => setProofKeyToView(p.receiptUrl)}
                            className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
                            title="View Payment Proof"
                          >
                            <Eye className="h-3 w-3" />
                            Proof
                          </button>
                        )}
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => {
                              setPaymentToDelete(p);
                              setDeleteReason('');
                              setDeleteError('');
                            }}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                            title="Delete / Reverse College Remittance"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button size="sm" variant="outline" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5 mr-1.5" />
                Print Statement
              </Button>
              <Button size="sm" onClick={() => setStatementFee(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      <PaymentProofViewerModal
        proofKey={proofKeyToView}
        title="College Fee Remittance Proof"
        onClose={() => setProofKeyToView(null)}
      />

      {/* Delete College Payment Modal */}
      {paymentToDelete && (
        <Modal
          isOpen={!!paymentToDelete}
          onClose={() => setPaymentToDelete(null)}
          title="Delete & Reverse College Fee Remittance"
          size="sm"
        >
          <div className="space-y-4">
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900">
              <p className="font-bold">Audit & Remittance Ledger Reversal</p>
              <p className="mt-1 text-[11px] text-rose-800 leading-relaxed">
                Reversing this remittance will recalculate the student's college fee ledger and outstanding payable balance in real-time.
              </p>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Receipt / Ref:</span>
                <span className="font-bold text-slate-800">{paymentToDelete.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fee Component:</span>
                <Badge variant="purple" className="text-[10px]">{paymentToDelete.feeType}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount:</span>
                <span className="font-bold text-rose-600 text-sm">₹{paymentToDelete.amount?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date & Method:</span>
                <span className="text-slate-700">{formatDate(paymentToDelete.paymentDate)} • {paymentToDelete.paymentMethod}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Reason for Reversal <span className="text-rose-500">*</span>
              </label>
              <Textarea
                value={deleteReason}
                onChange={(e) => {
                  setDeleteReason(e.target.value);
                  if (deleteError) setDeleteError('');
                }}
                placeholder="Enter mandatory reason for payment deletion (audit logged)..."
                rows={3}
                className="text-xs"
                error={deleteError}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setPaymentToDelete(null)}
                disabled={deleteCollegePaymentMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={handleConfirmDeletePayment}
                disabled={!deleteReason.trim() || deleteCollegePaymentMutation.isPending}
                isLoading={deleteCollegePaymentMutation.isPending}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Confirm Reversal
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Setup College Fee Modal */}
      {isSetupOpen && (
        <Modal
          isOpen={isSetupOpen}
          onClose={() => setIsSetupOpen(false)}
          title="Configure Student College Fee Structure"
          size="lg"
        >
          <form onSubmit={handleSaveSetup} className="space-y-4 max-h-[80vh] overflow-y-auto px-1">
            <StudentCandidateSelect
              selectedId={setupStudentId}
              onSelect={(record) => {
                setSetupStudentId(record ? record.id : '');
                setSetupStudentRecord(record);
                setSetupStudentError('');
                if (record) {
                  if (record.courseSelected) setSetupCourseName(record.courseSelected);
                  if (record.academicYear) setSetupAcademicYear(record.academicYear);
                  if (record.collegePreferred) {
                    const preferredCollege = record.collegePreferred.toLowerCase();
                    const matchedCol = colleges.find(
                      (c: any) => c.name?.toLowerCase() === preferredCollege,
                    );
                    if (matchedCol) {
                      setSetupCollegeId(matchedCol.id);
                    }
                  }
                }
              }}
              defaultSector="EDUCATION"
              allowSectorSwitch={false}
              label="1. Select Student *"
              required={true}
              error={setupStudentError}
            />

            {/* College, Course & Academic Year Selection */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  2. College & Program Linking
                </span>
                {setupStudentRecord?.collegePreferred && (
                  <span className="text-[10px] text-slate-500">
                    Preferred: <strong className="text-slate-700">{setupStudentRecord.collegePreferred}</strong>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-1">
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Partner College *
                  </label>
                  <select
                    required
                    value={setupCollegeId}
                    onChange={(e) => setSetupCollegeId(e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">Select College...</option>
                    {colleges.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.city ? `(${c.city})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Course Name
                  </label>
                  <input
                    type="text"
                    value={setupCourseName}
                    onChange={(e) => setSetupCourseName(e.target.value)}
                    placeholder="e.g. B.Tech / B.Com"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Academic Year
                  </label>
                  <input
                    type="text"
                    value={setupAcademicYear}
                    onChange={(e) => setSetupAcademicYear(e.target.value)}
                    placeholder="e.g. 2026-2027"
                    className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white text-slate-800"
                  />
                </div>
              </div>

              {setupCollegeId && (
                <div className="pt-1">
                  {isLoadingStructures ? (
                    <div className="text-[11px] text-indigo-600 font-medium">
                      Fetching configured fee structure for this college...
                    </div>
                  ) : matchedFeeStructure ? (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          Auto-fetched Fee Structure: {matchedFeeStructure.course?.name || 'Standard'} ({matchedFeeStructure.academicYear})
                        </span>
                        <span className="text-[11px] text-emerald-700 block mt-0.5">
                          Configured Standard Total: <strong>₹{Number(matchedFeeStructure.totalFee || 0).toLocaleString('en-IN')}</strong>
                        </span>
                      </div>
                      {(isSuperAdmin || user?.role === 'ADMIN') && (
                        <Button
                          type="button"
                          size="xs"
                          variant={isAdjustMode ? 'outline' : 'accent'}
                          onClick={() => {
                            if (isAdjustMode) {
                              applyFeeStructureToForm(matchedFeeStructure);
                            } else {
                              setIsAdjustMode(true);
                            }
                          }}
                          className="text-[11px]"
                        >
                          {isAdjustMode ? 'Reset to Standard Fees' : 'Adjust / Override Fees'}
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 flex items-center justify-between">
                      <span>No pre-configured fee structure found for this college. Enter fee details manually or configure in Fee Structures.</span>
                      <Link href="/fees/structures" className="font-bold text-amber-900 underline ml-2 shrink-0">
                        Manage Structures
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Fee Breakdown Fields */}
            <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  3. College Fee Breakdown {matchedFeeStructure && !isAdjustMode ? '(Auto-Applied — Locked)' : ''}
                </span>
                {matchedFeeStructure && !isAdjustMode && (
                  <Badge variant="success" className="text-[10px]">Standard Rate</Badge>
                )}
                {isAdjustMode && matchedFeeStructure && (
                  <Badge variant="warning" className="text-[10px]">Adjustment Mode</Badge>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Tuition Fee (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    readOnly={Boolean(matchedFeeStructure && !isAdjustMode)}
                    value={setupTuitionFee}
                    onChange={(e) => setSetupTuitionFee(e.target.value)}
                    placeholder="0"
                    className={`w-full p-2 text-xs rounded-xl border font-bold ${
                      matchedFeeStructure && !isAdjustMode
                        ? 'bg-slate-50 border-slate-200 text-slate-700'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Admission Fee (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    readOnly={Boolean(matchedFeeStructure && !isAdjustMode)}
                    value={setupAdmissionFee}
                    onChange={(e) => setSetupAdmissionFee(e.target.value)}
                    placeholder="0"
                    className={`w-full p-2 text-xs rounded-xl border ${
                      matchedFeeStructure && !isAdjustMode
                        ? 'bg-slate-50 border-slate-200 text-slate-700'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    University Fee (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    readOnly={Boolean(matchedFeeStructure && !isAdjustMode)}
                    value={setupUniversityFee}
                    onChange={(e) => setSetupUniversityFee(e.target.value)}
                    placeholder="0"
                    className={`w-full p-2 text-xs rounded-xl border ${
                      matchedFeeStructure && !isAdjustMode
                        ? 'bg-slate-50 border-slate-200 text-slate-700'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Eligibility Fee (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    readOnly={Boolean(matchedFeeStructure && !isAdjustMode)}
                    value={setupEligibilityFee}
                    onChange={(e) => setSetupEligibilityFee(e.target.value)}
                    placeholder="0"
                    className={`w-full p-2 text-xs rounded-xl border ${
                      matchedFeeStructure && !isAdjustMode
                        ? 'bg-slate-50 border-slate-200 text-slate-700'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Registration (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    readOnly={Boolean(matchedFeeStructure && !isAdjustMode)}
                    value={setupRegistrationFee}
                    onChange={(e) => setSetupRegistrationFee(e.target.value)}
                    placeholder="0"
                    className={`w-full p-2 text-xs rounded-xl border ${
                      matchedFeeStructure && !isAdjustMode
                        ? 'bg-slate-50 border-slate-200 text-slate-700'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Exam Fee (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    readOnly={Boolean(matchedFeeStructure && !isAdjustMode)}
                    value={setupExamFee}
                    onChange={(e) => setSetupExamFee(e.target.value)}
                    placeholder="0"
                    className={`w-full p-2 text-xs rounded-xl border ${
                      matchedFeeStructure && !isAdjustMode
                        ? 'bg-slate-50 border-slate-200 text-slate-700'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Other Fee (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    readOnly={Boolean(matchedFeeStructure && !isAdjustMode)}
                    value={setupOtherFee}
                    onChange={(e) => setSetupOtherFee(e.target.value)}
                    placeholder="0"
                    className={`w-full p-2 text-xs rounded-xl border ${
                      matchedFeeStructure && !isAdjustMode
                        ? 'bg-slate-50 border-slate-200 text-slate-700'
                        : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-700 block mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={setupDueDate}
                    onChange={(e) => setSetupDueDate(e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
                  />
                </div>
              </div>

              {/* Total Banner */}
              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-indigo-900 block">Total Applicable College Fee:</span>
                  {isAdjustedFromStandard && (
                    <span className="text-[11px] text-amber-700 font-semibold">
                      Adjusted from standard ₹{Number(matchedFeeStructure.totalFee || 0).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                <span className="text-base font-black text-indigo-950 font-mono">
                  ₹{setupCalculatedTotal.toLocaleString('en-IN')}
                </span>
              </div>

              {isAdjustedFromStandard && (
                <div>
                  <label className="text-xs font-bold text-amber-800 block mb-1">
                    Adjustment Reason (Required for Audit History) *
                  </label>
                  <input
                    type="text"
                    required
                    value={adjustmentReason}
                    onChange={(e) => setAdjustmentReason(e.target.value)}
                    placeholder="e.g. Institutional merit scholarship / Management quota negotiation..."
                    className="w-full p-2 text-xs rounded-xl border border-amber-300 bg-amber-50/40 text-slate-900"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Remarks / Terms
                </label>
                <input
                  type="text"
                  value={setupRemarks}
                  onChange={(e) => setSetupRemarks(e.target.value)}
                  placeholder="Optional payment schedule or institutional notes..."
                  className="w-full p-2 text-xs rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsSetupOpen(false)}
                disabled={isSavingSetup}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                isLoading={isSavingSetup}
                disabled={isSavingSetup}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
              >
                {isSavingSetup ? 'Applying...' : 'Save & Apply College Fee'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
