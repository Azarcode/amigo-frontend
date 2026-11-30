'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Edit2,
  Filter,
  GraduationCap,
  Layers,
  Plus,
  Power,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card, CardContent } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import {
  useDeleteDocumentConfig,
  useDocumentConfigs,
  useToggleDocumentConfig,
} from '../hooks/useDocuments';
import { DocumentConfig, DocumentSector } from '../types/document.types';
import { DocumentConfigModal } from './DocumentConfigModal';

export function DocumentConfigList() {
  const toast = useToast();
  const [sectorFilter, setSectorFilter] = useState<DocumentSector | ''>('');
  const [requirementFilter, setRequirementFilter] = useState<'ALL' | 'REQUIRED' | 'OPTIONAL'>('ALL');
  const [search, setSearch] = useState('');
  const [activeModalConfig, setActiveModalConfig] = useState<DocumentConfig | null | undefined>(
    undefined,
  );
  const [configToDelete, setConfigToDelete] = useState<DocumentConfig | null>(null);

  const { data: configs = [], isLoading } = useDocumentConfigs({
    sector: sectorFilter || undefined,
    search: search || undefined,
  });

  const toggleMutation = useToggleDocumentConfig();
  const deleteMutation = useDeleteDocumentConfig();

  const handleToggle = async (id: string, name: string) => {
    try {
      await toggleMutation.mutateAsync(id);
      toast.success(`Updated status for "${name}"`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!configToDelete) return;
    try {
      const res = await deleteMutation.mutateAsync(configToDelete.id);
      toast.success(res.message);
      setConfigToDelete(null);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const filteredConfigs = configs.filter((c) => {
    if (requirementFilter !== 'ALL' && c.requirementType !== requirementFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Top Controls Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Sector Filter Tabs */}
          <div className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => setSectorFilter('')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                sectorFilter === '' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Sectors
            </button>
            <button
              type="button"
              onClick={() => setSectorFilter('EDUCATION')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                sectorFilter === 'EDUCATION'
                  ? 'bg-white text-rose-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="h-3 w-3" />
              Education
            </button>
            <button
              type="button"
              onClick={() => setSectorFilter('JOBS')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                sectorFilter === 'JOBS'
                  ? 'bg-white text-rose-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase className="h-3 w-3" />
              Jobs
            </button>
          </div>

          {/* Rule Filter */}
          <select
            value={requirementFilter}
            onChange={(e) => setRequirementFilter(e.target.value as any)}
            className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs focus:border-rose-500 focus:outline-hidden"
          >
            <option value="ALL">All Rules (Mandatory & Optional)</option>
            <option value="REQUIRED">Mandatory Only</option>
            <option value="OPTIONAL">Optional Only</option>
          </select>

          {/* Search */}
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search checklist items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:border-rose-400 w-44 sm:w-56"
            />
          </div>
        </div>

        {/* Add custom requirement button */}
        <Button
          size="sm"
          onClick={() => setActiveModalConfig(null)}
          className="bg-rose-600 hover:bg-rose-700 text-white font-semibold shadow-xs text-xs whitespace-nowrap cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 mr-1.5" />
          Add Document Requirement
        </Button>
      </div>

      {/* Grid of Configured Requirements */}
      {isLoading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" message="Loading configurable checklist rules..." />
        </div>
      ) : filteredConfigs.length === 0 ? (
        <div className="p-12 text-center bg-white border border-dashed border-slate-200 rounded-3xl">
          <Layers className="h-8 w-8 text-slate-300 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-slate-700">No document requirements found</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Create custom document requirements for Education or Job sectors to mandate certificates, marksheets, and identity proofs.
          </p>
          <Button
            size="sm"
            onClick={() => setActiveModalConfig(null)}
            className="mt-4 bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Create First Requirement
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredConfigs.map((config) => (
            <Card
              key={config.id}
              className={`border transition-all duration-150 ${
                config.isActive
                  ? 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                  : 'bg-slate-50/80 border-slate-200/60 opacity-70'
              }`}
            >
              <CardContent className="p-4 flex flex-col justify-between h-full space-y-3">
                <div>
                  {/* Top Badges & Toggle */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant={config.requirementType === 'REQUIRED' ? 'danger' : 'default'}
                        size="sm"
                      >
                        {config.requirementType === 'REQUIRED' ? 'Mandatory' : 'Optional'}
                      </Badge>

                      <Badge
                        variant={config.sector === 'EDUCATION' ? 'info' : config.sector === 'JOBS' ? 'warning' : 'default'}
                        size="sm"
                      >
                        {config.sector === 'EDUCATION'
                          ? 'Education'
                          : config.sector === 'JOBS'
                            ? 'Jobs'
                            : 'All Sectors'}
                      </Badge>

                      <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                        {config.category || 'General'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggle(config.id, config.name)}
                      title={config.isActive ? 'Active Requirement (Click to Deactivate)' : 'Inactive Requirement (Click to Activate)'}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        config.isActive
                          ? 'text-emerald-600 hover:bg-emerald-50'
                          : 'text-slate-400 hover:bg-slate-200'
                      }`}
                    >
                      <Power className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Title & Description */}
                  <div className="mt-2.5">
                    <h4 className="text-sm font-bold text-slate-900 leading-snug">
                      {config.name}
                    </h4>
                    {config.description ? (
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {config.description}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 italic mt-1">No custom instructions specified.</p>
                    )}
                  </div>

                  {/* Applicable Course Criteria */}
                  {config.applicableCourse && config.applicableCourse !== 'ALL' && (
                    <div className="mt-2.5 p-2 bg-indigo-50/60 border border-indigo-100/80 rounded-xl text-[11px] text-indigo-900 font-medium">
                      Applies to Course: <strong>{config.applicableCourse}</strong>
                    </div>
                  )}
                </div>

                {/* Bottom Footer with Actions */}
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 font-mono">
                    Order: #{config.sortOrder}
                  </span>

                  <div className="flex items-center gap-1">
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => setActiveModalConfig(config)}
                      className="h-7 px-2 text-xs text-slate-600 hover:text-slate-900"
                    >
                      <Edit2 className="h-3 w-3 mr-1" />
                      Edit
                    </Button>

                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => setConfigToDelete(config)}
                      className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete Requirement"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {activeModalConfig !== undefined && (
        <DocumentConfigModal
          isOpen={true}
          onClose={() => setActiveModalConfig(undefined)}
          config={activeModalConfig}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {configToDelete && (
        <ConfirmDialog
          isOpen={!!configToDelete}
          onClose={() => setConfigToDelete(null)}
          onConfirm={handleConfirmDelete}
          title="Delete Document Requirement"
          message={`Are you sure you want to remove requirement "${configToDelete.name}"? If students have already uploaded records for this document, it will be safely deactivated to protect audit history.`}
          confirmText="Confirm Delete"
          variant="danger"
          isLoading={deleteMutation.isPending}
        />
      )}
    </div>
  );
}
