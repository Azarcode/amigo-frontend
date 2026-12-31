'use client';

import React, { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { educationApi } from '@/features/education/api/education.api';
import { getErrorMessage } from '@/lib/api/errors';

export interface CollegeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCollege?: any | null;
  onSaved?: (savedCollege: any) => void;
}

export function CollegeFormModal({
  isOpen,
  onClose,
  editingCollege,
  onSaved,
}: CollegeFormModalProps) {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [collegeName, setCollegeName] = useState('');
  const [collegeCity, setCollegeCity] = useState('');
  const [collegeState, setCollegeState] = useState('');
  const [collegeCountry, setCollegeCountry] = useState('India');
  const [collegeAddress, setCollegeAddress] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [collegeEmail, setCollegeEmail] = useState('');
  const [collegeWebsite, setCollegeWebsite] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingCollege) {
      setCollegeName(editingCollege.name || '');
      setCollegeCity(editingCollege.city || '');
      setCollegeState(editingCollege.state || '');
      setCollegeCountry(editingCollege.country || 'India');
      setCollegeAddress(editingCollege.address || '');
      setContactPerson(editingCollege.contactPerson || '');
      setContactNumber(editingCollege.contactNumber || '');
      setCollegeEmail(editingCollege.email || '');
      setCollegeWebsite(editingCollege.website || '');
    } else {
      setCollegeName('');
      setCollegeCity('');
      setCollegeState('');
      setCollegeCountry('India');
      setCollegeAddress('');
      setContactPerson('');
      setContactNumber('');
      setCollegeEmail('');
      setCollegeWebsite('');
    }
  }, [isOpen, editingCollege]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!collegeName.trim()) {
      toast.error('College name is required');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: collegeName.trim(),
        city: collegeCity.trim() || undefined,
        state: collegeState.trim() || undefined,
        country: collegeCountry.trim() || undefined,
        address: collegeAddress.trim() || undefined,
        contactPerson: contactPerson.trim() || undefined,
        contactNumber: contactNumber.trim() || undefined,
        email: collegeEmail.trim() || undefined,
        website: collegeWebsite.trim() || undefined,
      };

      let saved: any;
      if (editingCollege) {
        saved = await educationApi.updateCollege(editingCollege.id, payload);
        toast.success('College updated');
      } else {
        saved = await educationApi.createCollege(payload);
        toast.success('College added');
      }

      onClose();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['education', 'colleges'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'courses'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'fee-structures'] }),
        queryClient.invalidateQueries({ queryKey: ['education', 'agent-collections'] }),
        queryClient.invalidateQueries({ queryKey: ['students'] }),
      ]);
      onSaved?.(saved);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingCollege ? `Edit College — ${editingCollege.name}` : 'Add College'}
      maxWidth="md"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              College Name *
            </label>
            <input
              type="text"
              required
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              placeholder="e.g. Yenepoya University, Christ University"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">City</label>
            <input
              type="text"
              value={collegeCity}
              onChange={(e) => setCollegeCity(e.target.value)}
              placeholder="e.g. Bangalore, Mangalore"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">State</label>
            <input
              type="text"
              value={collegeState}
              onChange={(e) => setCollegeState(e.target.value)}
              placeholder="e.g. Karnataka, Kerala"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Address / Campus Location
            </label>
            <input
              type="text"
              value={collegeAddress}
              onChange={(e) => setCollegeAddress(e.target.value)}
              placeholder="Street, area, or campus location"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Contact Person
            </label>
            <input
              type="text"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              placeholder="Admissions coordinator"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Contact Number
            </label>
            <input
              type="text"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="Phone number"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Email</label>
            <input
              type="email"
              value={collegeEmail}
              onChange={(e) => setCollegeEmail(e.target.value)}
              placeholder="admissions@college.edu"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">Website</label>
            <input
              type="text"
              value={collegeWebsite}
              onChange={(e) => setCollegeWebsite(e.target.value)}
              placeholder="https://college.edu"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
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
            {editingCollege ? 'Save Changes' : 'Save College'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
