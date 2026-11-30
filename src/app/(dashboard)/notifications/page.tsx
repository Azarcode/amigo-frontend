'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Bell,
  CalendarClock,
  CheckCircle2,
  Clock,
  Edit2,
  ExternalLink,
  Filter,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { DeadlineReminderModal } from '@/features/education/components/DeadlineReminderModal';
import {
  useCompleteNotification,
  useDeleteNotification,
  useNotifications,
  useReopenNotification,
} from '@/features/education/hooks/useEducation';
import {
  NotificationReminderItem,
  REMINDER_TASK_TYPE_OPTIONS,
  deriveReminderState,
  getReminderPresetLabel,
  getTaskTypeLabel,
} from '@/features/education/utils/reminderUtils';
import { useUsers } from '@/features/users/hooks/useUsers';
import { getErrorMessage } from '@/lib/api/errors';
import { useBranchAccess } from '@/lib/constants/branches';
import { formatDateTime } from '@/lib/utils';

export default function NotificationsPage() {
  const { isSuperAdmin, isPrivileged } = useAuth();
  const { isSuperAdmin: isBranchSuperAdmin, accessibleBranches } = useBranchAccess();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [sectorFilter, setSectorFilter] = useState<'ALL' | 'EDUCATION' | 'JOBS'>('ALL');
  const [staffFilter, setStaffFilter] = useState('ALL');
  const [stateFilter, setStateFilter] = useState<
    'ALL' | 'UPCOMING' | 'OVERDUE' | 'TRIGGERED' | 'COMPLETED'
  >('ALL');
  const [taskTypeFilter, setTaskTypeFilter] = useState('ALL');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NotificationReminderItem | null>(
    null,
  );
  const [notificationToDelete, setNotificationToDelete] =
    useState<NotificationReminderItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const { data: usersData } = useUsers({ limit: 100 });
  const activeStaff = useMemo(
    () => (usersData?.data || []).filter((u) => u.status === 'ACTIVE'),
    [usersData],
  );

  const {
    data: notifications,
    isLoading,
    refetch,
    isRefetching,
  } = useNotifications({
    branch: branchFilter !== 'ALL' ? branchFilter : undefined,
    sector: sectorFilter !== 'ALL' ? sectorFilter : undefined,
    assignedToId: staffFilter !== 'ALL' ? staffFilter : undefined,
    reminderState: stateFilter !== 'ALL' ? stateFilter : undefined,
    taskType: taskTypeFilter !== 'ALL' ? taskTypeFilter : undefined,
    search: search.trim() || undefined,
  });

  // Fetch unfiltered counts for KPI cards cleanly when filtered
  const { data: allNotifications } = useNotifications({});

  const completeMutation = useCompleteNotification();
  const reopenMutation = useReopenNotification();
  const deleteMutation = useDeleteNotification();

  const list: NotificationReminderItem[] = Array.isArray(notifications)
    ? notifications
    : [];
  const allList: NotificationReminderItem[] = Array.isArray(allNotifications)
    ? allNotifications
    : list;

  const kpis = useMemo(() => {
    let upcoming = 0;
    let overdue = 0;
    let triggered = 0;
    let completed = 0;
    for (const item of allList) {
      const { state, isTriggered } = deriveReminderState(item);
      if (state === 'COMPLETED') completed += 1;
      else if (state === 'OVERDUE') {
        overdue += 1;
        triggered += 1;
      } else {
        upcoming += 1;
        if (isTriggered) triggered += 1;
      }
    }
    return {
      totalActive: upcoming + overdue,
      upcoming,
      overdue,
      triggered,
      completed,
    };
  }, [allList]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    sectorFilter !== 'ALL' ||
    staffFilter !== 'ALL' ||
    stateFilter !== 'ALL' ||
    taskTypeFilter !== 'ALL';

  const handleToggleComplete = async (item: NotificationReminderItem) => {
    const { state } = deriveReminderState(item);
    setBusyId(item.id);
    try {
      if (state === 'COMPLETED') {
        await reopenMutation.mutateAsync(item.id);
        toast.success('Reminder reopened');
      } else {
        await completeMutation.mutateAsync(item.id);
        toast.success('Task marked complete — reminders stopped');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Bell className="h-5 w-5 text-rose-600" />
            Deadline Reminders &amp; Notifications
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {isSuperAdmin
              ? 'Unified Super Admin visibility over all Lead & Student deadline reminders across Education & Jobs, plus academic milestones.'
              : 'Track upcoming deadlines, automatic advance reminders, follow-ups, document due dates, and fee alerts.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="text-xs cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 mr-1 ${isRefetching ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setEditingItem(null);
              setIsModalOpen(true);
            }}
            className="bg-rose-600 hover:bg-rose-700 text-white text-xs shadow-xs cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            New Deadline Reminder
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card
          className="border border-slate-200/80 shadow-2xs cursor-pointer hover:border-indigo-300 transition-colors"
          onClick={() => setStateFilter('ALL')}
        >
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                Active Deadlines
              </p>
              <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                {kpis.totalActive}
              </h3>
              <span className="text-[10px] text-slate-400">
                {kpis.triggered} currently triggered
              </span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
              <Bell className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card
          className="border border-indigo-200/80 bg-indigo-50/20 shadow-2xs cursor-pointer hover:border-indigo-300 transition-colors"
          onClick={() => setStateFilter('UPCOMING')}
        >
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold text-indigo-700 uppercase tracking-wider">
                Upcoming Deadlines
              </p>
              <h3 className="text-xl font-bold text-indigo-900 mt-0.5">
                {kpis.upcoming}
              </h3>
              <span className="text-[10px] text-indigo-600/80">Approaching / Scheduled</span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700">
              <Clock className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card
          className="border border-rose-200/80 bg-rose-50/20 shadow-2xs cursor-pointer hover:border-rose-300 transition-colors"
          onClick={() => setStateFilter('OVERDUE')}
        >
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold text-rose-700 uppercase tracking-wider">
                Overdue
              </p>
              <h3 className="text-xl font-bold text-rose-900 mt-0.5">
                {kpis.overdue}
              </h3>
              <span className="text-[10px] text-rose-600/80">Past deadline</span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-rose-100 flex items-center justify-center text-rose-700">
              <AlertCircle className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card
          className="border border-emerald-200/80 bg-emerald-50/20 shadow-2xs cursor-pointer hover:border-emerald-300 transition-colors"
          onClick={() => setStateFilter('COMPLETED')}
        >
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold text-emerald-700 uppercase tracking-wider">
                Completed
              </p>
              <h3 className="text-xl font-bold text-emerald-900 mt-0.5">
                {kpis.completed}
              </h3>
              <span className="text-[10px] text-emerald-600/80">Reminders stopped</span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Super Admin / Team Filter Bar */}
      <Card className="border border-slate-200/80 shadow-2xs">
        <CardContent className="p-3 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search title, Lead, Student, staff, notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full h-8 pl-8 pr-3 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-rose-500 bg-white"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
            </div>

            {(isBranchSuperAdmin || accessibleBranches.length > 1) && (
              <select
                aria-label="Filter by Branch"
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="h-8 text-xs px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-rose-500"
              >
                <option value="ALL">All Branches</option>
                {accessibleBranches.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            )}

            <select
              aria-label="Filter by Sector"
              value={sectorFilter}
              onChange={(e) =>
                setSectorFilter(e.target.value as 'ALL' | 'EDUCATION' | 'JOBS')
              }
              className="h-8 text-xs px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              <option value="ALL">All Sectors (Edu &amp; Jobs)</option>
              <option value="EDUCATION">Education Sector</option>
              <option value="JOBS">Jobs Sector</option>
            </select>

            {(isSuperAdmin || isPrivileged) && (
              <select
                aria-label="Filter by Assigned Staff"
                value={staffFilter}
                onChange={(e) => setStaffFilter(e.target.value)}
                className="h-8 text-xs px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-rose-500 max-w-[180px]"
              >
                <option value="ALL">All Staff Members</option>
                {activeStaff.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role.replace('_', ' ')})
                  </option>
                ))}
              </select>
            )}

            <select
              aria-label="Filter by Reminder Status"
              value={stateFilter}
              onChange={(e) =>
                setStateFilter(
                  e.target.value as
                    | 'ALL'
                    | 'UPCOMING'
                    | 'OVERDUE'
                    | 'TRIGGERED'
                    | 'COMPLETED',
                )
              }
              className="h-8 text-xs px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="UPCOMING">Upcoming Deadlines</option>
              <option value="OVERDUE">Overdue</option>
              <option value="TRIGGERED">Triggered Now</option>
              <option value="COMPLETED">Completed</option>
            </select>

            <select
              aria-label="Filter by Task Type"
              value={taskTypeFilter}
              onChange={(e) => setTaskTypeFilter(e.target.value)}
              className="h-8 text-xs px-2.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-rose-500"
            >
              <option value="ALL">All Activity Types</option>
              {REMINDER_TASK_TYPE_OPTIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => {
                  setSearch('');
                  setSectorFilter('ALL');
                  setStaffFilter('ALL');
                  setStateFilter('ALL');
                  setTaskTypeFilter('ALL');
                }}
                className="text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                Reset
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Reminders & Notifications Table */}
      <Card className="border border-slate-200/80 shadow-2xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="py-12 text-center">
              <LoadingSpinner />
            </div>
          ) : list.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-xs text-slate-500 font-medium">
                No deadline reminders or notifications match the selected filters.
              </p>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => {
                  setEditingItem(null);
                  setIsModalOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Create Deadline Reminder
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reminder &amp; Activity</TableHead>
                    <TableHead>Lead / Student</TableHead>
                    <TableHead>Sector</TableHead>
                    <TableHead>Deadline</TableHead>
                    <TableHead>Trigger Date</TableHead>
                    <TableHead>Assigned Staff</TableHead>
                    <TableHead>Creator</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.map((item) => {
                    const { state, isTriggered } = deriveReminderState(item);
                    const isBusy = busyId === item.id;

                    const entityLink = item.student
                      ? `/students/${item.student.id}`
                      : item.lead
                        ? `/leads/${item.lead.id}`
                        : null;
                    const entityName =
                      item.student?.name ||
                      item.lead?.studentName ||
                      'Global Calendar';
                    const entitySub = item.student
                      ? `Student • ${item.student.studentId}`
                      : item.lead
                        ? `Lead #${item.lead.serialNumber}`
                        : 'Broadcast Milestone';

                    return (
                      <TableRow
                        key={item.id}
                        className={
                          state === 'OVERDUE'
                            ? 'bg-rose-50/25 hover:bg-rose-50/40'
                            : state === 'COMPLETED'
                              ? 'bg-slate-50/50 opacity-75'
                              : undefined
                        }
                      >
                        <TableCell>
                          <div className="flex flex-col gap-0.5 max-w-[230px]">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Badge variant="default" size="sm">
                                {getTaskTypeLabel(item.taskType, item.category)}
                              </Badge>
                              {item.priority === 'HIGH' && (
                                <Badge variant="danger" size="sm">
                                  HIGH
                                </Badge>
                              )}
                            </div>
                            <span className="font-bold text-xs text-slate-900 truncate">
                              {item.title}
                            </span>
                            {item.description && (
                              <span className="text-[11px] text-slate-500 truncate">
                                {item.description}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col">
                            {entityLink ? (
                              <Link
                                href={entityLink}
                                className="font-semibold text-xs text-indigo-700 hover:underline inline-flex items-center gap-1"
                              >
                                <span className="truncate max-w-[140px]">
                                  {entityName}
                                </span>
                                <ExternalLink className="h-3 w-3 shrink-0" />
                              </Link>
                            ) : (
                              <span className="font-medium text-xs text-slate-700">
                                {entityName}
                              </span>
                            )}
                            <span className="text-[10px] text-slate-400">
                              {entitySub}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant={item.sector === 'JOBS' ? 'warning' : 'purple'}
                            size="sm"
                          >
                            {item.sector || 'EDUCATION'}
                          </Badge>
                        </TableCell>

                        <TableCell>
                          <span
                            className={`text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap ${
                              state === 'OVERDUE'
                                ? 'text-rose-700 font-bold'
                                : 'text-slate-800'
                            }`}
                          >
                            <CalendarClock className="h-3 w-3 text-slate-400" />
                            {formatDateTime(item.eventDate)}
                          </span>
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col text-[11px]">
                            <span className="font-medium text-slate-700 whitespace-nowrap">
                              {item.reminderAt
                                ? formatDateTime(item.reminderAt)
                                : formatDateTime(item.eventDate)}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {getReminderPresetLabel(item.reminderPreset)}
                              {item.triggeredAt && state !== 'COMPLETED'
                                ? ' • Fired'
                                : ''}
                            </span>
                          </div>
                        </TableCell>

                        <TableCell>
                          {item.assignedTo ? (
                            <div className="flex flex-col text-xs">
                              <span className="font-semibold text-slate-800">
                                {item.assignedTo.name}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {item.assignedTo.role.replace('_', ' ')}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 italic">
                              Unassigned
                            </span>
                          )}
                        </TableCell>

                        <TableCell>
                          {item.createdBy ? (
                            <div className="flex flex-col text-xs">
                              <span className="font-medium text-slate-700">
                                {item.createdBy.name}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {item.createdBy.role.replace('_', ' ')}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">System</span>
                          )}
                        </TableCell>

                        <TableCell>
                          <div className="flex flex-col gap-1">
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
                              {state === 'OVERDUE'
                                ? 'Overdue'
                                : state === 'COMPLETED'
                                  ? 'Completed'
                                  : 'Upcoming'}
                            </Badge>
                            {state === 'UPCOMING' && (
                              <span
                                className={`text-[10px] font-semibold ${
                                  isTriggered ? 'text-amber-700' : 'text-slate-400'
                                }`}
                              >
                                {isTriggered ? 'Reminder Triggered' : 'Scheduled'}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              disabled={isBusy}
                              isLoading={isBusy}
                              onClick={() => handleToggleComplete(item)}
                              title={
                                state === 'COMPLETED'
                                  ? 'Reopen Task'
                                  : 'Mark Task Complete (Stop Reminders)'
                              }
                              className={`h-7 px-2 text-xs cursor-pointer ${
                                state === 'COMPLETED'
                                  ? 'text-slate-600'
                                  : 'text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                              }`}
                            >
                              {state === 'COMPLETED' ? (
                                <RotateCcw className="h-3 w-3" />
                              ) : (
                                <CheckCircle2 className="h-3 w-3" />
                              )}
                            </Button>

                            <Button
                              type="button"
                              variant="ghost"
                              size="xs"
                              onClick={() => {
                                setEditingItem(item);
                                setIsModalOpen(true);
                              }}
                              title="Edit Reminder"
                              className="h-7 w-7 p-0 text-slate-500 hover:text-slate-800"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>

                            {(isSuperAdmin || isPrivileged) && (
                              <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                onClick={() => setNotificationToDelete(item)}
                                title="Delete Reminder"
                                className="h-7 w-7 p-0 text-rose-600 hover:bg-rose-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {isModalOpen && (
        <DeadlineReminderModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingItem(null);
          }}
          initialReminder={editingItem}
        />
      )}

      <ConfirmDialog
        isOpen={!!notificationToDelete}
        onClose={() => setNotificationToDelete(null)}
        onConfirm={async () => {
          if (!notificationToDelete) return;
          try {
            await deleteMutation.mutateAsync(notificationToDelete.id);
            toast.success('Reminder deleted successfully');
            setNotificationToDelete(null);
          } catch (err) {
            toast.error(getErrorMessage(err));
          }
        }}
        title="Delete Reminder"
        message={
          notificationToDelete ? (
            <span>
              Are you sure you want to delete reminder{' '}
              <strong className="text-slate-900">
                {notificationToDelete.title}
              </strong>
              ?
            </span>
          ) : null
        }
        confirmText="Delete Reminder"
        variant="danger"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
