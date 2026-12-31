'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  History,
} from 'lucide-react';
import { Alert } from '@/components/common/Alert';
import { Button } from '@/components/common/Button';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/components/providers/AuthProvider';
import { DailyWorkForm } from '@/features/daily-work/components/DailyWorkForm';
import { DailyWorkSubnav } from '@/features/daily-work/components/DailyWorkSubnav';
import { WorkStatusBadge } from '@/features/daily-work/components/DailyWorkBadges';
import {
  useDailyWorkProfile,
  useMyWorkTasks,
} from '@/features/daily-work/hooks/useDailyWork';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate, formatDateTime } from '@/lib/utils';

export default function SubmitDailyWorkPage() {
  const router = useRouter();
  const { isSuperAdmin } = useAuth();
  const { data: profile, isLoading, isError, error, refetch } = useDailyWorkProfile({
    enabled: !isSuperAdmin,
  });
  const { data: tasksData } = useMyWorkTasks({ limit: 10 });

  useEffect(() => {
    if (isSuperAdmin) {
      router.replace('/daily-work/management');
    }
  }, [isSuperAdmin, router]);

  if (isSuperAdmin) {
    return (
      <div className="p-10 flex justify-center">
        <LoadingSpinner size="md" message="Redirecting to Management Overview..." />
      </div>
    );
  }

  const overdueCount = tasksData?.summary.overdueCount ?? 0;
  const openTasksCount =
    (tasksData?.summary.assignedCount ?? 0) +
    (tasksData?.summary.inProgressCount ?? 0) +
    overdueCount;

  const todaySubmission = profile?.todaySubmission ?? null;

  return (
    <div className="space-y-4 pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Daily Work Update
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Submit your daily activity report and track your assigned tasks and deadlines
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/daily-work/tasks"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <CalendarClock className="h-3.5 w-3.5 text-indigo-600" />
            <span>Tasks: {openTasksCount}</span>
            {overdueCount > 0 && (
              <span className="ml-0.5 rounded-full bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                {overdueCount} Overdue
              </span>
            )}
          </Link>
        </div>
      </div>

      <DailyWorkSubnav />

      {isLoading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 flex justify-center">
          <LoadingSpinner size="md" message="Loading employee profile and today's update status..." />
        </div>
      ) : isError ? (
        <Alert variant="error" title="Failed to load Daily Work Update profile">
          <div className="flex items-center justify-between gap-2">
            <span>{getErrorMessage(error)}</span>
            <Button type="button" size="sm" variant="outline" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : profile ? (
        todaySubmission ? (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Daily Work Update Submitted for {formatDate(todaySubmission.workDate)}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Submitted on {formatDateTime(todaySubmission.submittedAt)} • {profile.employeeName} ({profile.branch})
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <WorkStatusBadge status={todaySubmission.workStatus} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-1.5">
                <span className="font-bold uppercase tracking-wider text-slate-500 text-[11px] block">
                  Today&apos;s Work
                </span>
                <ul className="list-disc pl-4 space-y-1 text-slate-700">
                  {(todaySubmission.todaysWorkActivities || []).map((act, idx) => (
                    <li key={idx}>{act}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-1.5">
                <span className="font-bold uppercase tracking-wider text-slate-500 text-[11px] block">
                  Summary &amp; Calls
                </span>
                <p className="text-slate-700">
                  <strong>Completed:</strong> {todaySubmission.completedDescription}
                </p>
                <p className="text-slate-700">
                  <strong>Forms:</strong> {todaySubmission.formsCompleted} •{' '}
                  <strong>Calls:</strong> {todaySubmission.totalCalls} •{' '}
                  <strong>Follow-ups:</strong> {todaySubmission.followUpsCount} •{' '}
                  <strong>Positive:</strong> {todaySubmission.positiveResponses}
                </p>
                <p className="text-slate-700">
                  <strong>Pending:</strong>{' '}
                  {todaySubmission.hasPendingWork
                    ? todaySubmission.pendingDescription
                    : 'No pending work'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs text-slate-500">
                Today&apos;s daily work update has been recorded.
              </p>

              <div className="flex items-center gap-2">
                <Link href="/daily-work/history">
                  <Button type="button" variant="outline" size="sm">
                    <History className="h-3.5 w-3.5 mr-1.5" />
                    View My Work History
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <DailyWorkForm
            employeeName={profile.employeeName}
            branch={profile.branch}
            designation={profile.designation}
            workDate={profile.todayDate}
            onSuccess={() => {
              void refetch();
            }}
          />
        )
      ) : (
        <Alert variant="info" title="Submit Daily Update">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4" />
            <span>Unable to resolve logged-in employee profile.</span>
          </div>
        </Alert>
      )}
    </div>
  );
}
