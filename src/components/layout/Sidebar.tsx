'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  CreditCard,
  FileCheck,
  FileSpreadsheet,
  GraduationCap,
  Handshake,
  History,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  UserSquare2,
} from 'lucide-react';
import { useAuth } from '../providers/AuthProvider';
import { UserRoleBadge } from '@/features/users/components/UserRoleBadge';
import { OFFICE_ACTIVITY_FEATURE_KEYS } from '@/lib/constants/features';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const pathname = usePathname();
  const {
    user,
    isSuperAdmin,
    isPrivileged,
    activeSector,
    canSwitchSector,
    setActiveSector,
    canAccessGroupChat,
    hasFeature,
    logout,
  } = useAuth();

  const isFeesActive = pathname.startsWith('/fees');
  const [feesOpen, setFeesOpen] = useState(isFeesActive);
  const [dailyWorkOpen, setDailyWorkOpen] = useState<boolean>(true);
  const showOfficeActivitiesSection = OFFICE_ACTIVITY_FEATURE_KEYS.some((key) =>
    key === 'group_chat' ? canAccessGroupChat : hasFeature(key),
  );

  return (
    <aside className="hidden lg:flex w-60 flex-col bg-[#090e1a] text-slate-200 border-r border-slate-800/90 shrink-0 select-none no-print lg:sticky lg:top-0 lg:h-screen lg:max-h-screen">
      {/* Brand Header */}
      <div className="flex items-center justify-center h-14 px-4 border-b border-slate-800/80 shrink-0">
        <Link href="/" className="flex items-center justify-center w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/amigos_logo_white.png"
            alt="Amigos Logo"
            className="h-9 w-auto max-w-[175px] object-contain drop-shadow-sm transition-opacity hover:opacity-95"
          />
        </Link>
      </div>

      {/* Sector Switcher Pill (if user has access to both) */}
      {canSwitchSector && (
        <div className="p-2.5 border-b border-slate-800/60 bg-slate-950/40 shrink-0">
          <div className="flex items-center rounded-xl bg-slate-900 p-1 border border-slate-800 text-xs">
            <button
              type="button"
              onClick={() => setActiveSector('EDUCATION')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer',
                activeSector === 'EDUCATION'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Education</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSector('JOBS')}
              className={cn(
                'flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer',
                activeSector === 'JOBS'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>Jobs</span>
            </button>
          </div>
        </div>
      )}

      {/* Nav List */}
      <nav className="flex-1 py-2 px-2.5 space-y-0.5 overflow-y-auto">
        <div className="px-2 pb-1 pt-0.5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            {activeSector === 'EDUCATION' ? 'Education Master Menu' : 'Recruitment Workspace'}
          </span>
        </div>

        {/* 1. Dashboard */}
        <Link
          href="/"
          className={cn(
            'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
            pathname === '/'
              ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
              : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
          )}
        >
          <LayoutDashboard
            className={cn('h-4 w-4 shrink-0', pathname === '/' ? 'text-rose-400' : 'text-slate-400')}
          />
          <span className="truncate">Dashboard</span>
        </Link>

        {/* EDUCATION SECTOR MENU ITEMS */}
        {activeSector === 'EDUCATION' ? (
          <>
            {/* 2. Enquiries / Leads */}
            {hasFeature('leads') && (
              <Link
                href="/leads"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname === '/leads' || pathname.startsWith('/leads/')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Sparkles
                  className={cn(
                    'h-4 w-4 shrink-0',
                    pathname === '/leads' || pathname.startsWith('/leads/') ? 'text-rose-400' : 'text-slate-400',
                  )}
                />
                <span className="truncate">Enquiries / Leads</span>
              </Link>
            )}

            {/* 3. Students (360° Profile) */}
            {hasFeature('students') && (
              <Link
                href="/students"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname === '/students' || (pathname.startsWith('/students/') && !pathname.includes('candidates'))
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <UserCheck
                  className={cn('h-4 w-4 shrink-0', pathname.startsWith('/students') ? 'text-rose-400' : 'text-slate-400')}
                />
                <span className="truncate">Students (360°)</span>
              </Link>
            )}

            {/* 4. College & Course Management */}
            {hasFeature('fees') && (
              <Link
                href="/colleges"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/colleges')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Building2
                  className={cn('h-4 w-4 shrink-0', pathname.startsWith('/colleges') ? 'text-rose-400' : 'text-slate-400')}
                />
                <span className="truncate">College &amp; Course Mgmt</span>
              </Link>
            )}

            {/* 5. Fee Management */}
            {hasFeature('fees') && (
              <div>
                <button
                  type="button"
                  onClick={() => setFeesOpen(!feesOpen)}
                  className={cn(
                    'flex items-center justify-between w-full px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                    isFeesActive
                      ? 'bg-rose-500/10 text-rose-200 font-semibold'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                  )}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard
                      className={cn('h-4 w-4 shrink-0', isFeesActive ? 'text-rose-400' : 'text-slate-400')}
                    />
                    <span className="truncate">Fee Management</span>
                  </div>
                  {feesOpen ? (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  )}
                </button>

                {feesOpen && (
                  <div className="pl-6 pt-1 space-y-1">
                    <Link
                      href="/fees/tracking"
                      className={cn(
                        'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150',
                        pathname.startsWith('/fees/tracking')
                          ? 'bg-rose-500/20 text-rose-300 font-semibold border-l-2 border-rose-500'
                          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60',
                      )}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span className="truncate">Student Fee Tracking</span>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* 6. Referrals */}
            {hasFeature('agents') && (
              <Link
                href="/referrals"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/referrals') || pathname.startsWith('/agents')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Handshake
                  className={cn('h-4 w-4 shrink-0', pathname.startsWith('/referrals') || pathname.startsWith('/agents') ? 'text-rose-400' : 'text-slate-400')}
                />
                <span className="truncate">Referrals</span>
              </Link>
            )}

            {/* 7. Document Management */}
            {hasFeature('documents') && (
              <Link
                href="/documents"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/documents')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <FileCheck
                  className={cn('h-4 w-4 shrink-0', pathname.startsWith('/documents') ? 'text-rose-400' : 'text-slate-400')}
                />
                <span className="truncate">Documents</span>
              </Link>
            )}

            {/* 8. Document Tracking */}
            {hasFeature('document_tracking') && (
              <Link
                href="/document-tracking"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/document-tracking') || pathname.startsWith('/couriers')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Package
                  className={cn(
                    'h-4 w-4 shrink-0',
                    pathname.startsWith('/document-tracking') || pathname.startsWith('/couriers')
                      ? 'text-rose-400'
                      : 'text-slate-400',
                  )}
                />
                <span className="truncate">Document Tracking</span>
              </Link>
            )}
          </>
        ) : (
          /* JOB RECRUITMENT SECTOR MENU ITEMS */
          <>
            {/* Job Leads */}
            {hasFeature('leads') && (
              <Link
                href="/leads?sector=JOBS"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname === '/leads'
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Sparkles className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="truncate">Job Leads</span>
              </Link>
            )}

            {/* Job Candidates */}
            {hasFeature('job_candidates') && (
              <Link
                href="/job-candidates"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/job-candidates')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Briefcase className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="truncate">Job Candidates</span>
              </Link>
            )}

            {/* Companies */}
            {hasFeature('companies') && (
              <Link
                href="/companies"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/companies')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="truncate">Companies</span>
              </Link>
            )}

            {/* Referrals */}
            {hasFeature('agents') && (
              <Link
                href="/referrals"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/referrals') || pathname.startsWith('/agents')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Handshake
                  className={cn('h-4 w-4 shrink-0', pathname.startsWith('/referrals') || pathname.startsWith('/agents') ? 'text-rose-400' : 'text-slate-400')}
                />
                <span className="truncate">Referrals</span>
              </Link>
            )}
          </>
        )}

        {/* OFFICE ACTIVITIES CATEGORY (Visible in both Education and Job sectors) */}
        {showOfficeActivitiesSection && (
          <div className="pt-2">
            <div className="px-2 pb-1.5">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Office Activities
              </span>
            </div>

            {/* Office Activities / Reception */}
            {hasFeature('office_reception') && (
              <Link
                href="/visitors"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/visitors') || pathname.startsWith('/activities')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <UserSquare2
                  className={cn(
                    'h-4 w-4 shrink-0',
                    pathname.startsWith('/visitors') || pathname.startsWith('/activities')
                      ? 'text-rose-400'
                      : 'text-slate-400',
                  )}
                />
                <span className="truncate">Office & Reception</span>
              </Link>
            )}

            {/* Notifications & Reminders */}
            {hasFeature('notifications') && (
              <Link
                href="/notifications"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/notifications')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Bell
                  className={cn('h-4 w-4 shrink-0', pathname.startsWith('/notifications') ? 'text-rose-400' : 'text-slate-400')}
                />
                <span className="truncate">Notifications</span>
              </Link>
            )}

            {/* CRM Internal Group Chat */}
            {canAccessGroupChat && (
              <Link
                href="/chat"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/chat')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <MessageSquare
                  className={cn('h-4 w-4 shrink-0', pathname.startsWith('/chat') ? 'text-rose-400' : 'text-slate-400')}
                />
                <span className="truncate">Group Chat</span>
              </Link>
            )}

            {/* HR & Staff */}
            {hasFeature('hr') && (
              <Link
                href="/hr"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/hr')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Users
                  className={cn('h-4 w-4 shrink-0', pathname.startsWith('/hr') ? 'text-rose-400' : 'text-slate-400')}
                />
                <span className="truncate">HR & Staff</span>
              </Link>
            )}

            {/* Expenses */}
            {hasFeature('expenses') && (
              <Link
                href="/expenses"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/expenses')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Receipt
                  className={cn('h-4 w-4 shrink-0', pathname.startsWith('/expenses') ? 'text-rose-400' : 'text-slate-400')}
                />
                <span className="truncate">Expenses</span>
              </Link>
            )}

            {/* Reports & Analytics */}
            {hasFeature('reports') && (
              <Link
                href="/reports"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/reports')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <BarChart3
                  className={cn('h-4 w-4 shrink-0', pathname.startsWith('/reports') ? 'text-rose-400' : 'text-slate-400')}
                />
                <span className="truncate">Reports & Analytics</span>
              </Link>
            )}

            {/* Staff Performance */}
            {hasFeature('staff_performance') && (
              <Link
                href="/staff-performance"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/staff-performance')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <TrendingUp
                  className={cn('h-4 w-4 shrink-0', pathname.startsWith('/staff-performance') ? 'text-rose-400' : 'text-slate-400')}
                />
                <span className="truncate">Staff Performance</span>
              </Link>
            )}
          </div>
        )}

        {/* DAILY WORK UPDATE MENU */}
        {hasFeature('daily_work_update') && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setDailyWorkOpen((prev) => !prev)}
              className="flex w-full items-center justify-between px-2 pb-1.5 text-left cursor-pointer group"
            >
              <span className="text-[10px] font-bold text-slate-500 group-hover:text-slate-300 uppercase tracking-wider">
                Daily Work Update
              </span>
              {dailyWorkOpen ? (
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
              )}
            </button>

            {dailyWorkOpen && (
              <div className="space-y-0.5">
                {!isSuperAdmin && (
                  <>
                    <Link
                      href="/daily-work"
                      className={cn(
                        'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                        pathname === '/daily-work'
                          ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                      )}
                    >
                      <ClipboardList
                        className={cn('h-4 w-4 shrink-0', pathname === '/daily-work' ? 'text-rose-400' : 'text-slate-400')}
                      />
                      <span className="truncate">Submit Daily Update</span>
                    </Link>

                    <Link
                      href="/daily-work/history"
                      className={cn(
                        'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                        pathname.startsWith('/daily-work/history')
                          ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                      )}
                    >
                      <History
                        className={cn('h-4 w-4 shrink-0', pathname.startsWith('/daily-work/history') ? 'text-rose-400' : 'text-slate-400')}
                      />
                      <span className="truncate">My Work History</span>
                    </Link>
                  </>
                )}

                <Link
                  href="/daily-work/tasks"
                  className={cn(
                    'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                    pathname.startsWith('/daily-work/tasks')
                      ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                  )}
                >
                  <CalendarClock
                    className={cn('h-4 w-4 shrink-0', pathname.startsWith('/daily-work/tasks') ? 'text-rose-400' : 'text-slate-400')}
                  />
                  <span className="truncate">Tasks &amp; Deadlines</span>
                </Link>

                {isPrivileged && (
                  <Link
                    href="/daily-work/management"
                    className={cn(
                      'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                      pathname.startsWith('/daily-work/management')
                        ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                    )}
                  >
                    <ClipboardCheck
                      className={cn('h-4 w-4 shrink-0', pathname.startsWith('/daily-work/management') ? 'text-rose-400' : 'text-slate-400')}
                    />
                    <span className="truncate">All Employee Updates</span>
                  </Link>
                )}
              </div>
            )}
          </div>
        )}

        <div className="pt-2">
          <div className="px-2 pb-1.5">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              System
            </span>
          </div>

          {/* Super Admin Permission Panel */}
          {isSuperAdmin && (
            <Link
              href="/permissions"
              className={cn(
                'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                pathname === '/permissions'
                  ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
              )}
            >
              <ShieldCheck
                className={cn('h-4 w-4 shrink-0', pathname === '/permissions' ? 'text-rose-400' : 'text-slate-400')}
              />
              <span className="truncate">Permissions Panel</span>
            </Link>
          )}

          {/* Service Charges Section (Super Admin Only) */}
          {isSuperAdmin && (
            <div className="mt-2.5 pt-2.5 border-t border-slate-800/70 space-y-0.5">
              <div className="px-2 pb-1.5 flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Service Charges
                </span>
                <span className="text-[9px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/20">
                  Admin
                </span>
              </div>

              <Link
                href="/service-charges/college-sc"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/service-charges/college-sc')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Building2
                  className={cn(
                    'h-4 w-4 shrink-0',
                    pathname.startsWith('/service-charges/college-sc')
                      ? 'text-rose-400'
                      : 'text-indigo-400/90',
                  )}
                />
                <span className="truncate">College SC Chart</span>
              </Link>

              <Link
                href="/service-charges/agent-sc"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/service-charges/agent-sc')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <Handshake
                  className={cn(
                    'h-4 w-4 shrink-0',
                    pathname.startsWith('/service-charges/agent-sc')
                      ? 'text-rose-400'
                      : 'text-amber-400/90',
                  )}
                />
                <span className="truncate">Agent SC Chart</span>
              </Link>

              <Link
                href="/service-charges/reports"
                className={cn(
                  'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
                  pathname.startsWith('/service-charges/reports')
                    ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
                )}
              >
                <BarChart3
                  className={cn(
                    'h-4 w-4 shrink-0',
                    pathname.startsWith('/service-charges/reports')
                      ? 'text-rose-400'
                      : 'text-emerald-400/90',
                  )}
                />
                <span className="truncate">SC Reports</span>
              </Link>
            </div>
          )}

          {/* Settings */}
          <Link
            href="/settings"
            className={cn(
              'flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all duration-150',
              pathname.startsWith('/settings') || pathname.startsWith('/profile')
                ? 'bg-rose-500/15 text-rose-300 font-semibold border-l-4 border-rose-500 shadow-sm'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80',
            )}
          >
            <Settings
              className={cn(
                'h-4 w-4 shrink-0',
                pathname.startsWith('/settings') || pathname.startsWith('/profile')
                  ? 'text-rose-400'
                  : 'text-slate-400',
              )}
            />
            <span className="truncate">Settings</span>
          </Link>
        </div>
      </nav>

      {/* User Info & Footer */}
      {user && (
        <div className="p-2.5 border-t border-slate-800/80 bg-slate-950/70 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-rose-300 font-semibold text-xs shrink-0 border border-slate-700">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-xs font-semibold text-slate-200 truncate leading-tight">
                  {user.name}
                </span>
                <span className="text-[10px] text-slate-400 truncate">
                  {user.email}
                </span>
              </div>
            </div>
            <UserRoleBadge role={user.role} />
          </div>

          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900/90 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-rose-950/50 hover:text-rose-300 border border-slate-800/90 transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      )}
    </aside>
  );
}
