'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  GraduationCap,
  IndianRupee,
  RefreshCw,
  RotateCcw,
  Search,
  Users,
  Wallet,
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
import {
  useAgentCollections,
  useColleges,
  useCourses,
} from '@/features/education/hooks/useEducation';
import { useBranchAccess } from '@/lib/constants/branches';

type CollectionStatusFilter = '' | 'COLLECTED' | 'PARTIALLY_COLLECTED' | 'PENDING';

const COLLECTION_STATUS_OPTIONS: { label: string; value: CollectionStatusFilter }[] = [
  { label: 'All Statuses', value: '' },
  { label: 'Collected', value: 'COLLECTED' },
  { label: 'Partially Collected', value: 'PARTIALLY_COLLECTED' },
  { label: 'Pending', value: 'PENDING' },
];

function getCollectionStatusBadge(
  status: 'COLLECTED' | 'PARTIALLY_COLLECTED' | 'PENDING',
) {
  if (status === 'COLLECTED') {
    return <Badge variant="success" size="sm">Collected</Badge>;
  }
  if (status === 'PARTIALLY_COLLECTED') {
    return <Badge variant="warning" size="sm">Partially Collected</Badge>;
  }
  return <Badge variant="default" size="sm">Pending</Badge>;
}

export default function AgentCollectionsPage() {
  const { isSuperAdmin, accessibleBranches } = useBranchAccess();
  const { data: collegesData } = useColleges({ limit: 200 });
  const { data: coursesList = [] } = useCourses();
  const colleges = useMemo(() => collegesData?.data || [], [collegesData?.data]);

  const [search, setSearch] = useState('');
  const [agentId, setAgentId] = useState('');
  const [branch, setBranch] = useState('');
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [collectionStatus, setCollectionStatus] = useState<CollectionStatusFilter>('');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  const queryParams = useMemo(
    () => ({
      search: search.trim() || undefined,
      agentId: agentId || undefined,
      branch: branch || undefined,
      college: college || undefined,
      course: course || undefined,
      collectionStatus: collectionStatus || undefined,
    }),
    [search, agentId, branch, college, course, collectionStatus],
  );

  const { data, isLoading, isRefetching, refetch } = useAgentCollections(queryParams);

  const overview = data?.overview || {
    totalAgentCollectionAmount: 0,
    totalAmountCollected: 0,
    totalPendingCollection: 0,
    numberOfAgents: 0,
    numberOfReferredStudents: 0,
  };
  const agents = useMemo(() => data?.agents || [], [data?.agents]);
  const agentOptions = data?.agentOptions || [];

  const selectedAgent = useMemo(
    () => agents.find((a) => a.agentId === selectedAgentId) || null,
    [agents, selectedAgentId],
  );

  const availableCourses = useMemo(() => {
    if (!college) return coursesList;
    const matchedCollege = colleges.find((c: any) => c.name === college);
    if (!matchedCollege?.feeStructures?.length) return coursesList;
    const courseNames = new Set(
      matchedCollege.feeStructures.map((fs: any) => fs.course?.name).filter(Boolean),
    );
    return coursesList.filter((c: any) => courseNames.has(c.name));
  }, [college, colleges, coursesList]);

  const hasActiveFilters = Boolean(
    search || agentId || branch || college || course || collectionStatus,
  );

  const handleResetFilters = () => {
    setSearch('');
    setAgentId('');
    setBranch('');
    setCollege('');
    setCourse('');
    setCollectionStatus('');
    setSelectedAgentId(null);
  };

  return (
    <div className="space-y-5 max-w-[1440px] mx-auto pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
              <Wallet className="h-4 w-4" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Agent Collection
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Tracks collection entitlements from course fee structures and recorded agent collections for Agent-referred students only.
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

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <Card className="border border-slate-200 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider block">
                Total Agent Collection
              </span>
              <span className="text-lg font-bold text-slate-900 font-mono mt-0.5 block">
                ₹{overview.totalAgentCollectionAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <IndianRupee className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-wider block">
                Amount Collected
              </span>
              <span className="text-lg font-bold text-emerald-700 font-mono mt-0.5 block">
                ₹{overview.totalAmountCollected.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-rose-500 uppercase tracking-wider block">
                Pending Collection
              </span>
              <span className="text-lg font-bold text-rose-700 font-mono mt-0.5 block">
                ₹{overview.totalPendingCollection.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-wider block">
                Number of Agents
              </span>
              <span className="text-lg font-bold text-slate-900 mt-0.5 block">
                {overview.numberOfAgents}
              </span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider block">
                Referred Students
              </span>
              <span className="text-lg font-bold text-slate-900 mt-0.5 block">
                {overview.numberOfReferredStudents}
              </span>
            </div>
            <div className="h-9 w-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <GraduationCap className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters Bar */}
      <Card className="border border-slate-200/80 shadow-xs">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <div className="lg:col-span-2">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Search Agent or Student
              </label>
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Agent name, student name, Lead ID, Student ID..."
                  className="flex h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />
              </div>
            </div>

            <div>
              <Select
                label="Agent Name"
                value={agentId}
                onChange={(e) => {
                  setAgentId(e.target.value);
                  setSelectedAgentId(e.target.value || null);
                }}
                options={[
                  { label: 'All Agents', value: '' },
                  ...agentOptions.map((a) => ({ label: a.name, value: a.id })),
                ]}
              />
            </div>

            <div>
              <Select
                label="Branch"
                disabled={!isSuperAdmin && accessibleBranches.length <= 1}
                value={
                  !isSuperAdmin && accessibleBranches.length === 1
                    ? accessibleBranches[0]
                    : branch
                }
                onChange={(e) => setBranch(e.target.value)}
                options={[
                  ...(isSuperAdmin || accessibleBranches.length > 1
                    ? [{ label: 'All Branches', value: '' }]
                    : []),
                  ...accessibleBranches.map((b) => ({ label: b, value: b })),
                ]}
              />
            </div>

            <div>
              <Select
                label="College"
                value={college}
                onChange={(e) => {
                  setCollege(e.target.value);
                  setCourse('');
                }}
                options={[
                  { label: 'All Colleges', value: '' },
                  ...colleges.map((c: any) => ({ label: c.name, value: c.name })),
                ]}
              />
            </div>

            <div>
              <Select
                label="Course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                options={[
                  { label: 'All Courses', value: '' },
                  ...availableCourses.map((c: any) => ({ label: c.name, value: c.name })),
                ]}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-slate-100">
            <div className="w-full sm:w-56">
              <Select
                label="Collection Status"
                value={collectionStatus}
                onChange={(e) => setCollectionStatus(e.target.value as CollectionStatusFilter)}
                options={COLLECTION_STATUS_OPTIONS}
              />
            </div>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                className="text-xs text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                Reset Filters
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Content: Agent-Wise Table or Selected Agent Student-Wise Breakdown */}
      <Card className="border border-slate-200/80 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="py-12 flex items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : selectedAgent ? (
          <div>
            <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedAgentId(null)}
                  className="cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
                  All Agents
                </Button>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    {selectedAgent.agentName} — Student-Wise Agent Collection
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedAgent.studentsReferredCount}{' '}
                    {selectedAgent.studentsReferredCount === 1 ? 'student' : 'students'} referred
                    {selectedAgent.branch ? ` • ${selectedAgent.branch}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <div>
                  <span className="text-slate-500">Total Entitled:</span>{' '}
                  <strong className="font-mono text-slate-900">
                    ₹{selectedAgent.totalAgentCollectionAmount.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-emerald-600">Collected:</span>{' '}
                  <strong className="font-mono text-emerald-700">
                    ₹{selectedAgent.amountCollected.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-rose-600">Pending:</span>{' '}
                  <strong className="font-mono text-rose-700">
                    ₹{selectedAgent.remainingAmountPending.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/90 border-b border-slate-200">
                    <TableHead className="text-[11px] font-bold uppercase text-slate-600">
                      Lead ID / Student ID
                    </TableHead>
                    <TableHead className="text-[11px] font-bold uppercase text-slate-600">
                      Student Name
                    </TableHead>
                    <TableHead className="text-[11px] font-bold uppercase text-slate-600">
                      College
                    </TableHead>
                    <TableHead className="text-[11px] font-bold uppercase text-slate-600">
                      Course
                    </TableHead>
                    <TableHead className="text-right text-[11px] font-bold uppercase text-slate-600">
                      Total Agent Collection
                    </TableHead>
                    <TableHead className="text-right text-[11px] font-bold uppercase text-slate-600">
                      Amount Collected
                    </TableHead>
                    <TableHead className="text-right text-[11px] font-bold uppercase text-slate-600">
                      Remaining Amount
                    </TableHead>
                    <TableHead className="text-right text-[11px] font-bold uppercase text-slate-600">
                      Collection Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {selectedAgent.students.map((st) => (
                    <TableRow key={st.studentRecordId} className="hover:bg-slate-50/70">
                      <TableCell className="py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {st.leadCode && (
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px] font-semibold">
                              {st.leadCode}
                            </span>
                          )}
                          <Link
                            href={`/students/${st.studentRecordId}`}
                            className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-[11px] font-bold hover:underline"
                          >
                            {st.studentId}
                          </Link>
                        </div>
                      </TableCell>
                      <TableCell className="py-3 font-semibold text-slate-900">
                        <Link
                          href={`/students/${st.studentRecordId}`}
                          className="hover:text-rose-600 hover:underline"
                        >
                          {st.studentName}
                        </Link>
                      </TableCell>
                      <TableCell className="py-3 text-slate-700">
                        <span className="inline-flex items-center gap-1 text-xs">
                          <Building2 className="h-3.5 w-3.5 text-slate-400" />
                          {st.college || '—'}
                        </span>
                      </TableCell>
                      <TableCell className="py-3 text-slate-700 text-xs">
                        {st.course || '—'}
                      </TableCell>
                      <TableCell className="py-3 text-right font-mono font-semibold text-slate-900">
                        ₹{st.totalAgentCollectionAmount.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="py-3 text-right font-mono font-semibold text-emerald-700">
                        ₹{st.amountCollected.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="py-3 text-right font-mono font-semibold text-rose-700">
                        ₹{st.remainingAmount.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell className="py-3 text-right whitespace-nowrap">
                        {getCollectionStatusBadge(st.collectionStatus)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        ) : agents.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Users className="h-8 w-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">
              No Agent-referred student collections found
            </p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Only enquiries and students referred by an Agent appear here. Staff and Other referrals are excluded automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/90 border-b border-slate-200">
                  <TableHead className="text-[11px] font-bold uppercase text-slate-600">
                    Agent Name
                  </TableHead>
                  <TableHead className="text-center text-[11px] font-bold uppercase text-slate-600">
                    Students Referred
                  </TableHead>
                  <TableHead className="text-right text-[11px] font-bold uppercase text-slate-600">
                    Total Agent Collection
                  </TableHead>
                  <TableHead className="text-right text-[11px] font-bold uppercase text-slate-600">
                    Amount Already Collected
                  </TableHead>
                  <TableHead className="text-right text-[11px] font-bold uppercase text-slate-600">
                    Remaining Amount Pending
                  </TableHead>
                  <TableHead className="text-right text-[11px] font-bold uppercase text-slate-600">
                    Details
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {agents.map((ag) => (
                  <TableRow
                    key={ag.agentId}
                    onClick={() => setSelectedAgentId(ag.agentId)}
                    className="hover:bg-rose-50/40 cursor-pointer transition-colors"
                  >
                    <TableCell className="py-3.5">
                      <div className="font-semibold text-slate-900">{ag.agentName}</div>
                      {ag.branch && (
                        <div className="text-[11px] text-slate-500">{ag.branch}</div>
                      )}
                    </TableCell>
                    <TableCell className="py-3.5 text-center">
                      <Badge variant="info" size="sm">
                        {ag.studentsReferredCount}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3.5 text-right font-mono font-semibold text-slate-900">
                      ₹{ag.totalAgentCollectionAmount.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="py-3.5 text-right font-mono font-semibold text-emerald-700">
                      ₹{ag.amountCollected.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="py-3.5 text-right font-mono font-semibold text-rose-700">
                      ₹{ag.remainingAmountPending.toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell className="py-3.5 text-right whitespace-nowrap">
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAgentId(ag.agentId);
                        }}
                        className="text-rose-600 hover:bg-rose-50 font-semibold cursor-pointer"
                      >
                        View Students
                        <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
