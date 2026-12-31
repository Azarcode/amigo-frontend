'use client';

import React from 'react';
import { Modal } from '@/components/common/Modal';
import { formatDate, formatDateTime } from '@/lib/utils';
import { DailyWorkUpdate } from '../types/daily-work.types';
import { WorkStatusBadge } from './DailyWorkBadges';

export interface DailyWorkDetailModalProps {
  update: DailyWorkUpdate | null;
  isOpen: boolean;
  onClose: () => void;
}

export function DailyWorkDetailModal({
  update,
  isOpen,
  onClose,
}: DailyWorkDetailModalProps) {
  if (!update) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Daily Work Update — ${update.employeeName}`}
      description={`${formatDate(update.workDate)} • ${update.branch} • ${update.designation}`}
      size="2xl"
    >
      <div className="space-y-4">
        {/* Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
          <div className="flex flex-wrap items-center gap-2">
            <WorkStatusBadge status={update.workStatus} />
            <span className="text-[11px] text-slate-500">
              Submitted: {formatDateTime(update.submittedAt)}
            </span>
          </div>
        </div>

        {/* Section 1: Today's Work */}
        <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            1. Today&apos;s Work Activities
          </h4>
          <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
            {(update.todaysWorkActivities || []).map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>

        {/* Section 2 & 4 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 p-3.5 space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              2. Work Completed
            </h4>
            <p className="text-xs text-slate-700 whitespace-pre-wrap">
              {update.completedDescription}
            </p>
            <p className="text-[11px] text-slate-500">
              Forms Completed: <strong className="text-slate-800">{update.formsCompleted}</strong>
            </p>
            {update.otherCompletedDetails && (
              <p className="text-[11px] text-slate-600">
                Other: {update.otherCompletedDetails}
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              4. Call / Follow-Up Update
            </h4>
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                <span className="text-[10px] text-slate-500 uppercase block">Total Calls</span>
                <span className="text-sm font-bold text-slate-900">{update.totalCalls}</span>
              </div>
              <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                <span className="text-[10px] text-slate-500 uppercase block">Follow-ups</span>
                <span className="text-sm font-bold text-slate-900">{update.followUpsCount}</span>
              </div>
              <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
                <span className="text-[10px] text-slate-500 uppercase block">Positive</span>
                <span className="text-sm font-bold text-emerald-700">
                  {update.positiveResponses}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3 & 5 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 p-3.5 space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              3. Pending Work
            </h4>
            {!update.hasPendingWork ? (
              <p className="text-xs text-slate-500">No pending work.</p>
            ) : (
              <>
                <p className="text-xs text-slate-700 whitespace-pre-wrap">
                  {update.pendingDescription}
                </p>
                {update.pendingReason && (
                  <p className="text-[11px] text-slate-600">
                    Reason: {update.pendingReason}
                  </p>
                )}
                {update.expectedCompletionDate && (
                  <p className="text-[11px] text-slate-500">
                    Expected Date: {formatDate(update.expectedCompletionDate)}
                  </p>
                )}
              </>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5 space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              5. Challenges / Issues
            </h4>
            {update.hasNoMajorChallenges ? (
              <p className="text-xs text-slate-500">No major challenges reported.</p>
            ) : (
              <p className="text-xs text-slate-700 whitespace-pre-wrap">
                {update.challengesDescription || '—'}
              </p>
            )}
          </div>
        </div>

        {/* Section 6: Tomorrow's Plan */}
        <div className="rounded-xl border border-slate-200 p-3.5 space-y-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            6. Tomorrow&apos;s Plan
          </h4>
          <p className="text-xs text-slate-700 whitespace-pre-wrap">
            {update.tomorrowsPlannedActivities}
          </p>
          {update.tomorrowsTasks && (
            <p className="text-[11px] text-slate-600">Tasks: {update.tomorrowsTasks}</p>
          )}
          {update.tomorrowsOtherPlanned && (
            <p className="text-[11px] text-slate-600">
              Other Planned: {update.tomorrowsOtherPlanned}
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
