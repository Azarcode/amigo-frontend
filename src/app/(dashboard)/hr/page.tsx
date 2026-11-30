'use client';

import React, { useState } from 'react';
import {
  Banknote,
  Building,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Edit2,
  FileSpreadsheet,
  Filter,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  Trash2,
  User,
  Users,
  Wallet,
  XCircle,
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
  useEmployees,
  useAttendance,
  usePayrolls,
  useUpdateEmployee,
  useDeleteEmployee,
  useDeletePayroll,
} from '@/features/education/hooks/useEducation';
import { educationApi } from '@/features/education/api/education.api';
import { useBranchAccess } from '@/lib/constants/branches';
import { formatDate } from '@/lib/utils';

export default function HrAndStaffPage() {
  const { isPrivileged } = useAuth();
  const { isSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<'employees' | 'attendance' | 'payroll'>('employees');

  // Search & Filters
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [payrollMonth, setPayrollMonth] = useState(
    new Date().toISOString().slice(0, 7), // "YYYY-MM"
  );

  // Edit employee modal (employees are automatically synced from CRM Staff)
  const [isAddEmpOpen, setIsAddEmpOpen] = useState(false);
  const [editingEmpId, setEditingEmpId] = useState<string | null>(null);
  const [empCode, setEmpCode] = useState('');
  const [empName, setEmpName] = useState('');
  const [designation, setDesignation] = useState('Admission Counsellor');
  const [department, setDepartment] = useState('Counseling & Admissions');
  const [empBranch, setEmpBranch] = useState(defaultBranch);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [basicSalary, setBasicSalary] = useState('');
  const [allowances, setAllowances] = useState('');

  // Mark attendance modal
  const [isMarkAttOpen, setIsMarkAttOpen] = useState(false);
  const [selectedEmpForAtt, setSelectedEmpForAtt] = useState<any>(null);
  const [attStatus, setAttStatus] = useState<'PRESENT' | 'ABSENT' | 'HALF_DAY'>('PRESENT');
  const [inTime, setInTime] = useState('09:30');
  const [outTime, setOutTime] = useState('18:00');
  const [attRemarks, setAttRemarks] = useState('');

  // Generate payroll modal
  const [isGeneratePayrollOpen, setIsGeneratePayrollOpen] = useState(false);
  const [payrollEmpId, setPayrollEmpId] = useState('');
  const [pBasic, setPBasic] = useState('');
  const [pAllowances, setPAllowances] = useState('0');
  const [pDeductions, setPDeductions] = useState('0');

  // Pay salary modal
  const [activePayrollForPay, setActivePayrollForPay] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<'BANK_TRANSFER' | 'UPI' | 'CASH'>('BANK_TRANSFER');
  const [paymentRef, setPaymentRef] = useState('');

  // Submitting states
  const [isSubmittingEmp, setIsSubmittingEmp] = useState(false);
  const [isSubmittingAtt, setIsSubmittingAtt] = useState(false);
  const [isSubmittingPayroll, setIsSubmittingPayroll] = useState(false);
  const [isSubmittingPaySalary, setIsSubmittingPaySalary] = useState(false);

  // Delete states
  const [employeeToDelete, setEmployeeToDelete] = useState<any>(null);
  const [payrollToDelete, setPayrollToDelete] = useState<any>(null);

  const updateEmployeeMutation = useUpdateEmployee();
  const deleteEmployeeMutation = useDeleteEmployee();
  const deletePayrollMutation = useDeletePayroll();

  // Data queries (CRM Staff synced automatically on backend)
  const {
    data: employeesData,
    isLoading: isEmpLoading,
    refetch: refetchEmployees,
    isRefetching: isRefetchingEmp,
  } = useEmployees({
    search: employeeSearch || undefined,
    branch: branchFilter || undefined,
  });

  const {
    data: attendanceData,
    isLoading: isAttLoading,
    refetch: refetchAttendance,
  } = useAttendance({
    date: attendanceDate,
    branch: branchFilter || undefined,
  });

  const {
    data: payrollsData,
    isLoading: isPayrollLoading,
    refetch: refetchPayrolls,
  } = usePayrolls({
    month: payrollMonth,
    branch: branchFilter || undefined,
  });

  const employees = Array.isArray(employeesData) ? employeesData : [];
  const attendances = Array.isArray(attendanceData) ? attendanceData : [];
  const payrolls = Array.isArray(payrollsData) ? payrollsData : [];

  const availableBranches = accessibleBranches;

  const openEditEmployeeModal = (emp: any) => {
    setEditingEmpId(emp.id);
    setEmpCode(emp.employeeCode || '');
    setEmpName(emp.name || '');
    setDesignation(emp.designation || 'Admission Counsellor');
    setDepartment(emp.department || 'Counseling & Admissions');
    setEmpBranch(emp.branch || defaultBranch);
    setPhone(emp.phone || '');
    setEmail(emp.email || '');
    setBasicSalary(emp.basicSalary != null ? String(emp.basicSalary) : '');
    setAllowances(emp.allowances != null ? String(emp.allowances) : '');
    setIsAddEmpOpen(true);
  };

  // Handlers
  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmpId || !empName || !phone) return;

    setIsSubmittingEmp(true);
    try {
      await updateEmployeeMutation.mutateAsync({
        id: editingEmpId,
        data: {
          name: empName.trim(),
          designation: designation.trim(),
          department: department.trim(),
          branch: empBranch || defaultBranch,
          phone: phone.trim(),
          email: email.trim() || undefined,
          basicSalary: Number(basicSalary) || 0,
          allowances: Number(allowances) || 0,
        },
      });
      toast.success('Staff profile updated successfully');
      setIsAddEmpOpen(false);
      setEditingEmpId(null);
      setEmpCode('');
      setEmpName('');
      setPhone('');
      setEmail('');
      setBasicSalary('');
      setAllowances('');
      refetchEmployees();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to save employee');
    } finally {
      setIsSubmittingEmp(false);
    }
  };

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmpForAtt) return;

    setIsSubmittingAtt(true);
    try {
      await educationApi.recordAttendance({
        employeeId: selectedEmpForAtt.id,
        date: new Date(attendanceDate).toISOString(),
        status: attStatus,
        inTime: attStatus === 'PRESENT' || attStatus === 'HALF_DAY' ? inTime : undefined,
        outTime: attStatus === 'PRESENT' || attStatus === 'HALF_DAY' ? outTime : undefined,
        remarks: attRemarks || undefined,
      });
      toast.success(`Attendance saved for ${selectedEmpForAtt.name}`);
      setIsMarkAttOpen(false);
      setSelectedEmpForAtt(null);
      setAttRemarks('');
      refetchAttendance();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to record attendance');
    } finally {
      setIsSubmittingAtt(false);
    }
  };

  const handleGeneratePayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payrollEmpId) return;

    setIsSubmittingPayroll(true);
    try {
      await educationApi.generatePayroll({
        month: payrollMonth,
        branch: branchFilter || undefined,
      });
      toast.success('Payroll generated successfully');
      setIsGeneratePayrollOpen(false);
      setPayrollEmpId('');
      refetchPayrolls();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to generate payroll');
    } finally {
      setIsSubmittingPayroll(false);
    }
  };

  const handlePaySalary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePayrollForPay) return;

    setIsSubmittingPaySalary(true);
    try {
      await educationApi.paySalary(activePayrollForPay.id, {
        paymentMethod,
        paymentReference: paymentRef.trim() || undefined,
      });
      toast.success('Salary payment recorded as PAID');
      setActivePayrollForPay(null);
      setPaymentRef('');
      refetchPayrolls();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to process salary payment');
    } finally {
      setIsSubmittingPaySalary(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="h-6 w-6 text-rose-600" />
            HR, Staff Attendance & Payroll
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage employee directories, daily staff attendance registers, and monthly payroll disbursement.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              refetchEmployees();
              refetchAttendance();
              refetchPayrolls();
            }}
            disabled={isRefetchingEmp}
            className="text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1 ${isRefetchingEmp ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="text-xs"
          >
            <Printer className="h-3.5 w-3.5 mr-1 text-slate-600" />
            Print Report
          </Button>
          {activeTab === 'attendance' && (
            <Button
              size="sm"
              onClick={() => {
                setSelectedEmpForAtt(employees[0] || null);
                const existing = employees[0]
                  ? attendances.find((a) => a.employeeId === employees[0].id)
                  : null;
                setAttStatus(existing ? (existing.status as any) : 'PRESENT');
                setInTime(existing?.inTime || '09:30');
                setOutTime(existing?.outTime || '18:00');
                setAttRemarks(existing?.remarks || '');
                setIsMarkAttOpen(true);
              }}
              disabled={employees.length === 0}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs shadow-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
              Mark Attendance
            </Button>
          )}
          {activeTab === 'payroll' && isPrivileged && (
            <Button
              size="sm"
              onClick={() => setIsGeneratePayrollOpen(true)}
              className="bg-rose-600 hover:bg-rose-700 text-white text-xs shadow-xs"
            >
              <Receipt className="h-3.5 w-3.5 mr-1" />
              Generate Payroll
            </Button>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-1 no-print">
        <button
          type="button"
          onClick={() => setActiveTab('employees')}
          className={`flex items-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'employees'
              ? 'bg-rose-50 text-rose-700 border border-rose-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="h-4 w-4" />
          Employee Directory ({employees.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('attendance')}
          className={`flex items-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'attendance'
              ? 'bg-rose-50 text-rose-700 border border-rose-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Calendar className="h-4 w-4" />
          Daily Attendance
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('payroll')}
          className={`flex items-center gap-2 py-2 px-3 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'payroll'
              ? 'bg-rose-50 text-rose-700 border border-rose-200'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Wallet className="h-4 w-4" />
          Monthly Payroll & Salaries
        </button>
      </div>

      {/* TAB 1: EMPLOYEE DIRECTORY */}
      {activeTab === 'employees' && (
        <div className="space-y-4">
          <Card className="border border-slate-200/80 shadow-2xs no-print">
            <CardContent className="p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search code, employee name, role..."
                  value={employeeSearch}
                  onChange={(e) => setEmployeeSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-rose-500 bg-white"
                />
              </div>
              {(isSuperAdmin || availableBranches.length > 1) ? (
                <div className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-slate-500" />
                  <select
                    value={branchFilter}
                    onChange={(e) => setBranchFilter(e.target.value)}
                    className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-700"
                  >
                    <option value="">All Branches</option>
                    {availableBranches.map((br) => (
                      <option key={br} value={br}>
                        {br}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <Badge variant="default" size="sm">
                  <Building2 className="h-3 w-3 mr-1 inline" />
                  {defaultBranch}
                </Badge>
              )}
            </CardContent>
          </Card>

          <Card className="border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Code</th>
                    <th className="py-2.5 px-3">Employee Name</th>
                    <th className="py-2.5 px-3">Branch</th>
                    <th className="py-2.5 px-3">Department & Role</th>
                    <th className="py-2.5 px-3">Phone & Email</th>
                    <th className="py-2.5 px-3">Basic Salary</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right no-print">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isEmpLoading ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center">
                        <LoadingSpinner />
                      </td>
                    </tr>
                  ) : employees.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400 text-xs">
                        No CRM staff records found for the selected filter. Create staff accounts in Staff Management to manage attendance and payroll.
                      </td>
                    </tr>
                  ) : (
                    employees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                          {emp.employeeCode}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-900">{emp.name}</div>
                          <div className="text-[11px] text-slate-400">
                            Joined: {formatDate(emp.joiningDate)}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          <Badge variant="default" size="sm">
                            {emp.branch || defaultBranch}
                          </Badge>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-medium text-slate-800">{emp.designation}</div>
                          <div className="text-[11px] text-slate-400">{emp.department}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="text-slate-800 font-medium">{emp.phone}</div>
                          {emp.email && (
                            <div className="text-[11px] text-slate-400">{emp.email}</div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          ₹{(emp.basicSalary + emp.allowances).toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3">
                          <Badge variant={emp.status === 'ACTIVE' ? 'success' : 'default'} size="sm">
                            {emp.status}
                          </Badge>
                        </td>
                        <td className="py-2.5 px-3 text-right no-print">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => {
                                setSelectedEmpForAtt(emp);
                                setIsMarkAttOpen(true);
                              }}
                              className="h-6 px-2 text-[11px]"
                            >
                              Mark Attendance
                            </Button>

                            {isPrivileged && (
                              <>
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  onClick={() => openEditEmployeeModal(emp)}
                                  className="h-6 w-6 p-0 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                                  title="Edit Employee / Branch"
                                >
                                  <Edit2 className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="xs"
                                  variant="ghost"
                                  onClick={() => setEmployeeToDelete(emp)}
                                  className="h-6 w-6 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                  title="Delete Employee"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 2: DAILY ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="space-y-4">
          <Card className="border border-slate-200/80 shadow-2xs no-print">
            <CardContent className="p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-700">Attendance Date:</span>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 bg-white"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-slate-500" />
                  <span className="text-xs font-semibold text-slate-700">Branch:</span>
                  {(isSuperAdmin || availableBranches.length > 1) ? (
                    <select
                      value={branchFilter}
                      onChange={(e) => setBranchFilter(e.target.value)}
                      className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-800 font-medium"
                    >
                      <option value="">All Branches</option>
                      {availableBranches.map((br) => (
                        <option key={br} value={br}>
                          {br}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Badge variant="default" size="sm">
                      {defaultBranch}
                    </Badge>
                  )}
                </div>
              </div>
              <div className="text-xs text-slate-500">
                {branchFilter ? `${branchFilter} • ` : ''}
                Logged records for {formatDate(attendanceDate)}: {attendances.length} / {employees.length}
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Employee Name</th>
                    <th className="py-2.5 px-3">Branch</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">In / Out Time</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Remarks</th>
                    <th className="py-2.5 px-3 text-right no-print">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isAttLoading || isEmpLoading ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center">
                        <LoadingSpinner />
                      </td>
                    </tr>
                  ) : employees.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400 text-xs">
                        No CRM staff found{branchFilter ? ` in ${branchFilter}` : ''}. Register staff accounts in Staff Management first.
                      </td>
                    </tr>
                  ) : (
                    employees.map((emp, idx) => {
                      const att = attendances.find((a) => a.employeeId === emp.id);
                      return (
                        <tr key={emp.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-2.5 px-3 font-semibold text-slate-400">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-900">{emp.name}</div>
                            <div className="text-[11px] text-slate-400">{emp.employeeCode}</div>
                          </td>
                          <td className="py-2.5 px-3">
                            <Badge variant="default" size="sm">
                              {emp.branch || defaultBranch}
                            </Badge>
                          </td>
                          <td className="py-2.5 px-3 text-slate-700">{emp.designation}</td>
                          <td className="py-2.5 px-3">
                            {att ? (
                              <div className="font-mono text-slate-800">
                                {att.inTime || '—'} to {att.outTime || '—'}
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">Not marked</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            {att ? (
                              <Badge
                                variant={
                                  att.status === 'PRESENT'
                                    ? 'success'
                                    : att.status === 'HALF_DAY'
                                    ? 'warning'
                                    : 'danger'
                                }
                                size="sm"
                              >
                                {att.status}
                              </Badge>
                            ) : (
                              <Badge variant="default" size="sm">
                                PENDING
                              </Badge>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500">
                            {att?.remarks || '—'}
                          </td>
                          <td className="py-2.5 px-3 text-right no-print">
                            <Button
                              size="xs"
                              variant="outline"
                              onClick={() => {
                                setSelectedEmpForAtt(emp);
                                setAttStatus(att ? (att.status as any) : 'PRESENT');
                                setInTime(att?.inTime || '09:30');
                                setOutTime(att?.outTime || '18:00');
                                setAttRemarks(att?.remarks || '');
                                setIsMarkAttOpen(true);
                              }}
                              className="h-6 px-2 text-[11px]"
                            >
                              {att ? 'Edit' : 'Mark'}
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: MONTHLY PAYROLL */}
      {activeTab === 'payroll' && (
        <div className="space-y-4">
          <Card className="border border-slate-200/80 shadow-2xs no-print">
            <CardContent className="p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-700">Salary Month:</span>
                <input
                  type="month"
                  value={payrollMonth}
                  onChange={(e) => setPayrollMonth(e.target.value)}
                  className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 bg-white"
                />
              </div>
              <div className="text-xs text-slate-500">
                Disbursements for {payrollMonth}: {payrolls.length} payroll records
              </div>
            </CardContent>
          </Card>

          <Card className="border border-slate-200/80 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Employee</th>
                    <th className="py-2.5 px-3">Basic</th>
                    <th className="py-2.5 px-3">Allowances</th>
                    <th className="py-2.5 px-3">Deductions</th>
                    <th className="py-2.5 px-3">Net Salary</th>
                    <th className="py-2.5 px-3">Payment Status</th>
                    <th className="py-2.5 px-3 text-right no-print">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isPayrollLoading ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center">
                        <LoadingSpinner />
                      </td>
                    </tr>
                  ) : payrolls.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400 text-xs">
                        No payrolls generated for {payrollMonth}. Click &quot;Generate Payroll&quot; to calculate salary.
                      </td>
                    </tr>
                  ) : (
                    payrolls.map((p, idx) => (
                      <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-900">
                            {p.employee?.name || 'Staff Member'}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {p.employee?.employeeCode} • {p.employee?.designation}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono">
                          ₹{p.basicSalary.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-emerald-600">
                          +₹{p.allowances.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-rose-600">
                          -₹{p.deductions.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-900">
                          ₹{p.netSalary.toLocaleString('en-IN')}
                        </td>
                        <td className="py-2.5 px-3">
                          <Badge
                            variant={p.paymentStatus === 'PAID' ? 'success' : 'warning'}
                            size="sm"
                          >
                            {p.paymentStatus}
                          </Badge>
                          {p.paymentDate && (
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              {formatDate(p.paymentDate)}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right no-print">
                          <div className="flex items-center justify-end gap-1.5">
                            {p.paymentStatus !== 'PAID' ? (
                              <Button
                                size="xs"
                                onClick={() => {
                                  setActivePayrollForPay(p);
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-6 px-2"
                              >
                                Pay Salary
                              </Button>
                            ) : (
                              <span className="text-[11px] font-semibold text-emerald-600 flex items-center justify-end gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Disbursed
                              </span>
                            )}

                            {isPrivileged && (
                              <Button
                                size="xs"
                                variant="ghost"
                                onClick={() => setPayrollToDelete(p)}
                                className="h-6 w-6 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                                title="Delete Payroll Record"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Add / Edit Employee Modal */}
      <Modal
        isOpen={isAddEmpOpen}
        onClose={() => {
          setIsAddEmpOpen(false);
          setEditingEmpId(null);
        }}
        title="Edit Staff Profile & Compensation"
        size="md"
      >
        <form onSubmit={handleAddEmployee} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Employee Code *
              </label>
              <input
                type="text"
                required
                disabled={!!editingEmpId}
                value={empCode}
                onChange={(e) => setEmpCode(e.target.value)}
                placeholder="e.g. EMP-101"
                className="w-full text-xs p-2 rounded-lg border border-slate-300 font-mono disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                placeholder="e.g. Priyan K"
                className="w-full text-xs p-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Designation *
              </label>
              <input
                type="text"
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. Senior Admission Counsellor"
                className="w-full text-xs p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department *
              </label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Admissions / Operations / Accounts"
                className="w-full text-xs p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Branch *
              </label>
              <select
                value={empBranch}
                disabled={!isSuperAdmin && availableBranches.length <= 1}
                onChange={(e) => setEmpBranch(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
              >
                {availableBranches.map((br) => (
                  <option key={br} value={br}>
                    {br}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="w-full text-xs p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="priyan@amigos.com"
                className="w-full text-xs p-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monthly Basic Salary (₹)
              </label>
              <input
                type="number"
                min="0"
                value={basicSalary}
                onChange={(e) => setBasicSalary(e.target.value)}
                placeholder="25000"
                className="w-full text-xs p-2 rounded-lg border border-slate-300 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monthly Allowances (₹)
              </label>
              <input
                type="number"
                min="0"
                value={allowances}
                onChange={(e) => setAllowances(e.target.value)}
                placeholder="5000"
                className="w-full text-xs p-2 rounded-lg border border-slate-300 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAddEmpOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isSubmittingEmp}
              disabled={isSubmittingEmp}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Update Staff Profile
            </Button>
          </div>
        </form>
      </Modal>

      {/* Mark Attendance Modal */}
      <Modal
        isOpen={isMarkAttOpen}
        onClose={() => setIsMarkAttOpen(false)}
        title={`Record Attendance${selectedEmpForAtt?.name ? `: ${selectedEmpForAtt.name}` : ''}`}
        size="sm"
      >
        <form onSubmit={handleMarkAttendance} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Registered HR Employee *
            </label>
            <select
              required
              value={selectedEmpForAtt?.id || ''}
              onChange={(e) => {
                const chosen = employees.find((emp) => emp.id === e.target.value) || null;
                setSelectedEmpForAtt(chosen);
                if (chosen) {
                  const existing = attendances.find((a) => a.employeeId === chosen.id);
                  setAttStatus(existing ? (existing.status as any) : 'PRESENT');
                  setInTime(existing?.inTime || '09:30');
                  setOutTime(existing?.outTime || '18:00');
                  setAttRemarks(existing?.remarks || '');
                }
              }}
              className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-800"
            >
              <option value="">Select Employee from HR Records...</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.employeeCode} — {emp.name} ({emp.branch || defaultBranch} • {emp.designation})
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1">
              Fetched automatically from registered HR &amp; Staff employees.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Attendance Status *
            </label>
            <select
              value={attStatus}
              onChange={(e) => setAttStatus(e.target.value as any)}
              className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
            >
              <option value="PRESENT">Full Day Present</option>
              <option value="HALF_DAY">Half Day</option>
              <option value="ABSENT">Absent / Leave</option>
            </select>
          </div>

          {attStatus !== 'ABSENT' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  In Time
                </label>
                <input
                  type="time"
                  value={inTime}
                  onChange={(e) => setInTime(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Out Time
                </label>
                <input
                  type="time"
                  value={outTime}
                  onChange={(e) => setOutTime(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Remarks
            </label>
            <input
              type="text"
              value={attRemarks}
              onChange={(e) => setAttRemarks(e.target.value)}
              placeholder="e.g. On-time / Field duty"
              className="w-full text-xs p-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsMarkAttOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isSubmittingAtt}
              disabled={isSubmittingAtt}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Save Attendance
            </Button>
          </div>
        </form>
      </Modal>

      {/* Generate Payroll Modal */}
      <Modal
        isOpen={isGeneratePayrollOpen}
        onClose={() => setIsGeneratePayrollOpen(false)}
        title={`Generate Payroll for ${payrollMonth}`}
        size="sm"
      >
        <form onSubmit={handleGeneratePayroll} className="space-y-3">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 space-y-1">
            <p className="font-semibold text-slate-900">
              Batch Payroll Generation ({payrollMonth})
            </p>
            <p className="text-[11px] text-slate-500">
              Generates or refreshes monthly salary records for active CRM staff
              {branchFilter ? ` in ${branchFilter}` : isSuperAdmin ? ' across all branches' : ` in ${defaultBranch}`}.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsGeneratePayrollOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isSubmittingPayroll}
              disabled={isSubmittingPayroll}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Generate Pay Records
            </Button>
          </div>
        </form>
      </Modal>

      {/* Pay Salary Modal */}
      <Modal
        isOpen={!!activePayrollForPay}
        onClose={() => setActivePayrollForPay(null)}
        title={`Disburse Salary: ₹${activePayrollForPay?.netSalary?.toLocaleString('en-IN')}`}
        size="sm"
      >
        <form onSubmit={handlePaySalary} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Payment Method *
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
            >
              <option value="BANK_TRANSFER">Direct Bank Transfer (NEFT/IMPS)</option>
              <option value="UPI">UPI / Google Pay</option>
              <option value="CASH">Cash in Hand</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Transaction Reference / UTR
            </label>
            <input
              type="text"
              value={paymentRef}
              onChange={(e) => setPaymentRef(e.target.value)}
              placeholder="e.g. UTR-491029318"
              className="w-full text-xs p-2 rounded-lg border border-slate-300 font-mono"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActivePayrollForPay(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isSubmittingPaySalary}
              disabled={isSubmittingPaySalary}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              Confirm Disbursal
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Employee Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!employeeToDelete}
        onClose={() => setEmployeeToDelete(null)}
        onConfirm={async () => {
          if (!employeeToDelete) return;
          try {
            await deleteEmployeeMutation.mutateAsync(employeeToDelete.id);
            toast.success(`Staff member "${employeeToDelete.name}" deleted successfully`);
            setEmployeeToDelete(null);
            refetchEmployees();
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete employee');
          }
        }}
        title="Delete Staff Member"
        message={
          employeeToDelete ? (
            <span>
              Are you sure you want to delete staff member{' '}
              <strong className="text-slate-900">{employeeToDelete.name}</strong> (Code: {employeeToDelete.employeeCode})?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                Employees with processed or paid payroll records cannot be deleted.
              </span>
            </span>
          ) : null
        }
        confirmText="Delete Employee"
        variant="danger"
        isLoading={deleteEmployeeMutation.isPending}
      />

      {/* Delete Payroll Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!payrollToDelete}
        onClose={() => setPayrollToDelete(null)}
        onConfirm={async () => {
          if (!payrollToDelete) return;
          try {
            await deletePayrollMutation.mutateAsync(payrollToDelete.id);
            toast.success('Payroll record deleted successfully');
            setPayrollToDelete(null);
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete payroll record');
          }
        }}
        title="Delete Payroll Record"
        message={
          payrollToDelete ? (
            <span>
              Are you sure you want to delete payroll calculation for{' '}
              <strong className="text-slate-900">{payrollToDelete.employee?.name || 'Staff Member'}</strong> (Net: ₹{payrollToDelete.netSalary?.toLocaleString('en-IN')})?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                Disbursed and paid salaries cannot be deleted to maintain accounting compliance.
              </span>
            </span>
          ) : null
        }
        confirmText="Delete Payroll"
        variant="danger"
        isLoading={deletePayrollMutation.isPending}
      />
    </div>
  );
}
