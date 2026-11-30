'use client';

import React, { useState } from 'react';
import { Calendar, Clock, MapPin, User, Video, Star, Loader2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { JobCandidate } from '../types/candidate.types';
import { useScheduleInterview } from '../hooks/useCandidates';

export interface ScheduleInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: JobCandidate;
  applicationId?: string;
}

export function ScheduleInterviewModal({
  isOpen,
  onClose,
  candidate,
  applicationId,
}: ScheduleInterviewModalProps) {
  const toast = useToast();
  const scheduleMutation = useScheduleInterview();

  const [interviewRound, setInterviewRound] = useState('Technical Round 1');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('11:00');
  const [interviewer, setInterviewer] = useState('');
  const [interviewType, setInterviewType] = useState('Online');
  const [locationOrUrl, setLocationOrUrl] = useState('');
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState<number | ''>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interviewRound.trim()) {
      toast.error('Please specify the interview round');
      return;
    }
    if (!scheduledDate) {
      toast.error('Please select an interview date');
      return;
    }

    try {
      const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime || '09:00'}`).toISOString();
      await scheduleMutation.mutateAsync({
        id: candidate.id,
        dto: {
          applicationId: applicationId || undefined,
          interviewRound: interviewRound.trim(),
          scheduledAt: scheduledDateTime,
          interviewer: interviewer.trim() || undefined,
          interviewType,
          locationOrUrl: locationOrUrl.trim() || undefined,
          feedback: feedback.trim() || undefined,
          rating: typeof rating === 'number' ? rating : undefined,
        },
      });

      toast.success(`Interview round "${interviewRound}" scheduled for ${candidate.name}!`);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Schedule Candidate Interview"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-2.5 bg-rose-50/60 rounded-lg border border-rose-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-rose-500 font-semibold uppercase tracking-wider block">
              Candidate
            </span>
            <p className="text-xs font-semibold text-rose-950">{candidate.name}</p>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block">Preference</span>
            <span className="text-xs font-medium text-slate-700">{candidate.jobPreference || 'Any'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Interview Round <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Technical Round 1, HR Discussion"
              value={interviewRound}
              onChange={(e) => setInterviewRound(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Interview Mode
            </label>
            <select
              value={interviewType}
              onChange={(e) => setInterviewType(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 bg-white"
            >
              <option value="Online">Online Video (Google Meet / Zoom)</option>
              <option value="In-Person">In-Person (Office)</option>
              <option value="Telephonic">Telephonic</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Interview Date <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Time
            </label>
            <div className="relative">
              <Clock className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Interviewer Name / Panel
            </label>
            <div className="relative">
              <User className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. John Doe (Tech Lead)"
                value={interviewer}
                onChange={(e) => setInterviewer(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Location / Video Meeting Link
            </label>
            <div className="relative">
              {interviewType === 'In-Person' ? (
                <MapPin className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              ) : (
                <Video className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              )}
              <input
                type="text"
                placeholder={interviewType === 'In-Person' ? 'Office branch / address' : 'meet.google.com/xyz'}
                value={locationOrUrl}
                onChange={(e) => setLocationOrUrl(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Initial Assessment Rating (1-5, Optional)
            </label>
            <div className="relative">
              <Star className="absolute left-2.5 top-2.5 h-4 w-4 text-amber-400" />
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value ? Number(e.target.value) : '')}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              >
                <option value="">Unrated</option>
                <option value="5">5 - Excellent fit</option>
                <option value="4">4 - Good fit</option>
                <option value="3">3 - Average</option>
                <option value="2">2 - Needs improvement</option>
                <option value="1">1 - Poor</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-1 text-xs">
          <label className="block font-semibold text-slate-700">
            Initial Notes or Pre-requisites (Optional)
          </label>
          <textarea
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={2}
            placeholder="Share instructions, portfolio links or topics to be discussed..."
            className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={scheduleMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={scheduleMutation.isPending}
            className="bg-rose-600 hover:bg-rose-700 text-white"
          >
            {scheduleMutation.isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                Scheduling...
              </>
            ) : (
              'Schedule Interview'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
