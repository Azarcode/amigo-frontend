'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  Edit2,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/utils';
import {
  useCompleteNotification,
  useNotifications,
  useReopenNotification,
} from '../hooks/useEducation';
import {
  NotificationReminderItem,
  ReminderTaskTypeValue,
  deriveReminderState,
  getReminderPresetLabel,
  getTaskTypeLabel,
} from '../utils/reminderUtils';
import { DeadlineReminderModal } from './DeadlineReminderModal';

export interface EntityRemindersCardProps {
  leadId?: string;
  studentId?: string;
  entityName: string;
  sector?: 'EDUCATION' | 'JOBS';
  defaultAssignedToId?: string | null;
  defaultTaskType?: ReminderTaskTypeValue;
}

export function EntityRemindersCard({
  leadId,
  studentId,
  entityName,
  sector = 'EDUCATION',
  defaultAssignedToId,
  defaultTaskType = 'FOLLOW_UP',
}: EntityRemindersCardProps) {
  const toast = useToast();
  const { hasFeature } = useAuth();
  const canAccessNotifications = hasFeature('notifications');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NotificationReminderItem | null>(
    null,
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  const queryParams = leadId ? { leadId } : studentId ? { studentId } : undefined;
  const { data, isLoading } = useNotifications(queryParams, canAccessNotifications);
  const completeMutation = useCompleteNotification();
  const reopenMutation = useReopenNotification();

  if (!canAccessNotifications) {
    return null;
  }

  const items: NotificationReminderItem[] = Array.isArray(data) ? data : [];

  const handleToggleComplete = async (item: NotificationReminderItem) => {
    const { state } = deriveReminderState(item);
    setBusyId(item.id);
    try {
      if (state === 'COMPLETED') {
        await reopenMutation.mutateAsync(item.id);
        toast.success('Reminder reopened');
      } else {
        await completeMutation.mutateAsync(item.id);
        toast.success('Marked complete — reminders stopped');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <Card className="border border-slate-200/80 shadow-2xs overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-100 bg-slate-50/50 flex flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-rose-600" />
            <div>
              <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Deadline Reminders ({items.filter((i) => deriveReminderState(i).state !== 'COMPLETED').length} Active)
              </CardTitle>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => {
              setEditingItem(null);
              setModalOpen(true);
            }}
            className="text-xs font-semibold border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Set Deadline
          </Button>
        </CardHeader>

        <CardContent className="p-3.5">
          {isLoading ? (
            <div className="py-4 flex justify-center">
              <LoadingSpinner size="sm" />
            </div>
          ) : items.length === 0 ? (
            <div className="py-4 text-center text-xs text-slate-400">
              No deadline reminders set for {entityName}. Click &quot;Set Deadline&quot; to schedule one.
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((item) => {
                const { state, isTriggered } = deriveReminderState(item);
                const isBusy = busyId === item.id;

                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      state === 'OVERDUE'
                        ? 'border-rose-200 bg-rose-50/40'
                        : state === 'COMPLETED'
                          ? 'border-slate-200 bg-slate-50/70 opacity-75'
                          : isTriggered
                            ? 'border-amber-200 bg-amber-50/40'
                            : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Badge
                          variant={
                            state === 'OVERDUE'
                              ? 'danger'
                              : state === 'COMPLETED'
                                ? 'success'
                                : 'info'
                          }
                          size="sm"
                        >
                          {state === 'OVERDUE' ? (
                            <span className="inline-flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" /> Overdue
                            </span>
                          ) : state === 'COMPLETED' ? (
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" /> Completed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3" /> Upcoming
                            </span>
                          )}
                        </Badge>

                        <Badge variant="default" size="sm">
                          {getTaskTypeLabel(item.taskType, item.category)}
                        </Badge>

                        {state !== 'COMPLETED' && isTriggered && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                            Triggered
                          </span>
                        )}

                        <span className="font-bold text-slate-900 truncate">
                          {item.title}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock className="h-3 w-3 text-slate-400" />
                          Due:{' '}
                          <strong
                            className={
                              state === 'OVERDUE' ? 'text-rose-700' : 'text-slate-700'
                            }
                          >
                            {formatDateTime(item.eventDate)}
                          </strong>
                        </span>

                        {item.reminderAt && (
                          <span>
                            Trigger ({getReminderPresetLabel(item.reminderPreset)}):{' '}
                            <strong className="text-slate-700">
                              {formatDateTime(item.reminderAt)}
                            </strong>
                          </span>
                        )}

                        {item.assignedTo && (
                          <span>
                            Assigned: <strong className="text-slate-700">{item.assignedTo.name}</strong>
                          </span>
                        )}

                        {item.createdBy && (
                          <span>By: {item.createdBy.name}</span>
                        )}
                      </div>

                      {item.description && (
                        <p className="text-[11px] text-slate-500 italic line-clamp-1">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 no-print">
                      <Button
                        type="button"
                        variant={state === 'COMPLETED' ? 'outline' : 'secondary'}
                        size="xs"
                        disabled={isBusy}
                        isLoading={isBusy}
                        onClick={() => handleToggleComplete(item)}
                        className="text-xs cursor-pointer"
                      >
                        {state === 'COMPLETED' ? (
                          <>
                            <RotateCcw className="h-3 w-3 mr-1" />
                            Reopen
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
                            Complete
                          </>
                        )}
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => {
                          setEditingItem(item);
                          setModalOpen(true);
                        }}
                        title="Edit Deadline Reminder"
                        className="h-7 w-7 p-0 text-slate-500 hover:text-slate-800"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {modalOpen && (
        <DeadlineReminderModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditingItem(null);
          }}
          initialReminder={editingItem}
          fixedLead={
            leadId
              ? { id: leadId, name: entityName, sector, assignedToId: defaultAssignedToId }
              : null
          }
          fixedStudent={
            studentId
              ? { id: studentId, name: entityName, assignedToId: defaultAssignedToId }
              : null
          }
          defaultTaskType={defaultTaskType}
        />
      )}
    </>
  );
}
