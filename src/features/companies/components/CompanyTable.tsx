'use client';

import React from 'react';
import Link from 'next/link';
import { Edit2, Eye, Mail, MapPin, Phone, Trash2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { Company } from '../types/company.types';
import { CompanyStatusBadge } from './CompanyStatusBadge';
import { useAuth } from '@/components/providers/AuthProvider';

export interface CompanyTableProps {
  companies: Company[];
  onEditCompany: (company: Company) => void;
  onDeleteCompany?: (company: Company) => void;
  currentPage?: number;
  pageSize?: number;
}

export function CompanyTable({
  companies,
  onEditCompany,
  onDeleteCompany,
  currentPage = 1,
  pageSize = 10,
}: CompanyTableProps) {
  const { isPrivileged } = useAuth();
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16"># S.No</TableHead>
          <TableHead>Company</TableHead>
          <TableHead>Industry & Location</TableHead>
          <TableHead>Contact Info</TableHead>
          <TableHead className="text-center">Openings</TableHead>
          <TableHead className="text-center">Employees / Placed</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right no-print">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {companies.map((company, index) => {
          const serial = (currentPage - 1) * pageSize + index + 1;
          const openVacancies = company.vacancies?.filter((v) => v.status === 'OPEN').length ?? 0;
          const placedCount = company.placements?.length ?? 0;
          const employeeCount = company.employees?.length ?? 0;

          return (
            <TableRow key={company.id}>
              {/* Dynamic Serial Number */}
              <TableCell className="font-semibold text-xs text-slate-500">
                {serial}
              </TableCell>

              {/* Company Info */}
              <TableCell>
                <div className="flex flex-col">
                  <Link
                    href={`/companies/${company.id}`}
                    className="font-semibold text-sm text-slate-900 hover:text-rose-600 transition-colors"
                  >
                    {company.name}
                  </Link>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    {company.companyType && (
                      <span>{company.companyType}</span>
                    )}
                    {company.website && (
                      <>
                        <span>&bull;</span>
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline text-rose-600 truncate max-w-[140px]"
                        >
                          {company.website.replace(/^https?:\/\//, '')}
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </TableCell>

              {/* Industry & Location */}
              <TableCell>
                <div className="flex flex-col text-xs text-slate-700">
                  <span className="font-medium text-slate-900">{company.industry || 'General'}</span>
                  <div className="flex items-center gap-1 text-slate-500 mt-0.5">
                    <MapPin className="h-3 w-3 text-slate-400 shrink-0" />
                    <span>{[company.city, company.state, company.country].filter(Boolean).join(', ') || '—'}</span>
                  </div>
                </div>
              </TableCell>

              {/* Contact Info */}
              <TableCell>
                <div className="flex flex-col text-xs">
                  {company.contactPerson && (
                    <span className="font-medium text-slate-900">{company.contactPerson}</span>
                  )}
                  {company.contactNumber && (
                    <span className="flex items-center gap-1 text-slate-600 mt-0.5">
                      <Phone className="h-3 w-3 text-slate-400" />
                      {company.contactNumber}
                    </span>
                  )}
                  {company.officialEmail && (
                    <span className="flex items-center gap-1 text-slate-500 mt-0.5 truncate max-w-[150px]">
                      <Mail className="h-3 w-3 text-slate-400" />
                      {company.officialEmail}
                    </span>
                  )}
                </div>
              </TableCell>

              {/* Openings */}
              <TableCell className="text-center">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                    openVacancies > 0
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {openVacancies} open
                </span>
              </TableCell>

              {/* Employees / Placed */}
              <TableCell className="text-center">
                <div className="flex flex-col items-center text-xs">
                  <span className="font-semibold text-slate-900">{employeeCount} total</span>
                  {placedCount > 0 && (
                    <span className="text-[10px] text-emerald-700 font-medium">
                      ({placedCount} placed via CRM)
                    </span>
                  )}
                </div>
              </TableCell>

              {/* Status */}
              <TableCell>
                <CompanyStatusBadge status={company.status} />
              </TableCell>

              {/* Actions */}
              <TableCell className="text-right no-print">
                <div className="flex items-center justify-end gap-1.5">
                  <Button
                    size="xs"
                    variant="ghost"
                    onClick={() => onEditCompany(company)}
                    className="h-8 w-8 p-0 text-slate-500 hover:text-slate-800"
                    title="Edit Company"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Link href={`/companies/${company.id}`}>
                    <Button
                      size="xs"
                      variant="outline"
                      className="border-slate-200 text-slate-700 hover:bg-slate-50 text-xs px-2.5 py-1"
                    >
                      <Eye className="h-3.5 w-3.5 mr-1 text-slate-500" />
                      View
                    </Button>
                  </Link>

                  {isPrivileged && onDeleteCompany && (
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => onDeleteCompany(company)}
                      className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete Company"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
