'use client';

import React, { useMemo, useState } from 'react';
import { Bell, CalendarClock } from 'lucide-react';
import { Alert } from '@/components/common/Alert';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import {
  REMINDER_PRESET_OPTIONS,
  ReminderPresetValue,
  computeClientReminderTriggerDate,
} from '@/features/education/utils/reminderUtils';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDateTime, formatDateTimeForInput } from '@/lib/utils';
import { useUpdateLeadStatus } from '../hooks/useLeads';
import { Lead, LeadStatus } from '../types/lead.types';
import { LeadStatusBadge } from './LeadStatusBadge';

export interface LeadStatusModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
}

export function LeadStatusModal({
  lead,
  isOpen,
  onClose,
}: LeadStatusModalProps) {
  const toast = useToast();
  const [leadStatus, setLeadStatus] = useState<LeadStatus>('NEW');
  const [remarks, setRemarks] = useState('');
  const [feedback, setFeedback] = useState('');
  const [nextFollowUp, setNextFollowUp] = useState('');
  const [reminderPreset, setReminderPreset] = useState<ReminderPresetValue>('1_DAY');
  const [customReminderInput, setCustomReminderInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const updateStatusMutation = useUpdateLeadStatus();

  React.useEffect(() => {
    if (lead) {
      setLeadStatus(lead.leadStatus);
      setRemarks(lead.remarks || '');
      setFeedback(lead.feedback || '');
      setNextFollowUp(formatDateTimeForInput(lead.nextFollowUp));
      setReminderPreset('1_DAY');
      setCustomReminderInput('');
      setErrorMsg(null);
    }
  }, [lead]);

  const triggerPreview = useMemo(() => {
    if (!nextFollowUp) return null;
    return computeClientReminderTriggerDate(
      nextFollowUp,
      reminderPreset,
      customReminderInput,
    );
  }, [nextFollowUp, reminderPreset, customReminderInput]);

  if (!lead) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (nextFollowUp && reminderPreset === 'CUSTOM') {
      if (!customReminderInput) {
        setErrorMsg('Please select a custom reminder date and time.');
        return;
      }
      const deadlineMs = new Date(nextFollowUp).getTime();
      const customMs = new Date(customReminderInput).getTime();
      if (Number.isNaN(customMs) || customMs > deadlineMs) {
        setErrorMsg('Custom reminder date/time cannot be later than the follow-up deadline.');
        return;
      }
    }

    try {
      await updateStatusMutation.mutateAsync({
        id: lead.id,
        dto: {
          leadStatus,
          remarks: remarks.trim() || undefined,
          feedback: feedback.trim() || undefined,
          nextFollowUp: nextFollowUp ? new Date(nextFollowUp).toISOString() : undefined,
          reminderPreset: nextFollowUp ? reminderPreset : undefined,
          reminderAt:
            nextFollowUp && reminderPreset === 'CUSTOM' && customReminderInput
              ? new Date(customReminderInput).toISOString()
              : undefined,
        },
      });
      toast.success(`Status updated for ${lead.studentName}`);
      onClose();
    } catch (err) {
      setErrorMsg(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Status & Follow-Up"
      description={`Update status and schedule follow-up reminder for ${lead.studentName}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

        <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200/80 rounded-lg text-xs">
          <span className="text-slate-500">Current Status:</span>
          <LeadStatusBadge status={lead.leadStatus} />
        </div>

        <Select
          label="New Lead Status"
          value={leadStatus}
          onChange={(e) => setLeadStatus(e.target.value as LeadStatus)}
          options={[
            { label: 'New — Fresh inquiry, uncontacted', value: 'NEW' },
            { label: 'Contacted — Initial call/message completed', value: 'CONTACTED' },
            { label: 'Counselling Done — Academic session completed', value: 'COUNSELLING_DONE' },
            { label: 'Parent Contacted — Discussed with parent/guardian', value: 'PARENT_CONTACTED' },
            { label: 'Interested — Actively considering options', value: 'INTERESTED' },
            { label: 'College Visit Planned — Campus visit scheduled', value: 'COLLEGE_VISIT_PLANNED' },
            { label: 'Application Started — Form initiated', value: 'APPLICATION_STARTED' },
            { label: 'Admission Processing — Verification/documents underway', value: 'ADMISSION_PROCESSING' },
            { label: 'Admission Confirmed — Seat confirmed', value: 'ADMISSION_CONFIRMED' },
            { label: 'Not Interested — Declined admission', value: 'NOT_INTERESTED' },
            { label: 'Lost — Dropped out / not eligible', value: 'LOST' },
            { label: 'Hot — High interest, ready to enroll', value: 'HOT' },
            { label: 'Warm — Interested, evaluating options', value: 'WARM' },
            { label: 'Cold — Low interest or postponed', value: 'COLD' },
            { label: 'Follow Up — Scheduled next contact', value: 'FOLLOW_UP' },
            { label: 'Converted — Transitioned to student', value: 'CONVERTED' },
          ]}
        />

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Next Follow-up Date &amp; Time (Optional)
          </label>
          <input
            type="datetime-local"
            value={nextFollowUp}
            onChange={(e) => setNextFollowUp(e.target.value)}
            className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
          />
        </div>

        {nextFollowUp &&
          leadStatus !== 'CONVERTED' &&
          leadStatus !== 'LOST' && (
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-700">
                <Bell className="h-3.5 w-3.5 text-rose-600" />
                <span>Automatic Reminder Timing</span>
              </div>

              <Select
                label="Remind Me Before"
                value={reminderPreset}
                onChange={(e) => setReminderPreset(e.target.value as ReminderPresetValue)}
              >
                {REMINDER_PRESET_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </Select>

              {reminderPreset === 'CUSTOM' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Custom Reminder Date &amp; Time *
                  </label>
                  <input
                    type="datetime-local"
                    value={customReminderInput}
                    onChange={(e) => setCustomReminderInput(e.target.value)}
                    className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
                  />
                </div>
              )}

              {triggerPreview && (
                <p className="text-[11px] text-slate-600 flex items-center gap-1.5">
                  <CalendarClock className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                  <span>
                    Triggers:{' '}
                    <strong className="text-slate-900">
                      {formatDateTime(triggerPreview.toISOString())}
                    </strong>
                  </span>
                </p>
              )}
            </div>
          )}

        <Textarea
          label="Status Change Remarks (Logged in History)"
          placeholder="Reason for status change or update notes..."
          rows={2}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
        />

        <Textarea
          label="Student Feedback / Discussion Notes"
          placeholder="What did the student or parent discuss?"
          rows={2}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={updateStatusMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={updateStatusMutation.isPending}
          >
            Save Status
          </Button>
        </div>
      </form>
    </Modal>
  );
}
