'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  Edit2,
  ExternalLink,
  FileText,
  GraduationCap,
  History,
  MapPin,
  MessageSquare,
  Phone,
  Printer,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { AssignLeadAdminsModal } from '@/features/leads/components/AssignLeadAdminsModal';
import { LeadStatusBadge } from '@/features/leads/components/LeadStatusBadge';
import { LeadStatusModal } from '@/features/leads/components/LeadStatusModal';
import { useDeleteLead, useLead, useReassignLeadAdmins } from '@/features/leads/hooks/useLeads';
import { EntityRemindersCard } from '@/features/education/components/EntityRemindersCard';
import { ConvertToStudentModal } from '@/features/students/components/ConvertToStudentModal';
import { ConvertLeadToCandidateModal } from '@/features/candidates/components/ConvertLeadToCandidateModal';
import {
  formatBranchForExcel,
  formatGenderLabel,
  formatLeadStatusLabel,
  formatStudyModeLabel,
  getQualificationSubfieldMeta,
} from '@/features/leads/utils/leadExcel';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate, formatDateTime } from '@/lib/utils';

export default function LeadDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user: currentUser, isPrivileged, hasFeature } = useAuth();
  const canAccessStudents = hasFeature('students');
  const canAccessCandidates = hasFeature('job_candidates');
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [assignAdminsModalOpen, setAssignAdminsModalOpen] = useState(false);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [isConvertCandidateModalOpen, setIsConvertCandidateModalOpen] = useState(false);

  const { data: lead, isLoading, isError } = useLead(params.id);
  const deleteLeadMutation = useDeleteLead();
  const reassignAdminsMutation = useReassignLeadAdmins();

  const handleRemoveSingleAdmin = async (adminId: string, adminName: string) => {
    if (!lead) return;
    const currentAdminIds = lead.assignedAdmins?.map((a) => a.id) || [];
    const nextAdminIds = currentAdminIds.filter((id) => id !== adminId);
    try {
      await reassignAdminsMutation.mutateAsync({
        id: lead.id,
        adminIds: nextAdminIds,
      });
      toast.success(`Removed ${adminName} from lead assignments`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!lead) return;
    try {
      await deleteLeadMutation.mutateAsync(lead.id);
      toast.success(`Enquiry for "${lead.studentName}" deleted successfully`);
      setIsConfirmDeleteOpen(false);
      router.push('/leads');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" message="Loading lead details..." />;
  }

  if (isError || !lead) {
    return (
      <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
        <p className="text-xs text-rose-600 font-medium">
          Lead was not found or you are not authorized to view it.
        </p>
        <Link href="/leads" className="inline-block mt-3 text-xs text-indigo-600 font-semibold underline">
          Return to Leads
        </Link>
      </div>
    );
  }

  const isOverdue =
    lead.nextFollowUp &&
    new Date(lead.nextFollowUp).getTime() < new Date().setHours(0, 0, 0, 0);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* ======================================================== */}
      {/* DEDICATED PRINT DOSSIER: CLEAN TABLE STRUCTURE          */}
      {/* ======================================================== */}
      <div className="print-only print-lead-dossier space-y-4">
        {/* Document Header */}
        <div className="border-b-2 border-slate-900 pb-3 mb-4 flex justify-between items-start">
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight uppercase">
              AMIGOS OVERSEAS EDUCATION CRM
            </h1>
            <p className="text-xs uppercase font-bold text-slate-600 tracking-wider">
              Student Lead Assessment & Follow-Up Inquiry Dossier
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">
              Printed: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-[11px] text-slate-500 font-semibold">Enquiry: {lead.studentName}</p>
          </div>
        </div>

        {/* 1. Candidate Contact Information Table */}
        <div className="overflow-hidden border border-slate-300 rounded">
          <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
            1. Candidate Contact Information
          </div>
          <table className="w-full text-xs border-collapse">
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Lead / Application ID</td>
                <td className="w-1/4 font-bold text-slate-900 p-2 border-r border-slate-200">{lead.serialNumber ? `LD-${lead.serialNumber}` : lead.id}</td>
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Lead Status</td>
                <td className="w-1/4 p-2 font-bold text-slate-900">{formatLeadStatusLabel(lead.leadStatus)}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Student Name</td>
                <td className="w-1/4 font-bold text-slate-900 p-2 border-r border-slate-200">{lead.studentName}</td>
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Branch</td>
                <td className="w-1/4 p-2 font-medium text-slate-900">{formatBranchForExcel(lead.branch) || '—'}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Student Phone</td>
                <td className="p-2 font-medium text-slate-900 border-r border-slate-200">{lead.phoneNumber}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Parent Phone</td>
                <td className="p-2 font-medium text-slate-900">{lead.parentPhone || '—'}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Age / Gender</td>
                <td className="p-2 text-slate-800 border-r border-slate-200">
                  {[lead.age ? `${lead.age} yrs` : null, formatGenderLabel(lead.gender) || null].filter(Boolean).join(' • ') || '—'}
                </td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Lead Source</td>
                <td className="p-2 text-slate-800">
                  {lead.source}
                  {(lead.referralPerson?.name || lead.referredByAgent?.name || lead.referredByAgentName) && (
                    <>
                      {' '}• Referred by{' '}
                      <Link
                        href="/referrals"
                        className="font-semibold text-indigo-600 hover:underline"
                      >
                        {lead.referralPerson?.name || lead.referredByAgent?.name || lead.referredByAgentName}
                      </Link>
                      {lead.referralType && ` (${lead.referralType})`}
                    </>
                  )}
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">City / Place</td>
                <td className="p-2 text-slate-800 border-r border-slate-200">{lead.studentPlace || '—'}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Inquiry Date</td>
                <td className="p-2 text-slate-800">{formatDate(lead.createdAt)}</td>
              </tr>
              <tr>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Address (City, District, etc.)</td>
                <td colSpan={3} className="p-2 text-slate-800">{lead.address || '—'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 2. Academic Preferences Table */}
        <div className="overflow-hidden border border-slate-300 rounded">
          <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
            2. Academic Preferences & Qualifications
          </div>
          <table className="w-full text-xs border-collapse">
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Interested Course</td>
                <td className="w-1/4 font-bold text-slate-900 p-2 border-r border-slate-200">{lead.courseDemanded || '—'}</td>
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Educational Qualification</td>
                <td className="w-1/4 p-2 text-slate-800">{lead.educationalQualification || '—'}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">
                  {getQualificationSubfieldMeta(lead.educationalQualification).label}
                </td>
                <td className="p-2 text-slate-800 border-r border-slate-200">{lead.streamSpecialisation || '—'}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Passout Year / Percentage</td>
                <td className="p-2 text-slate-800">
                  {[lead.passoutYear ?? null, lead.percentage !== null && lead.percentage !== undefined ? `${lead.percentage}%` : null].filter(Boolean).join(' • ') || '—'}
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">University / Board</td>
                <td className="p-2 text-slate-800 border-r border-slate-200">{lead.universityBoard || '—'}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Mode (Online / Distance / Regular)</td>
                <td className="p-2 text-slate-800">{lead.qualificationMode || '—'}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Preferred College</td>
                <td className="p-2 text-slate-800 border-r border-slate-200">{lead.preferredCollege || '—'}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">College Location</td>
                <td className="p-2 text-slate-800">{lead.collegeLocation || '—'}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Country / State / Area</td>
                <td className="p-2 text-slate-800 border-r border-slate-200">{lead.areaPreferred || '—'}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Study Mode</td>
                <td className="p-2 text-slate-800">{formatStudyModeLabel(lead.studyMode) || '—'}</td>
              </tr>
              <tr>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Academic Year / Budget Range</td>
                <td colSpan={3} className="p-2 text-slate-800">
                  {[lead.academicYear || null, lead.budgetRange || null].filter(Boolean).join(' • ') || '—'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 3. Staff & Management Allocations */}
        <div className="overflow-hidden border border-slate-300 rounded">
          <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
            3. Staff Assignments & Administration
          </div>
          <table className="w-full text-xs border-collapse">
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Created By</td>
                <td className="w-1/4 font-medium text-slate-900 p-2 border-r border-slate-200">
                  {lead.createdBy
                    ? `${lead.createdBy.name} (${
                        (lead.createdByRole || lead.createdBy.role) === 'SUPER_ADMIN'
                          ? 'Super Admin'
                          : (lead.createdByRole || lead.createdBy.role).charAt(0) +
                            (lead.createdByRole || lead.createdBy.role).slice(1).toLowerCase()
                      })`
                    : 'Unavailable'}
                </td>
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Created On</td>
                <td className="w-1/4 p-2 text-slate-800">{formatDateTime(lead.createdAt)}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Assigned Staff</td>
                <td className="w-1/4 font-medium text-slate-900 p-2 border-r border-slate-200">
                  {lead.calledBy ? `${lead.calledBy.name} (${lead.calledBy.role})` : 'Unassigned'}
                </td>
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Supervising Admins</td>
                <td className="w-1/4 p-2 text-slate-800">
                  {lead.assignedAdmins && lead.assignedAdmins.length > 0
                    ? lead.assignedAdmins.map((a) => a.name).join(', ')
                    : 'None assigned'}
                </td>
              </tr>
              <tr>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Last Status Update</td>
                <td className="p-2 text-slate-800 border-r border-slate-200">{formatDateTime(lead.lastUpdate)}</td>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Converted Status</td>
                <td className="p-2 text-slate-800">{lead.leadStatus === 'CONVERTED' ? 'Yes (Enrolled)' : 'Pending Conversion'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 4. Follow-Up Schedule & Notes Table */}
        <div className="overflow-hidden border border-slate-300 rounded">
          <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
            4. Follow-Up Schedule & Counselor Notes
          </div>
          <table className="w-full text-xs border-collapse">
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Next Scheduled Follow-Up</td>
                <td className="w-1/4 font-bold text-slate-900 p-2 border-r border-slate-200">
                  {lead.nextFollowUp ? formatDate(lead.nextFollowUp) : 'Not scheduled'}
                </td>
                <td className="w-1/4 font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Previous Follow-Up</td>
                <td className="w-1/4 p-2 text-slate-800">
                  {lead.previousFollowUp ? formatDate(lead.previousFollowUp) : '—'}
                </td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Candidate Response</td>
                <td colSpan={3} className="p-2 text-slate-800 italic">
                  {lead.feedback || 'No feedback logged.'}
                </td>
              </tr>
              <tr>
                <td className="font-semibold text-slate-600 bg-slate-50/80 p-2 border-r border-slate-200">Staff Action Remarks</td>
                <td colSpan={3} className="p-2 text-slate-800 whitespace-pre-wrap">
                  {lead.remarks || 'No remarks recorded.'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 5. Documents Checklist Table (Print View) */}
        {lead.documents && lead.documents.length > 0 && (
          <div className="overflow-hidden border border-slate-300 rounded">
            <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
              5. Submitted &amp; Pending Documents
            </div>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="p-2 text-left font-semibold text-slate-600 border-r border-slate-200">Document Name</th>
                  <th className="p-2 text-left font-semibold text-slate-600 border-r border-slate-200">Document Type</th>
                  <th className="p-2 text-left font-semibold text-slate-600">Submission Status</th>
                </tr>
              </thead>
              <tbody>
                {lead.documents.map((doc) => (
                  <tr key={doc.id} className="border-b border-slate-200 last:border-b-0">
                    <td className="p-2 font-medium text-slate-900 border-r border-slate-200">{doc.documentName}</td>
                    <td className="p-2 text-slate-700 border-r border-slate-200">
                      {doc.documentType === 'HARD_COPY' ? 'Hard Copy' : 'Soft Copy'}
                    </td>
                    <td className="p-2 font-semibold text-slate-800">
                      {doc.status === 'SUBMITTED' ? 'Submitted' : 'Pending'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 6. Status History Audit Trail Table (if any) */}
        {lead.statusHistory && lead.statusHistory.length > 0 && (
          <div className="overflow-hidden border border-slate-300 rounded">
            <div className="bg-slate-100 px-3 py-1.5 border-b border-slate-300 font-bold text-xs uppercase tracking-wider text-slate-800">
              5. Status History & Audit Trail
            </div>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left">
                  <th className="p-2 border-r border-slate-200 w-12 font-semibold text-slate-600"># S.No</th>
                  <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">Date & Time</th>
                  <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">Updated Status</th>
                  <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">Previous Status</th>
                  <th className="p-2 border-r border-slate-200 font-semibold text-slate-700">Updated By</th>
                  <th className="p-2 font-semibold text-slate-700">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {lead.statusHistory.map((h, idx) => (
                  <tr key={h.id} className="border-b border-slate-200">
                    <td className="p-2 border-r border-slate-200 text-slate-600 font-medium">{idx + 1}</td>
                    <td className="p-2 border-r border-slate-200">{formatDateTime(h.createdAt)}</td>
                    <td className="p-2 border-r border-slate-200 font-bold text-slate-900">{h.toStatus}</td>
                    <td className="p-2 border-r border-slate-200 text-slate-600">{h.fromStatus || '—'}</td>
                    <td className="p-2 border-r border-slate-200">{h.changedBy?.name || 'Staff User'}</td>
                    <td className="p-2 text-slate-700">{h.remarks || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ======================================================== */}
      {/* INTERACTIVE SCREEN VIEW (HIDDEN ON PRINT)                */}
      {/* ======================================================== */}
      <div className="no-print space-y-6">
        {/* Top Navigation & Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <Link
          href="/leads"
          className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" />
          Back to All Leads
        </Link>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="text-sm font-medium h-10 px-4 rounded-xl no-print cursor-pointer"
            title="Print Lead Summary / Save as PDF"
          >
            <Printer className="h-4 w-4 mr-1.5 text-slate-600" />
            Print / PDF
          </Button>

          {/* Sector Conversion Options */}
          {lead.sector === 'JOBS' ? (
            canAccessCandidates ? (
              lead.candidate?.id ? (
                <Link href={`/job-candidates/${lead.candidate.id}`}>
                  <Button size="sm" className="bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium h-10 px-4 rounded-xl">
                    <ExternalLink className="h-4 w-4 mr-1.5" />
                    View Candidate Profile
                  </Button>
                </Link>
              ) : (
                <Button
                  size="sm"
                  onClick={() => setIsConvertCandidateModalOpen(true)}
                  className="bg-rose-600 hover:bg-rose-700 text-white shadow-xs text-sm font-semibold h-10 px-4 rounded-xl"
                >
                  <UserCheck className="h-4 w-4 mr-1.5" />
                  Convert to Candidate
                </Button>
              )
            ) : null
          ) : canAccessStudents ? (
            lead.leadStatus === 'CONVERTED' || lead.student?.id ? (
              <Link href={`/students/${lead.student?.id || ''}`}>
                <Button size="sm" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium h-10 px-4 rounded-xl">
                  <ExternalLink className="h-4 w-4 mr-1.5" />
                  View Student Profile
                </Button>
              </Link>
            ) : (
              <Button
                size="sm"
                onClick={() => setIsConvertModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs text-sm font-semibold h-10 px-4 rounded-xl"
              >
                <UserCheck className="h-4 w-4 mr-1.5" />
                Convert to Student
              </Button>
            )
          ) : null}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setStatusModalOpen(true)}
            className="text-sm font-medium h-10 px-4 rounded-xl"
          >
            <RefreshCw className="h-4 w-4 mr-1.5 text-indigo-600" />
            Update Status
          </Button>

          {isPrivileged && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAssignAdminsModalOpen(true)}
              className="text-sm font-medium h-10 px-4 rounded-xl"
            >
              <ShieldCheck className="h-4 w-4 mr-1.5 text-slate-600" />
              Assign Admins
            </Button>
          )}

          <Link href={`/leads/${lead.id}/edit`}>
            <Button variant="outline" size="sm" className="text-sm font-medium h-10 px-4 rounded-xl">
              <Edit2 className="h-4 w-4 mr-1.5 text-slate-600" />
              Edit
            </Button>
          </Link>

          {isPrivileged && (
            <Button
              variant="danger"
              size="sm"
              onClick={() => setIsConfirmDeleteOpen(true)}
              className="h-10 w-10 p-0 rounded-xl"
              title="Delete Lead"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Main Candidate Header Card */}
      <Card className="border border-slate-200/80 shadow-sm">
        <CardContent className="p-6 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
                  {lead.sector === 'JOBS' ? 'Job Enquiry' : 'Education Enquiry'}
                </span>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {lead.studentName}
                </h1>
                <LeadStatusBadge status={lead.leadStatus} size="md" />
                <Badge variant="default" className="text-[11px]">{lead.source}</Badge>
                {(lead.referralPerson?.name || lead.referredByAgent?.name || lead.referredByAgentName) && (
                  <Link href="/referrals">
                    <Badge variant="orange" className="text-[11px] hover:opacity-90">
                      Referred by: {lead.referralPerson?.name || lead.referredByAgent?.name || lead.referredByAgentName}
                      {lead.referralType ? ` (${lead.referralType.charAt(0) + lead.referralType.slice(1).toLowerCase()})` : ''}
                    </Badge>
                  </Link>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500 pt-0.5 flex-wrap">
                <span className="flex items-center gap-1 font-semibold text-slate-800">
                  <Phone className="h-3.5 w-3.5 text-indigo-600" />
                  {lead.phoneNumber}
                </span>
                {lead.studentPlace && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {lead.studentPlace}
                  </span>
                )}
                <span className="flex items-center gap-1 text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  Created {formatDateTime(lead.createdAt)}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  Created By:{' '}
                  {lead.createdBy
                    ? `${lead.createdBy.name} (${
                        (lead.createdByRole || lead.createdBy.role) === 'SUPER_ADMIN'
                          ? 'Super Admin'
                          : (lead.createdByRole || lead.createdBy.role).charAt(0) +
                            (lead.createdByRole || lead.createdBy.role).slice(1).toLowerCase()
                      })`
                    : 'Unavailable'}
                </span>
              </div>
              {lead.sector !== 'JOBS' && (lead.leadStatus === 'CONVERTED' || lead.student?.id) && (
                <div className="mt-2 inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-emerald-200/80 bg-emerald-50/70 px-3 py-1.5 text-[11px] text-emerald-900">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    {lead.student?.convertedBy?.id &&
                    currentUser?.id &&
                    lead.student.convertedBy.id === currentUser.id
                      ? 'Student 360 was successfully created by you.'
                      : lead.student?.convertedBy
                        ? `Student 360 was converted by ${lead.student.convertedBy.name} (${
                            lead.student.convertedBy.role === 'SUPER_ADMIN'
                              ? 'Super Admin'
                              : lead.student.convertedBy.role.charAt(0) +
                                lead.student.convertedBy.role.slice(1).toLowerCase()
                          }).`
                        : 'Converted to Student 360.'}
                  </span>
                  {lead.student?.convertedAt && (
                    <span className="text-emerald-700">
                      Converted on: {formatDateTime(lead.student.convertedAt)}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Assignments Summary Cards */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Assigned Staff */}
              <div className="flex items-center justify-between gap-2.5 bg-slate-50/80 px-3 py-2 rounded-lg border border-slate-200/80 min-w-[180px]">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-50 text-indigo-700 font-semibold text-xs shrink-0">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="flex flex-col text-xs">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                      Assigned Staff
                    </span>
                    <span className="font-semibold text-slate-800 truncate max-w-[130px]">
                      {lead.calledBy?.name || 'Unassigned'}
                    </span>
                  </div>
                </div>
                {isPrivileged && (
                  <button
                    type="button"
                    onClick={() => setAssignAdminsModalOpen(true)}
                    className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer no-print shrink-0"
                  >
                    {lead.calledBy ? 'Reassign' : '+ Assign'}
                  </button>
                )}
              </div>

              {/* Assigned Admins */}
              <div className="flex flex-col gap-1.5 bg-slate-50/80 p-2.5 sm:p-3 rounded-xl border border-slate-200/80 min-w-[210px]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-indigo-600" />
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      Assigned Admins ({lead.assignedAdmins?.length || 0})
                    </span>
                  </div>
                  {isPrivileged && (
                    <button
                      type="button"
                      onClick={() => setAssignAdminsModalOpen(true)}
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer no-print"
                    >
                      + Manage
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  {lead.assignedAdmins && lead.assignedAdmins.length > 0 ? (
                    lead.assignedAdmins.map((item) => (
                      <span
                        key={item.id}
                        className="inline-flex items-center gap-1.5 bg-white border border-slate-200/90 hover:border-slate-300 text-slate-800 pl-2 pr-1.5 py-0.5 rounded-lg text-xs font-medium shadow-2xs transition-colors"
                        title={item.email}
                      >
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">
                          {item.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="truncate max-w-[120px]">{item.name}</span>
                        {isPrivileged && (
                          <button
                            type="button"
                            onClick={() => handleRemoveSingleAdmin(item.id, item.name)}
                            disabled={reassignAdminsMutation.isPending}
                            className="p-0.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer no-print"
                            title={`Remove ${item.name}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </span>
                    ))
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 italic text-xs">None assigned</span>
                      {isPrivileged && (
                        <button
                          type="button"
                          onClick={() => setAssignAdminsModalOpen(true)}
                          className="text-xs text-indigo-600 hover:underline font-medium cursor-pointer no-print"
                        >
                          Assign now
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Academic / Recruitment Profile */}
        <Card className="border border-slate-200">
          <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/40">
            <div className="flex items-center gap-2">
              {lead.sector === 'JOBS' ? (
                <>
                  <Briefcase className="h-4 w-4 text-rose-600" />
                  <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Recruitment & Job Preferences
                  </CardTitle>
                </>
              ) : (
                <>
                  <GraduationCap className="h-4 w-4 text-indigo-600" />
                  <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                    Academic Profile & Preferences
                  </CardTitle>
                </>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-2.5 text-xs">
            {lead.sector === 'JOBS' ? (
              <>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Job Preference / Role:</span>
                  <span className="font-semibold text-rose-700 text-right">
                    {lead.jobPreference || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Preferred Industry:</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.preferredIndustry || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Work Experience:</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.workExperience || 'Fresher'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Current Status:</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.currentEmploymentStatus || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Expected CTC:</span>
                  <span className="font-semibold text-emerald-700 text-right">
                    {lead.expectedSalary || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Expected Location:</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.expectedJobLocation || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Educational Qualification:</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.educationalQualification || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">
                    {getQualificationSubfieldMeta(lead.educationalQualification).label}:
                  </span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.streamSpecialisation || '—'}
                  </span>
                </div>
                {lead.skills && (
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Skills:</span>
                    <span className="font-medium text-slate-800 text-right">
                      {lead.skills}
                    </span>
                  </div>
                )}
                {lead.resumeUrl && (
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500 font-medium">Resume / CV:</span>
                    <a
                      href={lead.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-rose-600 hover:underline font-semibold flex items-center gap-1"
                    >
                      <ExternalLink className="h-3 w-3" />
                      View Resume
                    </a>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Interested Course</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {lead.courseDemanded || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Preferred College</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.preferredCollege || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">College Location</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.collegeLocation || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Country / State / Area</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.areaPreferred || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Academic Year</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.academicYear || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Budget Range</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.budgetRange || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Study Mode</span>
                  <span className="font-medium text-slate-800">
                    {formatStudyModeLabel(lead.studyMode) || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Parent Phone</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.parentPhone || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Educational Qualification</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.educationalQualification || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">
                    {getQualificationSubfieldMeta(lead.educationalQualification).label}
                  </span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.streamSpecialisation || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Passout Year</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.passoutYear ?? '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Percentage</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.percentage !== null && lead.percentage !== undefined ? `${lead.percentage}%` : '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">University / Board</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.universityBoard || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Mode (Online / Distance / Regular)</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.qualificationMode || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Additional Qualifications</span>
                  <span className="font-medium text-slate-800 text-right">
                    {lead.additionalQualifications || '—'}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Age / Gender</span>
                  <span className="font-medium text-slate-800 text-right">
                    {[lead.age ? `${lead.age} yrs` : null, formatGenderLabel(lead.gender) || null].filter(Boolean).join(' • ') || '—'}
                  </span>
                </div>
              </>
            )}
            <div className="flex flex-col pt-1">
              <span className="text-slate-500 font-medium mb-1">Address (City, District, etc.)</span>
              <span className="font-normal text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100 whitespace-pre-wrap leading-relaxed text-[11px]">
                {lead.address || 'No address provided'}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Follow-up & Schedule Card */}
        <Card className="border border-slate-200">
          <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/40">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-indigo-600" />
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Group 3 — Status, Follow-up &amp; Other Details
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-4 space-y-2.5 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Branch</span>
              <span className="font-medium text-slate-800">
                {formatBranchForExcel(lead.branch) || '—'}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Created By</span>
              <span className="font-medium text-slate-800 text-right">
                {lead.createdBy ? (
                  <>
                    {lead.createdBy.name} (
                    {(lead.createdByRole || lead.createdBy.role) === 'SUPER_ADMIN'
                      ? 'Super Admin'
                      : (lead.createdByRole || lead.createdBy.role).charAt(0) +
                        (lead.createdByRole || lead.createdBy.role).slice(1).toLowerCase()}
                    )
                    <span className="block text-[11px] font-normal text-slate-500">
                      {formatDateTime(lead.createdAt)}
                    </span>
                  </>
                ) : (
                  'Unavailable'
                )}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Assigned Staff</span>
              <span className="font-medium text-slate-800">
                {lead.calledBy?.name || 'Unassigned'}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Assigned Counsellor</span>
              <span className="font-medium text-slate-800">
                {lead.assignedCounsellor || '—'}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Last Call Date</span>
              <span className="font-medium text-slate-700">
                {formatDate(lead.previousFollowUp)}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Call Outcome</span>
              <span className="font-medium text-slate-800">
                {lead.callOutcome || '—'}
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Next Follow-up Date &amp; Time</span>
              <span
                className={
                  isOverdue
                    ? 'font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded text-[11px]'
                    : 'font-semibold text-slate-800'
                }
              >
                {formatDateTime(lead.nextFollowUp)}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Follow-up Priority</span>
              <span className="font-medium text-slate-800">
                {lead.followUpPriority || '—'}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Application Status</span>
              <span className="font-medium text-slate-800">
                {lead.applicationStatus || '—'}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Fee Discussion</span>
              <span className="font-medium text-slate-800">
                {lead.feeDiscussion || '—'}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">College Visit Date</span>
              <span className="font-medium text-slate-700">
                {formatDate(lead.collegeVisitDate)}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Admission Deadline</span>
              <span className="font-medium text-slate-700">
                {formatDate(lead.admissionDeadline)}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Admission Confirmed Date</span>
              <span className="font-medium text-slate-700">
                {formatDate(lead.admissionConfirmedDate)}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Lost Reason</span>
              <span className="font-medium text-slate-800 text-right">
                {lead.lostReason || '—'}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Next Action</span>
              <span className="font-medium text-slate-800 text-right">
                {lead.nextAction || '—'}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Last Status Update</span>
              <span className="font-medium text-slate-700">
                {formatDateTime(lead.lastUpdate)}
              </span>
            </div>

            <div className="flex flex-col pt-1.5">
              <span className="text-slate-600 font-semibold mb-1 flex items-center gap-1 text-[11px]">
                <MessageSquare className="h-3 w-3 text-slate-400" />
                Student Response / Feedback
              </span>
              <p className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-slate-700 italic text-[11px] leading-relaxed">
                {lead.feedback || 'No feedback logged yet.'}
              </p>
            </div>

            <div className="flex flex-col pt-1">
              <span className="text-slate-600 font-semibold mb-1 text-[11px]">
                Remarks
              </span>
              <p className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-slate-700 whitespace-pre-wrap text-[11px] leading-relaxed">
                {lead.remarks || 'No remarks recorded.'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Documents & Referral Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="border border-slate-200 lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/40 flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-rose-600" />
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Documents
              </CardTitle>
            </div>
            {lead.documents && lead.documents.length > 0 && (
              <div className="flex items-center gap-1.5">
                <Badge variant="success" size="sm">
                  {lead.documents.filter((d) => d.status === 'SUBMITTED').length} Submitted
                </Badge>
                <Badge variant="warning" size="sm">
                  {lead.documents.filter((d) => d.status === 'PENDING').length} Pending
                </Badge>
              </div>
            )}
          </CardHeader>
          <CardContent className="p-0">
            {!lead.documents || lead.documents.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No documents added for this enquiry yet. Click <span className="font-semibold text-slate-600">Edit Lead</span> to add documents.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {lead.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs hover:bg-slate-50/70"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          doc.status === 'SUBMITTED' ? 'text-emerald-500' : 'text-amber-500'
                        }`}
                      />
                      <span className="font-semibold text-slate-900 truncate">
                        {doc.documentName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="default" size="sm">
                        {doc.documentType === 'HARD_COPY' ? 'Hard Copy' : 'Soft Copy'}
                      </Badge>
                      <Badge
                        variant={doc.status === 'SUBMITTED' ? 'success' : 'warning'}
                        size="sm"
                      >
                        {doc.status === 'SUBMITTED' ? 'Submitted' : 'Pending'}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border border-slate-200">
          <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/40">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-indigo-600" />
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Referral Information
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-4 text-xs space-y-2.5">
            {lead.referralPerson?.name || lead.referredByAgent?.name || lead.referredByAgentName ? (
              <>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Referred By</span>
                  <Badge variant="orange" size="sm">
                    {lead.referralType
                      ? lead.referralType.charAt(0) + lead.referralType.slice(1).toLowerCase()
                      : 'Agent'}
                  </Badge>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Referring Person</span>
                  <span className="font-semibold text-slate-900">
                    {lead.referralPerson?.name || lead.referredByAgent?.name || lead.referredByAgentName}
                  </span>
                </div>
                <div className="pt-1">
                  <Link
                    href="/referrals"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline"
                  >
                    View all referrals <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </>
            ) : (
              <p className="text-slate-400 italic py-2">
                No referral recorded for this enquiry.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Lead Deadline Reminders */}
      <EntityRemindersCard
        leadId={lead.id}
        entityName={lead.studentName}
        sector={lead.sector}
        defaultAssignedToId={lead.calledById}
        defaultTaskType="FOLLOW_UP"
      />

      {/* Status History Timeline Card */}
      <Card className="border border-slate-200">
        <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/40">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Status Change History & Audit Trail
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {!lead.statusHistory || lead.statusHistory.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-xs">
              <p>No status changes have been recorded yet for this lead.</p>
            </div>
          ) : (
            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {lead.statusHistory.map((history) => (
                <div key={history.id} className="relative flex flex-col gap-1">
                  <div className="absolute -left-[23px] top-1 h-3 w-3 rounded-full border-2 border-indigo-600 bg-white" />
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-900">
                      {history.changedBy?.name || 'Staff User'}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      updated status to
                    </span>
                    <LeadStatusBadge status={history.toStatus} size="sm" />
                    {history.fromStatus && (
                      <span className="text-[10px] text-slate-400">
                        (was: {history.fromStatus})
                      </span>
                    )}
                    <span className="text-[10px] text-slate-400 ml-auto">
                      {formatDateTime(history.createdAt)}
                    </span>
                  </div>
                  {history.remarks && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-md border border-slate-100 mt-1">
                      {history.remarks}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      </div>

      {/* Assign Admins Modal */}
      {isPrivileged && (
        <AssignLeadAdminsModal
          isOpen={assignAdminsModalOpen}
          onClose={() => setAssignAdminsModalOpen(false)}
          leadId={lead.id}
          leadTitle={lead.studentName}
          initialCalledById={lead.calledById}
          initialAdminIds={lead.assignedAdmins?.map((a) => a.id) || []}
        />
      )}

      {/* Status Modal */}
      <LeadStatusModal
        lead={lead}
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
      />

      {/* Convert to Student Modal */}
      {isConvertModalOpen && (
        <ConvertToStudentModal
          isOpen={isConvertModalOpen}
          onClose={() => setIsConvertModalOpen(false)}
          lead={lead}
        />
      )}

      {/* Convert to Job Candidate Modal */}
      {isConvertCandidateModalOpen && (
        <ConvertLeadToCandidateModal
          isOpen={isConvertCandidateModalOpen}
          onClose={() => setIsConvertCandidateModalOpen(false)}
          lead={lead}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isConfirmDeleteOpen}
        onClose={() => setIsConfirmDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Student Lead"
        message={
          lead ? (
            <span>
              Are you sure you want to permanently delete the enquiry for{' '}
              <strong className="text-slate-900">{lead.studentName}</strong>?
              All follow-ups and records associated with this lead will be removed permanently.
            </span>
          ) : null
        }
        confirmText="Delete Lead"
        variant="danger"
        isLoading={deleteLeadMutation.isPending}
      />
    </div>
  );
}
