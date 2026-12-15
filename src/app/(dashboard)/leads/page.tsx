'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Download, Plus, Printer } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { TableSkeleton } from '@/components/common/Skeleton';
import { Pagination } from '@/components/common/Pagination';
import { useToast } from '@/components/common/Toast';
import { leadsApi } from '@/features/leads/api/leads.api';
import { LeadFilters } from '@/features/leads/components/LeadFilters';
import { LeadStatusModal } from '@/features/leads/components/LeadStatusModal';
import { LeadTable } from '@/features/leads/components/LeadTable';
import { AssignLeadAdminsModal } from '@/features/leads/components/AssignLeadAdminsModal';
import { useDeleteLead, useLeads } from '@/features/leads/hooks/useLeads';
import { Lead, QueryLeadsDto } from '@/features/leads/types/lead.types';
import { ConvertToStudentModal } from '@/features/students/components/ConvertToStudentModal';
import { ConvertLeadToCandidateModal } from '@/features/candidates/components/ConvertLeadToCandidateModal';
import { getErrorMessage, isAuthError } from '@/lib/api/errors';
import { exportToCsv, formatDate, formatDateTime } from '@/lib/utils';

export default function LeadsPage() {
  const toast = useToast();
  const [filters, setFilters] = useState<QueryLeadsDto>({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const [selectedStatusLead, setSelectedStatusLead] = useState<Lead | null>(null);
  const [leadToAssign, setLeadToAssign] = useState<Lead | null>(null);
  const [leadToDelete, setLeadToDelete] = useState<Lead | null>(null);
  const [leadToConvert, setLeadToConvert] = useState<Lead | null>(null);
  const [leadToConvertCandidate, setLeadToConvertCandidate] = useState<Lead | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const { data, isLoading, isError, error, refetch } = useLeads(filters);
  const deleteLeadMutation = useDeleteLead();

  const handleFilterChange = (newFilters: Partial<QueryLeadsDto>) => {
    setFilters((prev: QueryLeadsDto) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters({
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      search: undefined,
      leadStatus: undefined,
      studyMode: undefined,
      source: undefined,
      calledById: undefined,
      courseDemanded: undefined,
      branch: undefined,
      academicYear: undefined,
    });
  };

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
      setLeadToDelete(null);
    }
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      // 1. Fetch first batch of records
      const firstBatch = await leadsApi.getLeads({
        ...filters,
        page: 1,
        limit: 5000,
      });

      if (!firstBatch?.data || firstBatch.data.length === 0) {
        toast.error('No leads available to export matching current filters');
        return;
      }

      let allRecords = [...firstBatch.data];

      // 2. If records span across multiple pages, fetch remaining pages
      if (firstBatch.meta.totalPages > 1) {
        const remainingPagePromises = [];
        for (let p = 2; p <= firstBatch.meta.totalPages; p++) {
          remainingPagePromises.push(
            leadsApi.getLeads({
              ...filters,
              page: p,
              limit: 5000,
            }),
          );
        }
        const remainingBatches = await Promise.all(remainingPagePromises);
        for (const batch of remainingBatches) {
          if (batch?.data) {
            allRecords = allRecords.concat(batch.data);
          }
        }
      }

      const exportRows = allRecords.map((lead, index) => ({
        'S.No': index + 1,
        'Sector': lead.sector || 'EDUCATION',
        'Lead Name': lead.studentName,
        'Phone Number': lead.phoneNumber,
        'Email Address': lead.email || '',
        'Place / City': lead.currentLocation || lead.studentPlace || '',
        'Address': lead.address || '',
        'Course Demanded': lead.courseDemanded || '',
        'Study Mode': lead.studyMode || '',
        'Job Preference': lead.jobPreference || '',
        'Preferred Industry': lead.preferredIndustry || '',
        'Work Experience': lead.workExperience || '',
        'Expected Salary': lead.expectedSalary || '',
        'Expected Location': lead.expectedJobLocation || '',
        'Skills': lead.skills || '',
        'Educational Qualification': lead.educationalQualification || '',
        'Preferred Area': lead.areaPreferred || '',
        'Lead Status': lead.leadStatus,
        'Lead Source': lead.source,
        'Assigned Staff': lead.calledBy?.name || 'Unassigned',
        'Supervising Admins': lead.assignedAdmins?.map((a) => a.name).join('; ') || 'None',
        'Next Follow-Up Date': lead.nextFollowUp ? formatDateTime(lead.nextFollowUp) : '',
        'Previous Follow-Up': lead.previousFollowUp ? formatDateTime(lead.previousFollowUp) : '',
        'Remarks': lead.remarks || '',
        'Feedback': lead.feedback || '',
        'Registered Date': formatDate(lead.createdAt),
      }));

      exportToCsv(`leads_export_${new Date().toISOString().slice(0, 10)}`, exportRows);
      toast.success(`Successfully exported ${exportRows.length} leads to CSV`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Official Print Header */}
      <div className="print-only mb-6 border-b-2 border-slate-900 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">AMIGOS CRM</h1>
            <p className="text-xs uppercase font-bold text-slate-600 tracking-wider">
              Student Leads Summary & Status Directory Report
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">
              Printed: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-[11px] text-slate-500">Total Filtered Records: {data?.meta.total || 0}</p>
          </div>
        </div>
      </div>

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Student Leads
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage inquiries, assign follow-ups, and track student admissions progress
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            disabled={isLoading || !data?.data?.length}
            className="h-10 px-4 text-sm font-medium rounded-xl cursor-pointer"
            title="Print Leads Report / Save as PDF"
          >
            <Printer className="h-4 w-4 mr-1.5 text-slate-500" />
            Print Report
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={isLoading || isExporting || !data?.data?.length}
            isLoading={isExporting}
            className="h-10 px-4 text-sm font-medium rounded-xl"
          >
            <Download className="h-4 w-4 mr-1.5 text-slate-500" />
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </Button>
          <Link href="/leads/new">
            <Button size="sm" className="h-10 px-4 text-sm font-semibold rounded-xl shadow-xs">
              <Plus className="h-4 w-4 mr-1.5" />
              New Student Lead
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="no-print">
        <LeadFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
        />
      </div>

      {/* Leads Table Container */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <TableSkeleton rows={8} cols={7} />
          ) : isError ? (
            <div className="p-8 text-center text-xs space-y-3">
              <p className="text-rose-600 font-medium">
                {getErrorMessage(error)}
              </p>
              {isAuthError(error) ? (
                <Link
                  href="/login"
                  className="inline-block px-4 py-2 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 transition-colors text-xs"
                >
                  Sign In to Your Account
                </Link>
              ) : (
                <button
                  onClick={() => refetch()}
                  className="underline font-semibold text-slate-700 hover:text-slate-900 ml-1"
                >
                  Retry Loading Leads
                </button>
              )}
            </div>
          ) : !data?.data.length ? (
            <EmptyState
              title="No Student Leads Found"
              description="No leads match your current search or filter criteria. Try clearing filters or create a new lead."
              actionLabel="Add Student Lead"
              onAction={() => (window.location.href = '/leads/new')}
            />
          ) : (
            <>
              <LeadTable
                leads={data.data}
                currentPage={data.meta.page}
                pageSize={data.meta.limit}
                onOpenStatusModal={(lead) => setSelectedStatusLead(lead)}
                onOpenAssignModal={(lead) => setLeadToAssign(lead)}
                onDeleteLead={(lead) => setLeadToDelete(lead)}
                onConvertLead={(lead) => setLeadToConvert(lead)}
                onConvertCandidate={(lead) => setLeadToConvertCandidate(lead)}
              />
              <Pagination
                page={data.meta.page}
                limit={data.meta.limit}
                total={data.meta.total}
                totalPages={data.meta.totalPages}
                onPageChange={(page) => handleFilterChange({ page })}
                onLimitChange={(limit) => handleFilterChange({ limit, page: 1 })}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Status & Follow-Up Modal */}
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
              <strong className="text-slate-900">{leadToDelete.studentName}</strong>? This action will remove all follow-up history and cannot
              be undone.
            </span>
          ) : null
        }
        confirmText="Permanently Delete"
        variant="danger"
        isLoading={deleteLeadMutation.isPending}
      />
    </div>
  );
}
