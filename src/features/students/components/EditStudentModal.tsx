'use client';

import React, { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { BadgePercent, Check, GraduationCap, Lock, User, Users2 } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { Select } from '@/components/common/Select';
import { useToast } from '@/components/common/Toast';
import { useAuth } from '@/components/providers/AuthProvider';
import { CollegeCourseFields } from '@/features/education/components/CollegeCourseFields';
import { useColleges, useFeeStructures } from '@/features/education/hooks/useEducation';
import { getErrorMessage } from '@/lib/api/errors';
import { useUpdateStudent } from '../hooks/useStudents';
import { Gender, Student, StudyMode } from '../types/student.types';
import {
  calculateStructureTotalFee,
  findMatchingFeeStructure,
  normalizeAdditionalCosts,
} from '../utils/feeStructure';

const editStudentSchema = z.object({
  name: z.string().trim().min(1, 'Full name is required'),
  phone: z.string().trim().min(5, 'A valid primary phone is required'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .optional()
    .or(z.literal('')),
  alternatePhone: z.string().trim().optional().or(z.literal('')),
  dob: z.string().optional().or(z.literal('')),
  gender: z
    .enum(['MALE', 'FEMALE', 'OTHER'])
    .optional()
    .or(z.literal('')),
  address: z.string().trim().optional().or(z.literal('')),
  studentPlace: z.string().trim().optional().or(z.literal('')),
  educationalQualification: z.string().trim().optional().or(z.literal('')),
  courseSelected: z.string().trim().optional().or(z.literal('')),
  collegePreferred: z.string().trim().optional().or(z.literal('')),
  studyMode: z
    .enum([
      'REGULAR',
      'ONLINE',
      'DISTANCE',
      'NIOS',
      'BOSSE',
      'IRREGULAR',
      'LATERAL_ENTRY',
    ])
    .optional()
    .or(z.literal('')),
  admissionDate: z.string().optional().or(z.literal('')),
  fatherName: z.string().trim().optional().or(z.literal('')),
  motherName: z.string().trim().optional().or(z.literal('')),
  parentPhone: z.string().trim().optional().or(z.literal('')),
  originalFee: z.coerce.number().min(0, 'Original fee cannot be negative').optional(),
  discountAmount: z.coerce.number().min(0, 'Discount cannot be negative').optional(),
  discountReason: z.string().trim().optional().or(z.literal('')),
});

type EditStudentFormData = z.infer<typeof editStudentSchema>;

export interface EditStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student;
}

export function EditStudentModal({
  isOpen,
  onClose,
  student,
}: EditStudentModalProps) {
  const { isSuperAdmin } = useAuth();
  const toast = useToast();
  const updateMutation = useUpdateStudent();
  const { data: collegesData } = useColleges({ limit: 100 });
  const { data: allFeeStructures } = useFeeStructures();
  const colleges = collegesData?.data || [];

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EditStudentFormData>({
    resolver: zodResolver(editStudentSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      alternatePhone: '',
      dob: '',
      gender: '',
      address: '',
      studentPlace: '',
      educationalQualification: '',
      courseSelected: '',
      collegePreferred: '',
      studyMode: '',
      admissionDate: '',
      fatherName: '',
      motherName: '',
      parentPhone: '',
      originalFee: 0,
      discountAmount: 0,
      discountReason: '',
    },
  });

  // Re-synchronize form fields whenever modal opens or student record updates
  useEffect(() => {
    if (isOpen && student) {
      const baseOriginalFee =
        student.originalFee && student.originalFee > 0
          ? student.originalFee
          : student.discountAmount && student.discountAmount > 0
          ? student.totalFee + student.discountAmount
          : student.totalFee ?? 0;

      reset({
        name: student.name || '',
        email: student.email || '',
        phone: student.phone || '',
        alternatePhone: student.alternatePhone || '',
        dob: student.dob ? new Date(student.dob).toISOString().split('T')[0] : '',
        gender: student.gender || '',
        address: student.address || '',
        studentPlace: student.studentPlace || '',
        educationalQualification: student.educationalQualification || '',
        courseSelected: student.courseSelected || '',
        collegePreferred: student.collegePreferred || '',
        studyMode: student.studyMode || '',
        admissionDate: student.admissionDate
          ? new Date(student.admissionDate).toISOString().split('T')[0]
          : '',
        fatherName: student.fatherName || '',
        motherName: student.motherName || '',
        parentPhone: student.parentPhone || '',
        originalFee: baseOriginalFee,
        discountAmount: student.discountAmount ?? 0,
        discountReason: student.discountReason || '',
      });
    }
  }, [isOpen, student, reset]);

  const watchedCollege = watch('collegePreferred') || '';
  const watchedCourse = watch('courseSelected') || '';
  const watchedOriginalFee = Number(watch('originalFee') || 0);
  const watchedDiscountAmount = Number(watch('discountAmount') || 0);
  const finalPayablePreview = Math.max(0, watchedOriginalFee - watchedDiscountAmount);

  const selectedCollegeRecord = colleges.find(
    (c: any) => c.name.toLowerCase() === watchedCollege.trim().toLowerCase(),
  );
  const matchedFeeStructure = findMatchingFeeStructure(
    allFeeStructures,
    selectedCollegeRecord?.name || watchedCollege,
    watchedCourse,
    student.academicYear,
  );
  const matchedFeeTotal = calculateStructureTotalFee(matchedFeeStructure);
  const matchedAdditionalCosts = normalizeAdditionalCosts(matchedFeeStructure?.additionalCosts);

  const lastSyncedPairRef = useRef<string>('');
  useEffect(() => {
    if (!isOpen) {
      lastSyncedPairRef.current = '';
      return;
    }
    const pairKey = `${(student.collegePreferred || '').trim().toLowerCase()}::${(student.courseSelected || '').trim().toLowerCase()}`;
    if (!lastSyncedPairRef.current) {
      lastSyncedPairRef.current = pairKey;
    }
  }, [isOpen, student.collegePreferred, student.courseSelected]);

  useEffect(() => {
    if (!isOpen || !matchedFeeStructure) return;
    const currentKey = `${watchedCollege.trim().toLowerCase()}::${watchedCourse.trim().toLowerCase()}`;
    if (
      currentKey !== lastSyncedPairRef.current ||
      (watchedOriginalFee === 0 && matchedFeeTotal > 0)
    ) {
      lastSyncedPairRef.current = currentKey;
      setValue('originalFee', matchedFeeTotal, { shouldDirty: true });
    }
  }, [isOpen, watchedCollege, watchedCourse, matchedFeeStructure, matchedFeeTotal, watchedOriginalFee, setValue]);

  const onSubmit = async (data: EditStudentFormData) => {
    const origFee = Number(data.originalFee ?? 0);
    const discAmt = isSuperAdmin ? Number(data.discountAmount ?? 0) : Number(student.discountAmount ?? 0);
    if (discAmt > origFee) {
      toast.error(`Discount amount (₹${discAmt.toLocaleString('en-IN')}) cannot exceed Original Fee (₹${origFee.toLocaleString('en-IN')}).`);
      return;
    }

    try {
      await updateMutation.mutateAsync({
        id: student.id,
        dto: {
          name: data.name.trim(),
          phone: data.phone.trim(),
          email: data.email?.trim() || undefined,
          alternatePhone: data.alternatePhone?.trim() || undefined,
          dob: data.dob ? new Date(data.dob).toISOString() : undefined,
          gender:
            data.gender
              ? (data.gender as Gender)
              : undefined,
          address: data.address?.trim() || undefined,
          studentPlace: data.studentPlace?.trim() || undefined,
          educationalQualification:
            data.educationalQualification?.trim() || undefined,
          courseSelected: data.courseSelected?.trim() || undefined,
          collegePreferred: data.collegePreferred?.trim() || '',
          studyMode:
            data.studyMode
              ? (data.studyMode as StudyMode)
              : undefined,
          admissionDate: data.admissionDate
            ? new Date(data.admissionDate).toISOString()
            : undefined,
          fatherName: data.fatherName?.trim() || undefined,
          motherName: data.motherName?.trim() || undefined,
          parentPhone: data.parentPhone?.trim() || undefined,
          originalFee:
            typeof data.originalFee === 'number' && !isNaN(data.originalFee)
              ? data.originalFee
              : undefined,
          ...(isSuperAdmin
            ? {
                discountAmount:
                  typeof data.discountAmount === 'number' && !isNaN(data.discountAmount)
                    ? data.discountAmount
                    : 0,
                discountReason: data.discountReason?.trim() || undefined,
              }
            : {}),
        },
      });

      toast.success('Student profile updated successfully');
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Edit Basic Details: ${student.name}`}
      maxWidth="2xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-h-[75vh] overflow-y-auto px-1 pr-2">
        {/* Section 1: Personal & Contact Information */}
        <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80 space-y-3">
          <div className="flex items-center gap-2 pb-1.5 border-b border-slate-200 text-slate-800">
            <User className="h-4 w-4 text-indigo-600" />
            <span className="text-xs font-bold uppercase tracking-wider">
              1. Personal & Contact Information
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Full Name *"
              placeholder="Student full name"
              error={errors.name?.message}
              {...register('name')}
            />
            <Input
              label="Primary Phone *"
              placeholder="e.g. +91 9876543210"
              error={errors.phone?.message}
              {...register('phone')}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="student@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Alternate Contact Phone"
              placeholder="Secondary contact number"
              error={errors.alternatePhone?.message}
              {...register('alternatePhone')}
            />
            <Input
              label="Date of Birth"
              type="date"
              error={errors.dob?.message}
              {...register('dob')}
            />
            <Select
              label="Gender"
              options={[
                { label: 'Select Gender', value: '' },
                { label: 'Male', value: 'MALE' },
                { label: 'Female', value: 'FEMALE' },
                { label: 'Other', value: 'OTHER' },
              ]}
              error={errors.gender?.message}
              {...register('gender')}
            />
            <Input
              label="City / Place / State"
              placeholder="e.g. Kochi, Kerala"
              error={errors.studentPlace?.message}
              {...register('studentPlace')}
            />
            <Input
              label="Current Address"
              placeholder="House, Street, Area"
              error={errors.address?.message}
              {...register('address')}
            />
          </div>
        </div>

        {/* Section 2: Academic Program & Preferences */}
        <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80 space-y-3">
          <div className="flex items-center gap-2 pb-1.5 border-b border-slate-200 text-slate-800">
            <GraduationCap className="h-4 w-4 text-indigo-600" />
            <span className="text-xs font-bold uppercase tracking-wider">
              2. Academic Program & Admission Details
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <CollegeCourseFields
              collegeLabel="Configured College / University"
              courseLabel="Selected Course"
              collegeValue={watchedCollege}
              courseValue={watchedCourse}
              academicYear={student.academicYear}
              onCollegeChange={(colName) => {
                setValue('collegePreferred', colName, { shouldDirty: true });
              }}
              onCourseChange={(crsName, matchedStructure) => {
                setValue('courseSelected', crsName, { shouldDirty: true });
                if (matchedStructure) {
                  const totalMatchFee = calculateStructureTotalFee(matchedStructure);
                  setValue('originalFee', totalMatchFee, { shouldDirty: true });
                  toast.success(
                    `Loaded ${crsName} fee (₹${totalMatchFee.toLocaleString('en-IN')})`,
                  );
                }
              }}
              collegeError={errors.collegePreferred?.message}
              courseError={errors.courseSelected?.message}
            />
            <Input
              label="Educational Qualification"
              placeholder="e.g. Plus Two / Degree"
              error={errors.educationalQualification?.message}
              {...register('educationalQualification')}
            />
            <Select
              label="Study Mode"
              options={[
                { label: 'Select Mode', value: '' },
                { label: 'Regular', value: 'REGULAR' },
                { label: 'Online', value: 'ONLINE' },
                { label: 'Distance', value: 'DISTANCE' },
                { label: 'NIOS', value: 'NIOS' },
                { label: 'BOSSE', value: 'BOSSE' },
                { label: 'Irregular', value: 'IRREGULAR' },
                { label: 'Lateral Entry', value: 'LATERAL_ENTRY' },
              ]}
              error={errors.studyMode?.message}
              {...register('studyMode')}
            />
            <Input
              label="Admission / Enrollment Date"
              type="date"
              error={errors.admissionDate?.message}
              {...register('admissionDate')}
            />
          </div>

          {/* Auto-populated & Editable Whole-Year Course Fee */}
          <div className="rounded-xl border border-indigo-200/80 bg-white p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-slate-800 block">
                  Whole-Year Course Fee
                </span>
                <span className="text-[11px] text-slate-500">
                  {matchedFeeStructure
                    ? `Auto-loaded from ${matchedFeeStructure.college?.name || watchedCollege} (${matchedFeeStructure.course?.name || watchedCourse}) — editable if required`
                    : watchedCollege.trim()
                      ? 'Enter or adjust the total course fee across all years'
                      : 'Select a college & course to auto-fill all years fee'}
                </span>
              </div>
              {matchedFeeStructure && matchedFeeTotal !== watchedOriginalFee && (
                <button
                  type="button"
                  onClick={() => setValue('originalFee', matchedFeeTotal, { shouldDirty: true })}
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200 cursor-pointer"
                >
                  Use College Fee (₹{matchedFeeTotal.toLocaleString('en-IN')})
                </button>
              )}
            </div>

            {matchedFeeStructure &&
              ((matchedFeeStructure.yearlyFees && matchedFeeStructure.yearlyFees.length > 0) ||
                matchedAdditionalCosts.length > 0) && (
                <div className="flex flex-wrap gap-1.5">
                  {(matchedFeeStructure.yearlyFees || []).map((amt: number, idx: number) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-50 border border-slate-200 px-2 py-1 text-[11px] text-slate-700"
                    >
                      <span>
                        {idx === 0 ? '1st' : idx === 1 ? '2nd' : idx === 2 ? '3rd' : `${idx + 1}th`} Yr:
                      </span>
                      <strong className="font-mono text-slate-900">
                        ₹{Number(amt || 0).toLocaleString('en-IN')}
                      </strong>
                    </span>
                  ))}
                  {matchedAdditionalCosts.map((cost, idx) => (
                    <span
                      key={`extra-${idx}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-50/70 border border-amber-200/80 px-2 py-1 text-[11px] text-amber-800"
                    >
                      <span>{cost.title}:</span>
                      <strong className="font-mono">
                        ₹{cost.price.toLocaleString('en-IN')}
                      </strong>
                    </span>
                  ))}
                </div>
              )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <Input
                label="Total Course / Whole-Year Fee (₹)"
                type="number"
                min={0}
                step="any"
                placeholder="0"
                error={errors.originalFee?.message}
                {...register('originalFee')}
              />
              {matchedFeeStructure && (
                <div className="p-2.5 rounded-lg bg-indigo-50/50 border border-indigo-100 text-xs flex items-center justify-between">
                  <span className="text-indigo-700 font-medium">
                    College Structure Total ({matchedFeeStructure.durationYears || matchedFeeStructure.yearlyFees?.length || 1} Yrs)
                  </span>
                  <strong className="font-mono text-indigo-900">
                    ₹{matchedFeeTotal.toLocaleString('en-IN')}
                  </strong>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Section 3: Parent / Guardian Details */}
        <div className="bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/80 space-y-3">
          <div className="flex items-center gap-2 pb-1.5 border-b border-slate-200 text-slate-800">
            <Users2 className="h-4 w-4 text-indigo-600" />
            <span className="text-xs font-bold uppercase tracking-wider">
              3. Parent / Guardian Details
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Father's Name"
              placeholder="Father's full name"
              error={errors.fatherName?.message}
              {...register('fatherName')}
            />
            <Input
              label="Mother's Name"
              placeholder="Mother's full name"
              error={errors.motherName?.message}
              {...register('motherName')}
            />
            <Input
              label="Parent Contact Phone"
              placeholder="e.g. +91 9876543210"
              error={errors.parentPhone?.message}
              {...register('parentPhone')}
            />
          </div>
        </div>

        {/* Section 4: Discount Management (Super Admin Only) */}
        <div className="bg-amber-50/40 p-3 rounded-xl border border-amber-200/80 space-y-2.5">
          <div className="flex items-center justify-between pb-1 border-b border-amber-200/80 text-slate-800">
            <div className="flex items-center gap-2">
              <BadgePercent className="h-4 w-4 text-rose-600" />
              <span className="text-xs font-bold uppercase tracking-wider">
                4. Discount Management
              </span>
            </div>
            {!isSuperAdmin && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                <Lock className="h-2.5 w-2.5" />
                Super Admin Only
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-white border border-amber-200/70 text-xs">
            <div>
              <span className="text-[10px] uppercase font-semibold text-slate-500 block">Original Fee</span>
              <strong className="font-mono text-slate-900">₹{watchedOriginalFee.toLocaleString('en-IN')}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-semibold text-amber-700 block">Discount Amount</span>
              <strong className="font-mono text-amber-700">- ₹{watchedDiscountAmount.toLocaleString('en-IN')}</strong>
            </div>
            <div>
              <span className="text-[10px] uppercase font-semibold text-emerald-700 block">Final Payable</span>
              <strong className="font-mono text-emerald-700">₹{finalPayablePreview.toLocaleString('en-IN')}</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Discount Amount (₹)"
              type="number"
              min={0}
              disabled={!isSuperAdmin}
              placeholder="0"
              error={errors.discountAmount?.message}
              {...register('discountAmount')}
            />
            <Input
              label="Discount Reason / Authorization Note"
              disabled={!isSuperAdmin}
              placeholder="e.g. Merit concession / scholarship"
              error={errors.discountReason?.message}
              {...register('discountReason')}
            />
          </div>
        </div>

        {/* Modal Action Footer */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 sticky bottom-0 bg-white py-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-9 px-4 rounded-xl text-xs font-semibold"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            size="sm"
            isLoading={isSubmitting}
            disabled={isSubmitting}
            className="h-9 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs"
          >
            <Check className="h-3.5 w-3.5 mr-1" />
            Save Profile Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
