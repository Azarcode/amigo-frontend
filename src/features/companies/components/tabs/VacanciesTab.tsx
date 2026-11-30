'use client';

import React, { useState } from 'react';
import {
  Briefcase,
  DollarSign,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { formatDate } from '@/lib/utils';
import { Company, CompanyVacancyItem } from '../../types/company.types';
import { AddVacancyModal } from '../AddVacancyModal';
import { useDeleteVacancy, useUpdateVacancy } from '../../hooks/useCompanies';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { useAuth } from '@/components/providers/AuthProvider';

export interface VacanciesTabProps {
  company: Company;
}

export function VacanciesTab({ company }: VacanciesTabProps) {
  const toast = useToast();
  const { isPrivileged } = useAuth();
  const updateVacancyMutation = useUpdateVacancy();
  const deleteVacancyMutation = useDeleteVacancy();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [vacancyToDelete, setVacancyToDelete] = useState<CompanyVacancyItem | null>(null);

  const vacancies = company.vacancies || [];

  const handleToggleStatus = async (vac: CompanyVacancyItem) => {
    const nextStatus = vac.status === 'OPEN' ? 'CLOSED' : 'OPEN';
    try {
      await updateVacancyMutation.mutateAsync({
        companyId: company.id,
        vacancyId: vac.id,
        dto: { status: nextStatus },
      });
      toast.success(`Vacancy "${vac.title}" is now ${nextStatus}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <h3 className="text-xs font-bold text-slate-800">Job Vacancies & Openings</h3>
          <p className="text-[11px] text-slate-500">
            Manage roles, applicant counts, qualifications, and hiring status for {company.name}.
          </p>
        </div>
        <Button
          size="xs"
          variant="primary"
          onClick={() => setIsAddModalOpen(true)}
          className="bg-rose-600 hover:bg-rose-700 text-white text-xs no-print"
        >
          <Plus className="h-3 w-3 mr-1" />
          Post New Vacancy
        </Button>
      </div>

      <Card className="border border-slate-200">
        <CardContent className="p-0">
          {vacancies.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {vacancies.map((vac) => (
                <div key={vac.id} className="p-4 space-y-3 hover:bg-slate-50/50">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 text-sm">
                        {vac.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          vac.status === 'OPEN'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : vac.status === 'ON_HOLD'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {vac.status}
                      </span>
                      {vac.jobCategory && (
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[10px] rounded font-medium">
                          {vac.jobCategory}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => handleToggleStatus(vac)}
                        disabled={updateVacancyMutation.isPending}
                        className="text-xs border-slate-200 text-slate-600 hover:bg-slate-50 no-print"
                      >
                        {vac.status === 'OPEN' ? 'Close Vacancy' : 'Reopen Vacancy'}
                      </Button>

                      {isPrivileged && (
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => setVacancyToDelete(vac)}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50 no-print"
                          title="Delete Vacancy"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                      <span>{vac.employmentType.replace(/_/g, ' ')}</span>
                    </div>

                    {vac.location && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span>{vac.location}</span>
                      </div>
                    )}

                    {vac.salaryRange && (
                      <div className="flex items-center gap-1.5 font-medium text-emerald-700">
                        <DollarSign className="h-3.5 w-3.5" />
                        <span>{vac.salaryRange}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        {vac.applicantCount} applicant(s) &bull; {vac.vacanciesCount} opening(s)
                      </span>
                    </div>
                  </div>

                  {vac.description && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed">
                      {vac.description}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>Posted {formatDate(vac.createdAt)}</span>
                    {vac.applicationDeadline && (
                      <span>Deadline: {formatDate(vac.applicationDeadline)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <Briefcase className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">No Vacancies Posted Yet</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Publish openings for this company so you can route eligible candidates and track interviews.
              </p>
              <Button
                size="xs"
                variant="outline"
                onClick={() => setIsAddModalOpen(true)}
                className="mt-3 text-xs border-rose-200 text-rose-700 hover:bg-rose-50"
              >
                <Plus className="h-3 w-3 mr-1" />
                Post First Vacancy
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <AddVacancyModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        companyId={company.id}
        companyName={company.name}
      />

      {/* Delete Vacancy Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!vacancyToDelete}
        onClose={() => setVacancyToDelete(null)}
        onConfirm={async () => {
          if (!vacancyToDelete) return;
          try {
            await deleteVacancyMutation.mutateAsync({
              companyId: company.id,
              vacancyId: vacancyToDelete.id,
            });
            toast.success(`Vacancy "${vacancyToDelete.title}" deleted successfully`);
            setVacancyToDelete(null);
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete vacancy');
          }
        }}
        title="Delete Job Vacancy"
        message={
          vacancyToDelete ? (
            <span>
              Are you sure you want to delete vacancy{' '}
              <strong className="text-slate-900">{vacancyToDelete.title}</strong>?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                This will remove the job opening from the company profile.
              </span>
            </span>
          ) : null
        }
        confirmText="Delete Vacancy"
        variant="danger"
        isLoading={deleteVacancyMutation.isPending}
      />
    </div>
  );
}
