'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Building2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useConvertToCompany } from '../hooks/useLeads';
import { Lead } from '../types/lead.types';
import { getErrorMessage } from '@/lib/api/errors';

export interface ConvertToCompanyModalProps {
  lead: Lead;
  isOpen: boolean;
  onClose: () => void;
}

export function ConvertToCompanyModal({
  lead,
  isOpen,
  onClose,
}: ConvertToCompanyModalProps) {
  const router = useRouter();
  const toast = useToast();
  const convertMutation = useConvertToCompany();

  const [companyName, setCompanyName] = useState(
    lead.company?.name || lead.studentPlace || lead.jobPreference || lead.studentName || '',
  );
  const [industry, setIndustry] = useState(lead.preferredIndustry || '');
  const [officialEmail, setOfficialEmail] = useState(lead.email || '');
  const [contactNumber, setContactNumber] = useState(lead.phoneNumber || '');
  const [contactPerson, setContactPerson] = useState(lead.studentName || '');
  const [city, setCity] = useState(lead.studentPlace || lead.currentLocation || '');
  const [address, setAddress] = useState(lead.address || '');

  const [createdCompany, setCreatedCompany] = useState<{ id: string; name: string } | null>(
    lead.company || null,
  );

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) {
      toast.error('Company name is required');
      return;
    }

    try {
      const res = await convertMutation.mutateAsync({
        id: lead.id,
        dto: {
          name: companyName.trim(),
          industry: industry.trim() || undefined,
          officialEmail: officialEmail.trim() || undefined,
          contactNumber: contactNumber.trim() || undefined,
          contactPerson: contactPerson.trim() || undefined,
          city: city.trim() || undefined,
          address: address.trim() || undefined,
        },
      });

      setCreatedCompany(res.company);
      toast.success(`Successfully converted Lead to Company "${res.company.name}"!`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleOpenCompany = () => {
    onClose();
    if (createdCompany) {
      router.push(`/companies/${createdCompany.id}`);
    } else {
      router.push('/companies');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={createdCompany ? 'Converted to Company' : 'Convert Lead to Company'}
      maxWidth="md"
    >
      {createdCompany ? (
        <div className="flex flex-col items-center text-center py-4 space-y-4">
          <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="h-7 w-7" />
          </div>

          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Building2 className="h-3.5 w-3.5" />
              Company Record Active
            </span>
            <h3 className="text-xl font-bold text-slate-900">{createdCompany.name}</h3>
            <p className="text-xs text-slate-500">
              Enquiry for {lead.studentName} is now linked to this company profile.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2.5 w-full pt-3 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              size="sm"
              variant="accent"
              onClick={handleOpenCompany}
            >
              <span>View Company Profile</span>
              <ArrowRight className="h-3.5 w-3.5 ml-1" />
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleConvert} className="space-y-4 pt-1">
          <p className="text-xs text-slate-500">
            Convert this lead into an active company profile. If a matching company exists by name or email, it will be automatically linked without creating a duplicate.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <Input
                label="Company Name *"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Acme Technologies Pvt Ltd"
                required
              />
            </div>

            <Input
              label="Industry / Domain"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="e.g. IT & Software, Healthcare"
            />

            <Input
              label="Contact Person"
              value={contactPerson}
              onChange={(e) => setContactPerson(e.target.value)}
              placeholder="e.g. John Doe (HR / Manager)"
            />

            <Input
              label="Official Email"
              type="email"
              value={officialEmail}
              onChange={(e) => setOfficialEmail(e.target.value)}
              placeholder="e.g. careers@acme.com"
            />

            <Input
              label="Contact Phone"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="e.g. +91 9876543210"
            />

            <Input
              label="City / Headquarters"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Kochi, Bangalore"
            />

            <Input
              label="Office Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Infopark, Phase 2"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={convertMutation.isPending}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="accent"
              size="sm"
              isLoading={convertMutation.isPending}
            >
              <Building2 className="h-4 w-4 mr-1.5" />
              Convert & Link Company
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
