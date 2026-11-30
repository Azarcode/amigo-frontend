'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  Plus,
  Sparkles,
  Trash2,
  Users,
  ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/common/Table';
import { formatDate } from '@/lib/utils';
import { Company, CompanyEmployeeItem } from '../../types/company.types';
import { OnboardEmployeeModal } from '../OnboardEmployeeModal';
import { useAuth } from '@/components/providers/AuthProvider';
import { useDeleteEmployee } from '../../hooks/useCompanies';
import { useToast } from '@/components/common/Toast';

export interface EmployeesTabProps {
  company: Company;
}

export function EmployeesTab({ company }: EmployeesTabProps) {
  const { isPrivileged } = useAuth();
  const toast = useToast();
  const deleteEmployeeMutation = useDeleteEmployee();
  const [isOnboardModalOpen, setIsOnboardModalOpen] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState<CompanyEmployeeItem | null>(null);

  const employees = company.employees || [];

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-xs">
        <div>
          <h3 className="text-xs font-bold text-slate-800">Company Employee Directory</h3>
          <p className="text-[11px] text-slate-500">
            Current staff members and candidates placed through AMIGOS CRM.
          </p>
        </div>
        <Button
          size="xs"
          variant="primary"
          onClick={() => setIsOnboardModalOpen(true)}
          className="bg-rose-600 hover:bg-rose-700 text-white text-xs no-print"
        >
          <Plus className="h-3 w-3 mr-1" />
          Onboard Employee
        </Button>
      </div>

      <Card className="border border-slate-200 overflow-hidden">
        <CardContent className="p-0">
          {employees.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16"># S.No</TableHead>
                  <TableHead>Employee</TableHead>
                  <TableHead>Designation & Department</TableHead>
                  <TableHead>Joining Date</TableHead>
                  {isPrivileged && <TableHead>Salary (CTC)</TableHead>}
                  <TableHead>Source / Origin</TableHead>
                  <TableHead>Status</TableHead>
                  {isPrivileged && <TableHead className="text-right no-print">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.map((emp, index) => (
                  <TableRow key={emp.id}>
                    <TableCell className="font-semibold text-xs text-slate-500">
                      {index + 1}
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col text-xs">
                        <span className="font-semibold text-slate-900">{emp.name}</span>
                        <div className="flex items-center gap-2 text-slate-500 mt-0.5">
                          <span className="flex items-center gap-1">
                            <Phone className="h-3 w-3 text-slate-400" />
                            {emp.phone}
                          </span>
                          {emp.email && (
                            <>
                              <span>&bull;</span>
                              <span className="flex items-center gap-1">
                                <Mail className="h-3 w-3 text-slate-400" />
                                {emp.email}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col text-xs">
                        <span className="font-medium text-slate-900">{emp.designation}</span>
                        <span className="text-slate-500 mt-0.5">{emp.department || 'General'}</span>
                      </div>
                    </TableCell>

                    <TableCell className="text-xs text-slate-700">
                      {formatDate(emp.joiningDate)}
                    </TableCell>

                    {isPrivileged && (
                      <TableCell className="text-xs font-semibold text-emerald-700">
                        {emp.salary ? `₹${emp.salary.toLocaleString()}` : '—'}
                      </TableCell>
                    )}

                    <TableCell>
                      {emp.isPlacedViaCrm ? (
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Sparkles className="h-3 w-3" />
                          <span>Placed via CRM</span>
                          {emp.candidateId && (
                            <Link
                              href={`/job-candidates/${emp.candidateId}`}
                              className="hover:underline ml-1 text-emerald-800"
                              title="View Candidate Dossier"
                            >
                              <ExternalLink className="h-3 w-3 inline" />
                            </Link>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">Direct / Manual</span>
                      )}
                    </TableCell>

                    <TableCell>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          emp.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : emp.status === 'PROBATION'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {emp.status}
                      </span>
                    </TableCell>

                    {isPrivileged && (
                      <TableCell className="text-right no-print">
                        <Button
                          size="xs"
                          variant="ghost"
                          onClick={() => setEmployeeToDelete(emp)}
                          className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Delete Employee"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-10">
              <Users className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-semibold text-slate-700">No Employees Recorded</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Onboard employees manually or mark placed candidates as JOINED to populate this directory.
              </p>
              <Button
                size="xs"
                variant="outline"
                onClick={() => setIsOnboardModalOpen(true)}
                className="mt-3 text-xs border-rose-200 text-rose-700 hover:bg-rose-50"
              >
                <Plus className="h-3 w-3 mr-1" />
                Onboard Employee
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <OnboardEmployeeModal
        isOpen={isOnboardModalOpen}
        onClose={() => setIsOnboardModalOpen(false)}
        companyId={company.id}
        companyName={company.name}
      />

      {/* Delete Employee Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!employeeToDelete}
        onClose={() => setEmployeeToDelete(null)}
        onConfirm={async () => {
          if (!employeeToDelete) return;
          try {
            await deleteEmployeeMutation.mutateAsync({
              companyId: company.id,
              employeeId: employeeToDelete.id,
            });
            toast.success(`Employee "${employeeToDelete.name}" removed successfully`);
            setEmployeeToDelete(null);
          } catch (err: any) {
            toast.error(err?.message || 'Failed to remove employee');
          }
        }}
        title="Remove Company Employee"
        message={
          employeeToDelete ? (
            <span>
              Are you sure you want to remove employee{' '}
              <strong className="text-slate-900">{employeeToDelete.name}</strong> from{' '}
              {company.name}?
            </span>
          ) : null
        }
        confirmText="Remove Employee"
        variant="danger"
        isLoading={deleteEmployeeMutation.isPending}
      />
    </div>
  );
}
