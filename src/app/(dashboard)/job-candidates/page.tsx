'use client';

import React, { useState } from 'react';
import { Briefcase, Download, Printer } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Pagination } from '@/components/common/Pagination';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useToast } from '@/components/common/Toast';
import { candidatesApi } from '@/features/candidates/api/candidates.api';
import { CandidateFilters } from '@/features/candidates/components/CandidateFilters';
import { CandidateTable } from '@/features/candidates/components/CandidateTable';
import { UpdateCandidateStatusModal } from '@/features/candidates/components/UpdateCandidateStatusModal';
import { MarkJoinedModal } from '@/features/candidates/components/MarkJoinedModal';
import { useCandidates, useDeleteCandidate } from '@/features/candidates/hooks/useCandidates';
import { JobCandidate, QueryCandidatesParams } from '@/features/candidates/types/candidate.types';
import { getErrorMessage } from '@/lib/api/errors';
import { exportToCsv, formatDate } from '@/lib/utils';

export default function JobCandidatesPage() {
  const toast = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [selectedCandidateForStatus, setSelectedCandidateForStatus] = useState<JobCandidate | null>(null);
  const [selectedCandidateForJoined, setSelectedCandidateForJoined] = useState<JobCandidate | null>(null);
  const [candidateToDelete, setCandidateToDelete] = useState<JobCandidate | null>(null);

  const deleteCandidateMutation = useDeleteCandidate();

  const [filters, setFilters] = useState<QueryCandidatesParams>({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const { data, isLoading, isError, error, refetch } = useCandidates(filters);

  const handleFilterChange = (newFilters: Partial<QueryCandidatesParams>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters({
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      search: undefined,
      status: undefined,
      assignedAgentId: undefined,
      jobPreference: undefined,
      branch: undefined,
    });
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const firstBatch = await candidatesApi.getCandidates({
        ...filters,
        page: 1,
        limit: 5000,
      });

      if (!firstBatch?.data || firstBatch.data.length === 0) {
        toast.error('No candidates available to export matching current filters');
        return;
      }

      let allRecords = [...firstBatch.data];

      if (firstBatch.meta.totalPages > 1) {
        const remainingPagePromises = [];
        for (let p = 2; p <= firstBatch.meta.totalPages; p++) {
          remainingPagePromises.push(
            candidatesApi.getCandidates({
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

      const exportRows = allRecords.map((c, index) => ({
        'S.No': index + 1,
        'Full Name': c.name,
        'Phone Number': c.phone,
        'Alternate Phone': c.alternatePhone || '',
        'Email Address': c.email || '',
        'Target Job Role': c.jobPreference || '',
        'Preferred Industry': c.preferredIndustry || '',
        'Work Experience': c.workExperience || 'Fresher',
        'Current Status': c.currentEmploymentStatus || '',
        'Educational Qualification': c.educationalQualification || '',
        'Location': c.currentLocation || '',
        'Expected Location': c.expectedJobLocation || '',
        'Current Salary': c.currentSalary || '',
        'Expected Salary': c.expectedSalary || '',
        'Skills': c.skills || '',
        'Recruitment Stage': c.status.replace(/_/g, ' '),
        'Assigned Agent': c.assignedAgent?.name || 'Unassigned',
        'Supervising Admins': c.assignedAdmins?.map((a) => a.name).join('; ') || 'None',
        'Enrollment Date': formatDate(c.convertedAt || c.createdAt),
        'Remarks': c.remarks || '',
      }));

      exportToCsv(`job_candidates_export_${new Date().toISOString().slice(0, 10)}`, exportRows);
      toast.success(`Successfully exported ${exportRows.length} candidates to CSV`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Official Print Header */}
      <div className="print-only mb-6 border-b-2 border-slate-900 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">AMIGOS RECRUITMENT CRM</h1>
            <p className="text-xs uppercase font-bold text-slate-600 tracking-wider">
              Job Candidates Directory & Pipeline Report
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">
              Printed: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-[11px] text-slate-500">Total Pipeline Records: {data?.meta.total || 0}</p>
          </div>
        </div>
      </div>

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Job Candidates
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track candidates through screening, interviews, company shortlists, offers, and joining
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <Printer className="h-4 w-4 mr-1.5 text-slate-500" />
            Print Report
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={isExporting || isLoading || !data?.data?.length}
            className="border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4 mr-1.5 text-slate-500" />
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </Button>
        </div>
      </div>

      {/* Filters */}
      <CandidateFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* Table & Content */}
      <Card className="border border-slate-200/80 shadow-xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton columns={7} rows={8} />
            </div>
          ) : isError ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-rose-600 mb-2">
                Failed to load candidate records
              </p>
              <p className="text-xs text-slate-500 mb-4">{getErrorMessage(error)}</p>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                Retry
              </Button>
            </div>
          ) : !data || data.data.length === 0 ? (
            <div className="py-16 text-center">
              <Briefcase className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No candidates found</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Convert job leads or adjust your search filter criteria.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <CandidateTable
                candidates={data.data}
                onOpenStatusModal={(c) => setSelectedCandidateForStatus(c)}
                onOpenMarkJoinedModal={(c) => setSelectedCandidateForJoined(c)}
                onDeleteCandidate={(c) => setCandidateToDelete(c)}
                currentPage={filters.page || 1}
                pageSize={filters.limit || 10}
              />
            </div>
          )}

          {data && data.meta.totalPages > 1 && (
            <div className="p-4 border-t border-slate-100 flex items-center justify-between no-print">
              <p className="text-xs text-slate-500">
                Showing {((data.meta.page - 1) * data.meta.limit) + 1} to{' '}
                {Math.min(data.meta.page * data.meta.limit, data.meta.total)} of{' '}
                {data.meta.total} candidate records
              </p>
              <Pagination
                page={data.meta.page}
                limit={data.meta.limit}
                total={data.meta.total}
                totalPages={data.meta.totalPages}
                onPageChange={(page) => handleFilterChange({ page })}
                onLimitChange={(limit) => handleFilterChange({ limit, page: 1 })}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      {selectedCandidateForStatus && (
        <UpdateCandidateStatusModal
          isOpen={!!selectedCandidateForStatus}
          onClose={() => setSelectedCandidateForStatus(null)}
          candidate={selectedCandidateForStatus}
          onJoinedSelected={() => {
            const c = selectedCandidateForStatus;
            setSelectedCandidateForStatus(null);
            setSelectedCandidateForJoined(c);
          }}
        />
      )}

      {selectedCandidateForJoined && (
        <MarkJoinedModal
          isOpen={!!selectedCandidateForJoined}
          onClose={() => setSelectedCandidateForJoined(null)}
          candidate={selectedCandidateForJoined}
        />
      )}

      {/* Delete Candidate Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!candidateToDelete}
        onClose={() => setCandidateToDelete(null)}
        onConfirm={async () => {
          if (!candidateToDelete) return;
          try {
            await deleteCandidateMutation.mutateAsync(candidateToDelete.id);
            toast.success(`Candidate "${candidateToDelete.name}" deleted successfully`);
            setCandidateToDelete(null);
            refetch();
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete candidate');
          }
        }}
        title="Delete Job Candidate"
        message={
          candidateToDelete ? (
            <span>
              Are you sure you want to delete job candidate{' '}
              <strong className="text-slate-900">{candidateToDelete.name}</strong> ({candidateToDelete.phone})?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                This action is irreversible and permanently deletes the candidate dossier and application history.
              </span>
            </span>
          ) : null
        }
        confirmText="Delete Candidate"
        variant="danger"
        isLoading={deleteCandidateMutation.isPending}
      />
    </div>
  );
}
