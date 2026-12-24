'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  Flame,
  Printer,
  Snowflake,
  SunMedium,
  Users,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { LeadStatusModal } from '@/features/leads/components/LeadStatusModal';
import { LeadTable } from '@/features/leads/components/LeadTable';
import { AssignLeadAdminsModal } from '@/features/leads/components/AssignLeadAdminsModal';
import { TodayFollowUpReminders } from '@/features/leads/components/TodayFollowUpReminders';
import { useDeleteLead, useFollowUpReminders, useLeads } from '@/features/leads/hooks/useLeads';
import { Lead } from '@/features/leads/types/lead.types';
import { UserRoleBadge } from '@/features/users/components/UserRoleBadge';
import { ConvertToStudentModal } from '@/features/students/components/ConvertToStudentModal';
import { ConvertLeadToCandidateModal } from '@/features/candidates/components/ConvertLeadToCandidateModal';
import { EducationDashboard } from '@/features/education/components/EducationDashboard';
import { getErrorMessage } from '@/lib/api/errors';
import { useBranchAccess } from '@/lib/constants/branches';

export default function DashboardPage() {
  const { user, isPrivileged, activeSector, hasFeature } = useAuth();
  const { isSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();
  const canQueryLeads = activeSector !== 'EDUCATION' && hasFeature('leads');
  const canQueryReminders =
    activeSector !== 'EDUCATION' &&
    (hasFeature('leads') || hasFeature('notifications'));
  const [selectedBranch, setSelectedBranch] = useState<string>('ALL');
  const toast = useToast();
  const [selectedStatusLead, setSelectedStatusLead] = useState<Lead | null>(null);
  const [leadToAssign, setLeadToAssign] = useState<Lead | null>(null);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [leadToConvert, setLeadToConvert] = useState<Lead | null>(null);
  const [leadToConvertCandidate, setLeadToConvertCandidate] = useState<Lead | null>(null);

  const branchQuery =
    isSuperAdmin || accessibleBranches.length > 1
      ? selectedBranch !== 'ALL'
        ? selectedBranch
        : undefined
      : defaultBranch;

  // Queries for stats
  const { data: allLeadsData, isLoading: isLoadingAll } = useLeads(
    {
      limit: 5,
      ...(branchQuery ? { branch: branchQuery } : {}),
    },
    { enabled: canQueryLeads },
  );
  const { data: hotLeadsData } = useLeads(
    {
      leadStatus: 'HOT',
      limit: 1,
      ...(branchQuery ? { branch: branchQuery } : {}),
    },
    { enabled: canQueryLeads },
  );
  const { data: warmLeadsData } = useLeads(
    {
      leadStatus: 'WARM',
      limit: 1,
      ...(branchQuery ? { branch: branchQuery } : {}),
    },
    { enabled: canQueryLeads },
  );
  const { data: coldLeadsData } = useLeads(
    {
      leadStatus: 'COLD',
      limit: 1,
      ...(branchQuery ? { branch: branchQuery } : {}),
    },
    { enabled: canQueryLeads },
  );

  // Query for today's and overdue follow-up reminders
  const reminderParams = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).toISOString();
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).toISOString();
    return { todayStart, todayEnd, ...(branchQuery ? { branch: branchQuery } : {}) };
  }, [branchQuery]);

  const { data: remindersData, isLoading: isLoadingReminders } = useFollowUpReminders(
    reminderParams,
    { enabled: canQueryReminders },
  );

  const deleteLeadMutation = useDeleteLead();

  const handleConfirmDelete = async () => {
    if (!leadToDelete) return;
    try {
      await deleteLeadMutation.mutateAsync(leadToDelete.id);
      toast.success(
        `Enquiry for "${leadToDelete.studentName}" deleted successfully`,
      );
      setLeadToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const totalLeads = allLeadsData?.meta.total ?? 0;
  const hotLeads = hotLeadsData?.meta.total ?? 0;
  const warmLeads = warmLeadsData?.meta.total ?? 0;
  const coldLeads = coldLeadsData?.meta.total ?? 0;

  if (activeSector === 'EDUCATION') {
    return <EducationDashboard />;
  }

  return (
    <div className="space-y-6">
      {/* Official Print Header */}
      <div className="print-only mb-6 border-b-2 border-slate-900 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">AMIGOS CRM</h1>
            <p className="text-xs uppercase font-bold text-slate-600 tracking-wider">
              Admissions Pipeline & Operations Daily Summary Report
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">
              Printed: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-[11px] text-slate-500">Generated by: {user?.name} ({user?.role})</p>
          </div>
        </div>
      </div>

      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white text-slate-900 p-6 sm:p-7 rounded-2xl shadow-xs border border-slate-200/90 print:border-slate-300">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Welcome back, {user?.name}
            </h1>
            {user && <UserRoleBadge role={user.role} />}
          </div>
          <p className="text-sm text-slate-600">
            {isPrivileged
              ? 'Complete visibility over student admissions leads, staff allocations, and conversions.'
              : 'Here are the candidate leads currently assigned to you for proactive follow-up.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {(isSuperAdmin || accessibleBranches.length > 1) ? (
            <select
              aria-label="Filter dashboard by branch"
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-rose-500/20 no-print"
            >
              <option value="ALL">All Branches</option>
              {accessibleBranches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          ) : (
            <span className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
              Branch: {defaultBranch}
            </span>
          )}

          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => window.print()}
            className="bg-white hover:bg-slate-50 text-slate-700 border-slate-300 font-medium no-print cursor-pointer"
            title="Print or Save PDF Report"
          >
            <Printer className="h-4 w-4 mr-1.5 text-slate-600" />
            Print Report
          </Button>

          <Link href="/notifications" className="no-print">
            <Button size="md" className="bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-xs">
              <Bell className="h-4 w-4 mr-1.5" />
              Notifications
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border border-slate-200/80 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="p-4 sm:p-5 pb-1">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Leads</span>
              <div className="h-9 w-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <Users className="h-4.5 w-4.5" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 pt-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {isLoadingAll ? '...' : totalLeads}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {isPrivileged ? 'Across entire CRM' : 'Assigned to your queue'}
            </p>
          </CardContent>
        </Card>

        <Card className="border border-slate-200/80 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="p-4 sm:p-5 pb-1">
            <div className="flex items-center justify-between text-rose-600">
              <span className="text-xs font-semibold uppercase tracking-wider text-rose-500">Hot Leads</span>
              <div className="h-9 w-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                <Flame className="h-4.5 w-4.5" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 pt-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-rose-600">
              {hotLeads}
            </div>
            <p className="text-xs text-rose-500/80 mt-1">High conversion priority</p>
          </CardContent>
        </Card>

        <Card className="border border-slate-200/80 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="p-4 sm:p-5 pb-1">
            <div className="flex items-center justify-between text-amber-600">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-500">Warm Leads</span>
              <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <SunMedium className="h-4.5 w-4.5" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 pt-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-600">
              {warmLeads}
            </div>
            <p className="text-xs text-amber-500/80 mt-1">Evaluating courses & colleges</p>
          </CardContent>
        </Card>

        <Card className="border border-slate-200/80 shadow-sm hover:shadow transition-shadow">
          <CardHeader className="p-4 sm:p-5 pb-1">
            <div className="flex items-center justify-between text-sky-600">
              <span className="text-xs font-semibold uppercase tracking-wider text-sky-500">Cold Leads</span>
              <div className="h-9 w-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                <Snowflake className="h-4.5 w-4.5" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 pt-0">
            <div className="text-2xl sm:text-3xl font-extrabold text-sky-600">
              {coldLeads}
            </div>
            <p className="text-xs text-sky-500/80 mt-1">Low interest / deferred</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's & Overdue Follow-up Reminders */}
      <TodayFollowUpReminders
        todayReminders={remindersData?.today ?? []}
        overdueReminders={remindersData?.overdue ?? []}
        deadlineUpcoming={remindersData?.deadlineReminders?.upcoming ?? []}
        deadlineOverdue={remindersData?.deadlineReminders?.overdue ?? []}
        isLoading={isLoadingReminders}
        onOpenStatusModal={(lead) => setSelectedStatusLead(lead)}
      />

      {/* Recent Leads Table Card */}
      <Card className="overflow-hidden border border-slate-200/80 shadow-sm">
        <CardHeader className="py-4 px-6 flex flex-row items-center justify-between border-b border-slate-100 bg-slate-50/50">
          <div>
            <CardTitle className="text-sm font-semibold uppercase tracking-wider text-slate-800">Recent Student Inquiries</CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest candidate inquiries registered in the CRM
            </p>
          </div>
          <Link href="/leads">
            <Button variant="outline" size="sm" className="text-xs font-medium">
              View All ({totalLeads})
            </Button>
          </Link>
        </CardHeader>

        <CardContent className="p-0">
          {isLoadingAll ? (
            <TableSkeleton rows={5} cols={7} />
          ) : !allLeadsData?.data.length ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No student leads registered yet. Click &quot;New Student Lead&quot; to add your first inquiry.
            </div>
          ) : (
            <LeadTable
              leads={allLeadsData.data}
              currentPage={1}
              pageSize={5}
              onOpenStatusModal={(lead) => setSelectedStatusLead(lead)}
              onOpenAssignModal={(lead) => setLeadToAssign(lead)}
              onDeleteLead={(lead) => setLeadToDelete(lead)}
              onConvertLead={(lead) => setLeadToConvert(lead)}
              onConvertCandidate={(lead) => setLeadToConvertCandidate(lead)}
            />
          )}
        </CardContent>
      </Card>

      {/* Quick Status Modal */}
      <LeadStatusModal
        lead={selectedStatusLead}
        isOpen={!!selectedStatusLead}
        onClose={() => setSelectedStatusLead(null)}
      />

      {/* Assign Staff & Collaborators Modal */}
      {leadToAssign && (
        <AssignLeadAdminsModal
          isOpen={!!leadToAssign}
          onClose={() => setLeadToAssign(null)}
          leadId={leadToAssign.id}
          leadTitle={leadToAssign.studentName}
          initialCalledById={leadToAssign.calledById}
          initialAdminIds={leadToAssign.assignedAdmins?.map((a) => a.id) || []}
        />
      )}

      {/* Convert to Student Modal */}
      {leadToConvert && (
        <ConvertToStudentModal
          lead={leadToConvert}
          isOpen={!!leadToConvert}
          onClose={() => setLeadToConvert(null)}
        />
      )}

      {/* Convert to Job Candidate Modal */}
      {leadToConvertCandidate && (
        <ConvertLeadToCandidateModal
          lead={leadToConvertCandidate}
          isOpen={!!leadToConvertCandidate}
          onClose={() => setLeadToConvertCandidate(null)}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!leadToDelete}
        onClose={() => setLeadToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Student Lead"
        message={
          leadToDelete ? (
            <span>
              Are you sure you want to permanently delete the enquiry for{' '}
              <strong className="text-slate-900">{leadToDelete.studentName}</strong>? This action cannot be undone.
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
