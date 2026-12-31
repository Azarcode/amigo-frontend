'use client';

import React, { useMemo } from 'react';
import { AlertTriangle, Handshake, History, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Skeleton } from '@/components/common/Skeleton';
import {
  useResolveScRates,
  useSelectableScAgents,
} from '../hooks/useServiceCharges';
import { getErrorMessage } from '@/lib/api/errors';
import type { StudentServiceCharge } from '../types/service-charges.types';
import { ScPreviewRateSkeleton } from './ServiceChargeSkeletons';

export interface ServiceChargePreviewSectionProps {
  collegeName: string;
  courseName: string;
  isAgentAdmission: boolean;
  onIsAgentAdmissionChange: (isAgent: boolean) => void;
  agentId: string;
  onAgentIdChange: (agentId: string) => void;
  existingStudentSc?: StudentServiceCharge | null;
  isSuperAdmin?: boolean;
  refreshFromMaster?: boolean;
  onRefreshFromMasterChange?: (refresh: boolean) => void;
}

export function ServiceChargePreviewSection({
  collegeName,
  courseName,
  isAgentAdmission,
  onIsAgentAdmissionChange,
  agentId,
  onAgentIdChange,
  existingStudentSc,
  isSuperAdmin = false,
  refreshFromMaster = false,
  onRefreshFromMasterChange,
}: ServiceChargePreviewSectionProps) {
  const { data: agents = [], isLoading: isLoadingAgents } = useSelectableScAgents();

  const matchesExistingSnapshot = useMemo(() => {
    if (!existingStudentSc) return false;
    const sameCollege =
      existingStudentSc.collegeName.trim().toLowerCase() === collegeName.trim().toLowerCase();
    const sameCourse =
      existingStudentSc.courseName.trim().toLowerCase() === courseName.trim().toLowerCase();
    const sameType =
      (existingStudentSc.admissionType === 'AGENT') === isAgentAdmission;
    const sameAgent =
      !isAgentAdmission || (existingStudentSc.agentId ?? '') === (agentId || '');
    return sameCollege && sameCourse && sameType && sameAgent;
  }, [existingStudentSc, collegeName, courseName, isAgentAdmission, agentId]);

  const shouldUsePreservedHistorical =
    Boolean(existingStudentSc) && matchesExistingSnapshot && !refreshFromMaster;

  const hasCollegeAndCourse =
    Boolean(collegeName.trim()) && Boolean(courseName.trim());

  const {
    data: resolved,
    isFetching,
    isError,
    error,
    refetch,
  } = useResolveScRates(
    {
      collegeName: collegeName.trim(),
      courseName: courseName.trim(),
      isAgentAdmission,
      agentId: isAgentAdmission ? agentId || undefined : undefined,
    },
    hasCollegeAndCourse && !shouldUsePreservedHistorical,
  );

  const displayedCollegeSc = shouldUsePreservedHistorical
    ? existingStudentSc?.collegeScOffered ?? 0
    : resolved?.collegeScOffered ?? 0;

  const displayedAgentSc = isAgentAdmission
    ? shouldUsePreservedHistorical
      ? existingStudentSc?.agentScOffered ?? 0
      : resolved?.agentScOffered ?? 0
    : 0;

  const displayedAmigoSc = Math.max(0, displayedCollegeSc - displayedAgentSc);
  const missingWarnings = shouldUsePreservedHistorical
    ? []
    : resolved?.missingWarnings || [];

  return (
    <div className="bg-slate-50/90 border border-slate-200 rounded-xl p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Handshake className="h-4 w-4 text-rose-600" />
          <span className="text-xs font-bold text-slate-800">
            Service Charge (SC) &amp; Admission Type
          </span>
        </div>

        {shouldUsePreservedHistorical && (
          <div className="flex items-center gap-2">
            <Badge variant="info" size="sm">
              <History className="h-3 w-3 mr-1" />
              Historical SC Preserved
            </Badge>
            {isSuperAdmin && onRefreshFromMasterChange && (
              <button
                type="button"
                onClick={() => onRefreshFromMasterChange(true)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                <RefreshCw className="h-3 w-3" />
                Recalculate from Master SC
              </button>
            )}
          </div>
        )}

        {isSuperAdmin && refreshFromMaster && onRefreshFromMasterChange && existingStudentSc && (
          <button
            type="button"
            onClick={() => onRefreshFromMasterChange(false)}
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 underline cursor-pointer"
          >
            Keep Historical Rate
          </button>
        )}
      </div>

      {/* Toggle: Is this admission through an Agent? */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
        <div>
          <span className="text-xs font-semibold text-slate-700 block mb-1.5">
            Is this admission through an Agent?
          </span>
          <div className="grid grid-cols-2 rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => {
                onIsAgentAdmissionChange(false);
                onAgentIdChange('');
              }}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                !isAgentAdmission
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              No (Direct)
            </button>
            <button
              type="button"
              onClick={() => onIsAgentAdmissionChange(true)}
              className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isAgentAdmission
                  ? 'bg-rose-600 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Yes (Agent)
            </button>
          </div>
        </div>

        {isAgentAdmission && (
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1.5">
              Select Agent *
            </label>
            {isLoadingAgents ? (
              <Skeleton className="h-9 w-full rounded-xl" />
            ) : (
              <select
                value={agentId}
                onChange={(e) => onAgentIdChange(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              >
                <option value="">Select Existing Agent...</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                    {a.branch ? ` (${a.branch})` : ''}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>

      {/* Missing SC Configuration Warnings */}
      {hasCollegeAndCourse && missingWarnings.length > 0 && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-xs text-amber-900 space-y-1">
          {missingWarnings.map((msg, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>{msg}</span>
            </div>
          ))}
        </div>
      )}

      {/* Rate Resolution Error State */}
      {hasCollegeAndCourse && !isFetching && isError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-800 flex items-center justify-between gap-2">
          <span>{getErrorMessage(error)}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="font-semibold text-rose-700 underline shrink-0 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Automatic SC Calculation Summary Table */}
      {hasCollegeAndCourse ? (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="py-2 px-3 text-left">SC Details</th>
                <th className="py-2 px-3 text-right">
                  {isFetching ? 'Resolving...' : 'Amount'}
                </th>
              </tr>
            </thead>
            {isFetching ? (
              <ScPreviewRateSkeleton />
            ) : (
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-2 px-3 text-slate-700">College SC Offered</td>
                  <td className="py-2 px-3 text-right font-mono font-semibold text-slate-900">
                    ₹{displayedCollegeSc.toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 text-slate-700">Agent SC Offered</td>
                  <td className="py-2 px-3 text-right font-mono font-semibold text-amber-700">
                    ₹{displayedAgentSc.toLocaleString('en-IN')}
                  </td>
                </tr>
                <tr className="bg-indigo-50/50 font-bold">
                  <td className="py-2 px-3 text-indigo-900">AMIGO SC</td>
                  <td className="py-2 px-3 text-right font-mono text-indigo-800">
                    ₹{displayedAmigoSc.toLocaleString('en-IN')}
                  </td>
                </tr>
              </tbody>
            )}
          </table>
        </div>
      ) : (
        <p className="text-[11px] text-slate-500">
          Select a Partner College and Course above to automatically retrieve Service Charge rates.
        </p>
      )}
    </div>
  );
}
