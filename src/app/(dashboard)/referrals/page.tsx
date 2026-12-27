'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  Building2,
  Calendar,
  Handshake,
  Phone,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Select } from '@/components/common/Select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { useReferralPersons, useReferrals } from '@/features/leads/hooks/useLeads';
import { ReferralType } from '@/features/leads/types/lead.types';
import { useBranchAccess } from '@/lib/constants/branches';
import { formatDate } from '@/lib/utils';

const REFERRAL_TYPE_OPTIONS: { label: string; value: '' | ReferralType }[] = [
  { label: 'All Referral Types', value: '' },
  { label: 'Agent', value: 'AGENT' },
  { label: 'Staff', value: 'STAFF' },
  { label: 'Other', value: 'OTHER' },
];

function getReferralTypeBadgeVariant(type: ReferralType): 'purple' | 'success' | 'warning' {
  if (type === 'AGENT') return 'purple';
  if (type === 'STAFF') return 'success';
  return 'warning';
}

function formatReferralTypeLabel(type: ReferralType): string {
  if (type === 'AGENT') return 'Agent';
  if (type === 'STAFF') return 'Staff';
  return 'Other';
}

export default function ReferralsPage() {
  const router = useRouter();
  const { isSuperAdmin, accessibleBranches } = useBranchAccess();

  const [search, setSearch] = useState('');
  const [referralType, setReferralType] = useState<'' | ReferralType>('');
  const [referralPersonId, setReferralPersonId] = useState('');
  const [branch, setBranch] = useState('');
  const [page, setPage] = useState(1);

  const { data: referralPersons = [] } = useReferralPersons(
    referralType || undefined,
  );

  const queryParams = useMemo(
    () => ({
      page,
      limit: 25,
      search: search.trim() || undefined,
      referralType: referralType || undefined,
      referralPersonId: referralPersonId || undefined,
      branch: branch || undefined,
    }),
    [page, search, referralType, referralPersonId, branch],
  );

  const { data, isLoading, isRefetching, refetch } = useReferrals(queryParams);

  const referrals = data?.data || [];
  const meta = data?.meta;

  const hasActiveFilters = Boolean(search || referralType || referralPersonId || branch);

  const handleClearFilters = () => {
    setSearch('');
    setReferralType('');
    setReferralPersonId('');
    setBranch('');
    setPage(1);
  };

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto pb-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
              <Handshake className="h-4 w-4" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Referrals</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Enquiry-linked referral directory automatically populated from Enquiries &amp; Leads.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          disabled={isRefetching}
        >
          <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Filters Bar */}
      <Card className="border border-slate-200/80 shadow-xs">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-4">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Search Referrals
              </label>
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search Lead ID (LD-1), Student Name, or Referring Person..."
                  className="flex h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>

            <div className="lg:col-span-2">
              <Select
                label="Referral Type"
                options={REFERRAL_TYPE_OPTIONS}
                value={referralType}
                onChange={(e) => {
                  setReferralType(e.target.value as '' | ReferralType);
                  setReferralPersonId('');
                  setPage(1);
                }}
              />
            </div>

            <div className="lg:col-span-3">
              <Select
                label="Referring Person"
                options={[
                  { label: 'All Referring Persons', value: '' },
                  ...referralPersons.map((person) => ({
                    label: `${person.name} (${formatReferralTypeLabel(person.referralType)})`,
                    value: person.id,
                  })),
                ]}
                value={referralPersonId}
                onChange={(e) => {
                  setReferralPersonId(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="lg:col-span-2">
              <Select
                label="Branch"
                disabled={!isSuperAdmin && accessibleBranches.length <= 1}
                options={[
                  ...(isSuperAdmin || accessibleBranches.length > 1
                    ? [{ label: 'All Branches', value: '' }]
                    : []),
                  ...accessibleBranches.map((b) => ({ label: b, value: b })),
                ]}
                value={
                  !isSuperAdmin && accessibleBranches.length === 1
                    ? accessibleBranches[0]
                    : branch
                }
                onChange={(e) => {
                  setBranch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div className="lg:col-span-1 flex items-center justify-end">
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                  className="text-slate-500 hover:text-rose-600"
                >
                  <X className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Referrals Table */}
      <Card className="border border-slate-200/80 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex justify-center">
            <LoadingSpinner />
          </div>
        ) : referrals.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Users className="h-8 w-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">No referrals found</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Referrals appear automatically here whenever referral information is recorded while creating or editing an enquiry under Leads.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/90 border-b border-slate-200">
                  <TableHead className="text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
                    Lead ID
                  </TableHead>
                  <TableHead className="text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
                    Student Name
                  </TableHead>
                  <TableHead className="text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
                    Referral Type
                  </TableHead>
                  <TableHead className="text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
                    Referring Person
                  </TableHead>
                  <TableHead className="text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
                    Enquiry Date
                  </TableHead>
                  <TableHead className="text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
                    Branch
                  </TableHead>
                  <TableHead className="text-right text-[11px] font-bold tracking-wider text-slate-600 uppercase whitespace-nowrap">
                    Enquiry
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {referrals.map((item) => (
                  <TableRow
                    key={item.leadId}
                    onClick={() => router.push(`/leads/${item.leadId}`)}
                    className="hover:bg-rose-50/40 cursor-pointer transition-colors"
                  >
                    <TableCell className="py-3.5 whitespace-nowrap">
                      <Link
                        href={`/leads/${item.leadId}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800 hover:bg-rose-100 hover:text-rose-700"
                      >
                        {item.leadCode}
                      </Link>
                    </TableCell>
                    <TableCell className="py-3.5">
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-slate-900">
                          {item.studentName}
                        </span>
                        <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                          <Phone className="h-3 w-3 text-slate-400" />
                          {item.phoneNumber}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3.5 whitespace-nowrap">
                      <Badge
                        variant={getReferralTypeBadgeVariant(item.referralType)}
                        size="sm"
                      >
                        {formatReferralTypeLabel(item.referralType)}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 whitespace-nowrap">
                      <span className="text-xs font-semibold text-slate-800">
                        {item.referringPersonName}
                      </span>
                    </TableCell>
                    <TableCell className="py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {formatDate(item.enquiryDate)}
                      </span>
                    </TableCell>
                    <TableCell className="py-3.5 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" />
                        {item.branch || '—'}
                      </span>
                    </TableCell>
                    <TableCell className="py-3.5 text-right whitespace-nowrap">
                      <Link
                        href={`/leads/${item.leadId}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                      >
                        Open Lead
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-600">
            <span>
              Showing page {meta.page} of {meta.totalPages} ({meta.total} total referrals)
            </span>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={meta.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={meta.page >= meta.totalPages}
                onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
