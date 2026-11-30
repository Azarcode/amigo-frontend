'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CheckCircle2,
  Edit2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { ProfileSkeleton } from '@/components/common/Skeleton';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { useCompany, useDeleteCompany } from '@/features/companies/hooks/useCompanies';
import { CompanyStatusBadge } from '@/features/companies/components/CompanyStatusBadge';
import { EditCompanyModal } from '@/features/companies/components/EditCompanyModal';
import { AddVacancyModal } from '@/features/companies/components/AddVacancyModal';
import { OnboardEmployeeModal } from '@/features/companies/components/OnboardEmployeeModal';

import { OverviewTab } from '@/features/companies/components/tabs/OverviewTab';
import { VacanciesTab } from '@/features/companies/components/tabs/VacanciesTab';
import { EmployeesTab } from '@/features/companies/components/tabs/EmployeesTab';
import { PlacementsTab } from '@/features/companies/components/tabs/PlacementsTab';
import { ActivityTab } from '@/features/companies/components/tabs/ActivityTab';

type TabKey = 'overview' | 'vacancies' | 'employees' | 'placements' | 'activity';

export default function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const companyId = resolvedParams.id;
  const router = useRouter();
  const toast = useToast();
  const { isPrivileged } = useAuth();

  const { data: company, isLoading, isError } = useCompany(companyId);
  const deleteCompanyMutation = useDeleteCompany();

  const [activeTab, setActiveTab] = useState<TabKey>('overview');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddVacancyModalOpen, setIsAddVacancyModalOpen] = useState(false);
  const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <ProfileSkeleton />
      </div>
    );
  }

  if (isError || !company) {
    return (
      <div className="py-16 text-center space-y-3">
        <p className="text-sm font-semibold text-rose-600">
          Partner company not found or inaccessible.
        </p>
        <Link href="/companies">
          <Button size="sm" variant="outline">
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Back to Companies
          </Button>
        </Link>
      </div>
    );
  }

  const openVacancies = company.vacancies?.filter((v) => v.status === 'OPEN').length ?? 0;

  return (
    <div className="space-y-6">
      {/* Official Print Layout */}
      <div className="print-only space-y-4 text-xs">
        <div className="border-b-2 border-slate-900 pb-3 flex justify-between items-start">
          <div>
            <h1 className="text-xl font-black text-slate-900 uppercase tracking-tight">
              AMIGOS CRM — PARTNER COMPANY PROFILE
            </h1>
            <p className="text-[11px] text-slate-600 font-semibold mt-0.5">
              Corporate Overview, Open Vacancies & Employee Placement Roster
            </p>
          </div>
          <div className="text-right text-[11px] text-slate-600">
            <p className="font-semibold">Printed on {new Date().toLocaleDateString('en-IN')}</p>
            <p className="text-slate-500">Status: {company.status}</p>
          </div>
        </div>

        <table className="w-full border-collapse border border-slate-300 text-xs">
          <tbody>
            <tr className="bg-slate-100 font-bold">
              <td colSpan={4} className="border border-slate-300 p-2 text-slate-900 uppercase">
                1. Company Identification & Contact Info
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600 w-1/4">Company Name</td>
              <td className="border border-slate-300 p-2 text-slate-900 font-bold w-1/4">{company.name}</td>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600 w-1/4">Industry / Type</td>
              <td className="border border-slate-300 p-2 text-slate-900 w-1/4">
                {[company.industry, company.companyType].filter(Boolean).join(' • ') || '—'}
              </td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">HR Contact Person</td>
              <td className="border border-slate-300 p-2 text-slate-900">{company.contactPerson || '—'}</td>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Contact Number</td>
              <td className="border border-slate-300 p-2 text-slate-900">{company.contactNumber || '—'}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Official Email</td>
              <td className="border border-slate-300 p-2 text-slate-900">{company.officialEmail || '—'}</td>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Website</td>
              <td className="border border-slate-300 p-2 text-slate-900">{company.website || '—'}</td>
            </tr>
            <tr>
              <td className="border border-slate-300 p-2 font-semibold text-slate-600">Address / City</td>
              <td colSpan={3} className="border border-slate-300 p-2 text-slate-900">
                {[company.address, company.city, company.state, company.country].filter(Boolean).join(', ') || '—'}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Vacancies print list */}
        {company.vacancies && company.vacancies.length > 0 && (
          <div className="mt-3">
            <h4 className="font-bold text-xs uppercase text-slate-800 mb-1">
              Active Job Vacancies & Openings
            </h4>
            <table className="w-full border-collapse border border-slate-300 text-[11px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-1.5 text-left">Title</th>
                  <th className="border border-slate-300 p-1.5 text-left">Type</th>
                  <th className="border border-slate-300 p-1.5 text-left">Location</th>
                  <th className="border border-slate-300 p-1.5 text-left">Package</th>
                  <th className="border border-slate-300 p-1.5 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {company.vacancies.map((v) => (
                  <tr key={v.id}>
                    <td className="border border-slate-300 p-1.5 font-semibold">{v.title}</td>
                    <td className="border border-slate-300 p-1.5">{v.employmentType}</td>
                    <td className="border border-slate-300 p-1.5">{v.location || '—'}</td>
                    <td className="border border-slate-300 p-1.5">{v.salaryRange || '—'}</td>
                    <td className="border border-slate-300 p-1.5">{v.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Interactive Screen Dashboard UI */}
      <div className="no-print space-y-6">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link href="/companies" className="hover:text-slate-800 flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Companies</span>
          </Link>
          <span>/</span>
          <span className="text-slate-800 font-medium">{company.name}</span>
        </div>

        {/* Top Profile Header Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="h-14 w-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <Building2 className="h-7 w-7" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                    {company.name}
                  </h1>
                  <CompanyStatusBadge status={company.status} />
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2">
                  {company.industry && (
                    <span className="flex items-center gap-1 font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                      <Briefcase className="h-3 w-3" />
                      {company.industry}
                    </span>
                  )}
                  {company.contactPerson && (
                    <span className="flex items-center gap-1 text-slate-700 font-medium">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      {company.contactPerson}
                    </span>
                  )}
                  {company.contactNumber && (
                    <span className="flex items-center gap-1 text-slate-700">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {company.contactNumber}
                    </span>
                  )}
                  {company.officialEmail && (
                    <span className="flex items-center gap-1 text-slate-700">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      {company.officialEmail}
                    </span>
                  )}
                  {company.city && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {company.city}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.print()}
                className="border-slate-200 text-slate-700 hover:bg-slate-50 text-xs"
              >
                <Printer className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                Print Dossier
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditModalOpen(true)}
                className="border-slate-200 text-slate-700 hover:bg-slate-50 text-xs"
              >
                <Edit2 className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                Edit Company
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsOnboardModalOpen(true)}
                className="border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold"
              >
                <Users className="h-3.5 w-3.5 mr-1.5" />
                Onboard Employee
              </Button>

              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddVacancyModalOpen(true)}
                className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                Post Vacancy
              </Button>

              {isPrivileged && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDeleteModalOpen(true)}
                  className="text-xs text-rose-600 border-rose-200 hover:bg-rose-50 hover:border-rose-300 font-semibold"
                  title="Delete Partner Company"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                  Delete
                </Button>
              )}
            </div>
          </div>

          {/* Interactive Navigation Tabs */}
          <div className="flex border-b border-slate-200 mt-6 gap-6 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={`pb-3 -mb-px flex items-center gap-2 transition-colors ${
                activeTab === 'overview'
                  ? 'border-b-2 border-rose-600 text-rose-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Building2 className="h-4 w-4" />
              Overview
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('vacancies')}
              className={`pb-3 -mb-px flex items-center gap-2 transition-colors ${
                activeTab === 'vacancies'
                  ? 'border-b-2 border-rose-600 text-rose-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              Job Vacancies
              {openVacancies > 0 && (
                <span className="px-1.5 py-0.2 bg-rose-50 text-rose-700 rounded-full text-[10px] font-bold">
                  {openVacancies}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('employees')}
              className={`pb-3 -mb-px flex items-center gap-2 transition-colors ${
                activeTab === 'employees'
                  ? 'border-b-2 border-rose-600 text-rose-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Users className="h-4 w-4" />
              Employees
              {company.employees && company.employees.length > 0 && (
                <span className="px-1.5 py-0.2 bg-slate-100 text-slate-700 rounded-full text-[10px]">
                  {company.employees.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('placements')}
              className={`pb-3 -mb-px flex items-center gap-2 transition-colors ${
                activeTab === 'placements'
                  ? 'border-b-2 border-rose-600 text-rose-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              Placement History
              {company.placements && company.placements.length > 0 && (
                <span className="px-1.5 py-0.2 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-bold">
                  {company.placements.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('activity')}
              className={`pb-3 -mb-px flex items-center gap-2 transition-colors ${
                activeTab === 'activity'
                  ? 'border-b-2 border-rose-600 text-rose-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              Activity Log
            </button>
          </div>
        </div>

        {/* Tab Content Display */}
        <div>
          {activeTab === 'overview' && <OverviewTab company={company} />}
          {activeTab === 'vacancies' && <VacanciesTab company={company} />}
          {activeTab === 'employees' && <EmployeesTab company={company} />}
          {activeTab === 'placements' && <PlacementsTab company={company} />}
          {activeTab === 'activity' && <ActivityTab company={company} />}
        </div>
      </div>

      {/* Modals */}
      {isEditModalOpen && (
        <EditCompanyModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          company={company}
        />
      )}

      {isAddVacancyModalOpen && (
        <AddVacancyModal
          isOpen={isAddVacancyModalOpen}
          onClose={() => setIsAddVacancyModalOpen(false)}
          companyId={company.id}
          companyName={company.name}
        />
      )}

      {isOnboardModalOpen && (
        <OnboardEmployeeModal
          isOpen={isOnboardModalOpen}
          onClose={() => setIsOnboardModalOpen(false)}
          companyId={company.id}
          companyName={company.name}
        />
      )}

      {/* Delete Company Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={async () => {
          if (!company) return;
          try {
            await deleteCompanyMutation.mutateAsync(company.id);
            toast.success(`Company "${company.name}" deleted successfully`);
            setIsDeleteModalOpen(false);
            router.push('/companies');
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete company');
          }
        }}
        title="Delete Partner Company"
        message={
          company ? (
            <span>
              Are you sure you want to permanently delete partner company{' '}
              <strong className="text-slate-900">{company.name}</strong>?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                This action cannot be undone. Any active vacancies or candidate placements must be cleared first.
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
