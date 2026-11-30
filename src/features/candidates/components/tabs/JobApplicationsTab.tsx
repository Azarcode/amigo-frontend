'use client';

import React, { useState } from 'react';
import { Briefcase, Building2, Plus, Clock } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { formatDate } from '@/lib/utils';
import { JobCandidate } from '../../types/candidate.types';
import { ApplyVacancyModal } from '../ApplyVacancyModal';

export interface JobApplicationsTabProps {
  candidate: JobCandidate;
}

export function JobApplicationsTab({ candidate }: JobApplicationsTabProps) {
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const applications = candidate.applications || [];

  return (
    <div className="space-y-4">
      {/* Top action header */}
      <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <h3 className="text-xs font-bold text-slate-800">Job Applications History</h3>
          <p className="text-[11px] text-slate-500">
            Track active and previous applications submitted to partner companies.
          </p>
        </div>
        <Button
          size="xs"
          variant="primary"
          onClick={() => setIsApplyModalOpen(true)}
          className="bg-rose-600 hover:bg-rose-700 text-white text-xs no-print"
        >
          <Plus className="h-3 w-3 mr-1" />
          Apply for Opening
        </Button>
      </div>

      <Card className="border border-slate-200">
        <CardContent className="p-0">
          {applications.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {applications.map((app) => (
                <div key={app.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/50">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 text-sm">
                        {app.vacancyTitle}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                        {app.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1 font-medium text-slate-700">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {app.companyName}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        Applied on {formatDate(app.appliedAt)}
                      </span>
                    </div>

                    {app.notes && (
                      <p className="text-xs text-slate-600 mt-1.5 italic bg-slate-50 p-2 rounded border border-slate-100 max-w-xl">
                        &ldquo;{app.notes}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <Briefcase className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">No Job Applications Yet</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Apply candidate to partner company vacancies to start tracking the hiring process.
              </p>
              <Button
                size="xs"
                variant="outline"
                onClick={() => setIsApplyModalOpen(true)}
                className="mt-3 text-xs border-rose-200 text-rose-700 hover:bg-rose-50"
              >
                <Plus className="h-3 w-3 mr-1" />
                Apply for Opening
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <ApplyVacancyModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        candidate={candidate}
      />
    </div>
  );
}
