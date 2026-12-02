'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  ExternalLink,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAgent } from '@/features/education/hooks/useEducation';

export default function AgentDetailsPage() {
  const params = useParams<{ id: string }>();
  const { data: agent, isLoading, isError } = useAgent(params.id);

  if (isLoading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <LoadingSpinner size="lg" message="Loading agent details..." />
      </div>
    );
  }

  if (isError || !agent) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto">
        <Link
          href="/agents"
          className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back to Agents
        </Link>
        <div className="p-8 text-center rounded-xl border border-rose-200 bg-rose-50 text-sm text-rose-700">
          Agent not found or access denied.
        </div>
      </div>
    );
  }

  const associatedStudents = Array.isArray(agent.students) ? agent.students : [];
  const locationText = agent.city || agent.branch || '—';

  return (
    <div className="space-y-5 max-w-5xl mx-auto pb-8">
      <div>
        <Link
          href="/agents"
          className="inline-flex items-center text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          Back to Agent Management
        </Link>
      </div>

      {/* Agent Information Card */}
      <Card className="shadow-xs border border-slate-200/90">
        <CardHeader className="py-3.5 px-5 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold text-base border border-rose-100">
              {agent.name?.charAt(0)?.toUpperCase() || <User className="h-5 w-5" />}
            </div>
            <div>
              <CardTitle className="text-lg font-bold text-slate-900">
                {agent.name}
              </CardTitle>
              <p className="text-xs text-slate-500">Agent Profile</p>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                Agent Name
              </span>
              <p className="font-semibold text-slate-900">{agent.name}</p>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5" />
                Phone Number
              </span>
              <p className="font-medium text-slate-800">{agent.phone || '—'}</p>
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                Location
              </span>
              <p className="font-medium text-slate-800">{locationText}</p>
            </div>

            {agent.email && (
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" />
                  Email
                </span>
                <p className="font-medium text-slate-800 break-all">{agent.email}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Automatically Derived Associated Students */}
      <Card className="shadow-xs border border-slate-200/90 overflow-hidden">
        <CardHeader className="py-3.5 px-5 border-b border-slate-100 flex flex-row items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-indigo-600" />
            <CardTitle className="text-sm font-bold text-slate-900">
              Associated Students ({associatedStudents.length})
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {associatedStudents.length === 0 ? (
            <div className="p-10 text-center text-slate-400">
              <GraduationCap className="h-9 w-9 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-600">
                No associated students yet
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Students converted from leads assigned to this agent will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Course / College</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {associatedStudents.map((student: any) => (
                    <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <Link
                          href={`/students/${student.id}`}
                          className="font-semibold text-slate-900 hover:text-indigo-700 block"
                        >
                          {student.name}
                        </Link>
                        {student.studentId && (
                          <span className="font-mono text-[10px] text-slate-400 block">
                            {student.studentId}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-700">{student.phone || '—'}</td>
                      <td className="py-3 px-4 text-slate-700">
                        <span className="font-medium block">
                          {student.courseSelected || '—'}
                        </span>
                        {student.collegePreferred && (
                          <span className="text-[11px] text-slate-400 block">
                            {student.collegePreferred}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="default" size="sm">
                          {student.admissionStatus?.replace(/_/g, ' ') || 'CONVERTED'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/students/${student.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                        >
                          <span>View</span>
                          <ExternalLink className="h-3 w-3" />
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
