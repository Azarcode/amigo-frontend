'use client';

import React, { useMemo } from 'react';
import { SearchableSelect, SelectOption } from '@/components/common/SearchableSelect';
import {
  useColleges,
  useCourses,
  useFeeStructures,
} from '@/features/education/hooks/useEducation';
import { findMatchingFeeStructure } from '@/features/students/utils/feeStructure';

export interface CollegeCourseFieldsProps {
  collegeValue: string;
  courseValue: string;
  academicYear?: string | null;
  onCollegeChange: (collegeName: string) => void;
  onCourseChange: (
    courseName: string,
    matchedStructure?: any,
    inferredCollegeName?: string,
  ) => void;
  collegeLabel?: string;
  courseLabel?: string;
  collegePlaceholder?: string;
  coursePlaceholder?: string;
  collegeError?: string;
  courseError?: string;
}

const COURSE_COLLEGE_DELIMITER = '@@COL@@';

export function CollegeCourseFields({
  collegeValue,
  courseValue,
  academicYear,
  onCollegeChange,
  onCourseChange,
  collegeLabel = 'College',
  courseLabel = 'Course',
  collegePlaceholder = 'Search and select college...',
  coursePlaceholder = 'Search and select course...',
  collegeError,
  courseError,
}: CollegeCourseFieldsProps) {
  const { data: collegesData, isLoading: isLoadingColleges } = useColleges({ limit: 300 });
  const { data: allCourses = [], isLoading: isLoadingCourses } = useCourses();
  const { data: feeStructures = [], isLoading: isLoadingStructures } = useFeeStructures();

  const colleges = useMemo(() => collegesData?.data || [], [collegesData?.data]);

  const selectedCollege = useMemo(() => {
    const target = collegeValue.trim().toLowerCase();
    if (!target) return undefined;
    return colleges.find((c: any) => c.name?.trim().toLowerCase() === target);
  }, [colleges, collegeValue]);

  const collegeOptions: SelectOption[] = useMemo(() => {
    const list: SelectOption[] = colleges.map((c: any) => {
      const structures = c.feeStructures || [];
      const uniqueCourseCount = new Set(
        structures.map((fs: any) => fs.courseId).filter(Boolean),
      ).size;
      return {
        value: c.name,
        label: c.name,
        subLabel: [c.city, c.state].filter(Boolean).join(', ') || undefined,
        badge: `${uniqueCourseCount} ${uniqueCourseCount === 1 ? 'course' : 'courses'}`,
      };
    });

    if (
      collegeValue.trim() &&
      !list.some((opt) => opt.value.toLowerCase() === collegeValue.trim().toLowerCase())
    ) {
      list.unshift({
        value: collegeValue.trim(),
        label: collegeValue.trim(),
        subLabel: 'Saved value',
      });
    }

    return list;
  }, [colleges, collegeValue]);

  const courseOptions: SelectOption[] = useMemo(() => {
    const options: SelectOption[] = [];

    if (selectedCollege) {
      // Only courses associated with the selected college
      const seenCourseNames = new Set<string>();
      const collegeStructures = feeStructures.filter(
        (fs: any) =>
          fs.collegeId === selectedCollege.id ||
          fs.college?.name?.trim().toLowerCase() === selectedCollege.name.trim().toLowerCase(),
      );

      for (const fs of collegeStructures) {
        const cname = fs.course?.name?.trim();
        if (!cname) continue;
        const key = cname.toLowerCase();
        if (seenCourseNames.has(key)) continue;
        seenCourseNames.add(key);

        const matchForYear =
          findMatchingFeeStructure(
            collegeStructures,
            selectedCollege.name,
            cname,
            academicYear,
          ) || fs;
        const yrs = matchForYear.durationYears || matchForYear.yearlyFees?.length || 1;
        options.push({
          value: cname,
          label: cname,
          subLabel: selectedCollege.name,
          badge: `${yrs} ${yrs === 1 ? 'Year' : 'Years'}`,
        });
      }
    } else {
      // When no college is selected, display all course offerings tagged with offering college
      const seenPairs = new Set<string>();
      for (const fs of feeStructures) {
        const cname = fs.course?.name?.trim();
        const colName = fs.college?.name?.trim();
        if (!cname || !colName) continue;
        const pairKey = `${cname.toLowerCase()}::${colName.toLowerCase()}`;
        if (seenPairs.has(pairKey)) continue;
        seenPairs.add(pairKey);

        const yrs = fs.durationYears || fs.yearlyFees?.length || 1;
        options.push({
          value: `${cname}${COURSE_COLLEGE_DELIMITER}${colName}`,
          label: cname,
          subLabel: `Offered by: ${colName}`,
          badge: `${yrs} ${yrs === 1 ? 'Year' : 'Years'}`,
        });
      }

      // Include any standalone courses that are not linked to a college yet
      for (const course of allCourses) {
        const cname = course.name?.trim();
        if (!cname) continue;
        const hasLinkedOffering = feeStructures.some(
          (fs: any) => fs.course?.name?.trim().toLowerCase() === cname.toLowerCase(),
        );
        if (!hasLinkedOffering) {
          options.push({
            value: cname,
            label: cname,
            subLabel: course.stream || 'No college assigned yet',
            badge: course.duration || undefined,
          });
        }
      }
    }

    if (courseValue.trim()) {
      const normalizedCourse = courseValue.trim().toLowerCase();
      const existsInOptions = options.some((opt) => {
        const rawCourse = opt.value.split(COURSE_COLLEGE_DELIMITER)[0].trim().toLowerCase();
        return rawCourse === normalizedCourse;
      });
      if (!existsInOptions) {
        options.unshift({
          value: courseValue.trim(),
          label: courseValue.trim(),
          subLabel: selectedCollege ? 'Not in selected college' : 'Saved value',
        });
      }
    }

    return options;
  }, [selectedCollege, feeStructures, allCourses, academicYear, courseValue]);

  const effectiveCourseSelectValue = useMemo(() => {
    if (!courseValue.trim()) return '';
    if (selectedCollege) {
      const match = courseOptions.find(
        (opt) => opt.value.toLowerCase() === courseValue.trim().toLowerCase(),
      );
      return match ? match.value : courseValue.trim();
    }
    const exactMatch = courseOptions.find(
      (opt) =>
        opt.value.split(COURSE_COLLEGE_DELIMITER)[0].trim().toLowerCase() ===
        courseValue.trim().toLowerCase(),
    );
    return exactMatch ? exactMatch.value : courseValue.trim();
  }, [courseValue, selectedCollege, courseOptions]);

  const handleCollegeSelect = (nextCollege: string) => {
    onCollegeChange(nextCollege);
    if (!nextCollege) return;

    // Reconcile course if already selected, or auto-select when the college has a single course
    if (courseValue.trim()) {
      const matched = findMatchingFeeStructure(
        feeStructures,
        nextCollege,
        courseValue,
        academicYear,
      );
      if (matched) {
        onCourseChange(matched.course?.name || courseValue, matched, nextCollege);
        return;
      }
    }

    const collegeOfferings = feeStructures.filter(
      (fs: any) => fs.college?.name?.trim().toLowerCase() === nextCollege.trim().toLowerCase(),
    );
    const uniqueCourseKeys = Array.from(
      new Set(
        collegeOfferings
          .map((fs: any) => fs.course?.name?.trim().toLowerCase())
          .filter(Boolean),
      ),
    );
    if (uniqueCourseKeys.length === 1) {
      const soleCourseName = collegeOfferings[0].course?.name?.trim() || '';
      const matchedSole =
        findMatchingFeeStructure(feeStructures, nextCollege, soleCourseName, academicYear) ||
        collegeOfferings[0];
      onCourseChange(soleCourseName, matchedSole, nextCollege);
      return;
    }

    if (courseValue.trim()) {
      onCourseChange('', undefined, nextCollege);
    }
  };

  const handleCourseSelect = (selectedValue: string) => {
    if (!selectedValue) {
      onCourseChange('', undefined);
      return;
    }

    if (selectedValue.includes(COURSE_COLLEGE_DELIMITER)) {
      const [chosenCourse, offeringCollege] = selectedValue.split(COURSE_COLLEGE_DELIMITER);
      const matched = findMatchingFeeStructure(
        feeStructures,
        offeringCollege,
        chosenCourse,
        academicYear,
      );
      onCollegeChange(offeringCollege);
      onCourseChange(chosenCourse, matched, offeringCollege);
      return;
    }

    const matched = selectedCollege
      ? findMatchingFeeStructure(
          feeStructures,
          selectedCollege.name,
          selectedValue,
          academicYear,
        )
      : undefined;
    onCourseChange(selectedValue, matched, selectedCollege?.name);
  };

  return (
    <>
      <SearchableSelect
        label={collegeLabel}
        options={collegeOptions}
        value={selectedCollege?.name || collegeValue || ''}
        onChange={handleCollegeSelect}
        allowUnassigned
        unassignedLabel="All / No College"
        isLoading={isLoadingColleges}
        placeholder={collegePlaceholder}
        searchPlaceholder="Search college by name or city..."
        error={collegeError}
      />

      <SearchableSelect
        label={courseLabel}
        options={courseOptions}
        value={effectiveCourseSelectValue}
        onChange={handleCourseSelect}
        allowUnassigned
        unassignedLabel="No Course Selected"
        isLoading={isLoadingCourses || isLoadingStructures}
        placeholder={
          selectedCollege
            ? `Select course in ${selectedCollege.name}...`
            : coursePlaceholder
        }
        searchPlaceholder={
          selectedCollege
            ? `Search courses offered by ${selectedCollege.name}...`
            : 'Search course name or offering college...'
        }
        error={courseError}
      />
    </>
  );
}
