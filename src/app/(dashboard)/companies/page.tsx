'use client';

import React, { useState } from 'react';
import { Building2, Download, Plus, Printer } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Pagination } from '@/components/common/Pagination';
import { TableSkeleton } from '@/components/common/Skeleton';
import { useToast } from '@/components/common/Toast';
import { companiesApi } from '@/features/companies/api/companies.api';
import { CompanyFilters } from '@/features/companies/components/CompanyFilters';
import { CompanyTable } from '@/features/companies/components/CompanyTable';
import { CreateCompanyModal } from '@/features/companies/components/CreateCompanyModal';
import { EditCompanyModal } from '@/features/companies/components/EditCompanyModal';
import { useCompanies, useDeleteCompany } from '@/features/companies/hooks/useCompanies';
import { Company, QueryCompaniesParams } from '@/features/companies/types/company.types';
import { getErrorMessage } from '@/lib/api/errors';
import { exportToCsv, formatDate } from '@/lib/utils';

export default function CompaniesPage() {
  const toast = useToast();
  const [isExporting, setIsExporting] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [companyToEdit, setCompanyToEdit] = useState<Company | null>(null);
  const [companyToDelete, setCompanyToDelete] = useState<Company | null>(null);

  const deleteCompanyMutation = useDeleteCompany();

  const [filters, setFilters] = useState<QueryCompaniesParams>({
    page: 1,
    limit: 10,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const { data, isLoading, isError, error, refetch } = useCompanies(filters);

  const handleFilterChange = (newFilters: Partial<QueryCompaniesParams>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters({
      page: 1,
      limit: 10,
      sortBy: 'createdAt',
      sortOrder: 'desc',
      search: undefined,
      industry: undefined,
      status: undefined,
      branch: undefined,
    });
  };

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const firstBatch = await companiesApi.getCompanies({
        ...filters,
        page: 1,
        limit: 5000,
      });

      if (!firstBatch?.data || firstBatch.data.length === 0) {
        toast.error('No companies available to export matching current filters');
        return;
      }

      let allRecords = [...firstBatch.data];

      if (firstBatch.meta.totalPages > 1) {
        const remainingPagePromises = [];
        for (let p = 2; p <= firstBatch.meta.totalPages; p++) {
          remainingPagePromises.push(
            companiesApi.getCompanies({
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
        'Company Name': c.name,
        'Industry Sector': c.industry || '',
        'Company Type': c.companyType || '',
        'Contact Person': c.contactPerson || '',
        'Contact Phone': c.contactNumber || '',
        'Official Email': c.officialEmail || '',
        'Website': c.website || '',
        'City': c.city || '',
        'State': c.state || '',
        'Country': c.country || '',
        'Address': c.address || '',
        'Status': c.status,
        'Total Vacancies': c.vacancies?.length || 0,
        'Active Openings': c.vacancies?.filter((v) => v.status === 'OPEN').length || 0,
        'Total Employees': c.employees?.length || 0,
        'CRM Placements': c.placements?.length || 0,
        'Registration Date': formatDate(c.createdAt),
      }));

      exportToCsv(`companies_export_${new Date().toISOString().slice(0, 10)}`, exportRows);
      toast.success(`Successfully exported ${exportRows.length} companies to CSV`);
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
              Partner Companies & Placement Directory Report
            </p>
          </div>
          <div className="text-right text-xs text-slate-600">
            <p className="font-semibold">
              Printed: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
            <p className="text-[11px] text-slate-500">Total Partner Companies: {data?.meta.total || 0}</p>
          </div>
        </div>
      </div>

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Companies
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage partner companies, post job openings, track employees, and review placement records
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="border-slate-200 text-slate-700 hover:bg-slate-50 text-xs"
          >
            <Printer className="h-4 w-4 mr-1.5 text-slate-500" />
            Print Report
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={isExporting || isLoading || !data?.data?.length}
            className="border-slate-200 text-slate-700 hover:bg-slate-50 text-xs"
          >
            <Download className="h-4 w-4 mr-1.5 text-slate-500" />
            {isExporting ? 'Exporting...' : 'Export CSV'}
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add Company
          </Button>
        </div>
      </div>

      {/* Filters */}
      <CompanyFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* Table & Content */}
      <Card className="border border-slate-200/80 shadow-xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4">
              <TableSkeleton columns={8} rows={8} />
            </div>
          ) : isError ? (
            <div className="py-12 text-center">
              <p className="text-sm font-semibold text-rose-600 mb-2">
                Failed to load company records
              </p>
              <p className="text-xs text-slate-500 mb-4">{getErrorMessage(error)}</p>
              <Button size="sm" variant="outline" onClick={() => refetch()}>
                Retry
              </Button>
            </div>
          ) : !data || data.data.length === 0 ? (
            <div className="py-16 text-center">
              <Building2 className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No partner companies found</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Register a new company or convert an eligible job lead.
              </p>
              <Button
                size="sm"
                variant="primary"
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-3 bg-rose-600 hover:bg-rose-700 text-white text-xs"
              >
                <Plus className="h-4 w-4 mr-1.5" />
                Register Company
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <CompanyTable
                companies={data.data}
                onEditCompany={(c) => setCompanyToEdit(c)}
                onDeleteCompany={(c) => setCompanyToDelete(c)}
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
                {data.meta.total} company records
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
      {isCreateModalOpen && (
        <CreateCompanyModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
      )}

      {companyToEdit && (
        <EditCompanyModal
          isOpen={!!companyToEdit}
          onClose={() => setCompanyToEdit(null)}
          company={companyToEdit}
        />
      )}

      {/* Delete Company Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!companyToDelete}
        onClose={() => setCompanyToDelete(null)}
        onConfirm={async () => {
          if (!companyToDelete) return;
          try {
            await deleteCompanyMutation.mutateAsync(companyToDelete.id);
            toast.success(`Company "${companyToDelete.name}" deleted successfully`);
            setCompanyToDelete(null);
            refetch();
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete company');
          }
        }}
        title="Delete Partner Company"
        message={
          companyToDelete ? (
            <span>
              Are you sure you want to delete partner company{' '}
              <strong className="text-slate-900">{companyToDelete.name}</strong>?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                Companies with active job vacancies or candidate placements cannot be deleted until those associations are resolved.
              </span>
            </span>
          ) : null
        }
        confirmText="Delete Company"
        variant="danger"
        isLoading={deleteCompanyMutation.isPending}
      />
    </div>
  );
}
