'use client';

import React from 'react';
import { Activity, UserCheck, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { formatDate } from '@/lib/utils';
import { JobCandidate } from '../../types/candidate.types';

export interface ActivityTabProps {
  candidate: JobCandidate;
}

export function ActivityTab({ candidate }: ActivityTabProps) {
  const activities = candidate.activities || [];
  const statusHistories = candidate.statusHistories || [];
  const placements = candidate.placements || [];

  return (
    <div className="space-y-4">
      {/* Placements History */}
      {placements.length > 0 && (
        <Card className="border border-emerald-200 bg-emerald-50/20">
          <CardHeader className="py-2.5 px-3.5 border-b border-emerald-100 flex flex-row items-center gap-2 bg-emerald-50/50">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
              Placement Records
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5">
            <div className="space-y-2">
              {placements.map((p) => (
                <div
                  key={p.id}
                  className="p-3 bg-white rounded-lg border border-emerald-200 flex items-center justify-between text-xs"
                >
                  <div>
                    <h5 className="font-bold text-slate-900">{p.companyName}</h5>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Role: <span className="font-semibold text-emerald-700">{p.designation}</span>
                      {p.packageOffered && ` • ₹${p.packageOffered.toLocaleString()}`}
                    </p>
                    {p.remarks && <p className="text-[11px] text-slate-500 mt-1 italic">{p.remarks}</p>}
                  </div>
                  <div className="text-right text-[11px] text-slate-500">
                    <span className="block font-medium text-emerald-700">Joined</span>
                    {formatDate(p.placedDate)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status History */}
      <Card className="border border-slate-200">
        <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
          <UserCheck className="h-4 w-4 text-rose-600" />
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Recruitment Stage Transitions
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          {statusHistories.length > 0 ? (
            <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {statusHistories.map((item) => (
                <div key={item.id} className="relative text-xs">
                  <div className="absolute -left-[19px] top-1 h-3 w-3 rounded-full bg-rose-500 ring-4 ring-white" />
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">
                      {item.fromStatus.replace(/_/g, ' ')} &rarr; {item.toStatus.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                  {item.changedBy && (
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Updated by {item.changedBy.name}
                    </p>
                  )}
                  {item.remarks && (
                    <p className="text-xs text-slate-600 mt-1 bg-slate-50 p-2 rounded border border-slate-100">
                      &ldquo;{item.remarks}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 text-center py-4">No stage transitions logged.</p>
          )}
        </CardContent>
      </Card>

      {/* Activity Trail */}
      <Card className="border border-slate-200">
        <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
          <Activity className="h-4 w-4 text-rose-600" />
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            System & User Activity Log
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
            <p className="text-xs text-slate-400 text-center py-4">No activity entries yet.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
