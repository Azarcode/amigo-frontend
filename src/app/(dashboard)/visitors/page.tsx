'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Edit2,
  Phone,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Trash2,
  Users,
  UserSquare2,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { useDeleteVisitor, useVisitors } from '@/features/education/hooks/useEducation';
import { educationApi } from '@/features/education/api/education.api';
import { useBranchAccess } from '@/lib/constants/branches';
import { formatDate } from '@/lib/utils';

function toLocalDateInputValue(dateInput?: string | Date | null): string {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function buildIsoForSelectedDate(dateStr: string, preserveTimeFrom?: string | Date | null): string {
  const [yStr, mStr, dStr] = dateStr.split('-');
  const ref = preserveTimeFrom ? new Date(preserveTimeFrom) : new Date();
  const validRef = Number.isNaN(ref.getTime()) ? new Date() : ref;
  const combined = new Date(
    Number(yStr),
    Number(mStr) - 1,
    Number(dStr),
    validRef.getHours(),
    validRef.getMinutes(),
    validRef.getSeconds(),
    0,
  );
  return combined.toISOString();
}

const EDUCATION_PURPOSES = [
  'Course & Admission Enquiry',
  'Fee Payment Submission',
  'Document & Certificate Submission',
  'Certificate / Marksheet Collection',
  'Parent-Counsellor Meeting',
  'Agent Partnership Discussion',
  'General Walk-in',
];

const JOBS_PURPOSES = [
  'Job Vacancy Enquiry & Registration',
  'Resume / CV Submission & Screening',
  'Candidate Interview / Assessment',
  'Company Recruiter / Employer Meeting',
  'Offer Letter Signing & Onboarding',
  'Agent / Referral Partner Meeting',
  'General Walk-in',
];

export default function OfficeVisitorsPage() {
  const { isPrivileged, activeSector } = useAuth();
  const { isSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();
  const toast = useToast();

  const visitPurposes = activeSector === 'JOBS' ? JOBS_PURPOSES : EDUCATION_PURPOSES;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [selectedDate, setSelectedDate] = useState('');

  // Add / Edit visitor modal
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingVisitor, setEditingVisitor] = useState<any>(null);
  const [isSubmittingVisitor, setIsSubmittingVisitor] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [purposeOfVisit, setPurposeOfVisit] = useState(visitPurposes[0]);
  const [enquiryOrStudentRef, setEnquiryOrStudentRef] = useState('');
  const [assignedStaffName, setAssignedStaffName] = useState('');
  const [branch, setBranch] = useState(defaultBranch);
  const [remarks, setRemarks] = useState('');

  // Status modal
  const [activeVisitor, setActiveVisitor] = useState<any>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [newStatus, setNewStatus] = useState<'WAITING' | 'IN_MEETING' | 'COMPLETED' | 'CANCELLED'>('IN_MEETING');
  const [statusRemarks, setStatusRemarks] = useState('');
  const [visitorToDelete, setVisitorToDelete] = useState<any>(null);

  const deleteVisitorMutation = useDeleteVisitor();

  const tzOffsetMinutes = new Date().getTimezoneOffset();
  const { data: visitors, isLoading, refetch, isRefetching } = useVisitors({
    date: selectedDate || undefined,
    tzOffsetMinutes: selectedDate ? tzOffsetMinutes : undefined,
    status: statusFilter || undefined,
    branch: branchFilter || undefined,
    sector: activeSector,
  });

  const visitorList = Array.isArray(visitors) ? visitors : [];

  // Filter client search
  const filteredVisitors = visitorList.filter((v) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      v.visitorName.toLowerCase().includes(q) ||
      v.phoneNumber.includes(q) ||
      (v.assignedStaffName && v.assignedStaffName.toLowerCase().includes(q)) ||
      (v.purposeOfVisit && v.purposeOfVisit.toLowerCase().includes(q))
    );
  });

  // KPI Metrics
  const totalToday = visitorList.length;
  const waitingCount = visitorList.filter((v) => v.status === 'WAITING').length;
  const inMeetingCount = visitorList.filter((v) => v.status === 'IN_MEETING').length;
  const completedCount = visitorList.filter((v) => v.status === 'COMPLETED').length;

  const openCreateModal = () => {
    setEditingVisitor(null);
    setVisitorName('');
    setPhoneNumber('');
    setEmail('');
    setVisitDate('');
    setPurposeOfVisit(visitPurposes[0]);
    setEnquiryOrStudentRef('');
    setAssignedStaffName('');
    setBranch(defaultBranch);
    setRemarks('');
    setIsFormModalOpen(true);
  };

  const openEditModal = (v: any) => {
    setEditingVisitor(v);
    setVisitorName(v.visitorName || '');
    setPhoneNumber(v.phoneNumber || '');
    setEmail(v.email || '');
    setVisitDate(toLocalDateInputValue(v.visitDateTime));
    setPurposeOfVisit(v.purposeOfVisit || visitPurposes[0]);
    setEnquiryOrStudentRef(v.enquiryOrStudentRef || '');
    setAssignedStaffName(v.assignedStaffName || '');
    setBranch(v.branch || defaultBranch);
    setRemarks(v.remarks || '');
    setIsFormModalOpen(true);
  };

  const handleSaveVisitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !phoneNumber.trim()) {
      toast.error('Visitor name and phone number are required');
      return;
    }
    if (!visitDate.trim()) {
      toast.error('Date is required');
      return;
    }

    setIsSubmittingVisitor(true);
    try {
      const payload = {
        sector: activeSector,
        visitorName: visitorName.trim(),
        phoneNumber: phoneNumber.trim(),
        email: email.trim() || undefined,
        purposeOfVisit,
        visitDateTime: buildIsoForSelectedDate(
          visitDate.trim(),
          editingVisitor?.visitDateTime,
        ),
        enquiryOrStudentRef: enquiryOrStudentRef.trim() || undefined,
        assignedStaffName: assignedStaffName.trim() || undefined,
        branch,
        remarks: remarks.trim() || undefined,
      };

      if (editingVisitor) {
        await educationApi.updateVisitor(editingVisitor.id, payload);
        toast.success('Office reception record updated');
      } else {
        await educationApi.createVisitor(payload);
        toast.success('Visitor registered in walk-in lobby');
      }

      setIsFormModalOpen(false);
      setEditingVisitor(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save visitor record');
    } finally {
      setIsSubmittingVisitor(false);
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVisitor) return;

    setIsUpdatingStatus(true);
    try {
      await educationApi.updateVisitorStatus(activeVisitor.id, {
        status: newStatus,
        remarks: statusRemarks.trim() || undefined,
      });
      toast.success(`Visitor status updated to ${newStatus}`);
      setActiveVisitor(null);
      setStatusRemarks('');
      refetch();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDeleteVisitor = (v: any) => {
    setVisitorToDelete(v);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <UserSquare2 className="h-6 w-6 text-rose-600" />
              Office Activities & Visitors
            </h1>
            <Badge variant={activeSector === 'JOBS' ? 'orange' : 'danger'}>
              {activeSector === 'JOBS' ? 'Jobs Sector' : 'Education Sector'}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Log front-desk visitors, office activities, assign duty staff, and track lobby queues.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="text-xs"
          >
            <Printer className="h-3.5 w-3.5 mr-1 text-slate-600" />
            Print Register
          </Button>
          <Button
            size="sm"
            onClick={openCreateModal}
            className="bg-rose-600 hover:bg-rose-700 text-white text-xs shadow-xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Walk-in Registration
          </Button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 no-print">
        <Card className="border border-slate-200/80 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
                Visitors Logged
              </p>
              <h3 className="text-xl font-bold text-slate-900 mt-0.5">{totalToday}</h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-amber-200/80 bg-amber-50/20 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-amber-700 uppercase tracking-wider">
                Waiting Lobby
              </p>
              <h3 className="text-xl font-bold text-amber-900 mt-0.5">{waitingCount}</h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-amber-100 flex items-center justify-center text-amber-700">
              <Clock className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-blue-200/80 bg-blue-50/20 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-blue-700 uppercase tracking-wider">
                In Meeting
              </p>
              <h3 className="text-xl font-bold text-blue-900 mt-0.5">{inMeetingCount}</h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700">
              <UserSquare2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-emerald-200/80 bg-emerald-50/20 shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-emerald-700 uppercase tracking-wider">
                Completed
              </p>
              <h3 className="text-xl font-bold text-emerald-900 mt-0.5">{completedCount}</h3>
            </div>
            <div className="h-9 w-9 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <Card className="border border-slate-200/80 shadow-2xs no-print">
        <CardContent className="p-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search visitor, phone, counsellor, purpose..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-rose-500 bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {(isSuperAdmin || accessibleBranches.length > 1) ? (
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="">All Branches</option>
                {accessibleBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            ) : (
              <Badge variant="default" size="sm">
                {defaultBranch}
              </Badge>
            )}
            <div className="flex items-center gap-1">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                aria-label="Filter by Date"
                className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
              />
              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate('')}
                  className="text-[11px] font-semibold text-rose-600 hover:underline px-1 cursor-pointer"
                >
                  All
                </button>
              )}
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs py-1.5 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              <option value="">All Statuses</option>
              <option value="WAITING">Waiting in Lobby</option>
              <option value="IN_MEETING">In Meeting</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Visitors Daily Register Table */}
      <Card className="border border-slate-200/80 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50/80 text-[11px] font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Visitor Name & Phone</th>
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">Arrival Time</th>
                <th className="py-2.5 px-3">Purpose of Visit</th>
                <th className="py-2.5 px-3">Assigned Staff</th>
                <th className="py-2.5 px-3">Branch</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right no-print">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center">
                    <LoadingSpinner />
                  </td>
                </tr>
              ) : filteredVisitors.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400 text-xs">
                    No visitors found for the selected date and filters.
                  </td>
                </tr>
              ) : (
                filteredVisitors.map((v, idx) => (
                  <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 font-semibold text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-slate-900">{v.visitorName}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Phone className="h-3 w-3 text-slate-400" />
                        {v.phoneNumber}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap font-medium text-slate-800">
                      {formatDate(v.visitDateTime)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-700">
                      {new Date(v.visitDateTime).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 px-3 max-w-[220px]">
                      <div className="font-medium text-slate-800 truncate">
                        {v.purposeOfVisit}
                      </div>
                      {v.enquiryOrStudentRef && (
                        <div className="text-[11px] text-rose-600">
                          Ref: {v.enquiryOrStudentRef}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-medium text-slate-800">
                        {v.assignedStaffName || 'Reception'}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">
                      {v.branch || 'Main'}
                    </td>
                    <td className="py-2.5 px-3">
                      <Badge
                        variant={
                          v.status === 'COMPLETED'
                            ? 'success'
                            : v.status === 'CANCELLED'
                            ? 'danger'
                            : v.status === 'IN_MEETING'
                            ? 'info'
                            : 'warning'
                        }
                        size="sm"
                      >
                        {v.status.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="py-2.5 px-3 text-right no-print">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => openEditModal(v)}
                          className="h-6 px-2 text-[11px]"
                          title="Edit Visitor Record"
                        >
                          <Edit2 className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            setActiveVisitor(v);
                            setNewStatus(v.status);
                            setStatusRemarks(v.remarks || '');
                          }}
                          className="h-6 px-2 text-[11px]"
                        >
                          Status
                        </Button>
                        {isPrivileged && (
                          <Button
                            size="xs"
                            variant="outline"
                            onClick={() => handleDeleteVisitor(v)}
                            className="h-6 px-1.5 text-rose-600 hover:bg-rose-50"
                            title="Delete Visitor"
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

      {/* Add / Edit Office Reception Modal */}
      <Modal
        isOpen={isFormModalOpen}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingVisitor(null);
        }}
        title={editingVisitor ? 'Edit Office Reception Entry' : 'Walk-in Visitor Entry'}
        size="md"
      >
        <form onSubmit={handleSaveVisitor} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Visitor Full Name *
              </label>
              <input
                type="text"
                required
                value={visitorName}
                onChange={(e) => setVisitorName(e.target.value)}
                placeholder="e.g. Suresh Kumar"
                className="w-full text-xs p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="e.g. 9876543210"
                className="w-full text-xs p-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address (Optional)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="suresh@gmail.com"
                className="w-full text-xs p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Branch *
              </label>
              <select
                value={branch}
                disabled={!isSuperAdmin && accessibleBranches.length <= 1}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
              >
                {accessibleBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Purpose of Visit *
              </label>
              <select
                value={purposeOfVisit}
                onChange={(e) => setPurposeOfVisit(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
              >
                {visitPurposes.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
                {purposeOfVisit && !visitPurposes.includes(purposeOfVisit) && (
                  <option value={purposeOfVisit}>{purposeOfVisit}</option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assigned Staff / Counsellor
              </label>
              <input
                type="text"
                value={assignedStaffName}
                onChange={(e) => setAssignedStaffName(e.target.value)}
                placeholder="e.g. Anjali (Sr. Counsellor)"
                className="w-full text-xs p-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Enquiry / Student Ref (Optional)
              </label>
              <input
                type="text"
                value={enquiryOrStudentRef}
                onChange={(e) => setEnquiryOrStudentRef(e.target.value)}
                placeholder="e.g. STU-1029 / B.Tech Enquiry"
                className="w-full text-xs p-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Remarks / Reception Note
            </label>
            <input
              type="text"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Came with parents for engineering admission"
              className="w-full text-xs p-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIsFormModalOpen(false);
                setEditingVisitor(null);
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isSubmittingVisitor}
              disabled={isSubmittingVisitor}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {editingVisitor ? 'Save Changes' : 'Register Walk-in'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Update Visitor Status Modal */}
      <Modal
        isOpen={!!activeVisitor}
        onClose={() => setActiveVisitor(null)}
        title={`Lobby Queue Update: ${activeVisitor?.visitorName}`}
        size="sm"
      >
        <form onSubmit={handleUpdateStatus} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Visitor Status *
            </label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as any)}
              className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
            >
              <option value="WAITING">Waiting in Lobby</option>
              <option value="IN_MEETING">In Meeting with Counsellor</option>
              <option value="COMPLETED">Meeting Completed</option>
              <option value="CANCELLED">Cancelled / Left</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Meeting Notes / Outcome
            </label>
            <textarea
              rows={2}
              value={statusRemarks}
              onChange={(e) => setStatusRemarks(e.target.value)}
              placeholder="e.g. Interested in BCA Bangalore campus. Next follow up tomorrow."
              className="w-full text-xs p-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveVisitor(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isUpdatingStatus}
              disabled={isUpdatingStatus}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              Update Queue Status
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Visitor Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!visitorToDelete}
        onClose={() => setVisitorToDelete(null)}
        onConfirm={async () => {
          if (!visitorToDelete) return;
          try {
            await deleteVisitorMutation.mutateAsync(visitorToDelete.id);
            toast.success('Visitor record deleted successfully');
            setVisitorToDelete(null);
            refetch();
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete visitor record');
          }
        }}
        title="Delete Visitor Entry"
        message={
          visitorToDelete ? (
            <span>
              Are you sure you want to delete visitor registration for{' '}
              <strong className="text-slate-900">{visitorToDelete.visitorName}</strong> ({visitorToDelete.phoneNumber})?
            </span>
          ) : null
        }
        confirmText="Delete Visitor"
        variant="danger"
        isLoading={deleteVisitorMutation.isPending}
      />
    </div>
  );
}
