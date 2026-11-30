'use client';

import React from 'react';
import { Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { formatDate } from '@/lib/utils';
import { Company } from '../../types/company.types';

export interface ActivityTabProps {
  company: Company;
}

export function ActivityTab({ company }: ActivityTabProps) {
  const activities = company.activities || [];

  return (
    <div className="space-y-4">
      <Card className="border border-slate-200">
        <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
          <Activity className="h-4 w-4 text-rose-600" />
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Company Activity & Audit Log
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          {activities.length > 0 ? (
            <div className="space-y-3">
              {activities.map((act) => (
                <div
                  key={act.id}
                  className="p-3 rounded-lg border border-slate-100 bg-slate-50/50 flex items-start justify-between text-xs gap-3"
                >
                  <div className="space-y-0.5">
                    <span className="font-semibold text-slate-900 block">{act.action}</span>
                    <p className="text-slate-600">{act.description}</p>
                    {act.performedBy && (
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        By {act.performedBy.name}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {formatDate(act.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 text-center py-4">
              No activity logged for this company yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
