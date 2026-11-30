'use client';

import React, { useState } from 'react';
import {
  Calendar,
  MapPin,
  Plus,
  Star,
  User,
  Video,
  CalendarDays,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { formatDate } from '@/lib/utils';
import { JobCandidate } from '../../types/candidate.types';
import { ScheduleInterviewModal } from '../ScheduleInterviewModal';

export interface InterviewHistoryTabProps {
  candidate: JobCandidate;
}

export function InterviewHistoryTab({ candidate }: InterviewHistoryTabProps) {
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const interviews = candidate.interviewHistories || [];

  return (
    <div className="space-y-4">
      {/* Top action header */}
      <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <h3 className="text-xs font-bold text-slate-800">Candidate Interview Tracking</h3>
          <p className="text-[11px] text-slate-500">
            Log technical, HR and client interview rounds, schedule dates, and capture ratings.
          </p>
        </div>
        <Button
          size="xs"
          variant="primary"
          onClick={() => setIsScheduleModalOpen(true)}
          className="bg-rose-600 hover:bg-rose-700 text-white text-xs no-print"
        >
          <Plus className="h-3 w-3 mr-1" />
          Schedule Interview
        </Button>
      </div>

      <Card className="border border-slate-200">
        <CardContent className="p-0">
          {interviews.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {interviews.map((item) => (
                <div key={item.id} className="p-4 space-y-2.5 hover:bg-slate-50/50">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 text-sm">
                        {item.interviewRound}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          item.status === 'COMPLETED'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : item.status === 'CANCELLED'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {item.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    {item.rating && (
                      <div className="flex items-center gap-1 text-amber-500 font-semibold text-xs">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span>{item.rating} / 5</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>{formatDate(item.scheduledAt)}</span>
                    </div>

                    {item.interviewer && (
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-slate-400" />
                        <span>{item.interviewer}</span>
                      </div>
                    )}

                    {item.locationOrUrl && (
                      <div className="flex items-center gap-1.5 truncate">
                        {item.interviewType === 'In-Person' ? (
                          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        ) : (
                          <Video className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        )}
                        <span className="truncate">{item.locationOrUrl}</span>
                      </div>
                    )}
                  </div>

                  {item.feedback && (
                    <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-xs text-slate-700">
                      <span className="font-semibold text-slate-500 text-[10px] uppercase block mb-0.5">
                        Feedback & Evaluation
                      </span>
                      {item.feedback}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <CalendarDays className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">No Interview Rounds Scheduled</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Schedule online video or in-person rounds and keep notes in one place.
              </p>
              <Button
                size="xs"
                variant="outline"
                onClick={() => setIsScheduleModalOpen(true)}
                className="mt-3 text-xs border-rose-200 text-rose-700 hover:bg-rose-50"
              >
                <Plus className="h-3 w-3 mr-1" />
                Schedule Interview
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <ScheduleInterviewModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        candidate={candidate}
      />
    </div>
  );
}
