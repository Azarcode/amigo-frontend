'use client';

import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { getErrorMessage } from '@/lib/api/errors';
import { JobCandidate } from '../types/candidate.types';
import { useUpdateCandidate } from '../hooks/useCandidates';
import { Loader2 } from 'lucide-react';

export interface EditCandidateModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: JobCandidate;
}

export function EditCandidateModal({
  isOpen,
  onClose,
  candidate,
}: EditCandidateModalProps) {
  const toast = useToast();
  const updateCandidateMutation = useUpdateCandidate();

  const [name, setName] = useState(candidate.name || '');
  const [phone, setPhone] = useState(candidate.phone || '');
  const [alternatePhone, setAlternatePhone] = useState(candidate.alternatePhone || '');
  const [email, setEmail] = useState(candidate.email || '');
  const [dob, setDob] = useState(candidate.dob ? candidate.dob.split('T')[0] : '');
  const [gender, setGender] = useState(candidate.gender || '');
  const [currentLocation, setCurrentLocation] = useState(candidate.currentLocation || '');
  const [address, setAddress] = useState(candidate.address || '');
  const [educationalQualification, setEducationalQualification] = useState(
    candidate.educationalQualification || '',
  );
  const [jobPreference, setJobPreference] = useState(candidate.jobPreference || '');
  const [preferredIndustry, setPreferredIndustry] = useState(candidate.preferredIndustry || '');
  const [workExperience, setWorkExperience] = useState(candidate.workExperience || '');
  const [currentEmploymentStatus, setCurrentEmploymentStatus] = useState(
    candidate.currentEmploymentStatus || '',
  );
  const [expectedSalary, setExpectedSalary] = useState(candidate.expectedSalary || '');
  const [currentSalary, setCurrentSalary] = useState(candidate.currentSalary || '');
  const [expectedJobLocation, setExpectedJobLocation] = useState(
    candidate.expectedJobLocation || '',
  );
  const [skills, setSkills] = useState(candidate.skills || '');
  const [remarks, setRemarks] = useState(candidate.remarks || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      toast.error('Name and phone are required');
      return;
    }

    try {
      await updateCandidateMutation.mutateAsync({
        id: candidate.id,
        dto: {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          dob: dob || undefined,
          gender: gender || undefined,
          currentLocation: currentLocation.trim() || undefined,
          address: address.trim() || undefined,
          educationalQualification: educationalQualification.trim() || undefined,
          jobPreference: jobPreference.trim() || undefined,
          preferredIndustry: preferredIndustry.trim() || undefined,
          workExperience: workExperience.trim() || undefined,
          currentEmploymentStatus: currentEmploymentStatus.trim() || undefined,
          expectedSalary: expectedSalary.trim() || undefined,
          currentSalary: currentSalary.trim() || undefined,
          expectedJobLocation: expectedJobLocation.trim() || undefined,
          skills: skills.trim() || undefined,
          remarks: remarks.trim() || undefined,
        },
      });

      toast.success('Candidate details updated successfully!');
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Candidate Details"
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Candidate Name <span className="text-rose-500">*</span>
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
            <label className="block font-semibold text-slate-700 mb-1">
              Mobile Phone <span className="text-rose-500">*</span>
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Alternate Phone
            </label>
            <input
              type="tel"
              value={alternatePhone}
              onChange={(e) => setAlternatePhone(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Date of Birth</label>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Current Location</label>
            <input
              type="text"
              value={currentLocation}
              onChange={(e) => setCurrentLocation(e.target.value)}
              placeholder="e.g. Bangalore, Mumbai"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Residential address"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Educational Qualification
            </label>
            <input
              type="text"
              value={educationalQualification}
              onChange={(e) => setEducationalQualification(e.target.value)}
              placeholder="e.g. B.Tech CS, MBA, B.Com"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Job Preference</label>
            <input
              type="text"
              value={jobPreference}
              onChange={(e) => setJobPreference(e.target.value)}
              placeholder="e.g. Full-Stack Developer, Accountant"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Preferred Industry</label>
            <input
              type="text"
              value={preferredIndustry}
              onChange={(e) => setPreferredIndustry(e.target.value)}
              placeholder="e.g. IT, Healthcare, Banking"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Work Experience</label>
            <input
              type="text"
              value={workExperience}
              onChange={(e) => setWorkExperience(e.target.value)}
              placeholder="e.g. 2 Years, Fresher"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Employment Status</label>
            <select
              value={currentEmploymentStatus}
              onChange={(e) => setCurrentEmploymentStatus(e.target.value)}
              className="w-full h-9 rounded-lg border border-slate-200 px-3 bg-white focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            >
              <option value="">Select Status</option>
              <option value="Employed">Employed</option>
              <option value="Unemployed">Unemployed</option>
              <option value="Notice Period">Serving Notice Period</option>
              <option value="Fresher">Fresher / Student</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Expected Job Location</label>
            <input
              type="text"
              value={expectedJobLocation}
              onChange={(e) => setExpectedJobLocation(e.target.value)}
              placeholder="e.g. Bangalore / Remote"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Current CTC / Salary</label>
            <input
              type="text"
              value={currentSalary}
              onChange={(e) => setCurrentSalary(e.target.value)}
              placeholder="e.g. 4.5 LPA"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Expected CTC / Salary</label>
            <input
              type="text"
              value={expectedSalary}
              onChange={(e) => setExpectedSalary(e.target.value)}
              placeholder="e.g. 7 LPA"
              className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">Skills & Technologies</label>
          <input
            type="text"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="e.g. React, Node.js, SQL, TypeScript"
            className="w-full h-9 rounded-lg border border-slate-200 px-3 focus:outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">Remarks / Internal Notes</label>
          <textarea
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
            rows={2}
            placeholder="Add any internal assessment or counselor notes..."
            className="w-full rounded-lg border border-slate-200 p-2.5 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={updateCandidateMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={updateCandidateMutation.isPending}
            className="bg-rose-600 hover:bg-rose-700 text-white"
          >
            {updateCandidateMutation.isPending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
