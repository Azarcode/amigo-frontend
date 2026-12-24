'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  GraduationCap,
  ArrowRight,
  Phone,
  BookOpen,
  User,
  Loader2,
  Building2,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { useToast } from '@/components/common/Toast';
import { useColleges, useFeeStructures } from '@/features/education/hooks/useEducation';
import { Lead, StudyMode } from '@/features/leads/types/lead.types';
import { getErrorMessage } from '@/lib/api/errors';
import { useConvertLead } from '../hooks/useStudents';
import { Student } from '../types/student.types';
import {
  calculateStructureTotalFee,
  findMatchingFeeStructure,
} from '../utils/feeStructure';

export interface ConvertToStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead;
}

export function ConvertToStudentModal({
  isOpen,
  onClose,
  lead,
}: ConvertToStudentModalProps) {
  const router = useRouter();
  const toast = useToast();
  const convertMutation = useConvertLead();
  const [convertedStudent, setConvertedStudent] = useState<Student | null>(null);
  const { data: collegesData } = useColleges({ limit: 100 });
  const { data: feeStructures = [] } = useFeeStructures();
  const colleges = useMemo(() => collegesData?.data || [], [collegesData?.data]);

  const [selectedCollegeName, setSelectedCollegeName] = useState('');

  useEffect(() => {
    const collegeHint = lead.preferredCollege || lead.areaPreferred;
    if (isOpen && collegeHint && colleges.length > 0) {
      const matched = colleges.find(
        (c: any) => c.name?.toLowerCase() === collegeHint.trim().toLowerCase(),
      );
      if (matched) {
        setSelectedCollegeName(matched.name);
      }
    }
  }, [isOpen, lead.preferredCollege, lead.areaPreferred, colleges]);

  const selectedCollege = colleges.find((c: any) => c.name === selectedCollegeName);
  const matchedStructure = findMatchingFeeStructure(
    feeStructures,
    selectedCollege?.name || selectedCollegeName,
    lead.courseDemanded,
    lead.academicYear,
  );
  const matchedStructureFee = calculateStructureTotalFee(matchedStructure);

  const isAlreadyConverted =
    lead.leadStatus === 'CONVERTED' || !!lead.student || !!convertedStudent;

  const activeStudentId =
    convertedStudent?.id || lead.student?.id;

  const handleConvert = async () => {
    try {
      const autoFee = matchedStructure ? matchedStructureFee : undefined;
      const student = await convertMutation.mutateAsync({
        leadId: lead.id,
        name: lead.studentName,
        phone: lead.phoneNumber,
        courseSelected: lead.courseDemanded || matchedStructure?.course?.name || undefined,
        collegePreferred: selectedCollegeName || undefined,
        originalFee: autoFee,
        totalFee: autoFee,
        studyMode: (lead.studyMode as StudyMode) || undefined,
        branch: lead.branch || undefined,
        educationalQualification: lead.educationalQualification || undefined,
        assignedAgentId: lead.calledById || undefined,
        address: lead.address || undefined,
        studentPlace: lead.studentPlace || undefined,
      });

      setConvertedStudent(student);
      toast.success(
        `"${student.name}" successfully converted to Student!`,
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleManage = () => {
    onClose();
    if (activeStudentId) {
      router.push(`/students/${activeStudentId}`);
    } else {
      router.push('/students');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isAlreadyConverted ? 'Converted to Student' : 'Convert to Student'}
      maxWidth="md"
    >
      <div className="space-y-4">
        {isAlreadyConverted ? (
          /* Converted Success View */
          <div className="flex flex-col items-center text-center py-2 space-y-3">
            <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle2 className="h-3 w-3" />
                Converted to Student
              </div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                {lead.studentName}
              </h3>
            </div>

            {/* Quick summary box */}
            <div className="w-full bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-left text-xs space-y-1.5">
              <div className="flex justify-between items-center py-0.5 border-b border-slate-200/60">
                <span className="text-slate-500">Student Enquiry</span>
                <span className="font-medium text-slate-800">{lead.studentName}</span>
              </div>
              <div className="flex justify-between items-center py-0.5 border-b border-slate-200/60">
                <span className="text-slate-500">Phone Number</span>
                <span className="font-medium text-slate-800">{lead.phoneNumber}</span>
              </div>
              {lead.courseDemanded && (
                <div className="flex justify-between items-center py-0.5 border-b border-slate-200/60">
                  <span className="text-slate-500">Course Selected</span>
                  <span className="font-medium text-slate-800">{lead.courseDemanded}</span>
                </div>
              )}
              {lead.studentPlace && (
                <div className="flex justify-between items-center py-0.5">
                  <span className="text-slate-500">Location</span>
                  <span className="font-medium text-slate-800">{lead.studentPlace}</span>
                </div>
              )}
            </div>

            <p className="text-[11px] text-slate-500">
              This candidate is now enrolled as a student. Click Manage to open documents, payments, and admission stages.
            </p>

            <div className="flex items-center justify-end gap-2 w-full pt-1">
              <Button variant="outline" size="sm" onClick={onClose}>
                Close
              </Button>
              <Button
                size="sm"
                onClick={handleManage}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-xs"
              >
                <span>Manage Profile</span>
                <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>
        ) : (
          /* Confirmation View - No Form Inputs */
          <div className="space-y-4">
            <div className="flex items-start gap-3 bg-emerald-50/70 border border-emerald-100 rounded-xl p-3.5">
              <div className="h-9 w-9 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <GraduationCap className="h-4.5 w-4.5" />
              </div>
              <div className="text-xs space-y-0.5">
                <h4 className="font-semibold text-emerald-900 text-xs">
                  Convert {lead.studentName} to Student
                </h4>
                <p className="text-emerald-700 leading-relaxed text-[11px]">
                  This will generate an official Student ID and create an admission profile linked to this lead. All follow-up history is preserved.
                </p>
              </div>
            </div>

            {/* Read-only Lead Summary */}
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                <span className="text-slate-500 font-medium">Candidate Name</span>
                <span className="font-bold text-slate-900">{lead.studentName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Phone Number</span>
                <span className="font-medium text-slate-800 flex items-center gap-1">
                  <Phone className="h-3 w-3 text-slate-400" />
                  {lead.phoneNumber}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Course Demanded</span>
                <span className="font-medium text-slate-800 flex items-center gap-1">
                  <BookOpen className="h-3 w-3 text-slate-400" />
                  {lead.courseDemanded || 'Not specified'}
                </span>
              </div>
              {lead.areaPreferred && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">College / Area</span>
                  <span className="font-medium text-slate-800">{lead.areaPreferred}</span>
                </div>
              )}
              {lead.calledBy && (
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Assigned Staff</span>
                  <span className="font-medium text-slate-800 flex items-center gap-1">
                    <User className="h-3 w-3 text-slate-400" />
                    {lead.calledBy.name}
                  </span>
                </div>
              )}
            </div>

            {/* Configured College Selection */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-indigo-600" />
                Assign Configured Partner College (Optional)
              </label>
              <select
                value={selectedCollegeName}
                onChange={(e) => setSelectedCollegeName(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">Select Configured College (or assign later)...</option>
                {colleges.map((col: any) => (
                  <option key={col.id} value={col.name}>
                    {col.name}{col.city ? ` (${col.city})` : ''}
                  </option>
                ))}
              </select>
              {matchedStructure && (
                <div className="p-2.5 rounded-lg bg-indigo-50 border border-indigo-200 text-[11px] text-indigo-900 flex items-center justify-between">
                  <span>
                    Auto-applying configured fee ({matchedStructure.course?.name || 'Package'})
                  </span>
                  <strong className="font-mono">
                    ₹{matchedStructureFee.toLocaleString('en-IN')}
                  </strong>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100">
              <Button
                variant="outline"
                size="sm"
                onClick={onClose}
                disabled={convertMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleConvert}
                disabled={convertMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-xs"
              >
                {convertMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    Converting...
                  </>
                ) : (
                  <>
                    <GraduationCap className="h-3.5 w-3.5 mr-1.5" />
                    Convert to Student
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
