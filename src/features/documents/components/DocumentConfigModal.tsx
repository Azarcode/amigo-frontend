'use client';

import React, { useEffect, useState } from 'react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import {
  useCreateDocumentConfig,
  useUpdateDocumentConfig,
} from '../hooks/useDocuments';
import {
  DocumentConfig,
  DocumentRequirementType,
  DocumentSector,
} from '../types/document.types';

interface DocumentConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config?: DocumentConfig | null;
}

const CATEGORIES = [
  'SSLC',
  'Plus 2',
  'UG',
  'PG',
  'Diploma',
  'Academic',
  'Identity',
  'Employment',
  'Financial',
  'Legal',
  'General',
];

export function DocumentConfigModal({
  isOpen,
  onClose,
  config,
}: DocumentConfigModalProps) {
  const toast = useToast();
  const createMutation = useCreateDocumentConfig();
  const updateMutation = useUpdateDocumentConfig();

  const [name, setName] = useState('');
  const [sector, setSector] = useState<DocumentSector>('EDUCATION');
  const [requirementType, setRequirementType] =
    useState<DocumentRequirementType>('REQUIRED');
  const [category, setCategory] = useState('SSLC');
  const [sortOrder, setSortOrder] = useState(0);

  useEffect(() => {
    if (config) {
      setName(config.name || '');
      setSector(config.sector || 'EDUCATION');
      setRequirementType(config.requirementType || 'REQUIRED');
      setCategory(config.category || 'SSLC');
      setSortOrder(config.sortOrder || 0);
    } else {
      setName('');
      setSector('EDUCATION');
      setRequirementType('REQUIRED');
      setCategory('SSLC');
      setSortOrder(0);
    }
  }, [config, isOpen]);

  const categoryOptions = CATEGORIES.includes(category)
    ? CATEGORIES
    : [category, ...CATEGORIES];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Document title is required');
      return;
    }

    try {
      if (config) {
        await updateMutation.mutateAsync({
          id: config.id,
          data: {
            name: name.trim(),
            sector,
            requirementType,
            category,
            sortOrder: Number(sortOrder) || 0,
          },
        });
        toast.success(`"${name}" updated`);
      } else {
        await createMutation.mutateAsync({
          name: name.trim(),
          sector,
          requirementType,
          category,
          sortOrder: Number(sortOrder) || 0,
        });
        toast.success(`"${name}" added`);
      }
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={config ? 'Edit Document' : 'Add Document'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Document Title <span className="text-rose-500">*</span>
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. SSLC Marksheet, Plus Two Certificate"
            required
            className="text-sm"
          />
        </div>

        {/* Sector & Rule */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Sector
            </label>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value as DocumentSector)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-2xs focus:border-rose-500 focus:outline-hidden"
            >
              <option value="EDUCATION">Education</option>
              <option value="JOBS">Jobs</option>
              <option value="BOTH">Both</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Rule
            </label>
            <select
              value={requirementType}
              onChange={(e) =>
                setRequirementType(e.target.value as DocumentRequirementType)
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-2xs focus:border-rose-500 focus:outline-hidden"
            >
              <option value="REQUIRED">Mandatory</option>
              <option value="OPTIONAL">Optional</option>
            </select>
          </div>
        </div>

        {/* Category & Sort Order */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Document Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-2xs focus:border-rose-500 focus:outline-hidden"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Sort Order
            </label>
            <Input
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              placeholder="0"
              className="text-xs"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            isLoading={isSubmitting}
            className="bg-rose-600 hover:bg-rose-700 text-white font-semibold"
          >
            {config ? 'Save' : 'Add Document'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
