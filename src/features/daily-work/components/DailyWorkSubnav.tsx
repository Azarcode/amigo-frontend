'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  CalendarClock,
  ClipboardCheck,
  ClipboardList,
  History,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { cn } from '@/lib/utils';

export function DailyWorkSubnav() {
  const pathname = usePathname();
  const { isPrivileged, isSuperAdmin } = useAuth();

  const tabs = [
    ...(!isSuperAdmin
      ? [
          { href: '/daily-work', label: 'Submit Daily Update', icon: ClipboardList, exact: true },
          { href: '/daily-work/history', label: 'My Work History', icon: History },
        ]
      : []),
    ...(isPrivileged
      ? [{ href: '/daily-work/management', label: 'All Employee Updates', icon: ClipboardCheck }]
      : []),
    { href: '/daily-work/tasks', label: 'Tasks & Deadlines', icon: CalendarClock },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-1.5 shadow-2xs overflow-x-auto no-print">
      <div className="flex items-center gap-1 min-w-max">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all',
                active
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100',
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
