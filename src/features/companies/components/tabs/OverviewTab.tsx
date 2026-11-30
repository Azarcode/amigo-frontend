'use client';

import React, { useState } from 'react';
import {
  Building2,
  Edit2,
  Globe,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { formatDate } from '@/lib/utils';
import { Company } from '../../types/company.types';
import { EditCompanyModal } from '../EditCompanyModal';

export interface OverviewTabProps {
  company: Company;
}

export function OverviewTab({ company }: OverviewTabProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const totalVacancies = company.vacancies?.length ?? 0;
  const openVacancies = company.vacancies?.filter((v) => v.status === 'OPEN').length ?? 0;
  const totalEmployees = company.employees?.length ?? 0;
  const crmPlacements = company.placements?.length ?? 0;

  return (
    <div className="space-y-4">
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Active Openings
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-rose-600">{openVacancies}</span>
            <span className="text-xs text-slate-400">of {totalVacancies} total</span>
          </div>
        </div>

        <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Total Staff / Employees
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-slate-900">{totalEmployees}</span>
          </div>
        </div>

        <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            CRM Placements
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-xl font-black text-emerald-600">{crmPlacements}</span>
            <span className="text-[11px] text-emerald-700 font-medium">candidates</span>
          </div>
        </div>

        <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
            Partner Status
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-sm font-bold text-slate-900">{company.status}</span>
          </div>
        </div>
      </div>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Company Profile Details */}
        <Card className="border border-slate-200">
          <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center justify-between bg-slate-50/40">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-rose-600" />
              <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Corporate Information
              </CardTitle>
            </div>
            <Button
              size="xs"
              variant="outline"
              onClick={() => setIsEditModalOpen(true)}
              className="text-xs border-rose-200 text-rose-700 hover:bg-rose-50 no-print"
            >
              <Edit2 className="h-3 w-3 mr-1" />
              Edit
            </Button>
          </CardHeader>
          <CardContent className="p-3.5 text-xs space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Company Name</span>
                <span className="font-semibold text-slate-900">{company.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Entity Type</span>
                <span className="font-medium text-slate-900">{company.companyType || 'Private Limited'}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Industry</span>
                <span className="text-slate-900 font-medium">{company.industry || '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Website</span>
                {company.website ? (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-rose-600 hover:underline flex items-center gap-1 font-medium truncate"
                  >
                    <Globe className="h-3 w-3 shrink-0" />
                    <span className="truncate">{company.website.replace(/^https?:\/\//, '')}</span>
                  </a>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </div>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Location / Address</span>
              <span className="text-slate-800 flex items-center gap-1 mt-0.5">
                <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                {[company.address, company.city, company.state, company.country].filter(Boolean).join(', ') || '—'}
              </span>
            </div>

            {company.description && (
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Overview</span>
                <p className="text-slate-700 text-xs mt-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-relaxed whitespace-pre-wrap">
                  {company.description}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* HR & Primary Contact Details */}
        <Card className="border border-slate-200">
          <CardHeader className="py-2.5 px-3.5 border-b border-slate-100 flex flex-row items-center gap-2 bg-slate-50/40">
            <User className="h-4 w-4 text-rose-600" />
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Recruiter & Communication Channels
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3.5 text-xs space-y-2.5">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Primary Contact / HR Lead</span>
              <span className="font-semibold text-slate-900 block mt-0.5">
                {company.contactPerson || 'Not designated'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Official Phone</span>
                <span className="font-medium text-slate-900 flex items-center gap-1 mt-0.5">
                  <Phone className="h-3 w-3 text-rose-600" />
                  {company.contactNumber || '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-semibold">Official Email</span>
                <span className="font-medium text-slate-900 flex items-center gap-1 mt-0.5 truncate">
                  <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                  <span className="truncate">{company.officialEmail || '—'}</span>
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-1">
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Partnership Lifecycle</span>
              <p className="text-slate-600">
                Partner company registered on <span className="font-medium text-slate-900">{formatDate(company.createdAt)}</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <EditCompanyModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        company={company}
      />
    </div>
  );
}
