'use client';

import React, { useState } from 'react';
import { Calendar, DollarSign, Mail, Phone, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { useAddEmployee } from '../hooks/useCompanies';
import { useCandidates } from '@/features/candidates/hooks/useCandidates';

export interface OnboardEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyId: string;
  companyName: string;
}

export function OnboardEmployeeModal({
  isOpen,
  onClose,
  companyId,
  companyName,
}: OnboardEmployeeModalProps) {
  const toast = useToast();
  const addEmployeeMutation = useAddEmployee();

  // Load candidates if onboarding from candidates
  const { data: candidatesData } = useCandidates({ limit: 100 });
  const candidates = candidatesData?.data || [];

  const [selectedCandidateId, setSelectedCandidateId] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState('');
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().split('T')[0]);
  const [salary, setSalary] = useState('');
  const [notes, setNotes] = useState('');
  const [isPlacedViaCrm, setIsPlacedViaCrm] = useState(true);

  const handleCandidateChange = (candId: string) => {
    setSelectedCandidateId(candId);
    if (!candId) return;

    const cand = candidates.find((c) => c.id === candId);
    if (cand) {
      setName(cand.name);
      setPhone(cand.phone);
      setEmail(cand.email || '');
      setDesignation(cand.jobPreference || '');
      setIsPlacedViaCrm(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !designation.trim()) {
      toast.error('Name, phone and designation are required');
      return;
    }

    try {
      await addEmployeeMutation.mutateAsync({
        companyId,
        dto: {
          candidateId: selectedCandidateId || undefined,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          designation: designation.trim(),
          department: department.trim() || undefined,
          joiningDate: joiningDate || undefined,
          salary: salary ? parseFloat(salary) : undefined,
          notes: notes.trim() || undefined,
          isPlacedViaCrm,
        },
      });

      toast.success(`Employee "${name}" onboarded at ${companyName}!`);
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Onboard Company Employee"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="p-2.5 bg-rose-50/60 rounded-lg border border-rose-100 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-rose-500 font-semibold uppercase tracking-wider block">
              Company
            </span>
            <p className="font-semibold text-rose-950">{companyName}</p>
          </div>
          <span className="text-[11px] font-medium text-slate-500">Employee Onboarding</span>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Link Candidate from Recruitment Pipeline (Optional)
          </label>
          <select
            value={selectedCandidateId}
            onChange={(e) => handleCandidateChange(e.target.value)}
            className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
          >
            <option value="">-- Manual Entry / Non-Pipeline Employee --</option>
            {candidates.map((cand) => (
              <option key={cand.id} value={cand.id}>
                {cand.name} - {cand.jobPreference || 'Candidate'} ({cand.phone})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Employee Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Contact Phone <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Phone className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Work Email</label>
            <div className="relative">
              <Mail className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Designation <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Associate Software Engineer"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Department</label>
            <input
              type="text"
              placeholder="e.g. Technology, Operations"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Joining Date</label>
            <div className="relative">
              <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="date"
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Annual CTC / Salary (₹)</label>
            <div className="relative">
              <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="number"
                placeholder="e.g. 600000"
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
              />
            </div>
          </div>

          <div className="flex items-center pt-5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPlacedViaCrm}
                onChange={(e) => setIsPlacedViaCrm(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
              />
              <span className="font-semibold text-slate-700">Placed via AMIGOS CRM</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">Notes / Terms</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Contract terms, probation period, or remarks..."
            className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={addEmployeeMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={addEmployeeMutation.isPending}
            className="bg-rose-600 hover:bg-rose-700 text-white"
          >
            {addEmployeeMutation.isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                Onboarding...
              </>
            ) : (
              'Onboard Employee'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
