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
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [sector, setSector] = useState<DocumentSector>('EDUCATION');
  const [requirementType, setRequirementType] =
    useState<DocumentRequirementType>('REQUIRED');
  const [applicableCourse, setApplicableCourse] = useState('');
  const [category, setCategory] = useState('Academic');
  const [sortOrder, setSortOrder] = useState(0);

  useEffect(() => {
    if (config) {
      setName(config.name || '');
      setCode(config.code || '');
      setDescription(config.description || '');
      setSector(config.sector || 'EDUCATION');
      setRequirementType(config.requirementType || 'REQUIRED');
      setApplicableCourse(config.applicableCourse || '');
      setCategory(config.category || 'Academic');
      setSortOrder(config.sortOrder || 0);
    } else {
      setName('');
      setCode('');
      setDescription('');
      setSector('EDUCATION');
      setRequirementType('REQUIRED');
      setApplicableCourse('');
      setCategory('Academic');
      setSortOrder(0);
    }
  }, [config, isOpen]);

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
            code: code.trim() || undefined,
            description: description.trim() || undefined,
            sector,
            requirementType,
            applicableCourse: applicableCourse.trim() || undefined,
            category,
            sortOrder: Number(sortOrder) || 0,
          },
        });
        toast.success(`Document requirement "${name}" updated successfully`);
      } else {
        await createMutation.mutateAsync({
          name: name.trim(),
          code: code.trim() || undefined,
          description: description.trim() || undefined,
          sector,
          requirementType,
          applicableCourse: applicableCourse.trim() || undefined,
          category,
          sortOrder: Number(sortOrder) || 0,
        });
        toast.success(`New document requirement "${name}" created successfully`);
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
      title={config ? 'Edit Document Requirement' : 'Create Custom Document Requirement'}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Document Title <span className="text-rose-500">*</span>
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. NEET Scorecard, Plus Two Marksheet, Experience Letter"
            required
            className="text-sm"
          />
        </div>

        {/* Sector & Requirement Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              CRM Sector
            </label>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value as DocumentSector)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-2xs focus:border-rose-500 focus:outline-hidden"
            >
              <option value="EDUCATION">Education Consultancy</option>
              <option value="JOBS">Job Recruitment</option>
              <option value="BOTH">Both Sectors</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Requirement Rule
            </label>
            <select
              value={requirementType}
              onChange={(e) =>
                setRequirementType(e.target.value as DocumentRequirementType)
              }
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 shadow-2xs focus:border-rose-500 focus:outline-hidden"
            >
              <option value="REQUIRED">Mandatory (Required)</option>
              <option value="OPTIONAL">Optional</option>
            </select>
          </div>
        </div>

        {/* Category & Display Sort Order */}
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
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Sort Order (Display priority)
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

        {/* Applicable Course / Program Filter */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Target Course / Category Criteria
          </label>
          <Input
            value={applicableCourse}
            onChange={(e) => setApplicableCourse(e.target.value)}
            placeholder="Leave empty for all courses, or specify e.g. MBBS, Nursing, B.Tech"
            className="text-xs"
          />
          <span className="text-[10px] text-slate-400 mt-0.5 block">
            If left blank or set to ALL, this document will be required for all students/candidates in this sector.
          </span>
        </div>

        {/* Description / Instructions */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Instructions for Student / Staff
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder="e.g. Scanned copy in PDF or color JPEG format. Ensure all 4 corners and seals are clearly legible."
            className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-800 shadow-2xs focus:border-rose-500 focus:outline-hidden"
          />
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
            {config ? 'Save Changes' : 'Create Requirement'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
