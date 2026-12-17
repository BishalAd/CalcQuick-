export interface AmortizationRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export interface MortgageResult {
  loanAmount: number;
  monthlyPrincipalAndInterest: number;
  monthlyTax: number;
  monthlyInsurance: number;
  monthlyHoa: number;
  totalMonthlyPayment: number;
  totalInterest: number;
  totalLoanCost: number;
  schedule: AmortizationRow[];
}

export function calculateMortgage(params: {
  homePrice: number;
  downPayment: number;
  annualRatePct: number;
  years: number;
  annualPropertyTax?: number;
  annualInsurance?: number;
  monthlyHoa?: number;
}): MortgageResult | null {
  const {
    homePrice,
    downPayment,
    annualRatePct,
    years,
    annualPropertyTax = 0,
    annualInsurance = 0,
    monthlyHoa = 0,
  } = params;

  const principal = homePrice - downPayment;
  if (homePrice <= 0 || principal <= 0 || years <= 0 || annualRatePct < 0) return null;

  const totalMonths = Math.round(years * 12);
  const monthlyRate = annualRatePct / 100 / 12;

  let monthlyPI = 0;
  if (monthlyRate === 0) {
    monthlyPI = principal / totalMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, totalMonths);
    monthlyPI = (principal * (monthlyRate * factor)) / (factor - 1);
  }

  let balance = principal;
  const schedule: AmortizationRow[] = [];
  let totalInterest = 0;

  for (let year = 1; year <= years; year++) {
    let yearPrincipal = 0;
    let yearInterest = 0;
    for (let m = 0; m < 12; m++) {
      if (balance <= 0) break;
      const interest = balance * monthlyRate;
      const paidPrincipal = Math.min(balance, monthlyPI - interest);
      balance = Math.max(0, balance - paidPrincipal);
      yearInterest += interest;
      yearPrincipal += paidPrincipal;
      totalInterest += interest;
    }
    schedule.push({
      year,
      principalPaid: Number(yearPrincipal.toFixed(2)),
      interestPaid: Number(yearInterest.toFixed(2)),
      endingBalance: Number(balance.toFixed(2)),
    });
  }

  const monthlyTax = annualPropertyTax / 12;
  const monthlyInsurance = annualInsurance / 12;

  return {
    loanAmount: Number(principal.toFixed(2)),
    monthlyPrincipalAndInterest: Number(monthlyPI.toFixed(2)),
    monthlyTax: Number(monthlyTax.toFixed(2)),
    monthlyInsurance: Number(monthlyInsurance.toFixed(2)),
    monthlyHoa: Number(monthlyHoa.toFixed(2)),
    totalMonthlyPayment: Number((monthlyPI + monthlyTax + monthlyInsurance + monthlyHoa).toFixed(2)),
    totalInterest: Number(totalInterest.toFixed(2)),
    totalLoanCost: Number((principal + totalInterest).toFixed(2)),
    schedule,
  };
}

export function calculateLoanEmi(principal: number, annualRatePct: number, months: number): {
  emi: number;
  totalInterest: number;
  totalPayment: number;
} | null {
  if (principal <= 0 || months <= 0 || annualRatePct < 0) return null;
  const r = annualRatePct / 100 / 12;
  const emi = r === 0 ? principal / months : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalPayment = emi * months;
  const totalInterest = totalPayment - principal;
  return {
    emi: Number(emi.toFixed(2)),
    totalInterest: Number(totalInterest.toFixed(2)),
    totalPayment: Number(totalPayment.toFixed(2)),
  };
}

export interface CompoundRow {
  year: number;
  contributions: number;
  interest: number;
  balance: number;
}

export function calculateCompoundInterest(params: {
  principal: number;
  monthlyContribution: number;
  annualRatePct: number;
  years: number;
  compoundsPerYear: number;
}): {
  finalBalance: number;
  totalContributions: number;
  totalInterest: number;
  yearly: CompoundRow[];
} | null {
  const { principal, monthlyContribution, annualRatePct, years, compoundsPerYear } = params;
  if (principal < 0 || monthlyContribution < 0 || years <= 0 || compoundsPerYear <= 0) return null;

  const r = annualRatePct / 100;
  let balance = principal;
  let totalContributions = principal;
  const yearly: CompoundRow[] = [];

  // Simulate month-by-month using effective monthly rate from compounding frequency
  const effectiveAnnual = Math.pow(1 + r / compoundsPerYear, compoundsPerYear) - 1;
  const monthlyRate = Math.pow(1 + effectiveAnnual, 1 / 12) - 1;

  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyRate) + monthlyContribution;
      totalContributions += monthlyContribution;
    }
    yearly.push({
      year: y,
      contributions: Number(totalContributions.toFixed(2)),
      interest: Number((balance - totalContributions).toFixed(2)),
      balance: Number(balance.toFixed(2)),
    });
  }

  return {
    finalBalance: Number(balance.toFixed(2)),
    totalContributions: Number(totalContributions.toFixed(2)),
    totalInterest: Number((balance - totalContributions).toFixed(2)),
    yearly,
  };
}

export function calculateCreditCardPayoff(
  balance: number,
  aprPct: number,
  monthlyPayment: number
): {
  months: number;
  totalInterest: number;
  totalPaid: number;
  impossible: boolean;
  minRequiredPayment: number;
} | null {
  if (balance <= 0 || aprPct < 0 || monthlyPayment <= 0) return null;
  const monthlyRate = aprPct / 100 / 12;
  const firstMonthInterest = balance * monthlyRate;
  if (monthlyPayment <= firstMonthInterest) {
    return {
      months: Infinity,
      totalInterest: Infinity,
      totalPaid: Infinity,
      impossible: true,
      minRequiredPayment: Number((firstMonthInterest + 1).toFixed(2)),
    };
  }

  let rem = balance;
  let months = 0;
  let totalInterest = 0;
  while (rem > 0.005 && months < 1200) {
    const interest = rem * monthlyRate;
    const pay = Math.min(rem + interest, monthlyPayment);
    totalInterest += interest;
    rem = rem + interest - pay;
    months++;
  }

  return {
    months,
    totalInterest: Number(totalInterest.toFixed(2)),
    totalPaid: Number((balance + totalInterest).toFixed(2)),
    impossible: false,
    minRequiredPayment: Number((firstMonthInterest + 1).toFixed(2)),
  };
}

export function calculateAnnuity(params: {
  startingPrincipal: number;
  annualRatePct: number;
  years: number;
  payoutFrequency: 1 | 4 | 12;
}): {
  periodicPayout: number;
  totalPayouts: number;
  totalInterestEarned: number;
} | null {
  const { startingPrincipal, annualRatePct, years, payoutFrequency } = params;
  if (startingPrincipal <= 0 || years <= 0 || annualRatePct < 0) return null;
  const n = years * payoutFrequency;
  const r = annualRatePct / 100 / payoutFrequency;
  const periodicPayout = r === 0 ? startingPrincipal / n : (startingPrincipal * r) / (1 - Math.pow(1 + r, -n));
  const totalPayouts = periodicPayout * n;
  return {
    periodicPayout: Number(periodicPayout.toFixed(2)),
    totalPayouts: Number(totalPayouts.toFixed(2)),
    totalInterestEarned: Number((totalPayouts - startingPrincipal).toFixed(2)),
  };
}

export function calculateTip(bill: number, tipPct: number, splitCount: number): {
  tipAmount: number;
  totalAmount: number;
  perPersonTotal: number;
  perPersonTip: number;
} | null {
  if (bill < 0 || tipPct < 0 || splitCount < 1) return null;
  const tipAmount = bill * (tipPct / 100);
  const totalAmount = bill + tipAmount;
  return {
    tipAmount: Number(tipAmount.toFixed(2)),
    totalAmount: Number(totalAmount.toFixed(2)),
    perPersonTotal: Number((totalAmount / splitCount).toFixed(2)),
    perPersonTip: Number((tipAmount / splitCount).toFixed(2)),
  };
}

export function calculateOvertime(params: {
  hourlyRate: number;
  regularHours: number;
  overtimeHours: number;
  overtimeMultiplier: number;
}): {
  regularPay: number;
  overtimeRate: number;
  overtimePay: number;
  totalPay: number;
} | null {
  const { hourlyRate, regularHours, overtimeHours, overtimeMultiplier } = params;
  if (hourlyRate < 0 || regularHours < 0 || overtimeHours < 0 || overtimeMultiplier < 1) return null;
  const regularPay = hourlyRate * regularHours;
  const overtimeRate = hourlyRate * overtimeMultiplier;
  const overtimePay = overtimeRate * overtimeHours;
  return {
    regularPay: Number(regularPay.toFixed(2)),
    overtimeRate: Number(overtimeRate.toFixed(2)),
    overtimePay: Number(overtimePay.toFixed(2)),
    totalPay: Number((regularPay + overtimePay).toFixed(2)),
  };
}

export function calculateAutoLoan(params: {
  vehiclePrice: number;
  downPayment: number;
  tradeInValue: number;
  salesTaxPct: number;
  annualRatePct: number;
  months: number;
  titleFees?: number;
}): {
  loanPrincipal: number;
  salesTaxAmount: number;
  monthlyPayment: number;
  totalInterest: number;
  totalLoanCost: number;
  totalVehicleCost: number;
} | null {
  const { vehiclePrice, downPayment, tradeInValue, salesTaxPct, annualRatePct, months, titleFees = 0 } = params;
  if (vehiclePrice <= 0 || months <= 0 || annualRatePct < 0 || downPayment < 0 || tradeInValue < 0 || salesTaxPct < 0) {
    return null;
  }
  const taxableBase = Math.max(0, vehiclePrice - tradeInValue);
  const salesTaxAmount = taxableBase * (salesTaxPct / 100);
  const loanPrincipal = Math.max(0, vehiclePrice + salesTaxAmount + titleFees - downPayment - tradeInValue);
  if (loanPrincipal <= 0) {
    return {
      loanPrincipal: 0,
      salesTaxAmount: Number(salesTaxAmount.toFixed(2)),
      monthlyPayment: 0,
      totalInterest: 0,
      totalLoanCost: 0,
      totalVehicleCost: Number((vehiclePrice + salesTaxAmount + titleFees).toFixed(2)),
    };
  }
  const r = annualRatePct / 100 / 12;
  const monthlyPayment =
    r === 0 ? loanPrincipal / months : (loanPrincipal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
  const totalLoanCost = monthlyPayment * months;
  const totalInterest = totalLoanCost - loanPrincipal;
  return {
    loanPrincipal: Number(loanPrincipal.toFixed(2)),
    salesTaxAmount: Number(salesTaxAmount.toFixed(2)),
    monthlyPayment: Number(monthlyPayment.toFixed(2)),
    totalInterest: Number(totalInterest.toFixed(2)),
    totalLoanCost: Number(totalLoanCost.toFixed(2)),
    totalVehicleCost: Number((totalLoanCost + downPayment + tradeInValue).toFixed(2)),
  };
}

export function calculateRetirement(params: {
  currentAge: number;
  retirementAge: number;
  currentSavings: number;
  monthlyContribution: number;
  annualReturnPct: number;
  inflationPct: number;
}): {
  yearsToGrow: number;
  nominalBalance: number;
  realBalance: number;
  totalContributions: number;
  investmentGrowth: number;
  safeMonthlyIncomeReal: number;
} | null {
  const { currentAge, retirementAge, currentSavings, monthlyContribution, annualReturnPct, inflationPct } = params;
  const yearsToGrow = retirementAge - currentAge;
  if (yearsToGrow <= 0 || currentSavings < 0 || monthlyContribution < 0 || currentAge < 10) return null;

  const rMonthly = annualReturnPct / 100 / 12;
  const months = yearsToGrow * 12;
  let balance = currentSavings;
  let totalContributions = currentSavings;
  for (let m = 0; m < months; m++) {
    balance = balance * (1 + rMonthly) + monthlyContribution;
    totalContributions += monthlyContribution;
  }
  const inflationFactor = Math.pow(1 + inflationPct / 100, yearsToGrow);
  const realBalance = balance / inflationFactor;
  const safeMonthlyIncomeReal = (realBalance * 0.04) / 12;

  return {
    yearsToGrow,
    nominalBalance: Number(balance.toFixed(2)),
    realBalance: Number(realBalance.toFixed(2)),
    totalContributions: Number(totalContributions.toFixed(2)),
    investmentGrowth: Number((balance - totalContributions).toFixed(2)),
    safeMonthlyIncomeReal: Number(safeMonthlyIncomeReal.toFixed(2)),
  };
}

export function calculateSalaryConversions(params: {
  amount: number;
  basis: 'hourly' | 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'annual';
  hoursPerWeek: number;
  daysPerWeek: number;
  weeksPerYear: number;
}): {
  hourly: number;
  daily: number;
  weekly: number;
  biweekly: number;
  monthly: number;
  annual: number;
} | null {
  const { amount, basis, hoursPerWeek, daysPerWeek, weeksPerYear } = params;
  if (amount < 0 || hoursPerWeek <= 0 || daysPerWeek <= 0 || weeksPerYear <= 0) return null;

  let annual = amount;
  if (basis === 'hourly') annual = amount * hoursPerWeek * weeksPerYear;
  else if (basis === 'daily') annual = amount * daysPerWeek * weeksPerYear;
  else if (basis === 'weekly') annual = amount * weeksPerYear;
  else if (basis === 'biweekly') annual = (amount * weeksPerYear) / 2;
  else if (basis === 'monthly') annual = amount * 12;

  return {
    hourly: Number((annual / (hoursPerWeek * weeksPerYear)).toFixed(2)),
    daily: Number((annual / (daysPerWeek * weeksPerYear)).toFixed(2)),
    weekly: Number((annual / weeksPerYear).toFixed(2)),
    biweekly: Number(((annual / weeksPerYear) * 2).toFixed(2)),
    monthly: Number((annual / 12).toFixed(2)),
    annual: Number(annual.toFixed(2)),
  };
}

function gcdInt(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function calculateFractionOp(
  n1: number,
  d1: number,
  n2: number,
  d2: number,
  op: '+' | '-' | '*' | '/'
): { num: number; den: number; decimal: number; mixed: string } | null {
  if (![n1, d1, n2, d2].every(Number.isInteger) || d1 === 0 || d2 === 0) return null;
  let rn = 0;
  let rd = 1;
  if (op === '+') {
    rn = n1 * d2 + n2 * d1;
    rd = d1 * d2;
  } else if (op === '-') {
    rn = n1 * d2 - n2 * d1;
    rd = d1 * d2;
  } else if (op === '*') {
    rn = n1 * n2;
    rd = d1 * d2;
  } else {
    if (n2 === 0) return null;
    rn = n1 * d2;
    rd = d1 * n2;
  }
  if (rd < 0) {
    rn = -rn;
    rd = -rd;
  }
  const g = gcdInt(rn, rd);
  const num = rn / g;
  const den = rd / g;
  const decimal = Number((num / den).toFixed(6));
  const sign = num < 0 ? '-' : '';
  const absN = Math.abs(num);
  const whole = Math.floor(absN / den);
  const rem = absN % den;
  let mixed = `${sign}${absN}/${den}`;
  if (rem === 0) mixed = `${sign}${whole}`;
  else if (whole > 0) mixed = `${sign}${whole} ${rem}/${den}`;
  return { num, den, decimal, mixed };
}

