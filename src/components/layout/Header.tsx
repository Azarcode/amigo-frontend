'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Briefcase, GraduationCap, Menu, Plus, User, X } from 'lucide-react';
import { useAuth } from '../providers/AuthProvider';
import { WorkNotificationBell } from '@/features/daily-work/components/WorkNotificationBell';
import { UserRoleBadge } from '@/features/users/components/UserRoleBadge';
import { Button } from '@/components/common/Button';
import { cn } from '@/lib/utils';

export function Header() {
  const pathname = usePathname();
  const {
    user,
    isSuperAdmin,
    isPrivileged,
    activeSector,
    canSwitchSector,
    setActiveSector,
    hasFeature,
  } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getPageTitle = () => {
    if (pathname === '/') return activeSector === 'EDUCATION' ? 'Education Dashboard' : 'Job Sector Dashboard';
    if (pathname.startsWith('/leads/new')) return 'New Enquiry Registration';
    if (pathname.startsWith('/leads') && pathname.includes('/edit')) return 'Edit Enquiry';
    if (pathname.startsWith('/leads/')) return 'Enquiry File';
    if (pathname.startsWith('/leads')) return 'Enquiries & Leads';
    if (pathname.startsWith('/admissions')) return 'Admissions & Enrolment';
    if (pathname.startsWith('/colleges') || pathname.startsWith('/fees/structures')) return 'College & Course Management';
    if (pathname.startsWith('/fees/agent-collections')) return 'Agent Collection';
    if (pathname.startsWith('/fees/tracking')) return 'Student Fee Tracking';
    if (pathname.startsWith('/referrals') || pathname.startsWith('/agents')) return 'Referrals';
    if (pathname.startsWith('/document-tracking') || pathname.startsWith('/couriers')) return 'Document Tracking';
    if (pathname.startsWith('/documents')) return 'Documents';
    if (pathname.startsWith('/notifications')) return 'Entrance Exams & Notifications';
    if (pathname.startsWith('/chat')) return 'CRM Internal Group Chat';
    if (pathname.startsWith('/visitors')) return 'Office Visitor Registration';
    if (pathname.startsWith('/hr')) return 'HR & Employee Management';
    if (pathname.startsWith('/expenses')) return 'Office & Branch Expenses';
    if (pathname.startsWith('/reports')) return 'Reports & Analytics';
    if (pathname.startsWith('/staff-performance')) return 'Staff Performance';
    if (pathname.startsWith('/daily-work/history')) return 'Daily Work — My Work History';
    if (pathname.startsWith('/daily-work/tasks')) return 'Daily Work — Tasks & Deadlines';
    if (pathname.startsWith('/daily-work/management')) return 'Daily Work — All Employee Updates';
    if (pathname.startsWith('/daily-work')) return 'Daily Work Update';
    if (pathname.startsWith('/permissions')) return 'Super Admin Permission Panel';
    if (pathname.startsWith('/service-charges/college-sc')) return 'Service Charges — College SC Chart';
    if (pathname.startsWith('/service-charges/agent-sc')) return 'Service Charges — Agent SC Chart';
    if (pathname.startsWith('/service-charges/reports')) return 'Service Charges — SC Reports';
    if (pathname.startsWith('/service-charges')) return 'Service Charges';
    if (pathname.startsWith('/students/')) return 'Student Admission File (360°)';
    if (pathname.startsWith('/students')) return 'Education Students';
    if (pathname.startsWith('/job-candidates/')) return 'Job Candidate Dossier';
    if (pathname.startsWith('/job-candidates')) return 'Job Candidates Directory';
    if (pathname.startsWith('/companies/')) return 'Company Profile';
    if (pathname.startsWith('/companies')) return 'Companies Directory';
    if (pathname.startsWith('/users')) return 'Users & Staff';
    if (pathname.startsWith('/settings') || pathname.startsWith('/profile')) return 'Settings & Account';
    return 'CRM Workspace';
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-slate-200/90 bg-white/95 backdrop-blur-xs px-3 sm:px-5 no-print">
      {/* Mobile Menu Trigger & Brand */}
      <div className="flex items-center gap-3 lg:hidden">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <Link href="/" className="flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/amigoslogo.png" alt="Amigos Logo" className="h-8 w-auto max-w-[150px] object-contain" />
        </Link>
      </div>

      {/* Desktop Breadcrumb / Title */}
      <div className="hidden lg:flex items-center gap-2.5">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Workspace</span>
        <span className="text-xs text-slate-300">/</span>
        <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
          {getPageTitle()}
        </h2>
      </div>

      {/* Quick Action & User Profile */}
      <div className="flex items-center gap-3">
        {/* Sector Switcher (Visible when user has permission for both sectors or is SUPER_ADMIN) */}
        {canSwitchSector && (
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveSector('EDUCATION')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer',
                activeSector === 'EDUCATION'
                  ? 'bg-white text-rose-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              <GraduationCap className="h-3.5 w-3.5" />
              <span>Education</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSector('JOBS')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer',
                activeSector === 'JOBS'
                  ? 'bg-white text-rose-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              <Briefcase className="h-3.5 w-3.5" />
              <span>Jobs</span>
            </button>
          </div>
        )}

        {hasFeature('leads') && (
          <Link href="/leads/new">
            <Button size="sm" variant="accent" className="hidden sm:inline-flex">
              <Plus className="h-4 w-4 mr-1.5" />
              Add Lead
            </Button>
          </Link>
        )}

        {user && (
          <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-sm font-semibold text-slate-800 leading-tight">
                {user.name}
              </span>
              <span className="text-xs text-slate-500 truncate max-w-[160px]">
                {user.email}
              </span>
            </div>

            <UserRoleBadge role={user.role} />

            <WorkNotificationBell />

            <Link
              href="/settings"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600 transition-colors border border-slate-200 shadow-xs"
              title="Settings & Account"
            >
              <User className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-40 bg-slate-950/40 backdrop-blur-xs">
          <div className="bg-white border-b border-slate-200 p-4 space-y-1.5 shadow-popover">
            {canSwitchSector && (
              <div className="p-2.5 mb-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5 px-1">
                  Active CRM Sector
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSector('EDUCATION');
                      setMobileMenuOpen(false);
                    }}
                    className={cn(
                      'flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all',
                      activeSector === 'EDUCATION'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100',
                    )}
                  >
                    <GraduationCap className="h-4 w-4" />
                    <span>Education</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSector('JOBS');
                      setMobileMenuOpen(false);
                    }}
                    className={cn(
                      'flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all',
                      activeSector === 'JOBS'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100',
                    )}
                  >
                    <Briefcase className="h-4 w-4" />
                    <span>Jobs</span>
                  </button>
                </div>
              </div>
            )}

            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
            >
              Dashboard
            </Link>
            {hasFeature('leads') && (
              <Link
                href="/leads"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
              >
                Leads
              </Link>
            )}
            {(hasFeature('students') || hasFeature('document_tracking') || hasFeature('job_candidates')) && (
              <div className="pt-1 pb-0.5 px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Students
              </div>
            )}
            {hasFeature('students') && (
              <Link
                href="/students"
                onClick={() => setMobileMenuOpen(false)}
                className="block pl-6 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
              >
                Education Students
              </Link>
            )}
            {hasFeature('document_tracking') && (
              <Link
                href="/document-tracking"
                onClick={() => setMobileMenuOpen(false)}
                className="block pl-6 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
              >
                Document Tracking
              </Link>
            )}
            {hasFeature('job_candidates') && (
              <Link
                href="/job-candidates"
                onClick={() => setMobileMenuOpen(false)}
                className="block pl-6 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
              >
                Job Candidates
              </Link>
            )}
            {hasFeature('companies') && (
              <Link
                href="/companies"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
              >
                Companies
              </Link>
            )}
            {hasFeature('daily_work_update') && (
              <>
                <div className="pt-1 pb-0.5 px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Daily Work Update
                </div>
                {!isSuperAdmin && (
                  <>
                    <Link
                      href="/daily-work"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block pl-6 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                    >
                      Submit Daily Update
                    </Link>
                    <Link
                      href="/daily-work/history"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block pl-6 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                    >
                      My Work History
                    </Link>
                  </>
                )}
                {isPrivileged && (
                  <Link
                    href="/daily-work/management"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block pl-6 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                  >
                    All Employee Updates
                  </Link>
                )}
                <Link
                  href="/daily-work/tasks"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block pl-6 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                >
                  Tasks &amp; Deadlines
                </Link>
              </>
            )}
            <Link
              href="/settings"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
            >
              Settings
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
