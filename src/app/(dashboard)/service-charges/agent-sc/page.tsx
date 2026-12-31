'use client';

import React, { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  Edit2,
  Handshake,
  Plus,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Modal } from '@/components/common/Modal';
import { Skeleton } from '@/components/common/Skeleton';
import { useToast } from '@/components/common/Toast';
import { useColleges } from '@/features/education/hooks/useEducation';
import { serviceChargesApi } from '@/features/service-charges/api/service-charges.api';
import {
  KpiCardsSkeleton,
  ScErrorState,
  ScRefreshingBadge,
  ScTableCardSkeleton,
} from '@/features/service-charges/components/ServiceChargeSkeletons';
import {
  useAgentScList,
  useResolveScRates,
} from '@/features/service-charges/hooks/useServiceCharges';
import type {
  AgentServiceCharge,
  ScStatus,
} from '@/features/service-charges/types/service-charges.types';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDate } from '@/lib/utils';

export default function AgentScChartPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [filterCollegeId, setFilterCollegeId] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | ScStatus>('ALL');

  const { data: collegesData, isLoading: isLoadingColleges } = useColleges({ limit: 500 });
  const colleges = useMemo(() => collegesData?.data || [], [collegesData?.data]);

  const {
    data: scList = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useAgentScList({
    search: search.trim() || undefined,
    collegeId: filterCollegeId || undefined,
    status: filterStatus,
  });

  // Modal state (Applies universally to all agents for the chosen College & Course)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AgentServiceCharge | null>(null);
  const [collegeId, setCollegeId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [offeredAmount, setOfferedAmount] = useState('');
  const [effectiveFrom, setEffectiveFrom] = useState(() => new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState<ScStatus>('ACTIVE');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [itemToDelete, setItemToDelete] = useState<AgentServiceCharge | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const selectedCollege = useMemo(
    () => colleges.find((c: any) => c.id === collegeId),
    [colleges, collegeId],
  );

  const coursesForSelectedCollege = useMemo(() => {
    if (!selectedCollege) return [];
    const seen = new Map<string, { id: string; name: string }>();
    for (const fs of selectedCollege.feeStructures || []) {
      if (fs.course?.id && fs.course?.name && !seen.has(fs.course.id)) {
        seen.set(fs.course.id, { id: fs.course.id, name: fs.course.name });
      }
    }
    return Array.from(seen.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [selectedCollege]);

  const { data: resolvedCollegeSc } = useResolveScRates(
    {
      collegeId: collegeId || undefined,
      courseId: courseId || undefined,
      isAgentAdmission: false,
      asOfDate: effectiveFrom,
    },
    isModalOpen && Boolean(collegeId && courseId),
  );

  const applicableCollegeSc = resolvedCollegeSc?.collegeScConfigured
    ? resolvedCollegeSc.collegeScOffered
    : null;
  const parsedAgentAmount = Number(offeredAmount || 0);
  const isInvalidComparedToCollegeSc =
    applicableCollegeSc !== null &&
    offeredAmount.trim() !== '' &&
    parsedAgentAmount >= applicableCollegeSc;

  const openAddModal = () => {
    setEditingItem(null);
    setCollegeId('');
    setCourseId('');
    setOfferedAmount('');
    setEffectiveFrom(new Date().toISOString().slice(0, 10));
    setStatus('ACTIVE');
    setNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (item: AgentServiceCharge) => {
    setEditingItem(item);
    setCollegeId(item.collegeId);
    setCourseId(item.courseId);
    setOfferedAmount(String(item.offeredAmount));
    setEffectiveFrom(new Date(item.effectiveFrom).toISOString().slice(0, 10));
    setStatus(item.status);
    setNotes(item.notes || '');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collegeId || !courseId) {
      toast.error('Please select College and Course');
      return;
    }
    const amt = Number(offeredAmount);
    if (!Number.isFinite(amt) || amt < 0) {
      toast.error('Please enter a valid non-negative Agent SC Offered Amount');
      return;
    }
    if (status === 'ACTIVE' && applicableCollegeSc === null) {
      toast.error('Configure an active College SC rate for this college and course first.');
      return;
    }
    if (status === 'ACTIVE' && applicableCollegeSc !== null && amt >= applicableCollegeSc) {
      toast.error(
        `Agent SC Offered Amount (₹${amt.toLocaleString('en-IN')}) must be lower than College SC Offered Amount (₹${applicableCollegeSc.toLocaleString('en-IN')}).`,
      );
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        collegeId,
        courseId,
        offeredAmount: amt,
        effectiveFrom,
        status,
        notes: notes.trim() || undefined,
      };
      if (editingItem) {
        await serviceChargesApi.updateAgentSc(editingItem.id, payload);
        toast.success('Agent SC configuration updated');
      } else {
        await serviceChargesApi.createAgentSc(payload);
        toast.success('Agent SC configuration added');
      }
      setIsModalOpen(false);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['service-charges', 'agent-sc'] }),
        queryClient.invalidateQueries({ queryKey: ['service-charges', 'resolve'] }),
      ]);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (item: AgentServiceCharge) => {
    const nextStatus: ScStatus = item.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await serviceChargesApi.updateAgentSc(item.id, { status: nextStatus });
      toast.success(
        `${item.college.name} — ${item.course.name} marked ${nextStatus === 'ACTIVE' ? 'Active' : 'Inactive'}`,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['service-charges', 'agent-sc'] }),
        queryClient.invalidateQueries({ queryKey: ['service-charges', 'resolve'] }),
      ]);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      await serviceChargesApi.deleteAgentSc(itemToDelete.id);
      toast.success('Agent SC configuration deleted');
      setItemToDelete(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['service-charges', 'agent-sc'] }),
        queryClient.invalidateQueries({ queryKey: ['service-charges', 'resolve'] }),
      ]);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  const activeAgentScCount = useMemo(
    () => scList.filter((item) => item.status === 'ACTIVE').length,
    [scList],
  );
  const coveredCoursesCount = useMemo(
    () => new Set(scList.map((item) => `${item.collegeId}::${item.courseId}`)).size,
    [scList],
  );
  const averageAgentSc = useMemo(() => {
    const activeItems = scList.filter((item) => item.status === 'ACTIVE');
    if (activeItems.length === 0) return 0;
    return Math.round(
      activeItems.reduce((sum, item) => sum + Number(item.offeredAmount || 0), 0) /
        activeItems.length,
    );
  }, [scList]);

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
            <Handshake className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Agent SC Chart
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Configure Agent Service Charge payout rates per college and course — applies to all agents (always lower than College SC).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isFetching && !isLoading && <ScRefreshingBadge label="Refreshing..." />}
          <Button
            type="button"
            size="sm"
            onClick={openAddModal}
            className="h-9 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add Agent SC
          </Button>
        </div>
      </div>

      {/* Summary KPIs */}
      {isLoading ? (
        <KpiCardsSkeleton count={4} />
      ) : (
        <div
          className={`grid grid-cols-2 lg:grid-cols-4 gap-3.5 transition-opacity duration-150 ${
            isFetching ? 'opacity-65' : 'opacity-100'
          }`}
        >
          <Card className="shadow-2xs border-slate-200/80">
            <CardContent className="p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
                Total Agent SC Rules
              </span>
              <span className="text-xl font-bold text-slate-900 mt-1 block">{scList.length}</span>
            </CardContent>
          </Card>
          <Card className="shadow-2xs border-slate-200/80">
            <CardContent className="p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 block">
                Active Rates
              </span>
              <span className="text-xl font-bold text-emerald-700 mt-1 block">
                {activeAgentScCount}
              </span>
            </CardContent>
          </Card>
          <Card className="shadow-2xs border-slate-200/80">
            <CardContent className="p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 block">
                College Courses Covered
              </span>
              <span className="text-xl font-bold text-indigo-700 mt-1 block">
                {coveredCoursesCount}
              </span>
            </CardContent>
          </Card>
          <Card className="shadow-2xs border-slate-200/80">
            <CardContent className="p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 block">
                Avg. Active Agent SC
              </span>
              <span className="text-xl font-bold font-mono text-amber-800 mt-1 block">
                ₹{averageAgentSc.toLocaleString('en-IN')}
              </span>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-5 relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by college or course name..."
            className="flex h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-4">
          {isLoadingColleges ? (
            <Skeleton className="h-10 w-full rounded-xl" />
          ) : (
            <select
              value={filterCollegeId}
              onChange={(e) => setFilterCollegeId(e.target.value)}
              aria-label="Filter by College"
              className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
            >
              <option value="">All Colleges ({colleges.length})</option>
              {colleges.map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="sm:col-span-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'ALL' | ScStatus)}
            aria-label="Filter by Status"
            className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-rose-500 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <ScTableCardSkeleton columns={6} rows={6} />
      ) : isError ? (
        <ScErrorState
          title="Unable to load Agent SC Chart"
          message={getErrorMessage(error)}
          onRetry={() => refetch()}
          isRetrying={isFetching}
        />
      ) : (
        <Card
          className={`shadow-xs overflow-hidden transition-opacity duration-150 ${
            isFetching ? 'opacity-65' : 'opacity-100'
          }`}
        >
          <CardContent className="p-0">
            {scList.length === 0 ? (
              <div className="p-12 text-center space-y-2 text-slate-400">
                <Handshake className="h-9 w-9 text-slate-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-600">
                  No Agent SC records found
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openAddModal}
                  className="text-xs font-semibold cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 mr-1.5" />
                  Configure First Agent SC
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 uppercase font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">College Name</th>
                    <th className="py-3 px-4">Course Name</th>
                    <th className="py-3 px-4 text-right">Agent SC Offered Amount</th>
                    <th className="py-3 px-4">Effective From Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {scList.map((item) => {
                    const collegeScAmt = item.applicableCollegeScAmount;
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-slate-900">{item.college.name}</div>
                          {(item.college.city || item.college.state) && (
                            <div className="text-[11px] text-slate-500">
                              {[item.college.city, item.college.state].filter(Boolean).join(', ')}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-800">
                          {item.course.name}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="font-mono font-bold text-slate-900">
                            ₹{Number(item.offeredAmount || 0).toLocaleString('en-IN')}
                          </div>
                          {collegeScAmt !== null && collegeScAmt !== undefined && (
                            <div className="text-[10px] text-slate-500">
                              College SC: ₹{collegeScAmt.toLocaleString('en-IN')} • AMIGO: ₹
                              {Math.max(0, collegeScAmt - item.offeredAmount).toLocaleString('en-IN')}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {formatDate(item.effectiveFrom)}
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge
                            variant={item.status === 'ACTIVE' ? 'success' : 'default'}
                            size="sm"
                          >
                            {item.status === 'ACTIVE' ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="xs"
                              onClick={() => handleToggleStatus(item)}
                              title={item.status === 'ACTIVE' ? 'Deactivate Rate' : 'Activate Rate'}
                              className="h-7 px-2 text-xs text-slate-600 hover:bg-slate-100 cursor-pointer"
                            >
                              {item.status === 'ACTIVE' ? (
                                <XCircle className="h-3.5 w-3.5 text-amber-600" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              )}
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="xs"
                              onClick={() => openEditModal(item)}
                              title="Edit Agent SC"
                              className="h-7 px-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="xs"
                              onClick={() => setItemToDelete(item)}
                              title="Delete Agent SC"
                              className="h-7 px-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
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
      )}

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Agent SC Configuration' : 'Add Agent SC Configuration'}
        maxWidth="md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="px-3 py-2 rounded-xl bg-amber-50/70 border border-amber-200 text-[11px] text-amber-900">
            This rate applies to <strong>all agents</strong> for the selected college and course.
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              College Name *
            </label>
            <select
              required
              value={collegeId}
              onChange={(e) => {
                setCollegeId(e.target.value);
                setCourseId('');
              }}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            >
              <option value="">Select College...</option>
              {colleges.map((c: any) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Course Name *
            </label>
            <select
              required
              value={courseId}
              disabled={!collegeId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 disabled:bg-slate-50"
            >
              <option value="">
                {!collegeId
                  ? 'Select a college first...'
                  : coursesForSelectedCollege.length === 0
                    ? 'No courses configured under this college'
                    : 'Select Course...'}
              </option>
              {coursesForSelectedCollege.map((crs) => (
                <option key={crs.id} value={crs.id}>
                  {crs.name}
                </option>
              ))}
            </select>
          </div>

          {/* Applicable College SC Banner */}
          {collegeId && courseId && (
            <div
              className={`rounded-xl border p-3 text-xs ${
                applicableCollegeSc !== null
                  ? 'bg-indigo-50/70 border-indigo-200 text-indigo-900'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              {applicableCollegeSc !== null ? (
                <div className="flex items-center justify-between">
                  <span>Applicable Active College SC:</span>
                  <strong className="font-mono">
                    ₹{applicableCollegeSc.toLocaleString('en-IN')}
                  </strong>
                </div>
              ) : (
                <div className="flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                  <span>
                    No active College SC configured for this college and course. Please configure the College SC Chart first.
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Agent SC Offered Amount (₹) *
              </label>
              <input
                type="number"
                required
                min={0}
                step="any"
                value={offeredAmount}
                onChange={(e) => setOfferedAmount(e.target.value)}
                placeholder="Must be < College SC"
                className={`w-full p-2.5 text-xs rounded-xl border bg-white font-mono text-slate-900 focus:outline-none focus:ring-2 ${
                  isInvalidComparedToCollegeSc
                    ? 'border-rose-400 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:ring-rose-500/20 focus:border-rose-500'
                }`}
              />
              {isInvalidComparedToCollegeSc && (
                <p className="text-[11px] text-rose-600 font-medium mt-1">
                  Must be lower than ₹{applicableCollegeSc?.toLocaleString('en-IN')}.
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Effective From Date *
              </label>
              <input
                type="date"
                required
                value={effectiveFrom}
                onChange={(e) => setEffectiveFrom(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>
          </div>

          {applicableCollegeSc !== null &&
            offeredAmount.trim() !== '' &&
            parsedAgentAmount >= 0 &&
            parsedAgentAmount < applicableCollegeSc && (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                <span>Resulting Expected AMIGO SC Margin:</span>
                <strong className="font-mono">
                  ₹{(applicableCollegeSc - parsedAgentAmount).toLocaleString('en-IN')}
                </strong>
              </div>
            )}

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ScStatus)}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional commission agreement note..."
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isSaving}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {editingItem ? 'Save Changes' : 'Save Agent SC'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Agent SC Configuration"
        message={
          itemToDelete
            ? `Delete Agent SC rate for "${itemToDelete.college.name} — ${itemToDelete.course.name}"? Existing student records will preserve their saved historical amounts.`
            : ''
        }
        confirmText="Delete"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}
