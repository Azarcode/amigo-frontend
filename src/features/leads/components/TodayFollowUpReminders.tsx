'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/common/Table';
import { useToast } from '@/components/common/Toast';
import { useCompleteNotification } from '@/features/education/hooks/useEducation';
import {
  getReminderPresetLabel,
  getTaskTypeLabel,
} from '@/features/education/utils/reminderUtils';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/utils';
import { DeadlineReminderItem, Lead } from '../types/lead.types';
import { LeadStatusBadge } from './LeadStatusBadge';

export interface TodayFollowUpRemindersProps {
  todayReminders: Lead[];
  overdueReminders: Lead[];
  deadlineUpcoming?: DeadlineReminderItem[];
  deadlineOverdue?: DeadlineReminderItem[];
  isLoading?: boolean;
  onOpenStatusModal: (lead: Lead) => void;
}

export function TodayFollowUpReminders({
  todayReminders,
  overdueReminders,
  deadlineUpcoming = [],
  deadlineOverdue = [],
  isLoading = false,
  onOpenStatusModal,
}: TodayFollowUpRemindersProps) {
  const toast = useToast();
  const completeMutation = useCompleteNotification();
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'today' | 'overdue'>('today');

  const leadList = activeTab === 'today' ? todayReminders : overdueReminders;
  const deadlineList = activeTab === 'today' ? deadlineUpcoming : deadlineOverdue;
  const upcomingTotal = todayReminders.length + deadlineUpcoming.length;
  const overdueTotal = overdueReminders.length + deadlineOverdue.length;
  const isEmpty = leadList.length === 0 && deadlineList.length === 0;

  const handleMarkComplete = async (id: string) => {
    setCompletingId(id);
    try {
      await completeMutation.mutateAsync(id);
      toast.success('Task marked complete — reminder stopped');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <Card className="border border-slate-200/90 shadow-sm overflow-hidden">
      {/* Header with Title and Tabs */}
      <CardHeader className="p-4 sm:p-5 pb-3 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Calendar className="h-4 w-4" />
            </div>
            <CardTitle className="text-base font-bold text-slate-900 tracking-tight">
              Follow-Up &amp; Deadline Reminders
            </CardTitle>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Scheduled lead follow-ups and deadline-triggered tasks (documents, fees, activities)
          </p>
        </div>

        {/* Tab Buttons + Link */}
        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/60">
            <button
              type="button"
              onClick={() => setActiveTab('today')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'today'
                  ? 'bg-white text-indigo-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Clock className="h-3.5 w-3.5 text-indigo-600" />
              <span>Upcoming / Today</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  upcomingTotal > 0
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {upcomingTotal}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('overdue')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'overdue'
                  ? 'bg-white text-rose-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
              <span>Overdue</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  overdueTotal > 0
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {overdueTotal}
              </span>
            </button>
          </div>

          <Link href="/notifications">
            <Button variant="outline" size="xs" className="text-xs font-semibold">
              <Bell className="h-3.5 w-3.5 mr-1 text-rose-600" />
              All Reminders
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {isLoading ? (
          <div className="py-12 text-center text-sm text-slate-400">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto text-indigo-600 mb-2" />
            Loading reminders...
          </div>
        ) : isEmpty ? (
          <div className="py-12 text-center px-4 space-y-2">
            <div className="h-10 w-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">
              {activeTab === 'today'
                ? 'All caught up for today!'
                : 'No overdue reminders'}
            </h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {activeTab === 'today'
                ? 'There are no pending lead or student deadline reminders triggered for today.'
                : 'All past deadlines and follow-ups have been addressed.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Lead / Student &amp; Task</TableHead>
                  <TableHead>Assigned &amp; Creator</TableHead>
                  <TableHead>Deadline &amp; Trigger</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right no-print">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {/* Deadline Reminders (Student tasks, documents, fees, early-triggered leads) */}
                {deadlineList.map((item, idx) => {
                  const targetUrl = item.student
                    ? `/students/${item.student.id}`
                    : item.lead
                      ? `/leads/${item.lead.id}`
                      : '/notifications';
                  const entityLabel =
                    item.student?.name || item.lead?.studentName || 'General Milestone';
                  const phone = item.student?.phone || item.lead?.phoneNumber;
                  const isCompleting = completingId === item.id;

                  return (
                    <TableRow
                      key={`dl-${item.id}`}
                      className={
                        activeTab === 'overdue'
                          ? 'bg-rose-50/25 hover:bg-rose-50/40'
                          : undefined
                      }
                    >
                      <TableCell className="font-semibold text-xs text-slate-500">
                        {idx + 1}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge
                            variant={item.student ? 'purple' : 'info'}
                            size="sm"
                            className="w-fit"
                          >
                            {item.student ? 'Student' : item.lead ? 'Lead' : 'Calendar'}
                          </Badge>
                          <span className="text-[10px] font-semibold text-slate-500">
                            {getTaskTypeLabel(item.taskType, item.category)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <Link
                            href={targetUrl}
                            className="font-bold text-xs sm:text-sm text-slate-900 hover:text-indigo-600 transition-colors flex items-center gap-1"
                          >
                            <span>{entityLabel}</span>
                            <ExternalLink className="h-3 w-3 text-slate-400 opacity-60" />
                          </Link>
                          <span className="text-xs font-medium text-slate-700 truncate max-w-[220px]">
                            {item.title}
                          </span>
                          {phone && (
                            <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <Phone className="h-3 w-3" />
                              {phone}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col text-xs gap-0.5">
                          <span className="font-medium text-slate-700">
                            Staff: {item.assignedTo?.name || 'Unassigned'}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Creator: {item.createdBy?.name || 'System'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col text-xs gap-0.5">
                          <span
                            className={`font-semibold flex items-center gap-1 ${
                              activeTab === 'overdue'
                                ? 'text-rose-600 font-bold'
                                : 'text-indigo-700'
                            }`}
                          >
                            <Clock className="h-3 w-3" />
                            Due: {formatDateTime(item.eventDate)}
                          </span>
                          {item.reminderAt && (
                            <span className="text-[11px] text-slate-500">
                              Trigger ({getReminderPresetLabel(item.reminderPreset)}):{' '}
                              {formatDateTime(item.reminderAt)}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={activeTab === 'overdue' ? 'danger' : 'warning'}
                          size="sm"
                        >
                          {activeTab === 'overdue'
                            ? 'Overdue'
                            : item.isTriggered
                              ? 'Upcoming • Triggered'
                              : 'Upcoming'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right no-print">
                        <Button
                          variant="outline"
                          size="xs"
                          disabled={isCompleting}
                          isLoading={isCompleting}
                          onClick={() => handleMarkComplete(item.id)}
                          className="text-xs font-semibold rounded-lg h-7 px-2.5 text-emerald-700 border-emerald-200 hover:bg-emerald-50"
                        >
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Complete
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {/* Classic Lead Follow-Up Reminders */}
                {leadList.map((lead, index) => {
                  const isCandidate = Boolean(lead.candidate);
                  const isStudent =
                    !isCandidate &&
                    (lead.leadStatus === 'CONVERTED' || Boolean(lead.student));
                  const profileUrl =
                    isCandidate && lead.candidate
                      ? `/job-candidates/${lead.candidate.id}`
                      : isStudent && lead.student
                        ? `/students/${lead.student.id}`
                        : `/leads/${lead.id}`;

                  return (
                    <TableRow
                      key={lead.id}
                      className={
                        activeTab === 'overdue'
                          ? 'bg-rose-50/20 hover:bg-rose-50/40'
                          : undefined
                      }
                    >
                      <TableCell className="font-semibold text-xs text-slate-500">
                        {deadlineList.length + index + 1}
                      </TableCell>

                      <TableCell>
                        {isCandidate ? (
                          <Badge
                            variant="danger"
                            size="sm"
                            className="font-bold flex items-center gap-1 w-fit bg-rose-50 text-rose-700 border-rose-200"
                          >
                            <UserCheck className="h-3 w-3" />
                            <span>Candidate</span>
                          </Badge>
                        ) : isStudent ? (
                          <Badge
                            variant="success"
                            size="sm"
                            className="font-bold flex items-center gap-1 w-fit"
                          >
                            <UserCheck className="h-3 w-3" />
                            <span>Student</span>
                          </Badge>
                        ) : (
                          <Badge
                            variant="info"
                            size="sm"
                            className="font-bold flex items-center gap-1 w-fit"
                          >
                            <Clock className="h-3 w-3" />
                            <span>Lead Follow-up</span>
                          </Badge>
                        )}
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col">
                          <Link
                            href={profileUrl}
                            className="font-bold text-sm text-slate-900 hover:text-indigo-600 transition-colors flex items-center gap-1"
                          >
                            <span>{lead.studentName}</span>
                            <ExternalLink className="h-3 w-3 text-slate-400 opacity-60" />
                          </Link>
                          <a
                            href={`tel:${lead.phoneNumber}`}
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-indigo-600 mt-0.5"
                          >
                            <Phone className="h-3 w-3 text-indigo-500" />
                            <span>{lead.phoneNumber}</span>
                            {lead.courseDemanded && (
                              <span className="text-slate-400">
                                &bull; {lead.courseDemanded}
                              </span>
                            )}
                          </a>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-0.5 text-xs">
                          <span className="font-medium text-slate-700">
                            Staff: {lead.calledBy?.name || 'Unassigned'}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Creator: {lead.createdBy?.name || 'System'}
                          </span>
                          {lead.assignedAdmins && lead.assignedAdmins.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-indigo-600">
                              <ShieldCheck className="h-3 w-3" />
                              {lead.assignedAdmins.length} Admin(s)
                            </span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        {lead.nextFollowUp ? (
                          <span
                            className={`text-xs font-semibold flex items-center gap-1 ${
                              activeTab === 'overdue'
                                ? 'text-rose-600 font-bold'
                                : 'text-indigo-700'
                            }`}
                          >
                            <Clock className="h-3 w-3" />
                            {formatDateTime(lead.nextFollowUp)}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Not set</span>
                        )}
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <LeadStatusBadge status={lead.leadStatus} size="sm" />
                          <span
                            className={`text-[10px] font-semibold ${
                              activeTab === 'overdue' ? 'text-rose-600' : 'text-indigo-600'
                            }`}
                          >
                            {activeTab === 'overdue' ? 'Overdue' : 'Upcoming'}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="text-right no-print">
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => onOpenStatusModal(lead)}
                          className="text-xs font-semibold rounded-lg h-7 px-2.5 hover:border-indigo-400 hover:text-indigo-700"
                        >
                          <RefreshCw className="h-3 w-3 mr-1 text-indigo-600" />
                          Follow Up
                        </Button>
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
  );
}
