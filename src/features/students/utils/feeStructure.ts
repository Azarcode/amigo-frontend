export interface FeeStructureRecord {
  id?: string;
  collegeId?: string;
  courseId?: string;
  academicYear?: string | null;
  durationYears?: number | null;
  yearlyFees?: number[] | null;
  totalFee?: number | null;
  college?: { id?: string; name?: string | null } | null;
  course?: { id?: string; name?: string | null } | null;
}

function normalizeLabel(value?: string | null): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function calculateStructureTotalFee(fs?: FeeStructureRecord | null): number {
  if (!fs) return 0;
  if (Array.isArray(fs.yearlyFees) && fs.yearlyFees.length > 0) {
    return fs.yearlyFees.reduce((sum, val) => sum + Math.max(0, Number(val) || 0), 0);
  }
  return Math.max(0, Number(fs.totalFee || 0));
}

export function findMatchingFeeStructure<T extends FeeStructureRecord>(
  structures: T[] | undefined | null,
  collegeName?: string | null,
  courseName?: string | null,
  academicYear?: string | null,
): T | undefined {
  if (!structures || structures.length === 0) return undefined;
  const targetCollege = normalizeLabel(collegeName);
  const targetCourse = normalizeLabel(courseName);
  if (!targetCollege || !targetCourse) return undefined;

  const matches = structures.filter(
    (fs) =>
      normalizeLabel(fs.college?.name) === targetCollege &&
      normalizeLabel(fs.course?.name) === targetCourse,
  );
  if (matches.length === 0) return undefined;

  const targetYear = normalizeLabel(academicYear);
  if (targetYear) {
    const exactYear = matches.find(
      (fs) => normalizeLabel(fs.academicYear) === targetYear,
    );
    if (exactYear) return exactYear;
  }

  return [...matches].sort((a, b) =>
    (b.academicYear ?? '').localeCompare(a.academicYear ?? ''),
  )[0];
}
