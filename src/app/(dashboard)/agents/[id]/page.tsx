'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Search,
  User,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  useAgent,
  useAgentAssociatedRecords,
} from '@/features/education/hooks/useEducation';
import { cn, formatDate } from '@/lib/utils';

export default function AgentDetailsPage() {
  const params = useParams<{ id: string }>();
  const { activeSector } = useAuth();
  const { data: agent, isLoading, isError } = useAgent(params.id);
  const { data: associatedData, isLoading: isLoadingAssociated } =
    useAgentAssociatedRecords(params.id, activeSector);

  const [activeTab, setActiveTab] = useState<'STUDENTS' | 'LEADS'>('STUDENTS');
  const [search, setSearch] = useState('');

  const isJobs = activeSector === 'JOBS';

  const referredStudents = useMemo(() => {
    if (isJobs) {
      return Array.isArray(associatedData?.referredCandidates)
        ? associatedData.referredCandidates
        : [];
    }
    const fromAssociated = Array.isArray(associatedData?.referredStudents)
      ? associatedData.referredStudents
      : null;
    if (fromAssociated) return fromAssociated;
    return Array.isArray(agent?.students) ? agent.students : [];
  }, [isJobs, associatedData, agent?.students]);

  const referredLeads = useMemo(
    () =>
      Array.isArray(associatedData?.referredLeads)
        ? associatedData.referredLeads
        : [],
    [associatedData?.referredLeads],
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return referredStudents;
    return referredStudents.filter((s: any) =>
      [
        s.name,
        s.studentId,
        s.code,
        s.phone,
        s.courseSelected,
        s.roleOrCourse,
        s.collegePreferred,
        s.branch,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [referredStudents, search]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return referredLeads;
    return referredLeads.filter((l: any) =>
      [
        l.name,
        l.studentName,
        l.code,
        l.phone,
        l.phoneNumber,
        l.roleOrCourse,
        l.courseDemanded,
        l.branch,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [referredLeads, search]);

  if (isLoading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <LoadingSpinner size="lg" message="Loading agent details..." />
      </div>
    );
  }

  if (isError || !agent) {
    return (
      <div className="space-y-4 max-w-5xl mx-auto">
        <Link
          href="/agents"
          className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back to Agent Partners
        </Link>
        <div className="p-8 text-center rounded-xl border border-rose-200 bg-rose-50 text-sm text-rose-700">
          Agent not found or access denied.
        </div>
      </div>
    );
  }

  const locationText = agent.city || agent.branch || '—';

  return (
    <div className="space-y-5 max-w-6xl mx-auto pb-10">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/agents"
          className="inline-flex items-center text-xs font-semibold text-slate-600 hover:text-rose-600 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
          Back to Agent Partners
        </Link>
      </div>

      {/* Agent Profile Header Card */}
      <Card className="shadow-2xs border border-slate-200/90">
        <CardHeader className="py-4 px-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-base border border-rose-100">
                {agent.name?.charAt(0)?.toUpperCase() || <User className="h-5 w-5" />}
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-slate-900">
                  {agent.name}
                </CardTitle>
                <p className="text-xs text-slate-500">
                  {agent.agencyName || 'Agent Partner'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {agent.branch && (
                <Badge variant="default" size="sm">
                  <Building2 className="h-3 w-3 mr-1 inline" />
                  {agent.branch}
                </Badge>
              )}
              <Badge variant={isJobs ? 'orange' : 'danger'} size="sm">
                {isJobs ? 'Recruitment' : 'Education'}
              </Badge>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="flex items-center gap-2 text-slate-700">
              <Phone className="h-4 w-4 text-rose-500 shrink-0" />
              <span>{agent.phone || '—'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
              <span>{locationText}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Mail className="h-4 w-4 text-slate-400 shrink-0" />
              <span className="truncate">{agent.email || '—'}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                {isJobs ? 'Referred Candidates' : 'Referred Students'}
              </span>
              <span className="text-lg font-bold text-slate-900 mt-0.5 block">
                {referredStudents.length}
              </span>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                Referred Leads
              </span>
              <span className="text-lg font-bold text-indigo-700 mt-0.5 block">
                {referredLeads.length}
              </span>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <span className="text-[10px] font-semibold uppercase text-slate-500 block">
                Total Commission
              </span>
              <span className="text-lg font-bold font-mono text-slate-900 mt-0.5 block">
                ₹{Number(agent.totalCommission || 0).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70">
              <span className="text-[10px] font-semibold uppercase text-amber-700 block">
                Payable Balance
              </span>
              <span className="text-lg font-bold font-mono text-amber-700 mt-0.5 block">
                ₹{Number(agent.balanceCommission || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Dedicated Referred Students & Leads Section */}
      <Card className="shadow-2xs border border-slate-200/90 overflow-hidden">
        <CardHeader className="py-3.5 px-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setActiveTab('STUDENTS')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                activeTab === 'STUDENTS'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              {isJobs ? (
                <Briefcase className="h-3.5 w-3.5 text-amber-600" />
              ) : (
                <GraduationCap className="h-3.5 w-3.5 text-rose-600" />
              )}
              <span>
                {isJobs ? 'Referred Candidates' : 'Referred Students'} ({referredStudents.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('LEADS')}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                activeTab === 'LEADS'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              <Users className="h-3.5 w-3.5 text-indigo-600" />
              <span>Referred Leads ({referredLeads.length})</span>
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${activeTab === 'STUDENTS' ? (isJobs ? 'candidates' : 'students') : 'leads'}...`}
              className="h-9 w-full pl-8 pr-3 text-xs rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {isLoadingAssociated && referredStudents.length === 0 ? (
            <div className="py-12 flex justify-center">
              <LoadingSpinner />
            </div>
          ) : activeTab === 'STUDENTS' ? (
            filteredStudents.length === 0 ? (
              <div className="p-10 text-center text-slate-400">
                <GraduationCap className="h-9 w-9 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-slate-600">
                  {isJobs ? 'No referred candidates found' : 'No referred students found'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50/90 text-slate-500 uppercase tracking-wider text-[11px] font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-3.5 px-4 w-12 text-center">#</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">
                        {isJobs ? 'Candidate' : 'Student Name & ID'}
                      </th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Phone</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Branch</th>
                      <th className="py-3.5 px-4 whitespace-nowrap">
                        {isJobs ? 'Preference' : 'Course & College'}
                      </th>
                      <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3.5 px-4 text-right whitespace-nowrap">Profile</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudents.map((student: any, idx: number) => {
                      const targetHref = isJobs
                        ? `/job-candidates/${student.id}`
                        : `/students/${student.id}`;
                      const code = student.studentId || student.code;
                      const course = student.courseSelected || student.roleOrCourse;
                      const college = student.collegePreferred || student.subDetail;
                      const status = student.admissionStatus || student.status || 'CONVERTED';

                      return (
                        <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 text-center font-semibold text-slate-400">
                            {idx + 1}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2 flex-wrap">
                              <Link
                                href={targetHref}
                                className="font-semibold text-sm text-slate-900 hover:text-rose-600 transition-colors whitespace-nowrap"
                              >
                                {student.name}
                              </Link>
                              {code && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200/80 whitespace-nowrap">
                                  {code}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                            {student.phone || '—'}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium text-slate-700">
                              {student.branch || '—'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-700">
                            <span className="font-semibold block">{course || '—'}</span>
                            {college && (
                              <span className="text-[11px] text-slate-500 block">{college}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <Badge variant="default" size="sm">
                              {String(status).replace(/_/g, ' ')}
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <Link href={targetHref}>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2.5 text-xs font-semibold text-indigo-700 border-indigo-200 hover:bg-indigo-50 whitespace-nowrap cursor-pointer"
                              >
                                <span>{isJobs ? 'View Profile' : 'View 360°'}</span>
                                <ExternalLink className="h-3 w-3 ml-1" />
                              </Button>
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )
          ) : filteredLeads.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              <Users className="h-9 w-9 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-600">No referred leads found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50/90 text-slate-500 uppercase tracking-wider text-[11px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4 w-12 text-center">#</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Lead Name</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Phone</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Branch</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Course / Preference</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Created</th>
                    <th className="py-3.5 px-4 text-right whitespace-nowrap">Open</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLeads.map((lead: any, idx: number) => (
                    <tr key={lead.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 text-center font-semibold text-slate-400">
                        {idx + 1}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            href={`/leads/${lead.id}`}
                            className="font-semibold text-sm text-slate-900 hover:text-rose-600 whitespace-nowrap"
                          >
                            {lead.name || lead.studentName}
                          </Link>
                          {lead.code && (
                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 text-slate-600 border border-slate-200/80">
                              {lead.code}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                        {lead.phone || lead.phoneNumber || '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-slate-100 text-[11px] font-medium text-slate-700">
                          {lead.branch || '—'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">
                        {lead.roleOrCourse || lead.courseDemanded || '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <Badge variant="default" size="sm">
                          {String(lead.status || lead.leadStatus || '').replace(/_/g, ' ')}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {lead.date || lead.createdAt
                          ? formatDate(lead.date || lead.createdAt)
                          : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <Link href={`/leads/${lead.id}`}>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-2.5 text-xs font-semibold text-slate-700 hover:text-rose-600 cursor-pointer"
                          >
                            <span>View Lead</span>
                            <ExternalLink className="h-3 w-3 ml-1" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
