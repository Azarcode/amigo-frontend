'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertTriangle,
  Briefcase,
  ExternalLink,
  GraduationCap,
  PhoneCall,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Alert } from '@/components/common/Alert';
import { Button } from '@/components/common/Button';
import { DatePicker } from '@/components/common/DatePicker';
import { Input } from '@/components/common/Input';
import { AdminAssignmentManager } from '@/components/common/AdminAssignmentManager';
import { SearchableSelect } from '@/components/common/SearchableSelect';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { useUsers } from '@/features/users/hooks/useUsers';
import { useAgents, useAcademicYears } from '@/features/education/hooks/useEducation';
import { useCreateLead, useUpdateLead } from '../hooks/useLeads';
import { CreateLeadFormData, createLeadSchema } from '../schemas/lead.schema';
import { Lead, LeadSource, StudyMode } from '../types/lead.types';
import { educationApi } from '@/features/education/api/education.api';
import { normalizeAcademicYear } from '@/lib/constants/academic-years';
import { useBranchAccess } from '@/lib/constants/branches';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDateForInput } from '@/lib/utils';
import { cn } from '@/lib/utils';

export interface LeadFormProps {
  initialData?: Lead;
  isEditing?: boolean;
}

export function LeadForm({ initialData, isEditing = false }: LeadFormProps) {
  const router = useRouter();
  const toast = useToast();
  const { user: currentUser, isPrivileged } = useAuth();
  const { isSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<any[] | null>(null);

  const checkDuplicates = async () => {
    if (isEditing) return;
    const phone = watch('phoneNumber');
    const email = watch('email');
    if (!phone || phone.trim().length < 8) {
      setDuplicateWarning(null);
      return;
    }

    try {
      const matches = await educationApi.checkDuplicateEnquiry(phone.trim(), email?.trim());
      if (matches && matches.length > 0) {
        setDuplicateWarning(matches);
      } else {
        setDuplicateWarning(null);
      }
    } catch {
      // Non-blocking duplicate check
    }
  };

  const { data: usersData, isLoading: isLoadingUsers } = useUsers({ limit: 100 });
  const { data: agentsList, isLoading: isLoadingAgents } = useAgents({ status: 'ACTIVE' });
  const { academicYears } = useAcademicYears([initialData?.academicYear]);
  const createLeadMutation = useCreateLead();
  const updateLeadMutation = useUpdateLead();

  const agentOptions = useMemo(() => {
    const base = (agentsList || []).map((ag: any) => ({
      label: ag.name,
      value: ag.id,
      subLabel: [ag.phone, ag.city].filter(Boolean).join(' • ') || undefined,
      badge: ag.branch || undefined,
    }));

    if (
      isEditing &&
      initialData?.referredByAgent?.id &&
      !base.some((opt) => opt.value === initialData.referredByAgent!.id)
    ) {
      base.unshift({
        label: initialData.referredByAgent.name,
        value: initialData.referredByAgent.id,
        subLabel: undefined,
        badge: initialData.referredByAgent.branch || undefined,
      });
    }

    return base;
  }, [agentsList, isEditing, initialData]);

  const staffOptions =
    usersData?.data
      .filter((u) => u.status === 'ACTIVE')
      .map((u) => ({
        label: u.name,
        value: u.id,
        subLabel: u.email,
        badge: u.role,
      })) || [];

  const initialAdminIds = initialData?.assignedAdmins?.map((a) => a.id) || [];

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateLeadFormData>({
    resolver: zodResolver(createLeadSchema),
    defaultValues: {
      studentName: initialData?.studentName || '',
      phoneNumber: initialData?.phoneNumber || '',
      email: initialData?.email || '',
      sector: initialData?.sector || 'EDUCATION',
      leadStatus: initialData?.leadStatus || 'NEW',
      studentPlace: initialData?.studentPlace || '',
      address: initialData?.address || '',

      // Education fields
      courseDemanded: initialData?.courseDemanded || '',
      educationalQualification: initialData?.educationalQualification || '',
      studyMode: initialData?.studyMode || undefined,
      areaPreferred: initialData?.areaPreferred || '',
      academicYear: normalizeAcademicYear(initialData?.academicYear) || '',

      // Job fields
      currentLocation: initialData?.currentLocation || '',
      jobPreference: initialData?.jobPreference || '',
      preferredIndustry: initialData?.preferredIndustry || '',
      workExperience: initialData?.workExperience || '',
      currentEmploymentStatus: initialData?.currentEmploymentStatus || '',
      expectedSalary: initialData?.expectedSalary || '',
      expectedJobLocation: initialData?.expectedJobLocation || '',
      skills: initialData?.skills || '',
      resumeUrl: initialData?.resumeUrl || '',

      feedback: initialData?.feedback || '',
      calledById: isEditing ? (initialData?.calledById || '') : '',
      referredByAgentId:
        initialData?.referredByAgentId || initialData?.referredByAgent?.id || '',
      referredByAgentName:
        initialData?.referredByAgent?.name || initialData?.referredByAgentName || '',
      branch: initialData?.branch || defaultBranch,
      adminIds: isEditing ? initialAdminIds : [],
      remarks: initialData?.remarks || '',
      source: initialData?.source || '',
      previousFollowUp: formatDateForInput(initialData?.previousFollowUp),
      nextFollowUp: formatDateForInput(initialData?.nextFollowUp),
    },
  });

  const selectedSector = watch('sector');

  const onSubmit = async (data: CreateLeadFormData) => {
    setErrorMsg(null);
    try {
      const selectedAgentId = data.referredByAgentId?.trim() || '';
      const basePayload = {
        ...data,
        studyMode: (data.studyMode as StudyMode) || undefined,
        academicYear: isEditing
          ? data.academicYear?.trim() || ''
          : data.academicYear?.trim() || undefined,
        email: data.email?.trim() || undefined,
        source: data.source ? (data.source as LeadSource) : undefined,
        branch: data.branch || defaultBranch,
        referredByAgentId: isEditing
          ? selectedAgentId || initialData?.referredByAgentId
            ? selectedAgentId
            : undefined
          : selectedAgentId || undefined,
        referredByAgentName: undefined,
        previousFollowUp: data.previousFollowUp
          ? new Date(data.previousFollowUp).toISOString()
          : undefined,
        nextFollowUp: data.nextFollowUp
          ? new Date(data.nextFollowUp).toISOString()
          : undefined,
      };

      if (isEditing && initialData) {
        await updateLeadMutation.mutateAsync({
          id: initialData.id,
          dto: {
            ...basePayload,
            calledById: isPrivileged ? (data.calledById || '') : undefined,
            adminIds: isPrivileged ? data.adminIds : undefined,
          },
        });
        toast.success(`Enquiry for "${data.studentName}" updated successfully`);
        router.push(`/leads/${initialData.id}`);
      } else {
        const createPayload = { ...basePayload };
        delete createPayload.calledById;
        delete createPayload.adminIds;
        const created = await createLeadMutation.mutateAsync(createPayload);
        toast.success(`Enquiry for "${created.studentName || data.studentName}" created successfully`);
        router.push('/leads');
      }
    } catch (err) {
      const msg = getErrorMessage(err);
      setErrorMsg(msg);
      toast.error(msg);
    }
  };

  const isSubmitting = createLeadMutation.isPending || updateLeadMutation.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {errorMsg && (
        <Alert variant="error" title="Validation / Request Error">
          {errorMsg}
        </Alert>
      )}

      {/* Sector Switcher Header */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block">
          Select CRM Sector
        </label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setValue('sector', 'EDUCATION')}
            className={cn(
              'flex-1 flex items-center justify-center gap-2.5 p-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer',
              selectedSector === 'EDUCATION'
                ? 'bg-rose-50 border-rose-500 text-rose-800 ring-2 ring-rose-500/20 shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100',
            )}
          >
            <GraduationCap className={cn('h-5 w-5', selectedSector === 'EDUCATION' ? 'text-rose-600' : 'text-slate-400')} />
            <span>Education Admissions</span>
          </button>

          <button
            type="button"
            onClick={() => setValue('sector', 'JOBS')}
            className={cn(
              'flex-1 flex items-center justify-center gap-2.5 p-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer',
              selectedSector === 'JOBS'
                ? 'bg-rose-50 border-rose-500 text-rose-800 ring-2 ring-rose-500/20 shadow-xs'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100',
            )}
          >
            <Briefcase className={cn('h-5 w-5', selectedSector === 'JOBS' ? 'text-rose-600' : 'text-slate-400')} />
            <span>Job Recruitment</span>
          </button>
        </div>
      </div>

      {/* Section 1: Candidate Basic Information */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-card space-y-3.5">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
          <User className="h-4 w-4 text-rose-600" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
            1. Candidate & Contact Profile
          </h4>
        </div>

        {duplicateWarning && duplicateWarning.length > 0 && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-amber-800">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              <span>Possible Duplicate Enquiry Detected ({duplicateWarning.length} existing record{duplicateWarning.length > 1 ? 's' : ''})</span>
            </div>
            <p className="text-[11px] text-amber-700">
              A record with this phone number or email is already registered in the CRM:
            </p>
            <div className="space-y-1 pt-1">
              {duplicateWarning.map((dup: any) => (
                <div key={dup.id} className="flex items-center justify-between bg-white/90 p-2 rounded-lg border border-amber-200/80">
                  <div>
                    <span className="font-semibold text-slate-900">{dup.studentName}</span>
                    <span className="text-slate-500 ml-2">
                      ({dup.courseDemanded || dup.sector} • Status: {dup.leadStatus})
                    </span>
                  </div>
                  <a
                    href={`/leads/${dup.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                  >
                    Open Lead <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Input
            label="Full Name *"
            placeholder="Candidate full name"
            error={errors.studentName?.message}
            {...register('studentName')}
          />

          <Input
            label="Primary Phone Number *"
            placeholder="e.g. +91 9876543210"
            error={errors.phoneNumber?.message}
            {...register('phoneNumber', { onBlur: checkDuplicates })}
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="e.g. candidate@example.com"
            error={errors.email?.message}
            {...register('email', { onBlur: checkDuplicates })}
          />

          <Input
            label="Current Location / City"
            placeholder="e.g. Kochi, Bangalore"
            error={errors.studentPlace?.message}
            {...register('studentPlace')}
          />

          {selectedSector === 'EDUCATION' ? (
            <Input
              label="Preferred College / Campus"
              placeholder="e.g. Bangalore, Calicut"
              error={errors.areaPreferred?.message}
              {...register('areaPreferred')}
            />
          ) : (
            <Input
              label="Expected Job Location"
              placeholder="e.g. Remote, Bangalore, Kochi"
              error={errors.expectedJobLocation?.message}
              {...register('expectedJobLocation')}
            />
          )}

          <div className="sm:col-span-2 lg:col-span-3">
            <Textarea
              label="Residential Address"
              placeholder="House name, street, locality, postal code..."
              rows={2}
              error={errors.address?.message}
              {...register('address')}
            />
          </div>
        </div>
      </div>

      {/* Section 2: Sector-Specific Fields */}
      {selectedSector === 'EDUCATION' ? (
        /* Education Sector Fields */
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-card space-y-3.5">
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
            <GraduationCap className="h-4 w-4 text-rose-600" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
              2. Academic Course & Education Details
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <Input
              label="Course Demanded"
              placeholder="e.g. B.Com, BCA, MBA"
              error={errors.courseDemanded?.message}
              {...register('courseDemanded')}
            />

            <Input
              label="Highest Qualification"
              placeholder="e.g. Plus Two, Graduate"
              error={errors.educationalQualification?.message}
              {...register('educationalQualification')}
            />

            <Select
              label="Study Mode"
              error={errors.studyMode?.message}
              options={[
                { label: 'Select Mode...', value: '' },
                { label: 'Regular', value: 'REGULAR' },
                { label: 'Online', value: 'ONLINE' },
                { label: 'Distance', value: 'DISTANCE' },
                { label: 'NIOS', value: 'NIOS' },
                { label: 'BOSSE', value: 'BOSSE' },
                { label: 'Irregular', value: 'IRREGULAR' },
                { label: 'Lateral Entry', value: 'LATERAL_ENTRY' },
              ]}
              {...register('studyMode')}
            />

            <Select
              label="Academic Year"
              error={errors.academicYear?.message}
              options={[
                { label: 'Select Academic Year...', value: '' },
                ...academicYears.map((year) => ({ label: year, value: year })),
              ]}
              {...register('academicYear')}
            />
          </div>
        </div>
      ) : (
        /* Job Sector Fields */
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-card space-y-3.5">
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
            <Briefcase className="h-4 w-4 text-rose-600" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
              2. Job Preferences & Professional Qualifications
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <Input
              label="Job Preference / Role *"
              placeholder="e.g. Frontend Developer, Accountant"
              error={errors.jobPreference?.message}
              {...register('jobPreference')}
            />

            <Input
              label="Preferred Industry"
              placeholder="e.g. IT, Healthcare, Finance"
              error={errors.preferredIndustry?.message}
              {...register('preferredIndustry')}
            />

            <Input
              label="Work Experience"
              placeholder="e.g. Fresher, 2 Years, 5+ Years"
              error={errors.workExperience?.message}
              {...register('workExperience')}
            />

            <Select
              label="Employment Status"
              error={errors.currentEmploymentStatus?.message}
              options={[
                { label: 'Select status...', value: '' },
                { label: 'Employed', value: 'Employed' },
                { label: 'Unemployed / Looking', value: 'Unemployed' },
                { label: 'Serving Notice Period', value: 'Notice Period' },
                { label: 'Student / Fresher', value: 'Fresher' },
              ]}
              {...register('currentEmploymentStatus')}
            />

            <Input
              label="Expected Salary (CTC / Month)"
              placeholder="e.g. ₹35,000 / month, ₹6 LPA"
              error={errors.expectedSalary?.message}
              {...register('expectedSalary')}
            />

            <Input
              label="Educational Qualification"
              placeholder="e.g. B.Tech CS, B.Com, Diploma"
              error={errors.educationalQualification?.message}
              {...register('educationalQualification')}
            />

            <div className="sm:col-span-2">
              <Input
                label="Key Skills"
                placeholder="e.g. React, Node.js, Python, Tally, Communication"
                error={errors.skills?.message}
                {...register('skills')}
              />
            </div>

            <div>
              <Input
                label="Resume / CV URL"
                placeholder="https://drive.google.com/..."
                error={errors.resumeUrl?.message}
                {...register('resumeUrl')}
              />
            </div>
          </div>
        </div>
      )}

      {/* Section 3: Staff & Admin Assignment (Edit mode only; assign later from Lead Management) */}
      {isEditing ? (
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-card space-y-5">
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
            <ShieldCheck className="h-4 w-4 text-rose-600" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
              3. Lead Assignment & Administrative Collaborators
            </h4>
          </div>

          <div className="max-w-md">
            {isPrivileged ? (
              <Controller
                control={control}
                name="calledById"
                render={({ field }) => (
                  <SearchableSelect
                    label="Primary Assigned Staff Member / Counselor"
                    options={staffOptions}
                    value={field.value}
                    onChange={field.onChange}
                    allowUnassigned
                    unassignedLabel="Unassigned"
                    isLoading={isLoadingUsers}
                    placeholder="Search staff by name or role..."
                    error={errors.calledById?.message}
                  />
                )}
              />
            ) : (
              <Input
                label="Assigned Staff Member"
                disabled
                value={
                  initialData?.calledBy
                    ? `${initialData.calledBy.name} (${initialData.calledBy.role})`
                    : 'Unassigned (managed in Lead Management)'
                }
              />
            )}
          </div>

          <div className="pt-2 border-t border-slate-100">
            {isPrivileged ? (
              <Controller
                control={control}
                name="adminIds"
                render={({ field }) => (
                  <AdminAssignmentManager
                    assignedAdminIds={field.value || []}
                    onChange={field.onChange}
                    users={usersData?.data || []}
                    isLoading={isLoadingUsers}
                    label="Assigned CRM Administrators & Supervisors"
                    helperText="Assign administrators to oversee this lead."
                  />
                )}
              />
            ) : (
              <Input
                label="Supervising Admins"
                disabled
                value={
                  initialData?.assignedAdmins?.map((a) => a.name).join(', ') ||
                  'Assigned by Admin/Manager'
                }
              />
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <User className="h-3.5 w-3.5 text-rose-600 shrink-0" />
            <span>
              Created by{' '}
              <strong className="font-semibold text-slate-900">
                {currentUser?.name || 'Current User'}
              </strong>{' '}
              ({currentUser?.role?.replace('_', ' ') || 'Staff'})
            </span>
          </div>
          <span className="text-[11px] text-slate-500 hidden sm:inline">
            Staff &amp; collaborators can be assigned afterwards in Lead Management.
          </span>
        </div>
      )}

      {/* Section 4: Workflow Status & Follow-ups */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-card space-y-3.5">
        <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
          <PhoneCall className="h-4 w-4 text-rose-600" />
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
            4. Status, Source & Follow-Up Schedule
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Select
            label="Initial Status"
            error={errors.leadStatus?.message}
            options={[
              { label: 'New', value: 'NEW' },
              { label: 'Hot', value: 'HOT' },
              { label: 'Warm', value: 'WARM' },
              { label: 'Cold', value: 'COLD' },
              { label: 'Contacted', value: 'CONTACTED' },
              { label: 'Follow Up', value: 'FOLLOW_UP' },
            ]}
            {...register('leadStatus')}
          />

          <Select
            label="Branch *"
            disabled={!isSuperAdmin && accessibleBranches.length <= 1}
            error={errors.branch?.message}
            options={accessibleBranches.map((b) => ({ label: b, value: b }))}
            {...register('branch')}
          />

          <Select
            label="Lead Source (Optional)"
            error={errors.source?.message}
            options={[
              { label: 'Select Lead Source (Optional)', value: '' },
              { label: 'Facebook', value: 'FACEBOOK' },
              { label: 'Instagram', value: 'INSTAGRAM' },
              { label: 'Website Inquiry', value: 'WEBSITE' },
              { label: 'Referral', value: 'REFERRAL' },
              { label: 'Other', value: 'OTHER' },
            ]}
            {...register('source')}
          />

          <Controller
            control={control}
            name="referredByAgentId"
            render={({ field }) => (
              <SearchableSelect
                label="Agent (Optional)"
                options={agentOptions}
                value={field.value || ''}
                onChange={field.onChange}
                allowUnassigned
                unassignedLabel="No Agent"
                isLoading={isLoadingAgents}
                placeholder="Select an agent..."
                searchPlaceholder="Search agent by name, phone, or location..."
                error={errors.referredByAgentId?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="previousFollowUp"
            render={({ field }) => (
              <DatePicker
                label="Previous Contact Date"
                value={field.value}
                onChange={field.onChange}
                error={errors.previousFollowUp?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="nextFollowUp"
            render={({ field }) => (
              <DatePicker
                label="Next Scheduled Follow-Up"
                value={field.value}
                onChange={field.onChange}
                error={errors.nextFollowUp?.message}
              />
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          <Textarea
            label="Internal Notes / Remarks"
            placeholder="Counselor notes regarding candidate background, availability..."
            rows={2}
            error={errors.remarks?.message}
            {...register('remarks')}
          />

          <Textarea
            label="Candidate Feedback / Outcome"
            placeholder="Feedback shared during call or WhatsApp follow-up..."
            rows={2}
            error={errors.feedback?.message}
            {...register('feedback')}
          />
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center justify-end gap-3 pt-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isSubmitting}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          variant="accent"
          isLoading={isSubmitting}
          className="min-w-[140px]"
        >
          {isEditing ? 'Save Lead Changes' : 'Create Lead'}
        </Button>
      </div>
    </form>
  );
}
