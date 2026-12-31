'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Activity, MessageSquare, Send } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/utils';
import { useAddStudentActivity } from '../hooks/useStudents';
import { Student } from '../types/student.types';

const noteSchema = z.object({
  description: z.string().min(1, 'Please enter a note or follow-up remark'),
});

type NoteFormData = z.infer<typeof noteSchema>;

export interface ActivityTabProps {
  student: Student;
}

export function ActivityTab({ student }: ActivityTabProps) {
  const toast = useToast();
  const addActivityMutation = useAddStudentActivity();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NoteFormData>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      description: '',
    },
  });

  const onSubmit = async (data: NoteFormData) => {
    try {
      await addActivityMutation.mutateAsync({
        id: student.id,
        dto: {
          action: 'FOLLOW_UP_NOTE',
          description: data.description,
        },
      });
      toast.success('Follow-up note logged successfully');
      reset();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const getActionBadgeVariant = (action: string) => {
    switch (action.toUpperCase()) {
      case 'CONVERTED':
        return 'success';
      case 'PAYMENT_RECORDED':
        return 'success';
      case 'STATUS_UPDATED':
        return 'info';
      case 'DOCUMENT_UPLOADED':
        return 'info';
      case 'DOCUMENT_DELETED':
        return 'danger';
      case 'AGENT_REASSIGNED':
      case 'ADMINS_REASSIGNED':
        return 'warning';
      case 'FOLLOW_UP_NOTE':
        return 'default';
      default:
        return 'default';
    }
  };

  return (
    <div className="space-y-4">
      {/* Add Follow-up Note Form */}
      <Card className="border border-slate-200 shadow-2xs">
        <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
          <MessageSquare className="h-3.5 w-3.5 text-indigo-600" />
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">Add Staff Follow-Up Note / Remark</CardTitle>
        </CardHeader>
        <CardContent className="p-3.5">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-2.5">
            <Textarea
              placeholder="Record counseling notes, phone call summaries, parent discussions, or student requests..."
              rows={2}
              error={errors.description?.message}
              {...register('description')}
            />
            <div className="flex justify-end">
              <Button
                type="submit"
                size="xs"
                isLoading={isSubmitting}
                className="text-xs shadow-xs"
              >
                <Send className="h-3 w-3 mr-1" />
                Log Note
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden p-4 sm:p-5">
        <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-100">
          <Activity className="h-3.5 w-3.5 text-indigo-600" />
          <h3 className="text-xs font-bold text-slate-800">Student Lifecycle & Follow-up History</h3>
        </div>

        {(!student.activities || student.activities.length === 0) ? (
          <div className="text-center py-6 text-xs text-slate-400">
            No activity logged yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {student.activities.map((act) => (
              <div
                key={act.id}
                className="flex items-start gap-3 p-2.5 rounded-lg bg-slate-50/60 border border-slate-100 hover:bg-slate-50 transition-colors text-xs"
              >
                <div className="pt-0.5">
                  <Badge variant={getActionBadgeVariant(act.action)} size="sm">
                    {act.action.replace(/_/g, ' ')}
                  </Badge>
                </div>
                <div className="flex-1">
                  <p className="text-slate-800 font-medium leading-relaxed text-[11px]">
                    {act.description}
                  </p>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                    <span>{formatDateTime(act.createdAt)}</span>
                    {act.performedBy && (
                      <span>
                        &bull; By <strong className="text-slate-600 font-medium">{act.performedBy.name}</strong>{' '}
                        (
                        {act.performedBy.role === 'SUPER_ADMIN'
                          ? 'Super Admin'
                          : act.performedBy.role.charAt(0) +
                            act.performedBy.role.slice(1).toLowerCase()}
                        )
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
