'use client';

import React, { useEffect, useMemo, useState } from 'react';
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
import { useAcademicYears, useCourses } from '@/features/education/hooks/useEducation';
import { useCreateLead, useUpdateLead } from '../hooks/useLeads';
import { CreateLeadFormData, createLeadSchema } from '../schemas/lead.schema';
import { leadsApi } from '../api/leads.api';
import {
  Gender,
  Lead,
  LeadDocumentInput,
  LeadSource,
  LeadStatus,
  ReferralType,
  Sector,
  StudyMode,
} from '../types/lead.types';
import { LeadDocumentsSection } from './LeadDocumentsSection';
import { LeadQualificationFields } from './LeadQualificationFields';
import { LeadReferralSection } from './LeadReferralSection';
import {
  LEAD_ALL_STATUS_OPTIONS,
  LEAD_APPLICATION_STATUS_OPTIONS,
  LEAD_CALL_OUTCOME_OPTIONS,
  LEAD_EXCEL_BRANCH_OPTIONS,
  LEAD_FEE_DISCUSSION_OPTIONS,
  LEAD_FOLLOW_UP_PRIORITY_OPTIONS,
  LEAD_GENDER_OPTIONS,
  LEAD_SOURCE_OPTIONS,
} from '../utils/leadExcel';
import { normalizeAcademicYear } from '@/lib/constants/academic-years';
import { useBranchAccess } from '@/lib/constants/branches';
import { getErrorMessage } from '@/lib/api/errors';
import { formatDateForInput, formatDateTimeForInput } from '@/lib/utils';
import { cn } from '@/lib/utils';

export interface LeadFormProps {
  initialData?: Lead;
  isEditing?: boolean;
  initialSector?: Sector;
}

export function LeadForm({ initialData, isEditing = false, initialSector }: LeadFormProps) {
  const router = useRouter();
  const toast = useToast();
  const { user: currentUser, isPrivileged, activeSector } = useAuth();
  const { isSuperAdmin, accessibleBranches, defaultBranch } = useBranchAccess();
  const targetCreateSector: Sector = initialSector || activeSector || 'EDUCATION';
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
      const currentSector = watch('sector') || targetCreateSector;
      const matches = await leadsApi.checkDuplicate(phone.trim(), email?.trim(), currentSector);
      if (matches && matches.length > 0) {
        setDuplicateWarning(matches);
      } else {
        setDuplicateWarning(null);
      }
    } catch {
      // Non-blocking duplicate check
    }
  };

  const { data: usersData, isLoading: isLoadingUsers } = useUsers(
    isPrivileged ? { limit: 100 } : undefined,
  );
  const { academicYears } = useAcademicYears([initialData?.academicYear]);
  const { data: coursesData = [] } = useCourses();
  const courseSuggestions = useMemo(() => {
    const names = new Set<string>();
    for (const c of coursesData) {
      if (c?.name?.trim()) names.add(c.name.trim());
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [coursesData]);
  const createLeadMutation = useCreateLead();
  const updateLeadMutation = useUpdateLead();

  const [documentsList, setDocumentsList] = useState<LeadDocumentInput[]>(() =>
    (initialData?.documents || []).map((doc) => ({
      documentName: doc.documentName,
      documentType: doc.documentType,
      status: doc.status,
    })),
  );
  const [documentsError, setDocumentsError] = useState<string | undefined>(undefined);

  const initialReferralType: ReferralType | '' =
    initialData?.referralType ||
    (initialData?.referredByAgent?.name || initialData?.referredByAgentName ? 'AGENT' : '');
  const [referralInfo, setReferralInfo] = useState<{
    referralType: ReferralType | '';
    referralPersonId: string;
    referralPersonName: string;
  }>({
    referralType: initialReferralType,
    referralPersonId: initialData?.referralPersonId || initialData?.referralPerson?.id || '',
    referralPersonName:
      initialData?.referralPerson?.name ||
      initialData?.referredByAgent?.name ||
      initialData?.referredByAgentName ||
      '',
  });
  const [referralError, setReferralError] = useState<string | undefined>(undefined);

  const staffOptions =
    usersData?.data
      .filter((u) => u.status === 'ACTIVE')
      .map((u) => ({
        label: u.name,
        value: u.id,
        subLabel: u.email,
        badge: u.role,
      })) || [];

  const counsellorOptions = useMemo(() => {
    const base =
      usersData?.data
        .filter((u) => u.status === 'ACTIVE')
        .map((u) => ({
          label: u.name,
          value: u.name,
          subLabel: u.email,
          badge: u.role.replace('_', ' '),
        })) || [];

    const existing = initialData?.assignedCounsellor?.trim();
    if (existing && !base.some((opt) => opt.value.toLowerCase() === existing.toLowerCase())) {
      base.unshift({
        label: existing,
        value: existing,
        subLabel: 'Saved value',
        badge: 'Existing',
      });
    }

    return base;
  }, [usersData?.data, initialData?.assignedCounsellor]);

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
      sector: initialData?.sector || targetCreateSector,
      leadStatus: initialData?.leadStatus || 'NEW',
      studentPlace: initialData?.studentPlace || '',
      address: initialData?.address || '',

      // Education fields
      courseDemanded: initialData?.courseDemanded || '',
      educationalQualification: initialData?.educationalQualification || '',
      streamSpecialisation: initialData?.streamSpecialisation || '',
      passoutYear:
        initialData?.passoutYear !== null && initialData?.passoutYear !== undefined
          ? String(initialData.passoutYear)
          : '',
      percentage:
        initialData?.percentage !== null && initialData?.percentage !== undefined
          ? String(initialData.percentage)
          : '',
      universityBoard: initialData?.universityBoard || '',
      qualificationMode: initialData?.qualificationMode || '',
      additionalQualifications: initialData?.additionalQualifications || '',
      age:
        initialData?.age !== null && initialData?.age !== undefined
          ? String(initialData.age)
          : '',
      gender: initialData?.gender || '',
      preferredCollege: initialData?.preferredCollege || '',
      collegeLocation: initialData?.collegeLocation || '',
      budgetRange: initialData?.budgetRange || '',
      studyMode: initialData?.studyMode || undefined,
      areaPreferred: initialData?.areaPreferred || '',
      academicYear: normalizeAcademicYear(initialData?.academicYear) || '',
      parentPhone: initialData?.parentPhone || '',
      assignedCounsellor: initialData?.assignedCounsellor || '',
      callOutcome: initialData?.callOutcome || '',
      followUpPriority: initialData?.followUpPriority || '',
      applicationStatus: initialData?.applicationStatus || '',
      feeDiscussion: initialData?.feeDiscussion || '',
      collegeVisitDate: formatDateForInput(initialData?.collegeVisitDate),
      admissionDeadline: formatDateForInput(initialData?.admissionDeadline),
      admissionConfirmedDate: formatDateForInput(initialData?.admissionConfirmedDate),
      lostReason: initialData?.lostReason || '',
      nextAction: initialData?.nextAction || '',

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
      branch: initialData?.branch || defaultBranch,
      adminIds: isEditing ? initialAdminIds : [],
      remarks: initialData?.remarks || '',
      source: initialData?.source || '',
      previousFollowUp: formatDateForInput(initialData?.previousFollowUp),
      nextFollowUp: formatDateTimeForInput(initialData?.nextFollowUp),
    },
  });

  const selectedSector = watch('sector');

  useEffect(() => {
    if (!isEditing && targetCreateSector) {
      setValue('sector', targetCreateSector);
    }
  }, [isEditing, targetCreateSector, setValue]);
  const watchedQualification = watch('educationalQualification');
  const watchedStreamSpecialisation = watch('streamSpecialisation');

  const onSubmit = async (data: CreateLeadFormData) => {
    setErrorMsg(null);
    setDocumentsError(undefined);
    setReferralError(undefined);

    const hasBlankDocument = documentsList.some((doc) => !doc.documentName.trim());
    if (hasBlankDocument) {
      const msg = 'Please enter a Document Name for every added document row or remove empty rows.';
      setDocumentsError(msg);
      setErrorMsg(msg);
      return;
    }

    if (referralInfo.referralType) {
      const hasPerson =
        Boolean(referralInfo.referralPersonId.trim()) ||
        Boolean(referralInfo.referralPersonName.trim());
      if (!hasPerson) {
        const msg = 'Please select an existing referring person or enter a name.';
        setReferralError(msg);
        setErrorMsg(msg);
        return;
      }
    }

    try {
      const cleanedDocuments = documentsList.map((doc) => ({
        documentName: doc.documentName.trim(),
        documentType: doc.documentType,
        status: doc.status,
      }));

      const referralPayload = referralInfo.referralType
        ? {
            referralType: referralInfo.referralType as ReferralType,
            referralPersonId: referralInfo.referralPersonId.trim() || null,
            referralPersonName: referralInfo.referralPersonId.trim()
              ? null
              : referralInfo.referralPersonName.trim() || null,
            referredByAgentId: undefined,
            referredByAgentName: undefined,
          }
        : isEditing
          ? {
              referralType: null,
              referralPersonId: null,
              referralPersonName: null,
              referredByAgentId: undefined,
              referredByAgentName: undefined,
            }
          : {
              referralType: undefined,
              referralPersonId: undefined,
              referralPersonName: undefined,
              referredByAgentId: undefined,
              referredByAgentName: undefined,
            };

      const basePayload = {
        ...data,
        parentPhone: data.parentPhone?.trim() || undefined,
        educationalQualification: isEditing
          ? data.educationalQualification?.trim() || ''
          : data.educationalQualification?.trim() || undefined,
        streamSpecialisation: isEditing
          ? data.streamSpecialisation?.trim() || ''
          : data.streamSpecialisation?.trim() || undefined,
        passoutYear: data.passoutYear?.trim() ? Number(data.passoutYear.trim()) : undefined,
        percentage: data.percentage?.trim() ? Number(data.percentage.trim()) : undefined,
        universityBoard: data.universityBoard?.trim() || undefined,
        qualificationMode: data.qualificationMode?.trim() || undefined,
        additionalQualifications: data.additionalQualifications?.trim() || undefined,
        age: data.age?.trim() ? Number(data.age.trim()) : undefined,
        gender: data.gender ? (data.gender as Gender) : undefined,
        preferredCollege: isEditing
          ? data.preferredCollege?.trim() || ''
          : data.preferredCollege?.trim() || undefined,
        collegeLocation: isEditing
          ? data.collegeLocation?.trim() || ''
          : data.collegeLocation?.trim() || undefined,
        budgetRange: data.budgetRange?.trim() || undefined,
        assignedCounsellor: data.assignedCounsellor?.trim() || undefined,
        callOutcome: data.callOutcome?.trim() || undefined,
        followUpPriority: data.followUpPriority?.trim() || undefined,
        applicationStatus: data.applicationStatus?.trim() || undefined,
        documents: isEditing || cleanedDocuments.length > 0 ? cleanedDocuments : undefined,
        feeDiscussion: data.feeDiscussion?.trim() || undefined,
        collegeVisitDate: data.collegeVisitDate
          ? new Date(data.collegeVisitDate).toISOString()
          : undefined,
        admissionDeadline: data.admissionDeadline
          ? new Date(data.admissionDeadline).toISOString()
          : undefined,
        admissionConfirmedDate: data.admissionConfirmedDate
          ? new Date(data.admissionConfirmedDate).toISOString()
          : undefined,
        lostReason: data.lostReason?.trim() || undefined,
        nextAction: data.nextAction?.trim() || undefined,
        studyMode: (data.studyMode as StudyMode) || undefined,
        academicYear: isEditing
          ? data.academicYear?.trim() || ''
          : data.academicYear?.trim() || undefined,
        email: data.email?.trim() || undefined,
        source: data.source ? (data.source as LeadSource) : undefined,
        leadStatus: (data.leadStatus as LeadStatus) || 'NEW',
        branch: data.branch || defaultBranch,
        ...referralPayload,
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
        const createPayload = {
          ...basePayload,
          calledById: isPrivileged && data.calledById ? data.calledById : undefined,
        };
        delete createPayload.adminIds;
        const created = await createLeadMutation.mutateAsync(createPayload);
        toast.success(`Enquiry for "${created.studentName || data.studentName}" created successfully`);
        const redirectSector = created.sector || data.sector || targetCreateSector;
        router.push(`/leads?sector=${redirectSector}`);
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

      {/* Sector Indicator Header */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
            CRM Sector
          </span>
          <p className="text-sm font-semibold text-slate-900 mt-0.5">
            {selectedSector === 'JOBS' ? 'Job Recruitment Enquiry' : 'Education Admissions Enquiry'}
          </p>
        </div>
        <div
          className={cn(
            'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold',
            selectedSector === 'JOBS'
              ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
              : 'bg-rose-50 border-rose-200 text-rose-800',
          )}
        >
          {selectedSector === 'JOBS' ? (
            <>
              <Briefcase className="h-4 w-4 text-indigo-600" />
              <span>Jobs</span>
            </>
          ) : (
            <>
              <GraduationCap className="h-4 w-4 text-rose-600" />
              <span>Education</span>
            </>
          )}
        </div>
      </div>

      {selectedSector === 'EDUCATION' ? (
        <>
          {/* Group 1 — Student Profile and Educational Details (A–N) */}
          <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-card space-y-3.5">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-rose-600" />
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                  Group 1 — Student Profile and Educational Details
                </h4>
              </div>
              {isEditing && initialData?.serialNumber && (
                <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md">
                  Lead / Application ID LD-{initialData.serialNumber}
                </span>
              )}
            </div>

            {duplicateWarning && duplicateWarning.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-amber-800">
                  <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>
                    Possible Duplicate Enquiry Detected ({duplicateWarning.length} existing record
                    {duplicateWarning.length > 1 ? 's' : ''})
                  </span>
                </div>
                <p className="text-[11px] text-amber-700">
                  A record with this phone number or email is already registered in the CRM
                </p>
                <div className="space-y-1 pt-1">
                  {duplicateWarning.map((dup: any) => (
                    <div
                      key={dup.id}
                      className="flex items-center justify-between bg-white/90 p-2 rounded-lg border border-amber-200/80"
                    >
                      <div>
                        <span className="font-semibold text-slate-900">{dup.studentName}</span>
                        <span className="text-slate-500 ml-2">
                          ({dup.courseDemanded || dup.sector} • {dup.leadStatus})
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
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Lead / Application ID
                </label>
                <input
                  type="text"
                  readOnly
                  value={
                    isEditing && initialData?.serialNumber
                      ? `LD-${initialData.serialNumber}`
                      : 'Auto-generated on save'
                  }
                  className="flex h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 cursor-default"
                />
              </div>

              <Input
                label="Student Name *"
                placeholder="Student full name"
                error={errors.studentName?.message}
                {...register('studentName')}
              />

              <Input
                label="Student Phone *"
                placeholder="e.g. +91 9876543210"
                error={errors.phoneNumber?.message}
                {...register('phoneNumber', { onBlur: checkDuplicates })}
              />

              <Input
                label="Parent Phone"
                placeholder="e.g. +91 9876543210"
                error={errors.parentPhone?.message}
                {...register('parentPhone')}
              />

              <Input
                label="Email Address"
                type="email"
                placeholder="e.g. student@example.com"
                error={errors.email?.message}
                {...register('email', { onBlur: checkDuplicates })}
              />

              <Input
                label="City / Place"
                placeholder="e.g. Kochi, Bangalore"
                error={errors.studentPlace?.message}
                {...register('studentPlace')}
              />

              <div className="sm:col-span-2 lg:col-span-3">
                <Textarea
                  label="Address (City, District, etc.)"
                  placeholder="House name, street, city, district..."
                  rows={2}
                  error={errors.address?.message}
                  {...register('address')}
                />
              </div>

              <LeadQualificationFields
                educationalQualification={watchedQualification}
                streamSpecialisation={watchedStreamSpecialisation}
                onChangeQualification={(val) =>
                  setValue('educationalQualification', val, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
                onChangeStream={(val) =>
                  setValue('streamSpecialisation', val, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
                qualificationError={errors.educationalQualification?.message}
                streamError={errors.streamSpecialisation?.message}
              />

              <Input
                label="Passout Year"
                type="number"
                placeholder="e.g. 2025"
                error={errors.passoutYear?.message}
                {...register('passoutYear')}
              />

              <Input
                label="Percentage"
                type="number"
                step="0.01"
                placeholder="e.g. 82.5"
                error={errors.percentage?.message}
                {...register('percentage')}
              />

              <Input
                label="University / Board"
                placeholder="e.g. CBSE, Kerala HSE, Calicut University"
                error={errors.universityBoard?.message}
                {...register('universityBoard')}
              />

              <Select
                label="Mode (Online / Distance / Regular)"
                error={errors.qualificationMode?.message}
                options={[
                  { label: 'Select Mode...', value: '' },
                  { label: 'Online', value: 'Online' },
                  { label: 'Distance', value: 'Distance' },
                  { label: 'Regular', value: 'Regular' },
                ]}
                {...register('qualificationMode')}
              />

              <Input
                label="Additional Qualifications"
                placeholder="Certifications, diplomas, skills..."
                error={errors.additionalQualifications?.message}
                {...register('additionalQualifications')}
              />

              <Input
                label="Age"
                type="number"
                placeholder="e.g. 19"
                error={errors.age?.message}
                {...register('age')}
              />

              <Select
                label="Gender"
                error={errors.gender?.message}
                options={[
                  { label: 'Select Gender...', value: '' },
                  ...LEAD_GENDER_OPTIONS,
                ]}
                {...register('gender')}
              />
            </div>
          </div>

          {/* Group 2 — Education Interest, Budget & Preferences (O–T) */}
          <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-card space-y-3.5">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
              <GraduationCap className="h-4 w-4 text-rose-600" />
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
                Group 2 — Education Interest, Budget &amp; Preferences
              </h4>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <Input
                  label="Interested Course"
                  placeholder="e.g. B.Sc Nursing, MBA, B.Tech"
                  list="lead-course-suggestions"
                  error={errors.courseDemanded?.message}
                  {...register('courseDemanded')}
                />
                {courseSuggestions.length > 0 && (
                  <datalist id="lead-course-suggestions">
                    {courseSuggestions.map((name) => (
                      <option key={name} value={name} />
                    ))}
                  </datalist>
                )}
              </div>

              <Input
                label="Preferred College"
                placeholder="Enter college name manually"
                error={errors.preferredCollege?.message}
                {...register('preferredCollege')}
              />

              <Input
                label="College Location"
                placeholder="e.g. Bangalore, Kochi, Chennai"
                error={errors.collegeLocation?.message}
                {...register('collegeLocation')}
              />

              <Input
                label="Country / State / Area"
                placeholder="e.g. Karnataka, Bangalore, Kerala"
                error={errors.areaPreferred?.message}
                {...register('areaPreferred')}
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

              <Input
                label="Budget Range"
                placeholder="e.g. 1.5L - 3L per year"
                error={errors.budgetRange?.message}
                {...register('budgetRange')}
              />

              <Select
                label="Study Mode"
                error={errors.studyMode?.message}
                options={[
                  { label: 'Select Study Mode...', value: '' },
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
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Section 1: Candidate Basic Information (Jobs) */}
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
                  A record with this phone number or email is already registered in the CRM
                </p>
                <div className="space-y-1 pt-1">
                  {duplicateWarning.map((dup: any) => (
                    <div key={dup.id} className="flex items-center justify-between bg-white/90 p-2 rounded-lg border border-amber-200/80">
                      <div>
                        <span className="font-semibold text-slate-900">{dup.studentName}</span>
                        <span className="text-slate-500 ml-2">
                          ({dup.courseDemanded || dup.sector} • {dup.leadStatus})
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

              <Input
                label="Expected Job Location"
                placeholder="e.g. Remote, Bangalore, Kochi"
                error={errors.expectedJobLocation?.message}
                {...register('expectedJobLocation')}
              />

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

          {/* Job Sector Fields */}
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

            <LeadQualificationFields
              educationalQualification={watchedQualification}
              streamSpecialisation={watchedStreamSpecialisation}
              onChangeQualification={(val) =>
                setValue('educationalQualification', val, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              onChangeStream={(val) =>
                setValue('streamSpecialisation', val, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
              qualificationError={errors.educationalQualification?.message}
              streamError={errors.streamSpecialisation?.message}
            />

            <div>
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
        </>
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

      {/* Section 4 / Group 3 — Status, Follow-up & Other Details */}
      {selectedSector === 'EDUCATION' ? (
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-card space-y-3.5">
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
            <PhoneCall className="h-4 w-4 text-rose-600" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800">
              Group 3 — Status, Follow-up &amp; Other Details
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <Select
              label="Branch *"
              disabled={!isSuperAdmin && accessibleBranches.length <= 1}
              error={errors.branch?.message}
              options={accessibleBranches.map((b) => {
                const match = LEAD_EXCEL_BRANCH_OPTIONS.find((opt) => opt.value === b);
                return { label: match ? match.label : b, value: b };
              })}
              {...register('branch')}
            />

            {!isEditing && isPrivileged ? (
              <Controller
                control={control}
                name="calledById"
                render={({ field }) => (
                  <SearchableSelect
                    label="Assigned Telecaller"
                    options={staffOptions}
                    value={field.value || ''}
                    onChange={field.onChange}
                    allowUnassigned
                    unassignedLabel="Unassigned"
                    isLoading={isLoadingUsers}
                    placeholder="Select telecaller..."
                    searchPlaceholder="Search staff by name or role..."
                    error={errors.calledById?.message}
                  />
                )}
              />
            ) : (
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Assigned Telecaller
                </label>
                <input
                  type="text"
                  readOnly
                  value={
                    isEditing
                      ? initialData?.calledBy?.name || 'Managed in Assignment section above'
                      : currentUser?.name || 'Managed in Lead Management'
                  }
                  className="flex h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 cursor-default"
                />
              </div>
            )}

            {isPrivileged ? (
              <Controller
                control={control}
                name="assignedCounsellor"
                render={({ field }) => (
                  <SearchableSelect
                    label="Assigned Counsellor"
                    options={counsellorOptions}
                    value={field.value || ''}
                    onChange={field.onChange}
                    allowUnassigned
                    unassignedLabel="Unassigned"
                    isLoading={isLoadingUsers}
                    placeholder="Select counsellor or admin..."
                    searchPlaceholder="Search admin or staff by name..."
                    error={errors.assignedCounsellor?.message}
                  />
                )}
              />
            ) : (
              <Input
                label="Assigned Counsellor"
                placeholder="Counsellor name"
                error={errors.assignedCounsellor?.message}
                {...register('assignedCounsellor')}
              />
            )}

            <Select
              label="Lead Status"
              error={errors.leadStatus?.message}
              options={LEAD_ALL_STATUS_OPTIONS}
              {...register('leadStatus')}
            />

            <Select
              label="Lead Source"
              error={errors.source?.message}
              options={[
                { label: 'Select Lead Source...', value: '' },
                ...LEAD_SOURCE_OPTIONS,
              ]}
              {...register('source')}
            />

            <Controller
              control={control}
              name="previousFollowUp"
              render={({ field }) => (
                <DatePicker
                  label="Last Call Date"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.previousFollowUp?.message}
                />
              )}
            />

            <Select
              label="Call Outcome"
              error={errors.callOutcome?.message}
              options={[
                { label: 'Select Call Outcome...', value: '' },
                ...LEAD_CALL_OUTCOME_OPTIONS.map((v) => ({ label: v, value: v })),
              ]}
              {...register('callOutcome')}
            />

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Next Follow-up Date &amp; Time
              </label>
              <input
                type="datetime-local"
                className="flex h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                {...register('nextFollowUp')}
              />
              {errors.nextFollowUp?.message && (
                <p className="mt-1 text-xs text-rose-600">{errors.nextFollowUp.message}</p>
              )}
            </div>

            <Select
              label="Follow-up Priority"
              error={errors.followUpPriority?.message}
              options={[
                { label: 'Select Priority...', value: '' },
                ...LEAD_FOLLOW_UP_PRIORITY_OPTIONS.map((v) => ({ label: v, value: v })),
              ]}
              {...register('followUpPriority')}
            />

            <Select
              label="Application Status"
              error={errors.applicationStatus?.message}
              options={[
                { label: 'Select Application Status...', value: '' },
                ...LEAD_APPLICATION_STATUS_OPTIONS.map((v) => ({ label: v, value: v })),
              ]}
              {...register('applicationStatus')}
            />

            <Select
              label="Fee Discussion"
              error={errors.feeDiscussion?.message}
              options={[
                { label: 'Select Fee Discussion...', value: '' },
                ...LEAD_FEE_DISCUSSION_OPTIONS.map((v) => ({ label: v, value: v })),
              ]}
              {...register('feeDiscussion')}
            />

            <Controller
              control={control}
              name="collegeVisitDate"
              render={({ field }) => (
                <DatePicker
                  label="College Visit Date"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.collegeVisitDate?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="admissionDeadline"
              render={({ field }) => (
                <DatePicker
                  label="Admission Deadline"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.admissionDeadline?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="admissionConfirmedDate"
              render={({ field }) => (
                <DatePicker
                  label="Admission Confirmed Date"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.admissionConfirmedDate?.message}
                />
              )}
            />

            <Input
              label="Lost Reason"
              placeholder="Reason if lead is marked Lost / Not Interested"
              error={errors.lostReason?.message}
              {...register('lostReason')}
            />

            <Input
              label="Next Action"
              placeholder="e.g. Send fee brochure, schedule parent call"
              error={errors.nextAction?.message}
              {...register('nextAction')}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            <Textarea
              label="Remarks"
              placeholder="Counsellor notes, follow-up remarks..."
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
      ) : (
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
              options={LEAD_ALL_STATUS_OPTIONS}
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
      )}

      {/* Documents Section */}
      <LeadDocumentsSection
        documents={documentsList}
        onChange={(next) => {
          setDocumentsList(next);
          if (documentsError) setDocumentsError(undefined);
        }}
        validationError={documentsError}
      />

      {/* Referral Information Section */}
      <LeadReferralSection
        referralType={referralInfo.referralType}
        referralPersonId={referralInfo.referralPersonId}
        referralPersonName={referralInfo.referralPersonName}
        initialPersonLabel={
          initialData?.referralPerson?.name ||
          initialData?.referredByAgent?.name ||
          initialData?.referredByAgentName
        }
        onChange={(next) => {
          setReferralInfo(next);
          if (referralError) setReferralError(undefined);
        }}
        error={referralError}
      />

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
