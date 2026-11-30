'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Bell, CalendarClock, Info } from 'lucide-react';
import { Alert } from '@/components/common/Alert';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { useLeads } from '@/features/leads/hooks/useLeads';
import { useStudents } from '@/features/students/hooks/useStudents';
import { useUsers } from '@/features/users/hooks/useUsers';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/utils';
import {
  useCreateNotification,
  useUpdateNotification,
} from '../hooks/useEducation';
import {
  NotificationReminderItem,
  REMINDER_PRESET_OPTIONS,
  REMINDER_TASK_TYPE_OPTIONS,
  ReminderPresetValue,
  ReminderTaskTypeValue,
  computeClientReminderTriggerDate,
  formatDateTimeLocalInput,
} from '../utils/reminderUtils';

export interface DeadlineReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialReminder?: NotificationReminderItem | null;
  fixedLead?: {
    id: string;
    name: string;
    sector?: 'EDUCATION' | 'JOBS';
    assignedToId?: string | null;
  } | null;
  fixedStudent?: {
    id: string;
    name: string;
    assignedToId?: string | null;
  } | null;
  defaultTaskType?: ReminderTaskTypeValue;
  defaultTitle?: string;
}

export function DeadlineReminderModal({
  isOpen,
  onClose,
  initialReminder = null,
  fixedLead = null,
  fixedStudent = null,
  defaultTaskType = 'FOLLOW_UP',
  defaultTitle = '',
}: DeadlineReminderModalProps) {
  const toast = useToast();
  const { user, isPrivileged } = useAuth();
  const createMutation = useCreateNotification();
  const updateMutation = useUpdateNotification();

  const isEditing = Boolean(initialReminder);
  const canPickEntity = !isEditing && !fixedLead && !fixedStudent;

  const { data: usersData } = useUsers({ limit: 100 });
  const { data: leadsData } = useLeads(
    { limit: 100 },
    { enabled: isOpen && canPickEntity },
  );
  const { data: studentsData } = useStudents(
    { limit: 100 },
    { enabled: isOpen && canPickEntity },
  );

  const [targetKind, setTargetKind] = useState<'LEAD' | 'STUDENT' | 'GENERAL'>('LEAD');
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [taskType, setTaskType] = useState<ReminderTaskTypeValue>(defaultTaskType);
  const [title, setTitle] = useState(defaultTitle);
  const [sector, setSector] = useState<'EDUCATION' | 'JOBS'>('EDUCATION');
  const [deadlineInput, setDeadlineInput] = useState('');
  const [reminderPreset, setReminderPreset] = useState<ReminderPresetValue>('1_DAY');
  const [customReminderInput, setCustomReminderInput] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [priority, setPriority] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');
  const [description, setDescription] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);

    if (initialReminder) {
      setTaskType(
        (initialReminder.taskType as ReminderTaskTypeValue) || 'FOLLOW_UP',
      );
      setTitle(initialReminder.title || '');
      setSector(initialReminder.sector || 'EDUCATION');
      setDeadlineInput(formatDateTimeLocalInput(initialReminder.eventDate));
      setReminderPreset(
        (initialReminder.reminderPreset as ReminderPresetValue) || '1_DAY',
      );
      setCustomReminderInput(
        initialReminder.reminderPreset === 'CUSTOM'
          ? formatDateTimeLocalInput(initialReminder.reminderAt)
          : '',
      );
      setAssignedToId(initialReminder.assignedToId || '');
      setPriority(
        (initialReminder.priority as 'HIGH' | 'MEDIUM' | 'LOW') || 'MEDIUM',
      );
      setDescription(initialReminder.description || '');
      setLinkUrl(initialReminder.linkUrl || '');
      return;
    }

    const tomorrow = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
    tomorrow.setMinutes(0, 0, 0);

    setTaskType(defaultTaskType);
    setTitle(defaultTitle);
    setDeadlineInput(formatDateTimeLocalInput(tomorrow));
    setReminderPreset('1_DAY');
    setCustomReminderInput('');
    setPriority('HIGH');
    setDescription('');
    setLinkUrl('');

    if (fixedLead) {
      setTargetKind('LEAD');
      setSelectedLeadId(fixedLead.id);
      setSelectedStudentId('');
      setSector(fixedLead.sector || 'EDUCATION');
      setAssignedToId(fixedLead.assignedToId || user?.id || '');
    } else if (fixedStudent) {
      setTargetKind('STUDENT');
      setSelectedStudentId(fixedStudent.id);
      setSelectedLeadId('');
      setSector('EDUCATION');
      setAssignedToId(fixedStudent.assignedToId || user?.id || '');
    } else {
      setTargetKind('LEAD');
      setSelectedLeadId('');
      setSelectedStudentId('');
      setSector('EDUCATION');
      setAssignedToId(user?.id || '');
    }
  }, [
    isOpen,
    initialReminder,
    fixedLead,
    fixedStudent,
    defaultTaskType,
    defaultTitle,
    user?.id,
  ]);

  const activeStaff = useMemo(
    () => (usersData?.data || []).filter((u) => u.status === 'ACTIVE'),
    [usersData],
  );

  const computedTriggerPreview = useMemo(
    () =>
      computeClientReminderTriggerDate(
        deadlineInput,
        reminderPreset,
        customReminderInput,
      ),
    [deadlineInput, reminderPreset, customReminderInput],
  );

  const handleLeadSelect = (leadId: string) => {
    setSelectedLeadId(leadId);
    const matched = (leadsData?.data || []).find((l) => l.id === leadId);
    if (matched) {
      setSector(matched.sector);
      if (matched.calledById) setAssignedToId(matched.calledById);
      if (!title.trim()) {
        setTitle(`Follow-up: ${matched.studentName}`);
      }
    }
  };

  const handleStudentSelect = (studentId: string) => {
    setSelectedStudentId(studentId);
    const matched = (studentsData?.data || []).find((s) => s.id === studentId);
    if (matched) {
      setSector('EDUCATION');
      if (matched.assignedAgentId) setAssignedToId(matched.assignedAgentId);
      if (!title.trim()) {
        const typeLabel =
          REMINDER_TASK_TYPE_OPTIONS.find((t) => t.value === taskType)?.label ||
          'Task';
        setTitle(`${typeLabel}: ${matched.name}`);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg('Please enter a reminder title.');
      return;
    }
    if (!deadlineInput) {
      setErrorMsg('Please choose a deadline date and time.');
      return;
    }

    const deadlineDate = new Date(deadlineInput);
    if (Number.isNaN(deadlineDate.getTime())) {
      setErrorMsg('Invalid deadline date/time.');
      return;
    }

    if (reminderPreset === 'CUSTOM') {
      if (!customReminderInput) {
        setErrorMsg('Please pick a custom reminder date and time.');
        return;
      }
      const customDate = new Date(customReminderInput);
      if (Number.isNaN(customDate.getTime())) {
        setErrorMsg('Invalid custom reminder date/time.');
        return;
      }
      if (customDate.getTime() > deadlineDate.getTime()) {
        setErrorMsg('Custom reminder date/time cannot be after the deadline.');
        return;
      }
    }

    if (canPickEntity) {
      if (targetKind === 'LEAD' && !selectedLeadId) {
        setErrorMsg('Please select a Lead or switch Target Type.');
        return;
      }
      if (targetKind === 'STUDENT' && !selectedStudentId) {
        setErrorMsg('Please select a Student or switch Target Type.');
        return;
      }
    }

    const typeMeta = REMINDER_TASK_TYPE_OPTIONS.find((t) => t.value === taskType);
    const resolvedCategory = typeMeta?.defaultCategory || 'OTHER';

    try {
      if (isEditing && initialReminder) {
        await updateMutation.mutateAsync({
          id: initialReminder.id,
          data: {
            title: title.trim(),
            category: resolvedCategory,
            taskType,
            sector,
            eventDate: deadlineDate.toISOString(),
            reminderPreset,
            reminderAt:
              reminderPreset === 'CUSTOM' && customReminderInput
                ? new Date(customReminderInput).toISOString()
                : undefined,
            priority,
            assignedToId: assignedToId || undefined,
            description: description.trim() || undefined,
            linkUrl: linkUrl.trim() || undefined,
          },
        });
        toast.success('Deadline reminder updated');
      } else {
        await createMutation.mutateAsync({
          title: title.trim(),
          category: resolvedCategory,
          taskType,
          sector,
          eventDate: deadlineDate.toISOString(),
          reminderPreset,
          reminderAt:
            reminderPreset === 'CUSTOM' && customReminderInput
              ? new Date(customReminderInput).toISOString()
              : undefined,
          priority,
          leadId:
            fixedLead?.id ||
            (canPickEntity && targetKind === 'LEAD' ? selectedLeadId : undefined),
          studentId:
            fixedStudent?.id ||
            (canPickEntity && targetKind === 'STUDENT'
              ? selectedStudentId
              : undefined),
          assignedToId: assignedToId || undefined,
          description: description.trim() || undefined,
          linkUrl: linkUrl.trim() || undefined,
        });
        toast.success('Deadline reminder scheduled');
      }
      onClose();
    } catch (err) {
      setErrorMsg(getErrorMessage(err));
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Update Deadline Reminder' : 'Set Deadline & Reminder'}
      description={
        fixedLead
          ? `Lead: ${fixedLead.name}`
          : fixedStudent
            ? `Student: ${fixedStudent.name}`
            : 'Configure due date and automatic advance reminder timing'
      }
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

        {canPickEntity && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Select
              label="Link Reminder To *"
              value={targetKind}
              onChange={(e) => {
                setTargetKind(e.target.value as 'LEAD' | 'STUDENT' | 'GENERAL');
                setSelectedLeadId('');
                setSelectedStudentId('');
              }}
            >
              <option value="LEAD">Lead Follow-up / Task</option>
              <option value="STUDENT">Student Task (Docs / Fees / Follow-up)</option>
              {isPrivileged && (
                <option value="GENERAL">Global Calendar / Entrance Milestone</option>
              )}
            </Select>

            {targetKind === 'LEAD' && (
              <Select
                label="Select Lead *"
                value={selectedLeadId}
                onChange={(e) => handleLeadSelect(e.target.value)}
              >
                <option value="">Choose Lead...</option>
                {(leadsData?.data || []).map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.studentName} ({l.sector}) — {l.phoneNumber}
                  </option>
                ))}
              </Select>
            )}

            {targetKind === 'STUDENT' && (
              <Select
                label="Select Student *"
                value={selectedStudentId}
                onChange={(e) => handleStudentSelect(e.target.value)}
              >
                <option value="">Choose Student...</option>
                {(studentsData?.data || []).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.studentId}) — {s.courseSelected || 'Student'}
                  </option>
                ))}
              </Select>
            )}

            {targetKind === 'GENERAL' && (
              <Select
                label="Sector *"
                value={sector}
                onChange={(e) => setSector(e.target.value as 'EDUCATION' | 'JOBS')}
              >
                <option value="EDUCATION">Education</option>
                <option value="JOBS">Jobs</option>
              </Select>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <Select
            label="Activity / Task Type *"
            value={taskType}
            onChange={(e) => setTaskType(e.target.value as ReminderTaskTypeValue)}
          >
            {REMINDER_TASK_TYPE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>

          <Select
            label="Priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as 'HIGH' | 'MEDIUM' | 'LOW')}
          >
            <option value="HIGH">High (Urgent)</option>
            <option value="MEDIUM">Medium (Normal)</option>
            <option value="LOW">Low (Info)</option>
          </Select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Task / Reminder Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Collect Plus Two marksheet / Tuition 2nd installment due"
            className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
          />
        </div>

        {/* Deadline & Reminder Offset */}
        <div className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-3 space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-700">
            <CalendarClock className="h-3.5 w-3.5 text-rose-600" />
            <span>Deadline &amp; Reminder Schedule</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Deadline / Due Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                required
                value={deadlineInput}
                onChange={(e) => setDeadlineInput(e.target.value)}
                className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
              />
            </div>

            <Select
              label="Remind Me Before *"
              value={reminderPreset}
              onChange={(e) => setReminderPreset(e.target.value as ReminderPresetValue)}
            >
              {REMINDER_PRESET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>

          {reminderPreset === 'CUSTOM' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Custom Reminder Date &amp; Time *
              </label>
              <input
                type="datetime-local"
                required
                value={customReminderInput}
                max={deadlineInput || undefined}
                onChange={(e) => setCustomReminderInput(e.target.value)}
                className="w-full h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
              />
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[11px] text-slate-600 pt-0.5">
            <Info className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
            <span>
              {computedTriggerPreview ? (
                <>
                  Reminder triggers on{' '}
                  <strong className="text-slate-900">
                    {formatDateTime(computedTriggerPreview.toISOString())}
                  </strong>
                  {computedTriggerPreview.getTime() <= Date.now() && (
                    <span className="ml-1 text-amber-700 font-semibold">
                      (Active immediately)
                    </span>
                  )}
                </>
              ) : (
                'Choose deadline and reminder interval to preview trigger timing.'
              )}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {isPrivileged && (
            <Select
              label="Assigned Staff Member"
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
            >
              <option value="">Unassigned</option>
              {activeStaff.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role.replace('_', ' ')})
                </option>
              ))}
            </Select>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Reference Portal Link (Optional)
            </label>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://..."
              className="w-full h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
            />
          </div>
        </div>

        <Textarea
          label="Notes / Action Details (Optional)"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add context for staff follow-up, pending documents, or fee terms..."
        />

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            isLoading={isPending}
            className="bg-rose-600 hover:bg-rose-700 text-white"
          >
            <Bell className="h-3.5 w-3.5 mr-1.5" />
            {isEditing ? 'Save Changes' : 'Save Deadline Reminder'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
