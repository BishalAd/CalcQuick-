export const GRADE_POINTS: Record<string, number> = {
  'A+': 4.0,
  A: 4.0,
  'A-': 3.7,
  'B+': 3.3,
  B: 3.0,
  'B-': 2.7,
  'C+': 2.3,
  C: 2.0,
  'C-': 1.7,
  'D+': 1.3,
  D: 1.0,
  'D-': 0.7,
  F: 0.0,
};

export interface CourseItem {
  credits: number;
  grade: string;
}

export interface GpaResult {
  semesterGpa: number;
  semesterCredits: number;
  semesterQualityPoints: number;
  cumulativeGpa: number;
  totalCredits: number;
}

export function calculateGpa(
  courses: CourseItem[],
  priorGpa = 0,
  priorCredits = 0
): GpaResult | null {
  if (
    !Number.isFinite(priorGpa) ||
    !Number.isFinite(priorCredits) ||
    priorGpa < 0 ||
    priorGpa > 4.0 ||
    priorCredits < 0
  ) {
    return null;
  }
  let semesterCredits = 0;
  let semesterQualityPoints = 0;

  for (const c of courses) {
    const pts = GRADE_POINTS[c.grade];
    if (!Number.isFinite(c.credits) || c.credits <= 0 || pts === undefined) continue;
    semesterCredits += c.credits;
    semesterQualityPoints += c.credits * pts;
  }

  if (semesterCredits === 0 && priorCredits === 0) return null;
  const semesterGpa = semesterCredits > 0 ? semesterQualityPoints / semesterCredits : 0;
  const totalCredits = semesterCredits + priorCredits;
  const totalQualityPoints = semesterQualityPoints + priorGpa * priorCredits;
  const cumulativeGpa = totalCredits > 0 ? totalQualityPoints / totalCredits : 0;

  return {
    semesterGpa: Number(semesterGpa.toFixed(3)),
    semesterCredits: Number(semesterCredits.toFixed(2)),
    semesterQualityPoints: Number(semesterQualityPoints.toFixed(2)),
    cumulativeGpa: Number(cumulativeGpa.toFixed(3)),
    totalCredits: Number(totalCredits.toFixed(2)),
  };
}

export interface DiscountResult {
  originalPrice: number;
  discountAmount: number;
  discountedSubtotal: number;
  taxAmount: number;
  finalPrice: number;
  effectiveDiscountPct: number;
}

export function calculateDiscount(
  price: number,
  discount1Pct: number,
  discount2Pct = 0,
  taxPct = 0
): DiscountResult | null {
  if (
    ![price, discount1Pct, discount2Pct, taxPct].every(Number.isFinite) ||
    price < 0 ||
    discount1Pct < 0 ||
    discount1Pct > 100 ||
    discount2Pct < 0 ||
    discount2Pct > 100 ||
    taxPct < 0 ||
    taxPct > 100
  ) {
    return null;
  }
  const afterFirst = price * (1 - discount1Pct / 100);
  const discountedSubtotal = afterFirst * (1 - discount2Pct / 100);
  const discountAmount = price - discountedSubtotal;
  const taxAmount = discountedSubtotal * (taxPct / 100);
  const finalPrice = discountedSubtotal + taxAmount;
  const effectiveDiscountPct = price > 0 ? (discountAmount / price) * 100 : 0;

  return {
    originalPrice: Number(price.toFixed(2)),
    discountAmount: Number(discountAmount.toFixed(2)),
    discountedSubtotal: Number(discountedSubtotal.toFixed(2)),
    taxAmount: Number(taxAmount.toFixed(2)),
    finalPrice: Number(finalPrice.toFixed(2)),
    effectiveDiscountPct: Number(effectiveDiscountPct.toFixed(2)),
  };
}

export interface SalesTaxResult {
  netPrice: number;
  taxAmount: number;
  grossPrice: number;
  taxRatePct: number;
}

export function calculateSalesTax(
  amount: number,
  taxRatePct: number,
  mode: 'add' | 'reverse'
): SalesTaxResult | null {
  if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(taxRatePct) || taxRatePct < 0 || taxRatePct > 100) {
    return null;
  }
  if (mode === 'add') {
    const taxAmount = amount * (taxRatePct / 100);
    return {
      netPrice: Number(amount.toFixed(2)),
      taxAmount: Number(taxAmount.toFixed(2)),
      grossPrice: Number((amount + taxAmount).toFixed(2)),
      taxRatePct,
    };
  }
  const netPrice = amount / (1 + taxRatePct / 100);
  const taxAmount = amount - netPrice;
  return {
    netPrice: Number(netPrice.toFixed(2)),
    taxAmount: Number(taxAmount.toFixed(2)),
    grossPrice: Number(amount.toFixed(2)),
    taxRatePct,
  };
}

export interface StandardDeviationResult {
  count: number;
  sum: number;
  mean: number;
  median: number;
  min: number;
  max: number;
  range: number;
  sampleVariance: number;
  sampleStdDev: number;
  populationVariance: number;
  populationStdDev: number;
}

export function parseNumericDataset(raw: string): number[] {
  return raw
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
}

export function calculateStandardDeviation(values: number[]): StandardDeviationResult | null {
  if (values.length === 0) return null;
  const count = values.length;
  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
  const min = sorted[0];
  const max = sorted[count - 1];
  const sqDiffSum = values.reduce((acc, v) => acc + (v - mean) ** 2, 0);
  const populationVariance = sqDiffSum / count;
  const sampleVariance = count > 1 ? sqDiffSum / (count - 1) : 0;

  return {
    count,
    sum: Number(sum.toFixed(6)),
    mean: Number(mean.toFixed(6)),
    median: Number(median.toFixed(6)),
    min,
    max,
    range: Number((max - min).toFixed(6)),
    sampleVariance: Number(sampleVariance.toFixed(6)),
    sampleStdDev: Number(Math.sqrt(sampleVariance).toFixed(6)),
    populationVariance: Number(populationVariance.toFixed(6)),
    populationStdDev: Number(Math.sqrt(populationVariance).toFixed(6)),
  };
}
