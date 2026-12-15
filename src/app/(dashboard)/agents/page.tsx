'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  Building2,
  ExternalLink,
  GraduationCap,
  Handshake,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Input } from '@/components/common/Input';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  useAgents,
  useCreateAgent,
  useDeleteAgent,
  useDeleteAgentPayment,
} from '@/features/education/hooks/useEducation';
import { educationApi } from '@/features/education/api/education.api';
import { getErrorMessage } from '@/lib/api/errors';
import { useBranchAccess } from '@/lib/constants/branches';
import { formatDate } from '@/lib/utils';

export default function AgentsPage() {
  const { user, isPrivileged, activeSector } = useAuth();
  const { isSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');

  // Create Agent modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentPhone, setNewAgentPhone] = useState('');
  const [newAgentLocation, setNewAgentLocation] = useState('');
  const [newAgentEmail, setNewAgentEmail] = useState('');
  const [createAgentError, setCreateAgentError] = useState<string | null>(null);
  const createAgentMutation = useCreateAgent();

  // Payment settlement modal
  const [activeAgentForPay, setActiveAgentForPay] = useState<any>(null);
  const [isSubmittingPay, setIsSubmittingPay] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [paymentRef, setPaymentRef] = useState('');

  // Statement modal
  const [statementAgent, setStatementAgent] = useState<any>(null);

  // Delete states
  const [agentToDelete, setAgentToDelete] = useState<any>(null);
  const [paymentToDelete, setPaymentToDelete] = useState<{ agentId: string; payment: any } | null>(null);

  const deleteAgentMutation = useDeleteAgent();
  const deletePaymentMutation = useDeleteAgentPayment();

  const { data: agents, isLoading, refetch, isRefetching } = useAgents({
    search: search || undefined,
    status: statusFilter || undefined,
    branch: branchFilter || undefined,
  });

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAgentForPay || !paymentAmount) return;

    setIsSubmittingPay(true);
    try {
      await educationApi.recordAgentPayment(activeAgentForPay.id, {
        amount: Number(paymentAmount),
        paymentMethod,
        paymentReference: paymentRef || undefined,
      });
      toast.success('Settlement payment recorded successfully');
      setActiveAgentForPay(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to record settlement');
    } finally {
      setIsSubmittingPay(false);
    }
  };

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateAgentError(null);

    const trimmedName = newAgentName.trim();
    const trimmedPhone = newAgentPhone.trim();
    const trimmedLocation = newAgentLocation.trim();
    const trimmedEmail = newAgentEmail.trim();

    if (!trimmedName) {
      setCreateAgentError('Agent name is required.');
      return;
    }
    if (!trimmedPhone) {
      setCreateAgentError('Phone number is required.');
      return;
    }

    try {
      await createAgentMutation.mutateAsync({
        name: trimmedName,
        phone: trimmedPhone,
        city: trimmedLocation || undefined,
        email: trimmedEmail || undefined,
      });
      toast.success(`Agent "${trimmedName}" created successfully`);
      setNewAgentName('');
      setNewAgentPhone('');
      setNewAgentLocation('');
      setNewAgentEmail('');
      setIsCreateModalOpen(false);
    } catch (err) {
      const msg = getErrorMessage(err);
      setCreateAgentError(msg);
      toast.error(msg);
    }
  };

  const agentList = agents || [];
  const totalReferredLeadsCount = agentList.reduce(
    (sum: number, ag: any) =>
      sum +
      (activeSector === 'JOBS'
        ? ag.referralSummary?.jobLeads ?? 0
        : ag.referralSummary?.educationLeads ?? ag.referralSummary?.totalLeads ?? 0),
    0,
  );
  const totalConvertedCount = agentList.reduce(
    (sum: number, ag: any) =>
      sum +
      (activeSector === 'JOBS'
        ? ag.referralSummary?.convertedCandidates ?? 0
        : ag.referralSummary?.convertedStudents ?? 0),
    0,
  );
  const totalPayableCommission = agentList.reduce(
    (sum: number, ag: any) => sum + Number(ag.balanceCommission ?? 0),
    0,
  );

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Agent Partner Management
            </h1>
            <Badge variant="orange">Referral Network</Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Agents &amp; partners are synced from Staff Management and automatically linked when a referring agent name is entered on a lead.
          </p>
        </div>

        <div className="flex items-center gap-2.5 no-print">
          {user?.role !== 'AGENT' && (
            <Button
              variant="accent"
              size="sm"
              onClick={() => {
                setCreateAgentError(null);
                setIsCreateModalOpen(true);
              }}
              className="h-9 text-xs font-semibold"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Add Agent
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="h-9 text-xs font-semibold"
          >
            <Printer className="h-4 w-4 mr-1.5" />
            Print / PDF
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
            className="h-9 text-xs font-semibold"
          >
            <RefreshCw className={`h-4 w-4 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                Total Agents
              </span>
              <span className="text-xl font-black text-slate-900 mt-0.5 block">
                {agentList.length}
              </span>
            </div>
            <div className="h-9 w-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Handshake className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                Referred Leads
              </span>
              <span className="text-xl font-black text-indigo-700 mt-0.5 block">
                {totalReferredLeadsCount}
              </span>
            </div>
            <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                {activeSector === 'JOBS' ? 'Referred Candidates' : 'Referred Students'}
              </span>
              <span className="text-xl font-black text-emerald-700 mt-0.5 block">
                {totalConvertedCount}
              </span>
            </div>
            <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              {activeSector === 'JOBS' ? (
                <Briefcase className="h-4.5 w-4.5" />
              ) : (
                <GraduationCap className="h-4.5 w-4.5" />
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-2xs">
          <CardContent className="p-3.5 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                Payable Balance
              </span>
              <span className="text-xl font-black text-amber-700 mt-0.5 block">
                ₹{totalPayableCommission.toLocaleString()}
              </span>
            </div>
            <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Receipt className="h-4.5 w-4.5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Toolbar */}
      <Card className="no-print shadow-2xs">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search agent name, agency, or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {(isSuperAdmin || accessibleBranches.length > 1) ? (
                <select
                  value={branchFilter}
                  onChange={(e) => setBranchFilter(e.target.value)}
                  className="py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700"
                >
                  <option value="">All Branches</option>
                  {accessibleBranches.map((br) => (
                    <option key={br} value={br}>
                      {br}
                    </option>
                  ))}
                </select>
              ) : (
                <Badge variant="default" size="sm">
                  <Building2 className="h-3 w-3 mr-1 inline" />
                  {defaultBranch}
                </Badge>
              )}

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="py-2 px-3 text-xs rounded-xl border border-slate-200 bg-white font-medium text-slate-700"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>

              {(search || statusFilter || branchFilter) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('');
                    setBranchFilter('');
                  }}
                  className="text-xs text-rose-600 font-medium"
                >
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Agent List Table */}
      <Card className="shadow-xs overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex min-h-[300px] items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : agentList.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <Handshake className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-600">No agent partners found</p>
              <p className="text-xs text-slate-400 mt-1">
                Create an Agent account in Staff Management or enter a referring agent name when creating a lead.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50/90 text-slate-500 uppercase tracking-wider text-[11px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3.5 px-4 w-12 text-center whitespace-nowrap">#</th>
                    <th className="py-3.5 px-4 min-w-[180px] whitespace-nowrap">Agent / Agency</th>
                    <th className="py-3.5 px-4 min-w-[160px] whitespace-nowrap">Contact</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Branch</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">Referrals</th>
                    <th className="py-3.5 px-4 text-right whitespace-nowrap">Total Commission</th>
                    <th className="py-3.5 px-4 text-right text-emerald-700 whitespace-nowrap">Paid Out</th>
                    <th className="py-3.5 px-4 text-right text-amber-700 whitespace-nowrap">Payable Balance</th>
                    <th className="py-3.5 px-4 text-right no-print whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {agentList.map((agent: any, idx: number) => {
                    const allReferredLeads = Array.isArray(agent.referredLeads) ? agent.referredLeads : [];
                    const sectorLeads = allReferredLeads.filter((l: any) =>
                      activeSector === 'JOBS' ? l.sector === 'JOBS' : l.sector !== 'JOBS',
                    );
                    const sectorConverted =
                      activeSector === 'JOBS'
                        ? Array.isArray(agent.referredCandidates)
                          ? agent.referredCandidates
                          : []
                        : Array.isArray(agent.referredStudents)
                        ? agent.referredStudents
                        : [];

                    return (
                      <tr key={agent.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4 text-center font-semibold text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="py-3.5 px-4">
                          <Link
                            href={`/agents/${agent.id}`}
                            className="flex items-center gap-2.5 group"
                          >
                            <div className="h-8 w-8 rounded-lg bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center font-bold text-xs shrink-0">
                              {agent.name?.charAt(0)?.toUpperCase() || 'A'}
                            </div>
                            <div className="min-w-0">
                              <span className="font-semibold text-sm text-slate-900 group-hover:text-rose-600 transition-colors block truncate">
                                {agent.name}
                              </span>
                              {agent.city && (
                                <span className="text-[11px] text-slate-500 block truncate">
                                  {agent.city}
                                </span>
                              )}
                            </div>
                          </Link>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          <span className="font-medium text-slate-800 whitespace-nowrap block">
                            {agent.phone || 'External Referral Partner'}
                          </span>
                          {agent.email && (
                            <span className="text-[11px] text-slate-400 block truncate max-w-[180px]">
                              {agent.email}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Badge variant="default" size="sm">
                            {agent.branch || defaultBranch}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Link
                            href={`/agents/${agent.id}`}
                            className="inline-flex flex-col hover:opacity-80 transition-opacity"
                          >
                            <span className="font-semibold text-indigo-700">
                              {sectorConverted.length}{' '}
                              {activeSector === 'JOBS'
                                ? sectorConverted.length === 1
                                  ? 'candidate'
                                  : 'candidates'
                                : sectorConverted.length === 1
                                  ? 'student'
                                  : 'students'}
                            </span>
                            <span className="text-[11px] text-slate-500">
                              {sectorLeads.length} referred {sectorLeads.length === 1 ? 'lead' : 'leads'}
                            </span>
                          </Link>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 whitespace-nowrap">
                          ₹{Number(agent.totalCommission || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-emerald-700 whitespace-nowrap">
                          ₹{Number(agent.paidCommission || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-amber-700 whitespace-nowrap">
                          ₹{Number(agent.balanceCommission || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3.5 px-4 text-right no-print whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <Link
                              href={`/agents/${agent.id}`}
                              className="inline-flex items-center gap-1.5 h-8 px-2.5 text-xs font-semibold rounded-lg border border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100 transition-colors whitespace-nowrap"
                              title={
                                activeSector === 'JOBS'
                                  ? 'Open Referred Candidates Page'
                                  : 'Open Referred Students Page'
                              }
                            >
                              {activeSector === 'JOBS' ? (
                                <Briefcase className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                              ) : (
                                <GraduationCap className="h-3.5 w-3.5 text-indigo-600 shrink-0" />
                              )}
                              <span>
                                {activeSector === 'JOBS' ? 'View Candidates' : 'View Students'}
                              </span>
                              <ExternalLink className="h-3 w-3 shrink-0" />
                            </Link>

                            {isPrivileged && agent.balanceCommission > 0 && (
                              <Button
                                size="sm"
                                onClick={() => {
                                  setActiveAgentForPay(agent);
                                  setPaymentAmount(String(agent.balanceCommission));
                                  setPaymentRef('');
                                }}
                                className="h-8 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold whitespace-nowrap cursor-pointer"
                              >
                                Settle Payout
                              </Button>
                            )}

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setStatementAgent(agent)}
                              className="h-8 w-8 p-0 text-slate-700 hover:bg-slate-100 cursor-pointer"
                              title="Statement"
                            >
                              <Receipt className="h-3.5 w-3.5" />
                            </Button>

                            {isPrivileged && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setAgentToDelete(agent)}
                                className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50 cursor-pointer"
                                title="Delete Agent Partner"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Agent Modal */}
      {isCreateModalOpen && (
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Add New Agent"
          maxWidth="md"
        >
          <form onSubmit={handleCreateAgent} className="space-y-4">
            {createAgentError && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {createAgentError}
              </div>
            )}

            <Input
              label="Agent Name *"
              placeholder="Enter agent name"
              value={newAgentName}
              onChange={(e) => setNewAgentName(e.target.value)}
              required
            />

            <Input
              label="Phone Number *"
              placeholder="Enter phone number"
              value={newAgentPhone}
              onChange={(e) => setNewAgentPhone(e.target.value)}
              required
            />

            <Input
              label="Location / Place"
              placeholder="Enter city or place"
              value={newAgentLocation}
              onChange={(e) => setNewAgentLocation(e.target.value)}
            />

            <Input
              label="Email (Optional)"
              type="email"
              placeholder="agent@example.com"
              value={newAgentEmail}
              onChange={(e) => setNewAgentEmail(e.target.value)}
            />

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreateModalOpen(false)}
                disabled={createAgentMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="accent"
                size="sm"
                isLoading={createAgentMutation.isPending}
                disabled={createAgentMutation.isPending}
              >
                Create Agent
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Settle Payout Modal */}
      {activeAgentForPay && (
        <Modal
          isOpen={!!activeAgentForPay}
          onClose={() => setActiveAgentForPay(null)}
          title={`Settle Payout: ${activeAgentForPay.name}`}
        >
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex justify-between items-center text-xs">
              <span className="font-semibold text-amber-800">Outstanding Balance:</span>
              <span className="font-bold text-amber-900 text-sm">₹{activeAgentForPay.balanceCommission?.toLocaleString()}</span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                Payout Amount (₹) *
              </label>
              <input
                type="number"
                required
                min={1}
                max={activeAgentForPay.balanceCommission}
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white font-medium"
                >
                  <option value="BANK_TRANSFER">Bank Transfer / NEFT</option>
                  <option value="UPI">UPI</option>
                  <option value="CASH">Cash</option>
                  <option value="OTHER">Cheque / Demand Draft</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                  UTR / Reference ID
                </label>
                <input
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder="e.g. UTR12345..."
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setActiveAgentForPay(null)}>
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                isLoading={isSubmittingPay}
                disabled={isSubmittingPay}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                Confirm Settlement
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Account Statement Modal */}
      {statementAgent && (
        <Modal
          isOpen={!!statementAgent}
          onClose={() => setStatementAgent(null)}
          title={`Agent Account Statement: ${statementAgent.name}`}
        >
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-3 gap-2 text-center text-xs">
              <div>
                <span className="text-slate-500 block">Total Commission</span>
                <span className="font-extrabold text-slate-900 text-sm mt-0.5 block">
                  ₹{statementAgent.totalCommission?.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-emerald-700 block">Settled Payouts</span>
                <span className="font-extrabold text-emerald-700 text-sm mt-0.5 block">
                  ₹{statementAgent.paidCommission?.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-amber-700 block">Balance Payable</span>
                <span className="font-extrabold text-amber-700 text-sm mt-0.5 block">
                  ₹{statementAgent.balanceCommission?.toLocaleString()}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Payout Records
              </h4>
              {statementAgent.payments?.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400 border border-dashed rounded-xl">
                  No settlements recorded yet.
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {statementAgent.payments?.map((p: any) => (
                    <div key={p.id} className="p-3 bg-white rounded-xl border border-slate-200 text-xs flex justify-between items-center">
                      <div>
                        <span className="font-bold text-slate-900 block">{p.receiptNumber}</span>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {formatDate(p.paymentDate)} • via {p.paymentMethod}
                          {p.paymentReference && ` (Ref: ${p.paymentReference})`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-emerald-700">
                          ₹{p.amount?.toLocaleString()}
                        </span>
                        {isPrivileged && (
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => setPaymentToDelete({ agentId: statementAgent.id, payment: p })}
                            className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            title="Delete Payment Settlement"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button size="sm" variant="outline" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5 mr-1.5" />
                Print Statement
              </Button>
              <Button size="sm" onClick={() => setStatementAgent(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Delete Agent Partner Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!agentToDelete}
        onClose={() => setAgentToDelete(null)}
        onConfirm={async () => {
          if (!agentToDelete) return;
          try {
            await deleteAgentMutation.mutateAsync(agentToDelete.id);
            toast.success(`Agent partner "${agentToDelete.name}" deleted successfully`);
            setAgentToDelete(null);
            refetch();
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete agent partner');
          }
        }}
        title="Delete Agent Partner"
        message={
          agentToDelete ? (
            <span>
              Are you sure you want to permanently delete partner agent{' '}
              <strong className="text-slate-900">{agentToDelete.name}</strong>
              {agentToDelete.agencyName && ` (${agentToDelete.agencyName})`}?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                Note: Agents with recorded payouts or active financial records cannot be deleted.
                Revert or settle any active transactions first.
              </span>
            </span>
          ) : null
        }
        confirmText="Delete Agent"
        variant="danger"
        isLoading={deleteAgentMutation.isPending}
      />

      {/* Delete Agent Payment Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!paymentToDelete}
        onClose={() => setPaymentToDelete(null)}
        onConfirm={async () => {
          if (!paymentToDelete) return;
          try {
            await deletePaymentMutation.mutateAsync({
              agentId: paymentToDelete.agentId,
              paymentId: paymentToDelete.payment.id,
            });
            toast.success('Agent payment settlement deleted and balance recalculated');
            setPaymentToDelete(null);
            setStatementAgent(null);
            refetch();
          } catch (err: any) {
            toast.error(err?.message || 'Failed to delete agent settlement');
          }
        }}
        title="Delete Settlement Transaction"
        message={
          paymentToDelete ? (
            <span>
              Are you sure you want to reverse and delete settlement payment{' '}
              <strong className="text-slate-900">
                ₹{paymentToDelete.payment.amount?.toLocaleString()}
              </strong>{' '}
              (Receipt: {paymentToDelete.payment.receiptNumber})?
              <br />
              <span className="text-xs text-slate-500 mt-1 block">
                The agent&apos;s paid commission will be deducted and payable balance restored.
              </span>
            </span>
          ) : null
        }
        confirmText="Delete Payment"
        variant="danger"
        isLoading={deletePaymentMutation.isPending}
      />
    </div>
  );
}
