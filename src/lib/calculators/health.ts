export interface AgeResult {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  totalHours: number;
  nextBirthdayDays: number;
}

function parseIsoUtc(dateStr: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}

function formatIsoUtc(dt: Date): string {
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function calculateAge(birthDateStr: string, targetDateStr?: string): AgeResult | null {
  if (!birthDateStr) return null;
  const birth = parseIsoUtc(birthDateStr);
  const target = targetDateStr
    ? parseIsoUtc(targetDateStr)
    : (() => {
        const now = new Date();
        return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
      })();

  if (!birth || !target || birth.getTime() > target.getTime()) {
    return null;
  }

  let years = target.getUTCFullYear() - birth.getUTCFullYear();
  let months = target.getUTCMonth() - birth.getUTCMonth();
  let days = target.getUTCDate() - birth.getUTCDate();

  if (days < 0) {
    months--;
    const prevMonthDays = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), 0)).getUTCDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const diffMs = target.getTime() - birth.getTime();
  const totalDays = Math.floor(diffMs / 86400000);
  const totalWeeks = Math.floor(totalDays / 7);
  const totalHours = totalDays * 24;

  const makeBirthdayUtc = (year: number) => {
    const bm = birth.getUTCMonth();
    const bd = birth.getUTCDate();
    // For Feb 29 birthdays in non-leap years, celebrate on Feb 28 rather than overflowing to Mar 1
    if (bm === 1 && bd === 29 && !isLeapYear(year)) {
      return new Date(Date.UTC(year, 1, 28));
    }
    return new Date(Date.UTC(year, bm, bd));
  };

  let nextBday = makeBirthdayUtc(target.getUTCFullYear());
  if (nextBday.getTime() < target.getTime()) {
    nextBday = makeBirthdayUtc(target.getUTCFullYear() + 1);
  }
  const nextBirthdayDays = Math.round((nextBday.getTime() - target.getTime()) / 86400000);

  return { years, months, days, totalDays, totalWeeks, totalHours, nextBirthdayDays };
}

export interface BmiResult {
  bmi: number;
  category: 'Underweight' | 'Normal weight' | 'Overweight' | 'Obesity Class I' | 'Obesity Class II' | 'Obesity Class III';
  healthyMinKg: number;
  healthyMaxKg: number;
  ponduralIndex: number;
}

export function calculateBmi(weightKg: number, heightCm: number): BmiResult | null {
  if (![weightKg, heightCm].every(Number.isFinite) || weightKg <= 0 || weightKg > 1000 || heightCm <= 20 || heightCm > 300) {
    return null;
  }
  const hM = heightCm / 100;
  const bmi = Number((weightKg / (hM * hM)).toFixed(1));
  let category: BmiResult['category'] = 'Normal weight';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 25) category = 'Normal weight';
  else if (bmi < 30) category = 'Overweight';
  else if (bmi < 35) category = 'Obesity Class I';
  else if (bmi < 40) category = 'Obesity Class II';
  else category = 'Obesity Class III';

  const healthyMinKg = Number((18.5 * hM * hM).toFixed(1));
  const healthyMaxKg = Number((24.9 * hM * hM).toFixed(1));
  const ponduralIndex = Number((weightKg / Math.pow(hM, 3)).toFixed(1));

  return { bmi, category, healthyMinKg, healthyMaxKg, ponduralIndex };
}

export interface BmrResult {
  mifflinStJeor: number;
  harrisBenedict: number;
  tdeeSedentary: number;
  tdeeLight: number;
  tdeeModerate: number;
  tdeeActive: number;
  tdeeVeryActive: number;
}

export function calculateBmrAndTdee(
  sex: 'male' | 'female',
  age: number,
  weightKg: number,
  heightCm: number
): BmrResult | null {
  if (
    ![age, weightKg, heightCm].every(Number.isFinite) ||
    age <= 0 ||
    age > 120 ||
    weightKg <= 0 ||
    weightKg > 1000 ||
    heightCm <= 30 ||
    heightCm > 300
  ) {
    return null;
  }
  const mifflin =
    sex === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

  const harris =
    sex === 'male'
      ? 13.397 * weightKg + 4.799 * heightCm - 5.677 * age + 88.362
      : 9.247 * weightKg + 3.098 * heightCm - 4.33 * age + 447.593;

  const round = Math.round;
  return {
    mifflinStJeor: round(mifflin),
    harrisBenedict: round(harris),
    tdeeSedentary: round(mifflin * 1.2),
    tdeeLight: round(mifflin * 1.375),
    tdeeModerate: round(mifflin * 1.55),
    tdeeActive: round(mifflin * 1.725),
    tdeeVeryActive: round(mifflin * 1.9),
  };
}

export function calculateWaterIntake(
  weightKg: number,
  exerciseMinutes: number,
  climate: 'temperate' | 'warm' | 'hot'
): { liters: number; ounces: number; cups250ml: number } | null {
  if (
    ![weightKg, exerciseMinutes].every(Number.isFinite) ||
    weightKg <= 0 ||
    weightKg > 1000 ||
    exerciseMinutes < 0 ||
    exerciseMinutes > 1440
  ) {
    return null;
  }
  const baseMl = weightKg * 33;
  const exerciseMl = (exerciseMinutes / 30) * 350;
  const climateMultiplier = climate === 'hot' ? 1.15 : climate === 'warm' ? 1.07 : 1;
  const totalMl = (baseMl + exerciseMl) * climateMultiplier;
  const liters = Number((totalMl / 1000).toFixed(2));
  const ounces = Math.round(totalMl / 29.5735);
  const cups250ml = Number((totalMl / 250).toFixed(1));
  return { liters, ounces, cups250ml };
}

export interface DueDateResult {
  estimatedDueDate: string;
  gestationalWeeks: number;
  gestationalDays: number;
  trimester: 1 | 2 | 3;
  daysRemaining: number;
}

export function calculateDueDate(lmpDateStr: string, cycleLength = 28, todayStr?: string): DueDateResult | null {
  if (!lmpDateStr || !Number.isFinite(cycleLength) || cycleLength < 18 || cycleLength > 45) return null;
  const lmp = parseIsoUtc(lmpDateStr);
  if (!lmp) return null;
  const today = todayStr
    ? parseIsoUtc(todayStr)
    : (() => {
        const now = new Date();
        return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
      })();
  if (!today) return null;

  const cycleAdjustment = Math.round(cycleLength - 28);
  const edd = new Date(lmp.getTime() + (280 + cycleAdjustment) * 86400000);

  const elapsedDays = Math.max(0, Math.floor((today.getTime() - lmp.getTime()) / 86400000));
  const gestationalWeeks = Math.floor(elapsedDays / 7);
  const gestationalDays = elapsedDays % 7;
  const trimester: 1 | 2 | 3 = gestationalWeeks < 13 ? 1 : gestationalWeeks < 27 ? 2 : 3;
  const daysRemaining = Math.max(0, Math.round((edd.getTime() - today.getTime()) / 86400000));

  return {
    estimatedDueDate: formatIsoUtc(edd),
    gestationalWeeks,
    gestationalDays,
    trimester,
    daysRemaining,
  };
}

export function calculateBodyFat(params: {
  sex: 'male' | 'female';
  weightKg: number;
  heightCm: number;
  neckCm: number;
  waistCm: number;
  hipCm?: number;
}): {
  bodyFatPct: number;
  fatMassKg: number;
  leanMassKg: number;
  category: string;
} | null {
  const { sex, weightKg, heightCm, neckCm, waistCm, hipCm = 0 } = params;
  if (
    ![weightKg, heightCm, neckCm, waistCm, hipCm].every(Number.isFinite) ||
    weightKg <= 0 ||
    weightKg > 1000 ||
    heightCm <= 30 ||
    heightCm > 300 ||
    neckCm <= 0 ||
    waistCm <= 0
  ) {
    return null;
  }

  let bf = 0;
  if (sex === 'male') {
    const diff = waistCm - neckCm;
    if (diff <= 0) return null;
    bf = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(heightCm)) - 450;
  } else {
    if (hipCm <= 0) return null;
    const sum = waistCm + hipCm - neckCm;
    if (sum <= 0) return null;
    bf = 495 / (1.29579 - 0.35004 * Math.log10(sum) + 0.221 * Math.log10(heightCm)) - 450;
  }

  const clamped = Math.max(2, Math.min(70, bf));
  const fatMassKg = weightKg * (clamped / 100);
  const leanMassKg = weightKg - fatMassKg;
  let category = 'Fitness';
  if (sex === 'male') {
    if (clamped < 6) category = 'Essential Fat';
    else if (clamped < 14) category = 'Athletes';
    else if (clamped < 18) category = 'Fitness';
    else if (clamped < 25) category = 'Average';
    else category = 'Obese Range';
  } else {
    if (clamped < 14) category = 'Essential Fat';
    else if (clamped < 21) category = 'Athletes';
    else if (clamped < 25) category = 'Fitness';
    else if (clamped < 32) category = 'Average';
    else category = 'Obese Range';
  }

  return {
    bodyFatPct: Number(clamped.toFixed(1)),
    fatMassKg: Number(fatMassKg.toFixed(1)),
    leanMassKg: Number(leanMassKg.toFixed(1)),
    category,
  };
}

export function calculateIdealWeight(sex: 'male' | 'female', heightCm: number): {
  robinsonKg: number;
  millerKg: number;
  devineKg: number;
  hamwiKg: number;
  bmiMinKg: number;
  bmiMaxKg: number;
} | null {
  if (!Number.isFinite(heightCm) || heightCm < 120 || heightCm > 250) return null;
  const inchesOver5Ft = Math.max(0, heightCm / 2.54 - 60);
  const robinsonKg = sex === 'male' ? 52 + 1.9 * inchesOver5Ft : 49 + 1.7 * inchesOver5Ft;
  const millerKg = sex === 'male' ? 56.2 + 1.41 * inchesOver5Ft : 53.1 + 1.36 * inchesOver5Ft;
  const devineKg = sex === 'male' ? 50 + 2.3 * inchesOver5Ft : 45.5 + 2.3 * inchesOver5Ft;
  const hamwiKg = sex === 'male' ? 48 + 2.7 * inchesOver5Ft : 45.5 + 2.2 * inchesOver5Ft;
  const hM = heightCm / 100;
  return {
    robinsonKg: Number(robinsonKg.toFixed(1)),
    millerKg: Number(millerKg.toFixed(1)),
    devineKg: Number(devineKg.toFixed(1)),
    hamwiKg: Number(hamwiKg.toFixed(1)),
    bmiMinKg: Number((18.5 * hM * hM).toFixed(1)),
    bmiMaxKg: Number((24.9 * hM * hM).toFixed(1)),
  };
}

export function calculateDateDifference(startStr: string, endStr: string): {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  weekdays: number;
  weekendDays: number;
} | null {
  if (!startStr || !endStr) return null;
  const d1 = parseIsoUtc(startStr);
  const d2 = parseIsoUtc(endStr);
  if (!d1 || !d2) return null;

  const start = d1.getTime() <= d2.getTime() ? d1 : d2;
  const end = d1.getTime() <= d2.getTime() ? d2 : d1;
  const ageRes = calculateAge(formatIsoUtc(start), formatIsoUtc(end));
  if (!ageRes) return null;

  const totalDays = ageRes.totalDays;
  const fullWeeks = Math.floor(totalDays / 7);
  const remDays = totalDays % 7;
  let weekdays = fullWeeks * 5;
  let weekendDays = fullWeeks * 2;
  const startDow = start.getUTCDay();
  for (let i = 0; i < remDays; i++) {
    const dow = (startDow + i) % 7;
    if (dow === 0 || dow === 6) weekendDays++;
    else weekdays++;
  }

  return {
    years: ageRes.years,
    months: ageRes.months,
    days: ageRes.days,
    totalDays,
    weekdays,
    weekendDays,
  };
}

