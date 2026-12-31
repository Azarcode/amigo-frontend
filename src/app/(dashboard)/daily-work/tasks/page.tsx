'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { EmptyState } from '@/components/common/EmptyState';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { TableSkeleton } from '@/components/common/Skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  TaskPriorityBadge,
  TaskStatusBadge,
} from '@/features/daily-work/components/DailyWorkBadges';
import { DailyWorkSubnav } from '@/features/daily-work/components/DailyWorkSubnav';
import {
  useCreateWorkTasks,
  useDeleteWorkTask,
  useManagementWorkTasks,
  useMyWorkTasks,
  useScopedDailyWorkEmployees,
  useUpdateMyWorkTaskProgress,
  useUpdateWorkTaskByManagement,
} from '@/features/daily-work/hooks/useDailyWork';
import {
  QueryWorkTasksParams,
  WorkTask,
  WorkTaskPriority,
  WorkTaskStatus,
} from '@/features/daily-work/types/daily-work.types';
import { getErrorMessage } from '@/lib/api/errors';
import { useBranchAccess } from '@/lib/constants/branches';
import { cn, formatDate, formatDateForInput } from '@/lib/utils';

function getDeadlineIndicator(deadlineIso: string, status: WorkTaskStatus) {
  if (status === 'COMPLETED') {
    return { label: 'Completed', cls: 'text-emerald-700' };
  }
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const dl = new Date(deadlineIso);
  const dlDay = new Date(dl.getFullYear(), dl.getMonth(), dl.getDate()).getTime();
  const diffDays = Math.round((dlDay - todayStart) / (1000 * 60 * 60 * 24));

  if (status === 'OVERDUE' || dl.getTime() < now.getTime()) {
    return {
      label: diffDays < 0 ? `${Math.abs(diffDays)}d overdue` : 'Overdue',
      cls: 'text-rose-700 font-bold',
    };
  }
  if (diffDays === 0) {
    return { label: 'Due today', cls: 'text-amber-700 font-bold' };
  }
  if (diffDays === 1) {
    return { label: 'Due tomorrow', cls: 'text-amber-700 font-semibold' };
  }
  return { label: `${diffDays}d left`, cls: 'text-slate-500' };
}

export default function TasksAndDeadlinesPage() {
  const toast = useToast();
  const { isPrivileged } = useAuth();
  const { isSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();

  const [viewMode, setViewMode] = useState<'MY' | 'TEAM'>(
    isPrivileged ? 'TEAM' : 'MY',
  );
  const effectiveViewMode = isPrivileged ? viewMode : 'MY';

  const [filters, setFilters] = useState<QueryWorkTasksParams>({
    page: 1,
    limit: 50,
  });

  // Modals
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<WorkTask | null>(null);
  const [progressTask, setProgressTask] = useState<WorkTask | null>(null);
  const [deletingTask, setDeletingTask] = useState<WorkTask | null>(null);

  // Assign form state
  const [formTitle, setFormTitle] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formBranch, setFormBranch] = useState('');
  const [formAssignedToIds, setFormAssignedToIds] = useState<string[]>([]);
  const [formPriority, setFormPriority] = useState<WorkTaskPriority>('MEDIUM');
  const [formAssignedDate, setFormAssignedDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [formDeadline, setFormDeadline] = useState('');
  const [formInstructions, setFormInstructions] = useState('');

  // Progress form state
  const [progressStatus, setProgressStatus] = useState<'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED'>(
    'IN_PROGRESS',
  );
  const [progressNote, setProgressNote] = useState('');
  const [completionNote, setCompletionNote] = useState('');

  const myTasksQuery = useMyWorkTasks(effectiveViewMode === 'MY' ? filters : { limit: 1 });
  const teamTasksQuery = useManagementWorkTasks(
    effectiveViewMode === 'TEAM' ? filters : { limit: 1 },
    { enabled: isPrivileged },
  );
  const { data: employees = [] } = useScopedDailyWorkEmployees(
    formBranch || filters.branch,
    { enabled: isPrivileged },
  );

  const createTasksMutation = useCreateWorkTasks();
  const updateTaskMutation = useUpdateWorkTaskByManagement();
  const updateProgressMutation = useUpdateMyWorkTaskProgress();
  const deleteTaskMutation = useDeleteWorkTask();

  const activeQuery = effectiveViewMode === 'TEAM' ? teamTasksQuery : myTasksQuery;
  const tasks = activeQuery.data?.data ?? [];
  const summary = activeQuery.data?.summary;

  const selectableEmployees = useMemo(() => {
    if (!formBranch) return employees;
    return employees.filter(
      (e) => e.branch === formBranch || e.allowedBranches.includes(formBranch),
    );
  }, [employees, formBranch]);

  const openCreateModal = () => {
    setEditingTask(null);
    setFormTitle('');
    setFormDescription('');
    setFormBranch(isSuperAdmin ? '' : defaultBranch);
    setFormAssignedToIds([]);
    setFormPriority('MEDIUM');
    setFormAssignedDate(new Date().toISOString().slice(0, 10));
    setFormDeadline('');
    setFormInstructions('');
    setIsAssignOpen(true);
  };

  const openEditModal = (task: WorkTask) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDescription(task.description);
    setFormBranch(task.branch);
    setFormAssignedToIds([task.assignedToId]);
    setFormPriority(task.priority);
    setFormAssignedDate(formatDateForInput(task.assignedDate));
    setFormDeadline(formatDateForInput(task.deadline));
    setFormInstructions(task.additionalInstructions || '');
    setIsAssignOpen(true);
  };

  const openProgressModal = (task: WorkTask) => {
    setProgressTask(task);
    setProgressStatus(
      task.status === 'OVERDUE' ? 'IN_PROGRESS' : task.status,
    );
    setProgressNote(task.progressNote || '');
    setCompletionNote(task.completionNote || '');
  };

  const handleToggleEmployee = (empId: string) => {
    setFormAssignedToIds((prev) =>
      prev.includes(empId) ? prev.filter((id) => id !== empId) : [...prev, empId],
    );
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDescription.trim() || !formDeadline) {
      toast.error('Please enter Task Title, Description, and Deadline.');
      return;
    }

    try {
      if (editingTask) {
        await updateTaskMutation.mutateAsync({
          id: editingTask.id,
          dto: {
            title: formTitle.trim(),
            description: formDescription.trim(),
            assignedToId: formAssignedToIds[0] || editingTask.assignedToId,
            branch: formBranch || editingTask.branch,
            priority: formPriority,
            deadline: formDeadline,
            additionalInstructions: formInstructions.trim() || undefined,
          },
        });
        toast.success('Task updated successfully.');
      } else {
        if (formAssignedToIds.length === 0) {
          toast.error('Select at least one employee.');
          return;
        }
        const res = await createTasksMutation.mutateAsync({
          title: formTitle.trim(),
          description: formDescription.trim(),
          assignedToIds: formAssignedToIds,
          branch: formBranch || undefined,
          priority: formPriority,
          assignedDate: formAssignedDate || undefined,
          deadline: formDeadline,
          additionalInstructions: formInstructions.trim() || undefined,
        });
        toast.success(`Assigned task to ${res.count} employee${res.count > 1 ? 's' : ''}.`);
      }
      setIsAssignOpen(false);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSaveProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progressTask) return;
    try {
      await updateProgressMutation.mutateAsync({
        id: progressTask.id,
        dto: {
          status: progressStatus,
          progressNote: progressNote.trim() || undefined,
          completionNote:
            progressStatus === 'COMPLETED'
              ? completionNote.trim() || undefined
              : undefined,
        },
      });
      toast.success(
        progressStatus === 'COMPLETED'
          ? 'Task marked as completed.'
          : 'Task progress updated.',
      );
      setProgressTask(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    try {
      await deleteTaskMutation.mutateAsync(deletingTask.id);
      toast.success('Task deleted.');
      setDeletingTask(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4 pb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Tasks &amp; Deadlines
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track assigned tasks, upcoming deadlines, overdue alerts, and completion notes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPrivileged && (
            <>
              <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setViewMode('TEAM')}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                    effectiveViewMode === 'TEAM'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  Team Tasks
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('MY')}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                    effectiveViewMode === 'MY'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900',
                  )}
                >
                  My Tasks
                </button>
              </div>

              <Button type="button" variant="accent" size="sm" onClick={openCreateModal}>
                <Plus className="h-4 w-4 mr-1.5" />
                Assign Task
              </Button>
            </>
          )}
        </div>
      </div>

      <DailyWorkSubnav />

      {/* Summary Boxes */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-blue-200/80 p-3.5 shadow-2xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 flex items-center gap-1">
            <CalendarClock className="h-3.5 w-3.5" />
            Assigned
          </span>
          <p className="text-2xl font-bold text-blue-700 mt-1">
            {summary?.assignedCount ?? 0}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-indigo-200/80 p-3.5 shadow-2xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700 flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            In Progress
          </span>
          <p className="text-2xl font-bold text-indigo-700 mt-1">
            {summary?.inProgressCount ?? 0}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-emerald-200/80 p-3.5 shadow-2xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Completed
          </span>
          <p className="text-2xl font-bold text-emerald-700 mt-1">
            {summary?.completedCount ?? 0}
          </p>
        </div>

        <div className="bg-rose-50/70 rounded-2xl border border-rose-200 p-3.5 shadow-2xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 flex items-center gap-1">
            <AlertTriangle className="h-3.5 w-3.5" />
            Overdue
          </span>
          <p className="text-2xl font-bold text-rose-700 mt-1">
            {summary?.overdueCount ?? 0}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
        <div className="lg:col-span-2 relative">
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Search Tasks</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search || ''}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  search: e.target.value || undefined,
                  page: 1,
                }))
              }
              placeholder="Title, description, assignee..."
              className="h-10 w-full pl-9 pr-3 rounded-lg border border-slate-200 bg-white text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <Select
          label="Status"
          value={filters.status || ''}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              status: (e.target.value as WorkTaskStatus) || undefined,
              page: 1,
            }))
          }
          options={[
            { label: 'All Statuses', value: '' },
            { label: 'Assigned', value: 'ASSIGNED' },
            { label: 'In Progress', value: 'IN_PROGRESS' },
            { label: 'Overdue', value: 'OVERDUE' },
            { label: 'Completed', value: 'COMPLETED' },
          ]}
        />

        <Select
          label="Priority"
          value={filters.priority || ''}
          onChange={(e) =>
            setFilters((prev) => ({
              ...prev,
              priority: (e.target.value as WorkTaskPriority) || undefined,
              page: 1,
            }))
          }
          options={[
            { label: 'All Priorities', value: '' },
            { label: 'High', value: 'HIGH' },
            { label: 'Medium', value: 'MEDIUM' },
            { label: 'Low', value: 'LOW' },
          ]}
        />

        <div className="flex items-end justify-between gap-2">
          {effectiveViewMode === 'TEAM' && (isSuperAdmin || accessibleBranches.length > 1) && (
            <div className="flex-1">
              <Select
                label="Branch"
                value={filters.branch || ''}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    branch: e.target.value || undefined,
                    page: 1,
                  }))
                }
                options={[
                  { label: 'All', value: '' },
                  ...accessibleBranches.map((b) => ({ label: b, value: b })),
                ]}
              />
            </div>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setFilters({ page: 1, limit: 50 })}
            className="h-10 shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Tasks Table */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {activeQuery.isLoading ? (
            <TableSkeleton rows={5} cols={7} />
          ) : activeQuery.isError ? (
            <div className="p-8 text-center text-xs text-rose-600">
              {getErrorMessage(activeQuery.error)}
            </div>
          ) : tasks.length === 0 ? (
            <EmptyState
              title="No Tasks Found"
              description={
                effectiveViewMode === 'TEAM'
                  ? 'Assign a task and deadline to employees to track progress.'
                  : 'You have no assigned tasks matching these filters.'
              }
              actionLabel={isPrivileged ? 'Assign Task' : undefined}
              onAction={isPrivileged ? openCreateModal : undefined}
            />
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/90 border-b border-slate-200">
                    <TableHead className="min-w-[220px]">Task &amp; Instructions</TableHead>
                    <TableHead>
                      {effectiveViewMode === 'TEAM' ? 'Assigned To' : 'Assigned By'}
                    </TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Deadline</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="min-w-[160px]">Progress / Completion Note</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {tasks.map((task) => {
                    const dlMeta = getDeadlineIndicator(task.deadline, task.status);
                    return (
                      <TableRow
                        key={task.id}
                        className={cn(
                          'hover:bg-slate-50/60',
                          task.status === 'OVERDUE' && 'bg-rose-50/25',
                        )}
                      >
                        <TableCell>
                          <p className="font-semibold text-slate-900 text-xs sm:text-sm">
                            {task.title}
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5 whitespace-pre-wrap">
                            {task.description}
                          </p>
                          {task.additionalInstructions && (
                            <p className="text-[11px] text-indigo-700 bg-indigo-50/70 rounded-md px-2 py-1 mt-1">
                              Instructions: {task.additionalInstructions}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-slate-800">
                          {effectiveViewMode === 'TEAM'
                            ? task.assignedToName
                            : task.assignedByName || 'Management'}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs text-slate-700">
                          {task.branch}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <TaskPriorityBadge priority={task.priority} />
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <p className="text-xs font-medium text-slate-900">
                            {formatDate(task.deadline)}
                          </p>
                          <p className={cn('text-[11px]', dlMeta.cls)}>{dlMeta.label}</p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <TaskStatusBadge status={task.status} />
                        </TableCell>
                        <TableCell className="text-xs text-slate-600 max-w-[200px]">
                          {task.completionNote ? (
                            <p className="text-emerald-700 font-medium">
                              Done: {task.completionNote}
                            </p>
                          ) : task.progressNote ? (
                            <p>{task.progressNote}</p>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            {effectiveViewMode === 'MY' && (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => openProgressModal(task)}
                                className="h-8 px-2.5 text-xs"
                              >
                                <ClipboardCheck className="h-3.5 w-3.5 mr-1 text-rose-600" />
                                Update
                              </Button>
                            )}
                            {effectiveViewMode === 'TEAM' && isPrivileged && (
                              <>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openEditModal(task)}
                                  className="h-8 px-2 text-xs"
                                  title="Edit Task"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setDeletingTask(task)}
                                  className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50"
                                  title="Delete Task"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </>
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

      {/* Assign / Edit Task Modal (Management) */}
      <Modal
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        title={editingTask ? 'Edit Task & Instructions' : 'Assign Task & Deadline'}
        size="lg"
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <Input
            label="Task Title *"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            placeholder="e.g. Follow up pending admission forms"
          />

          <Textarea
            label="Task Description *"
            rows={3}
            value={formDescription}
            onChange={(e) => setFormDescription(e.target.value)}
            placeholder="Detailed scope and expected outcome..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Target Branch"
              value={formBranch}
              onChange={(e) => setFormBranch(e.target.value)}
              options={[
                ...(isSuperAdmin ? [{ label: "Employee's Assigned Branch", value: '' }] : []),
                ...accessibleBranches.map((b) => ({ label: b, value: b })),
              ]}
            />

            <Select
              label="Priority *"
              value={formPriority}
              onChange={(e) => setFormPriority(e.target.value as WorkTaskPriority)}
              options={[
                { label: 'Low', value: 'LOW' },
                { label: 'Medium', value: 'MEDIUM' },
                { label: 'High', value: 'HIGH' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {!editingTask && (
              <Input
                label="Assigned Date"
                type="date"
                value={formAssignedDate}
                onChange={(e) => setFormAssignedDate(e.target.value)}
              />
            )}
            <Input
              label="Deadline *"
              type="date"
              value={formDeadline}
              onChange={(e) => setFormDeadline(e.target.value)}
            />
          </div>

          {/* Employee Assignment */}
          {editingTask ? (
            <Select
              label="Assigned Employee *"
              value={formAssignedToIds[0] || ''}
              onChange={(e) => setFormAssignedToIds(e.target.value ? [e.target.value] : [])}
              options={selectableEmployees.map((emp) => ({
                label: `${emp.name} (${emp.designation} • ${emp.branch})`,
                value: emp.id,
              }))}
            />
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700">
                  Assign to Employee(s) * ({formAssignedToIds.length} selected)
                </label>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setFormAssignedToIds(selectableEmployees.map((e) => e.id))}
                    className="text-rose-600 font-semibold hover:underline cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormAssignedToIds([])}
                    className="text-slate-500 font-semibold hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
              <div className="max-h-44 overflow-y-auto rounded-xl border border-slate-200 p-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-slate-50/50">
                {selectableEmployees.map((emp) => {
                  const checked = formAssignedToIds.includes(emp.id);
                  return (
                    <label
                      key={emp.id}
                      className={cn(
                        'flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs cursor-pointer transition-colors',
                        checked
                          ? 'bg-rose-50 border-rose-300 text-rose-900'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50',
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleEmployee(emp.id)}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-rose-600"
                      />
                      <span className="truncate font-medium">
                        {emp.name}
                        <span className="text-slate-400 font-normal"> • {emp.branch}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <Textarea
            label="Additional Instructions"
            rows={2}
            value={formInstructions}
            onChange={(e) => setFormInstructions(e.target.value)}
            placeholder="Optional checklist or reporting guidelines..."
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="accent"
              isLoading={createTasksMutation.isPending || updateTaskMutation.isPending}
            >
              {editingTask ? 'Save Changes' : 'Assign Task'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Employee Update Progress Modal */}
      <Modal
        isOpen={Boolean(progressTask)}
        onClose={() => setProgressTask(null)}
        title={progressTask ? `Update Task: ${progressTask.title}` : 'Update Task Progress'}
        size="md"
      >
        {progressTask && (
          <form onSubmit={handleSaveProgress} className="space-y-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
              <p className="font-semibold text-slate-900">Deadline: {formatDate(progressTask.deadline)}</p>
              <p className="text-slate-600">{progressTask.description}</p>
              {progressTask.additionalInstructions && (
                <p className="text-indigo-700">
                  Instructions: {progressTask.additionalInstructions}
                </p>
              )}
            </div>

            <Select
              label="Task Status *"
              value={progressStatus}
              onChange={(e) =>
                setProgressStatus(
                  e.target.value as 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED',
                )
              }
              options={[
                { label: 'Assigned', value: 'ASSIGNED' },
                { label: 'In Progress', value: 'IN_PROGRESS' },
                { label: 'Completed', value: 'COMPLETED' },
              ]}
            />

            <Textarea
              label="Progress Note"
              rows={2}
              value={progressNote}
              onChange={(e) => setProgressNote(e.target.value)}
              placeholder="Current status or work completed so far..."
            />

            {progressStatus === 'COMPLETED' && (
              <Textarea
                label="Completion Note"
                rows={2}
                value={completionNote}
                onChange={(e) => setCompletionNote(e.target.value)}
                placeholder="Summary of completion and final outcome..."
              />
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setProgressTask(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="accent"
                isLoading={updateProgressMutation.isPending}
              >
                Save Task Progress
              </Button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Task"
        message={
          deletingTask ? `Delete task "${deletingTask.title}" assigned to ${deletingTask.assignedToName}?` : ''
        }
        confirmText="Delete Task"
        variant="danger"
        isLoading={deleteTaskMutation.isPending}
      />
    </div>
  );
}
