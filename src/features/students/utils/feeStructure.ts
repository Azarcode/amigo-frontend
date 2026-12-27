export interface AdditionalCostItem {
  title: string;
  price: number;
}

export interface FeeStructureRecord {
  id?: string;
  collegeId?: string;
  courseId?: string;
  academicYear?: string | null;
  durationYears?: number | null;
  yearlyFees?: number[] | null;
  additionalCosts?: AdditionalCostItem[] | unknown;
  agentCollectionAmount?: number | null;
  totalFee?: number | null;
  college?: { id?: string; name?: string | null } | null;
  course?: { id?: string; name?: string | null } | null;
}

function normalizeLabel(value?: string | null): string {
  return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

export function normalizeAdditionalCosts(raw: unknown): AdditionalCostItem[] {
  if (!Array.isArray(raw)) return [];
  const items: AdditionalCostItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const record = entry as Record<string, unknown>;
    const title = String(record.title ?? '').trim();
    const rawPrice = Number(record.price ?? 0);
    const price = Number.isFinite(rawPrice) && rawPrice >= 0 ? rawPrice : 0;
    if (!title && price === 0) continue;
    items.push({ title: title || 'Additional Cost', price });
  }
  return items;
}

export function calculateStructureTotalFee(fs?: FeeStructureRecord | null): number {
  if (!fs) return 0;
  const hasYearlyFees = Array.isArray(fs.yearlyFees) && fs.yearlyFees.length > 0;
  const additionalCosts = normalizeAdditionalCosts(fs.additionalCosts);
  if (hasYearlyFees || additionalCosts.length > 0) {
    const yearlySum = hasYearlyFees
      ? fs.yearlyFees!.reduce((sum, val) => sum + Math.max(0, Number(val) || 0), 0)
      : 0;
    const additionalSum = additionalCosts.reduce((sum, item) => sum + item.price, 0);
    return yearlySum + additionalSum;
  }
  return Math.max(0, Number(fs.totalFee || 0));
}

export function getStructureAgentCollectionAmount(fs?: FeeStructureRecord | null): number {
  if (!fs) return 0;
  const direct = Number(fs.agentCollectionAmount ?? 0);
  if (Number.isFinite(direct) && direct > 0) {
    return direct;
  }
  const additionalCosts = normalizeAdditionalCosts(fs.additionalCosts);
  return additionalCosts
    .filter((item) => /\bagent\b/i.test(item.title))
    .reduce((sum, item) => sum + item.price, 0);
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
