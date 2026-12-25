import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAge,
  calculateBmi,
  calculateBmrAndTdee,
  calculateWaterIntake,
  calculateDueDate,
  calculateBodyFat,
  calculateIdealWeight,
  calculateDateDifference,
} from './health';
import {
  calculateMortgage,
  calculateLoanEmi,
  calculateCompoundInterest,
  calculateCreditCardPayoff,
  calculateTip,
  calculateOvertime,
  calculateAutoLoan,
  calculateRetirement,
  calculateSalaryConversions,
  calculateFractionOp,
} from './finance';
import { analyzeText } from './productivity';
import { formatAndValidateJson, encodeBase64Utf8, decodeBase64Utf8, generatePassword, contrastRatio } from './developer';
import { convertUnit } from './converters';
import {
  calculateDiscount,
  calculateGpa,
  calculateSalesTax,
  calculateStandardDeviation,
  parseNumericDataset,
} from './extras';

test('health calculators compute verified results and reject invalid bounds', () => {
  const age = calculateAge('1995-05-10', '2026-05-10');
  assert.ok(age);
  assert.equal(age.years, 31);
  assert.equal(age.months, 0);
  assert.equal(age.days, 0);
  assert.equal(calculateAge('2030-01-01', '2026-01-01'), null);

  const bmi = calculateBmi(70, 175);
  assert.ok(bmi);
  assert.equal(bmi.bmi, 22.9);
  assert.equal(bmi.category, 'Normal weight');

  const bmr = calculateBmrAndTdee('male', 30, 75, 180);
  assert.ok(bmr);
  assert.equal(bmr.mifflinStJeor, 1730);

  const water = calculateWaterIntake(70, 30, 'temperate');
  assert.ok(water);
  assert.equal(water.liters, 2.66);

  const due = calculateDueDate('2026-01-01', 28, '2026-03-12');
  assert.ok(due);
  assert.equal(due.estimatedDueDate, '2026-10-08');
  assert.equal(due.gestationalWeeks, 10);

  const bf = calculateBodyFat({ sex: 'male', weightKg: 80, heightCm: 178, neckCm: 38, waistCm: 84 });
  assert.ok(bf);
  assert.ok(bf.bodyFatPct > 10 && bf.bodyFatPct < 20);

  const iw = calculateIdealWeight('male', 180);
  assert.ok(iw);
  assert.ok(iw.robinsonKg > 70 && iw.devineKg > 70);

  const dd = calculateDateDifference('2026-01-01', '2026-01-08');
  assert.ok(dd);
  assert.equal(dd.totalDays, 7);
  assert.equal(dd.weekdays, 5);
  assert.equal(dd.weekendDays, 2);
});

test('financial & math calculators compute mortgage, auto loan, retirement, salary, EMI, fractions, and overtime', () => {
  const mortgage = calculateMortgage({
    homePrice: 500000,
    downPayment: 100000,
    annualRatePct: 6.5,
    years: 30,
  });
  assert.ok(mortgage);
  assert.equal(mortgage.loanAmount, 400000);
  assert.equal(mortgage.monthlyPrincipalAndInterest, 2528.27);
  assert.equal(mortgage.schedule.length, 30);
  assert.equal(mortgage.schedule[29].endingBalance, 0);

  const emi = calculateLoanEmi(10000, 12, 12);
  assert.ok(emi);
  assert.equal(emi.emi, 888.49);

  const auto = calculateAutoLoan({
    vehiclePrice: 35000,
    downPayment: 5000,
    tradeInValue: 4000,
    salesTaxPct: 7,
    annualRatePct: 6,
    months: 60,
    titleFees: 500,
  });
  assert.ok(auto);
  assert.equal(auto.salesTaxAmount, 2170);
  assert.equal(auto.loanPrincipal, 28670);

  const ret = calculateRetirement({
    currentAge: 30,
    retirementAge: 65,
    currentSavings: 50000,
    monthlyContribution: 1000,
    annualReturnPct: 7,
    inflationPct: 2.5,
  });
  assert.ok(ret);
  assert.equal(ret.yearsToGrow, 35);
  assert.ok(ret.nominalBalance > 2000000);

  const sal = calculateSalaryConversions({
    amount: 50,
    basis: 'hourly',
    hoursPerWeek: 40,
    daysPerWeek: 5,
    weeksPerYear: 52,
  });
  assert.ok(sal);
  assert.equal(sal.annual, 104000);
  assert.equal(sal.biweekly, 4000);

  const frac = calculateFractionOp(1, 2, 1, 3, '+');
  assert.ok(frac);
  assert.equal(frac.num, 5);
  assert.equal(frac.den, 6);
  assert.equal(frac.mixed, '5/6');

  const compound = calculateCompoundInterest({
    principal: 10000,
    monthlyContribution: 0,
    annualRatePct: 10,
    years: 10,
    compoundsPerYear: 1,
  });
  assert.ok(compound);
  assert.ok(Math.abs(compound.finalBalance - 25937.42) < 1);

  const ccImpossible = calculateCreditCardPayoff(5000, 24, 50);
  assert.ok(ccImpossible);
  assert.equal(ccImpossible.impossible, true);

  const tip = calculateTip(100, 18, 2);
  assert.ok(tip);
  assert.equal(tip.totalAmount, 118);
  assert.equal(tip.perPersonTotal, 59);

  const ot = calculateOvertime({ hourlyRate: 30, regularHours: 40, overtimeHours: 10, overtimeMultiplier: 1.5 });
  assert.ok(ot);
  assert.equal(ot.totalPay, 1650);
});

test('text, developer, and unit converter utilities work accurately', () => {
  const textStats = analyzeText('Hello world. Precision calculators work locally!');
  assert.equal(textStats.words, 6);
  assert.equal(textStats.sentences, 2);

  const jsonOk = formatAndValidateJson('{"b":1,"a":2}', 2, true);
  assert.equal(jsonOk.valid, true);
  assert.equal(jsonOk.minified, '{"a":2,"b":1}');

  const jsonBad = formatAndValidateJson('{bad json');
  assert.equal(jsonBad.valid, false);

  const b64 = encodeBase64Utf8('CalcQuick π');
  const decoded = decodeBase64Utf8(b64);
  assert.equal(decoded.ok, true);
  if (decoded.ok) assert.equal(decoded.text, 'CalcQuick π');

  const pw = generatePassword({
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
  });
  assert.equal(pw.password.length, 20);
  assert.ok(pw.entropyBits > 100);

  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);

  assert.equal(convertUnit('temperature', 100, 'c', 'f'), 212);
  assert.equal(convertUnit('length', 1, 'km', 'm'), 1000);
  assert.equal(convertUnit('data', 1, 'GiB', 'MiB'), 1024);
});

test('GPA, discount, sales tax, and standard deviation calculators are accurate', () => {
  const gpa = calculateGpa(
    [
      { credits: 4, grade: 'A' },
      { credits: 3, grade: 'B' },
    ],
    3.5,
    30
  );
  assert.ok(gpa);
  assert.equal(gpa.semesterCredits, 7);
  assert.equal(gpa.semesterGpa, 3.571);
  assert.equal(gpa.totalCredits, 37);

  const disc = calculateDiscount(100, 20, 10, 8);
  assert.ok(disc);
  assert.equal(disc.discountedSubtotal, 72);
  assert.equal(disc.taxAmount, 5.76);
  assert.equal(disc.finalPrice, 77.76);

  const taxAdd = calculateSalesTax(200, 7.5, 'add');
  assert.ok(taxAdd);
  assert.equal(taxAdd.taxAmount, 15);
  assert.equal(taxAdd.grossPrice, 215);

  const taxRev = calculateSalesTax(215, 7.5, 'reverse');
  assert.ok(taxRev);
  assert.equal(taxRev.netPrice, 200);
  assert.equal(taxRev.taxAmount, 15);

  const dataset = parseNumericDataset('10, 12, 23, 23, 16, 23, 21, 16');
  const stats = calculateStandardDeviation(dataset);
  assert.ok(stats);
  assert.equal(stats.count, 8);
  assert.equal(stats.mean, 18);
  assert.ok(Math.abs(stats.populationStdDev - 4.898979) < 0.001);
});

test('calculators enforce upper bounds, reject NaN/negative inputs, and handle multi-decade spans in O(1)', () => {
  // Huge years / rates are safely rejected instead of hanging loops
  assert.equal(calculateMortgage({ homePrice: 500000, downPayment: 100000, annualRatePct: 6.5, years: 999999 }), null);
  assert.equal(calculateMortgage({ homePrice: 500000, downPayment: 100000, annualRatePct: 2000, years: 30 }), null);
  assert.equal(calculateMortgage({ homePrice: NaN, downPayment: 0, annualRatePct: 5, years: 30 }), null);
  assert.equal(calculateLoanEmi(10000, 12, 999999), null);
  assert.equal(calculateCompoundInterest({ principal: 1000, monthlyContribution: 100, annualRatePct: 7, years: 999, compoundsPerYear: 12 }), null);
  assert.equal(calculateRetirement({ currentAge: 30, retirementAge: 999, currentSavings: 1000, monthlyContribution: 100, annualReturnPct: 7, inflationPct: 2 }), null);
  assert.equal(calculateCreditCardPayoff(5000, 2000, 100), null);

  // Health bounds & invalid cycle length
  assert.equal(calculateBmi(-70, 175), null);
  assert.equal(calculateBmi(5000, 175), null);
  assert.equal(calculateDueDate('2026-01-01', 5), null);
  assert.equal(calculateDueDate('2026-01-01', 90), null);

  // Converter overflow guard
  assert.equal(convertUnit('data', 1e308, 'TB', 'B'), null);

  // Multi-century date span executes accurately in O(1)
  const century = calculateDateDifference('1900-01-01', '2100-01-01');
  assert.ok(century);
  assert.equal(century.years, 200);
  assert.equal(century.weekdays + century.weekendDays, century.totalDays);
});

test('audit regression tests: 15 vs 30 yr mortgage, 0% APR, fractional years, credit card cap, leap years, DST-safe dates, and NaN guards', () => {
  // Mortgage 15-year vs 30-year ($400k @ 6.5% APR) matching updated FAQ
  const m15 = calculateMortgage({ homePrice: 400000, downPayment: 0, annualRatePct: 6.5, years: 15 });
  const m30 = calculateMortgage({ homePrice: 400000, downPayment: 0, annualRatePct: 6.5, years: 30 });
  assert.ok(m15 && m30);
  assert.equal(m15.monthlyPrincipalAndInterest, 3484.43);
  assert.equal(m15.totalInterest, 227197.3);
  assert.equal(m30.monthlyPrincipalAndInterest, 2528.27);
  assert.equal(m30.totalInterest, 510177.95);
  assert.equal(Number((m15.monthlyPrincipalAndInterest - m30.monthlyPrincipalAndInterest).toFixed(2)), 956.16);
  assert.equal(Number((m30.totalInterest - m15.totalInterest).toFixed(2)), 282980.65);

  // 0% interest loans & mortgages
  const mZero = calculateMortgage({ homePrice: 120000, downPayment: 0, annualRatePct: 0, years: 10 });
  assert.ok(mZero);
  assert.equal(mZero.monthlyPrincipalAndInterest, 1000);
  assert.equal(mZero.totalInterest, 0);
  assert.equal(mZero.schedule[9].endingBalance, 0);

  const emiZero = calculateLoanEmi(12000, 0, 12);
  assert.ok(emiZero);
  assert.equal(emiZero.emi, 1000);
  assert.equal(emiZero.totalInterest, 0);

  // Fractional years no longer truncate schedule early
  const mFrac = calculateMortgage({ homePrice: 155000, downPayment: 0, annualRatePct: 0, years: 15.5 });
  assert.ok(mFrac);
  assert.equal(mFrac.schedule.length, 16);
  assert.equal(mFrac.schedule[15].endingBalance, 0);

  const ciFrac = calculateCompoundInterest({
    principal: 1000,
    monthlyContribution: 100,
    annualRatePct: 0,
    years: 2.5,
    compoundsPerYear: 12,
  });
  assert.ok(ciFrac);
  assert.equal(ciFrac.yearly.length, 3);
  assert.equal(ciFrac.totalContributions, 4000);
  assert.equal(ciFrac.finalBalance, 4000);

  // Credit card payoff exceeding 1,200 months flags impossible rather than silently truncating
  const ccTinyOver = calculateCreditCardPayoff(100000, 12, 1000.001);
  assert.ok(ccTinyOver);
  assert.equal(ccTinyOver.impossible, true);

  // Leap-year Feb 29 birthday does not overflow to Mar 1 in non-leap years
  const leapAge = calculateAge('2000-02-29', '2026-02-27');
  assert.ok(leapAge);
  assert.equal(leapAge.nextBirthdayDays, 1);

  const leapAgeOnDay = calculateAge('2000-02-29', '2024-02-29');
  assert.ok(leapAgeOnDay);
  assert.equal(leapAgeOnDay.years, 24);
  assert.equal(leapAgeOnDay.months, 0);
  assert.equal(leapAgeOnDay.days, 0);
  assert.equal(leapAgeOnDay.nextBirthdayDays, 0);

  // DST-safe due date across US spring-forward and fall-back transitions
  const dueDst = calculateDueDate('2026-03-01', 28, '2026-03-15');
  assert.ok(dueDst);
  assert.equal(dueDst.estimatedDueDate, '2026-12-06');
  assert.equal(dueDst.gestationalWeeks, 2);

  // Invalid calendar date rejected (Feb 30 does not roll into March)
  assert.equal(calculateAge('2026-02-30', '2026-05-01'), null);
  assert.equal(calculateDateDifference('2026-02-30', '2026-05-01'), null);

  // BMR/TDEE guide worked examples match exactly
  const exA = calculateBmrAndTdee('male', 30, 75, 180);
  assert.ok(exA);
  assert.equal(exA.mifflinStJeor, 1730);
  assert.equal(exA.harrisBenedict, 1787);
  assert.equal(exA.tdeeSedentary, 2076);
  assert.equal(exA.tdeeLight, 2379);
  assert.equal(exA.tdeeModerate, 2682);
  assert.equal(exA.tdeeActive, 2984);
  assert.equal(exA.tdeeVeryActive, 3287);

  const exB = calculateBmrAndTdee('female', 30, 65, 165);
  assert.ok(exB);
  assert.equal(exB.mifflinStJeor, 1370);
  assert.equal(exB.harrisBenedict, 1430);
  assert.equal(exB.tdeeModerate, 2124);

  // NaN / Infinity guards in GPA and Discount
  assert.equal(calculateGpa([{ credits: 3, grade: 'A' }], NaN, 10), null);
  assert.equal(calculateGpa([{ credits: 3, grade: 'A' }], 3.5, Infinity), null);
  assert.equal(calculateDiscount(100, NaN, 0, 0), null);
  assert.equal(calculateDiscount(100, 10, NaN, 0), null);
  assert.equal(calculateDiscount(100, 10, 0, Infinity), null);

  // Converter unit round-trip checks
  assert.equal(convertUnit('temperature', -40, 'c', 'f'), -40);
  assert.equal(convertUnit('temperature', 0, 'c', 'k'), 273.15);
  assert.equal(convertUnit('weight', 1, 'lb', 'oz'), 16);
});


