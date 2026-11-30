'use client';

import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { normalizeBranchName, useBranchAccess } from '@/lib/constants/branches';
import { useUpdateCompany } from '../hooks/useCompanies';
import { Company, CompanyStatus } from '../types/company.types';

export interface EditCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  company: Company;
}

export function EditCompanyModal({ isOpen, onClose, company }: EditCompanyModalProps) {
  const toast = useToast();
  const { isSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();
  const updateMutation = useUpdateCompany();

  const [name, setName] = useState(company.name || '');
  const [industry, setIndustry] = useState(company.industry || '');
  const [companyType, setCompanyType] = useState(company.companyType || 'Private Limited');
  const [branch, setBranch] = useState(normalizeBranchName(company.branch) || defaultBranch);
  const [officialEmail, setOfficialEmail] = useState(company.officialEmail || '');
  const [contactNumber, setContactNumber] = useState(company.contactNumber || '');
  const [contactPerson, setContactPerson] = useState(company.contactPerson || '');
  const [website, setWebsite] = useState(company.website || '');
  const [address, setAddress] = useState(company.address || '');
  const [city, setCity] = useState(company.city || '');
  const [state, setState] = useState(company.state || '');
  const [country, setCountry] = useState(company.country || 'India');
  const [status, setStatus] = useState<CompanyStatus>(company.status || 'ACTIVE');
  const [description, setDescription] = useState(company.description || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Company name is required');
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: company.id,
        dto: {
          name: name.trim(),
          industry: industry.trim() || undefined,
          companyType: companyType.trim() || undefined,
          officialEmail: officialEmail.trim() || undefined,
          contactNumber: contactNumber.trim() || undefined,
          contactPerson: contactPerson.trim() || undefined,
          website: website.trim() || undefined,
          address: address.trim() || undefined,
          city: city.trim() || undefined,
          state: state.trim() || undefined,
          country: country.trim() || undefined,
          branch: branch || defaultBranch,
          status,
          description: description.trim() || undefined,
        },
      });

      toast.success('Company details updated successfully!');
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Company Details"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">
              Company Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Industry Sector</label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Branch *</label>
            <select
              value={branch}
              disabled={!isSuperAdmin && accessibleBranches.length <= 1}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 disabled:bg-slate-100"
            >
              {accessibleBranches.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as CompanyStatus)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="BLACKLISTED">Blacklisted</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Official Email</label>
            <input
              type="email"
              value={officialEmail}
              onChange={(e) => setOfficialEmail(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Contact Phone</label>
            <input
              type="tel"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Contact Person</label>
            <input
              type="text"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Website URL</label>
            <input
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Company Type</label>
            <select
              value={companyType}
              onChange={(e) => setCompanyType(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="Private Limited">Private Limited</option>
              <option value="Public Limited">Public Limited</option>
              <option value="LLP">LLP</option>
              <option value="Startup">Startup / Seed</option>
              <option value="MNC">Multinational Corporation (MNC)</option>
              <option value="Partnership">Partnership / Proprietorship</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Country</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">State</label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Description / Notes</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={updateMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={updateMutation.isPending}
            className="bg-rose-600 hover:bg-rose-700 text-white"
          >
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
