'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  PhoneCall,
  Plus,
  Send,
  Target,
  Trash2,
} from 'lucide-react';
import { Alert } from '@/components/common/Alert';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDateForInput } from '@/lib/utils';
import { useEditMyDailyUpdate, useSubmitDailyUpdate } from '../hooks/useDailyWork';
import {
  DailyWorkStatus,
  DailyWorkUpdate,
} from '../types/daily-work.types';

export interface DailyWorkFormProps {
  employeeName: string;
  branch: string;
  designation: string;
  workDate: string;
  existingSubmission?: DailyWorkUpdate | null;
  onSuccess?: (saved: DailyWorkUpdate) => void;
  onCancel?: () => void;
}

export function DailyWorkForm({
  employeeName,
  branch,
  designation,
  workDate,
  existingSubmission,
  onSuccess,
  onCancel,
}: DailyWorkFormProps) {
  const toast = useToast();
  const isEditing = Boolean(existingSubmission);
  const submitMutation = useSubmitDailyUpdate();
  const editMutation = useEditMyDailyUpdate();

  const [activities, setActivities] = useState<string[]>(() => {
    const initial = existingSubmission?.todaysWorkActivities;
    return Array.isArray(initial) && initial.length > 0 ? initial : [''];
  });
  const [completedDescription, setCompletedDescription] = useState(
    existingSubmission?.completedDescription || '',
  );
  const [formsCompleted, setFormsCompleted] = useState(
    String(existingSubmission?.formsCompleted ?? 0),
  );
  const [otherCompletedDetails, setOtherCompletedDetails] = useState(
    existingSubmission?.otherCompletedDetails || '',
  );

  const [noPendingWork, setNoPendingWork] = useState(
    existingSubmission ? !existingSubmission.hasPendingWork : false,
  );
  const [pendingDescription, setPendingDescription] = useState(
    existingSubmission?.pendingDescription || '',
  );
  const [pendingReason, setPendingReason] = useState(
    existingSubmission?.pendingReason || '',
  );
  const [expectedCompletionDate, setExpectedCompletionDate] = useState(
    formatDateForInput(existingSubmission?.expectedCompletionDate),
  );

  const [totalCalls, setTotalCalls] = useState(
    String(existingSubmission?.totalCalls ?? 0),
  );
  const [followUpsCount, setFollowUpsCount] = useState(
    String(existingSubmission?.followUpsCount ?? 0),
  );
  const [positiveResponses, setPositiveResponses] = useState(
    String(existingSubmission?.positiveResponses ?? 0),
  );

  const [noMajorChallenges, setNoMajorChallenges] = useState(
    existingSubmission?.hasNoMajorChallenges ?? false,
  );
  const [challengesDescription, setChallengesDescription] = useState(
    existingSubmission?.challengesDescription || '',
  );

  const [tomorrowsPlannedActivities, setTomorrowsPlannedActivities] = useState(
    existingSubmission?.tomorrowsPlannedActivities || '',
  );
  const [tomorrowsTasks, setTomorrowsTasks] = useState(
    existingSubmission?.tomorrowsTasks || '',
  );
  const [tomorrowsOtherPlanned, setTomorrowsOtherPlanned] = useState(
    existingSubmission?.tomorrowsOtherPlanned || '',
  );

  const [workStatus, setWorkStatus] = useState<DailyWorkStatus>(
    existingSubmission?.workStatus || 'COMPLETED',
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isPending = submitMutation.isPending || editMutation.isPending;

  const handleActivityChange = (index: number, value: string) => {
    setActivities((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  };

  const handleAddActivity = () => {
    setActivities((prev) => [...prev, '']);
  };

  const handleRemoveActivity = (index: number) => {
    if (activities.length <= 1) return;
    setActivities((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanActivities = activities.map((a) => a.trim()).filter(Boolean);
    if (cleanActivities.length === 0) {
      setErrorMsg("Please enter at least one activity under Today's Work.");
      return;
    }
    if (!completedDescription.trim()) {
      setErrorMsg('Please enter the Work Completed description.');
      return;
    }
    if (!noPendingWork && !pendingDescription.trim()) {
      setErrorMsg('Please describe Pending Work or select "No pending work".');
      return;
    }
    if (!noMajorChallenges && !challengesDescription.trim()) {
      setErrorMsg('Please enter Challenges / Issues or mark "No major challenges".');
      return;
    }
    if (!tomorrowsPlannedActivities.trim()) {
      setErrorMsg("Please enter Tomorrow's Planned Activities.");
      return;
    }

    const payload = {
      todaysWorkActivities: cleanActivities,
      completedDescription: completedDescription.trim(),
      formsCompleted: Math.max(0, Number.parseInt(formsCompleted || '0', 10) || 0),
      otherCompletedDetails: otherCompletedDetails.trim() || undefined,
      hasPendingWork: !noPendingWork,
      pendingDescription: noPendingWork ? undefined : pendingDescription.trim(),
      pendingReason: noPendingWork ? undefined : pendingReason.trim() || undefined,
      expectedCompletionDate:
        noPendingWork || !expectedCompletionDate ? undefined : expectedCompletionDate,
      totalCalls: Math.max(0, Number.parseInt(totalCalls || '0', 10) || 0),
      followUpsCount: Math.max(0, Number.parseInt(followUpsCount || '0', 10) || 0),
      positiveResponses: Math.max(0, Number.parseInt(positiveResponses || '0', 10) || 0),
      hasNoMajorChallenges: noMajorChallenges,
      challengesDescription: noMajorChallenges ? undefined : challengesDescription.trim(),
      tomorrowsPlannedActivities: tomorrowsPlannedActivities.trim(),
      tomorrowsTasks: tomorrowsTasks.trim() || undefined,
      tomorrowsOtherPlanned: tomorrowsOtherPlanned.trim() || undefined,
      workStatus,
    };

    try {
      let saved: DailyWorkUpdate;
      if (isEditing && existingSubmission) {
        saved = await editMutation.mutateAsync({
          id: existingSubmission.id,
          dto: {
            ...payload,
            expectedCompletionDate:
              noPendingWork || !expectedCompletionDate ? null : expectedCompletionDate,
          },
        });
        toast.success('Daily work update updated successfully.');
      } else {
        saved = await submitMutation.mutateAsync({
          ...payload,
          workDate,
        });
        toast.success('Daily work update submitted successfully.');
      }
      onSuccess?.(saved);
    } catch (err) {
      const msg = getErrorMessage(err);
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {errorMsg && (
        <Alert variant="error" title="Unable to Submit Daily Update">
          {errorMsg}
        </Alert>
      )}

      {/* Auto-populated Employee Details */}
      <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
            Date
          </span>
          <p className="text-sm font-bold text-slate-900 mt-0.5">{workDate}</p>
        </div>
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
            Employee Name
          </span>
          <p className="text-sm font-bold text-slate-900 mt-0.5">{employeeName}</p>
        </div>
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
            Branch
          </span>
          <p className="text-sm font-bold text-slate-900 mt-0.5">{branch}</p>
        </div>
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
            Designation
          </span>
          <p className="text-sm font-bold text-slate-900 mt-0.5">{designation}</p>
        </div>
      </div>

      {/* 1. TODAY'S WORK */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-rose-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              1. Today&apos;s Work
            </h3>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddActivity}
            className="h-8 px-2.5 text-xs rounded-lg"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Add Activity
          </Button>
        </div>

        <div className="space-y-2.5">
          {activities.map((activity, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="mt-2.5 text-xs font-semibold text-slate-400 w-5 shrink-0">
                {idx + 1}.
              </span>
              <input
                type="text"
                value={activity}
                onChange={(e) => handleActivityChange(idx, e.target.value)}
                placeholder="Describe work completed or activity performed today..."
                className="flex-1 h-10 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
              {activities.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveActivity(idx)}
                  className="mt-2 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                  title="Remove activity"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 2. WORK COMPLETED */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            2. Work Completed
          </h3>
        </div>

        <Textarea
          label="Work Completed Description *"
          rows={3}
          value={completedDescription}
          onChange={(e) => setCompletedDescription(e.target.value)}
          placeholder="Summarize key tasks completed today..."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Number of Forms Completed"
            type="number"
            min={0}
            value={formsCompleted}
            onChange={(e) => setFormsCompleted(e.target.value)}
          />
          <Input
            label="Other Completed Work Details"
            value={otherCompletedDetails}
            onChange={(e) => setOtherCompletedDetails(e.target.value)}
            placeholder="Any additional completed items..."
          />
        </div>
      </div>

      {/* 3. PENDING WORK */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              3. Pending Work
            </h3>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={noPendingWork}
              onChange={(e) => setNoPendingWork(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
            />
            <span>No pending work</span>
          </label>
        </div>

        {!noPendingWork ? (
          <div className="space-y-3">
            <Textarea
              label="Pending Task Description *"
              rows={2}
              value={pendingDescription}
              onChange={(e) => setPendingDescription(e.target.value)}
              placeholder="List tasks remaining to be finished..."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Reason for Pending Work"
                value={pendingReason}
                onChange={(e) => setPendingReason(e.target.value)}
                placeholder="Reason or dependency (if applicable)"
              />
              <Input
                label="Expected Completion Date"
                type="date"
                value={expectedCompletionDate}
                onChange={(e) => setExpectedCompletionDate(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Marked as no pending work for today.
          </p>
        )}
      </div>

      {/* 4. CALL / FOLLOW-UP UPDATE */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <PhoneCall className="h-4 w-4 text-indigo-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            4. Call / Follow-Up Update
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Total Calls"
            type="number"
            min={0}
            value={totalCalls}
            onChange={(e) => setTotalCalls(e.target.value)}
          />
          <Input
            label="Follow-ups"
            type="number"
            min={0}
            value={followUpsCount}
            onChange={(e) => setFollowUpsCount(e.target.value)}
          />
          <Input
            label="Positive Responses"
            type="number"
            min={0}
            value={positiveResponses}
            onChange={(e) => setPositiveResponses(e.target.value)}
          />
        </div>
      </div>

      {/* 5. CHALLENGES / ISSUES */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              5. Challenges / Issues
            </h3>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={noMajorChallenges}
              onChange={(e) => setNoMajorChallenges(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
            />
            <span>No major challenges</span>
          </label>
        </div>

        {!noMajorChallenges ? (
          <Textarea
            label="Challenges or Issues Faced *"
            rows={2}
            value={challengesDescription}
            onChange={(e) => setChallengesDescription(e.target.value)}
            placeholder="Describe any blockers, system issues, or support needed..."
          />
        ) : (
          <p className="text-xs text-slate-500">
            Marked as no major challenges today.
          </p>
        )}
      </div>

      {/* 6. TOMORROW'S PLAN & STATUS */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <Target className="h-4 w-4 text-teal-600" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            6. Tomorrow&apos;s Plan &amp; Work Status
          </h3>
        </div>

        <Textarea
          label="Planned Activities for Next Working Day *"
          rows={2}
          value={tomorrowsPlannedActivities}
          onChange={(e) => setTomorrowsPlannedActivities(e.target.value)}
          placeholder="Outline main activities planned for tomorrow..."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Tasks to be Completed"
            value={tomorrowsTasks}
            onChange={(e) => setTomorrowsTasks(e.target.value)}
            placeholder="Priority targets for tomorrow"
          />
          <Input
            label="Other Planned Work"
            value={tomorrowsOtherPlanned}
            onChange={(e) => setTomorrowsOtherPlanned(e.target.value)}
            placeholder="Meetings, visits, or follow-ups"
          />
        </div>

        <div className="max-w-xs pt-1">
          <Select
            label="Work Status *"
            value={workStatus}
            onChange={(e) => setWorkStatus(e.target.value as DailyWorkStatus)}
            options={[
              { label: 'Completed', value: 'COMPLETED' },
              { label: 'Partially Completed', value: 'PARTIALLY_COMPLETED' },
              { label: 'Pending', value: 'PENDING' },
            ]}
          />
        </div>
      </div>

      {/* Submit Bar */}
      <div className="flex items-center justify-end gap-3 pt-1">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
        )}
        <Button type="submit" variant="accent" isLoading={isPending} className="min-w-[200px]">
          <Send className="h-4 w-4 mr-1.5" />
          {isEditing ? 'Save Daily Update' : 'Submit Daily Update'}
        </Button>
      </div>
    </form>
  );
}
