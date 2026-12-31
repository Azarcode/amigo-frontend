'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck, Clock, FileCheck2, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { cn, formatDateTime } from '@/lib/utils';
import {
  useMarkAllWorkNotificationsRead,
  useMarkWorkNotificationRead,
  useWorkNotifications,
} from '../hooks/useDailyWork';

export function WorkNotificationBell() {
  const router = useRouter();
  const { isAuthenticated, hasFeature } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const canUseDailyWork = isAuthenticated && hasFeature('daily_work_update');
  const { data } = useWorkNotifications(
    { limit: 25 },
    { enabled: canUseDailyWork },
  );
  const markReadMutation = useMarkWorkNotificationRead();
  const markAllReadMutation = useMarkAllWorkNotificationsRead();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!canUseDailyWork) return null;

  const notifications = data?.data ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  const getTypeIcon = (type: string) => {
    if (type === 'TASK_OVERDUE') {
      return <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />;
    }
    if (type === 'DEADLINE_UPCOMING' || type === 'TASK_ASSIGNED') {
      return <Clock className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />;
    }
    return <FileCheck2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />;
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="relative flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600 transition-colors border border-slate-200 shadow-xs cursor-pointer"
        title="Work Updates & Task Notifications"
        aria-label="Work Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white shadow-xs">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/70">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Work Alerts
              </h3>
              <p className="text-[11px] text-slate-500">
                Tasks &amp; upcoming deadline alerts
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllReadMutation.mutate()}
                disabled={markAllReadMutation.isPending}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No work notifications right now.
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (!item.isRead) {
                      markReadMutation.mutate(item.id);
                    }
                    setIsOpen(false);
                    if (item.linkUrl) {
                      router.push(item.linkUrl);
                    }
                  }}
                  className={cn(
                    'w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors flex items-start gap-2.5 cursor-pointer',
                    !item.isRead && 'bg-rose-50/40',
                  )}
                >
                  {getTypeIcon(item.type)}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {item.title}
                      </p>
                      {!item.isRead && (
                        <span className="h-2 w-2 rounded-full bg-rose-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
                      {item.message}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
