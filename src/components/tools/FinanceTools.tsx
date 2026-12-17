import { useMemo, useState } from 'react';
import {
  calculateAnnuity,
  calculateAutoLoan,
  calculateCompoundInterest,
  calculateCreditCardPayoff,
  calculateFractionOp,
  calculateLoanEmi,
  calculateMortgage,
  calculateOvertime,
  calculateRetirement,
  calculateSalaryConversions,
  calculateTip,
} from '../../lib/calculators/finance';

const inputCls =
  'w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2E7D32]';
const labelCls = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5';
const fmtMoney = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const resultPanelCls =
  'rounded-xl border border-[#B8D4A6] dark:border-emerald-800/70 bg-[#F3F8EF] dark:bg-emerald-950/25 overflow-hidden';
const resultHeaderCls =
  'bg-[#3A7520] dark:bg-emerald-900/80 text-white px-4 sm:px-5 py-2.5 text-sm font-display font-semibold flex flex-wrap items-center justify-between gap-2';

export function MortgageCalculatorTool() {
  const [homePrice, setHomePrice] = useState('500000');
  const [downPayment, setDownPayment] = useState('100000');
  const [rate, setRate] = useState('6.5');
  const [years, setYears] = useState('30');
  const [tax, setTax] = useState('4800');
  const [insurance, setInsurance] = useState('1500');
  const [hoa, setHoa] = useState('0');
  const [showSchedule, setShowSchedule] = useState(false);

  const res = useMemo(() => {
    if (homePrice.trim() === '' || downPayment.trim() === '' || rate.trim() === '' || years.trim() === '') return null;
    return calculateMortgage({
      homePrice: Number(homePrice),
      downPayment: Number(downPayment),
      annualRatePct: Number(rate),
      years: Number(years),
      annualPropertyTax: Number(tax) || 0,
      annualInsurance: Number(insurance) || 0,
      monthlyHoa: Number(hoa) || 0,
    });
  }, [homePrice, downPayment, rate, years, tax, insurance, hoa]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="mort-price" className={labelCls}>Home Price ($)</label>
          <input id="mort-price" type="number" min="1000" value={homePrice} onChange={(e) => setHomePrice(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="mort-down" className={labelCls}>Down Payment ($)</label>
          <input id="mort-down" type="number" min="0" value={downPayment} onChange={(e) => setDownPayment(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="mort-rate" className={labelCls}>Interest Rate (%/yr)</label>
          <input id="mort-rate" type="number" min="0" step="0.05" value={rate} onChange={(e) => setRate(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="mort-years" className={labelCls}>Loan Term (years)</label>
          <select id="mort-years" value={years} onChange={(e) => setYears(e.target.value)} className={inputCls}>
            <option value="10">10 years</option>
            <option value="15">15 years</option>
            <option value="20">20 years</option>
            <option value="30">30 years</option>
          </select>
        </div>
        <div>
          <label htmlFor="mort-tax" className={labelCls}>Annual Property Tax ($)</label>
          <input id="mort-tax" type="number" min="0" value={tax} onChange={(e) => setTax(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="mort-ins" className={labelCls}>Annual Insurance ($)</label>
          <input id="mort-ins" type="number" min="0" value={insurance} onChange={(e) => setInsurance(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="mort-hoa" className={labelCls}>Monthly HOA ($)</label>
          <input id="mort-hoa" type="number" min="0" value={hoa} onChange={(e) => setHoa(e.target.value)} className={inputCls} />
        </div>
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => {
              setHomePrice('500000'); setDownPayment('100000'); setRate('6.5');
              setYears('30'); setTax('4800'); setInsurance('1500'); setHoa('0');
            }}
            className="w-full h-11 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Reset Defaults
          </button>
        </div>
      </div>

      {!res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Ensure home price exceeds down payment and rate/term are valid positive values.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 sm:p-5">
            <div className="min-w-0">
              <div className="text-xs text-slate-500">Total Monthly Payment</div>
              <div data-testid="mortgage-monthly-total" className="mt-1 text-xl sm:text-2xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400 break-words">
                {fmtMoney(res.totalMonthlyPayment)}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">P&amp;I: {fmtMoney(res.monthlyPrincipalAndInterest)}</div>
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-500">Loan Principal</div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white break-words">
                {fmtMoney(res.loanAmount)}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-500">Total Lifetime Interest</div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white break-words">
                {fmtMoney(res.totalInterest)}
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-500">Total Principal + Interest</div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white break-words">
                {fmtMoney(res.totalLoanCost)}
              </div>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowSchedule((s) => !s)}
              className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              {showSchedule ? 'Hide Annual Amortization Schedule' : `View ${res.schedule.length}-Year Amortization Schedule`}
            </button>

            {showSchedule && (
              <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs font-mono tabular-nums">
                  <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5">Year</th>
                      <th className="px-4 py-2.5 text-right">Principal Paid</th>
                      <th className="px-4 py-2.5 text-right">Interest Paid</th>
                      <th className="px-4 py-2.5 text-right">Ending Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {res.schedule.map((row) => (
                      <tr key={row.year} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                        <td className="px-4 py-2">{row.year}</td>
                        <td className="px-4 py-2 text-right">{fmtMoney(row.principalPaid)}</td>
                        <td className="px-4 py-2 text-right">{fmtMoney(row.interestPaid)}</td>
                        <td className="px-4 py-2 text-right font-semibold">{fmtMoney(row.endingBalance)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function LoanEmiCalculatorTool() {
  const [principal, setPrincipal] = useState('25000');
  const [rate, setRate] = useState('7.5');
  const [months, setMonths] = useState('60');

  const res = useMemo(() => {
    if (principal.trim() === '' || rate.trim() === '' || months.trim() === '') return null;
    return calculateLoanEmi(Number(principal), Number(rate), Number(months));
  }, [principal, rate, months]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="emi-p" className={labelCls}>Loan Principal ($)</label>
          <input id="emi-p" type="number" min="1" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="emi-r" className={labelCls}>Annual Rate (%)</label>
          <input id="emi-r" type="number" min="0" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="emi-m" className={labelCls}>Tenure (months)</label>
          <input id="emi-m" type="number" min="1" max="600" value={months} onChange={(e) => setMonths(e.target.value)} className={inputCls} />
        </div>
      </div>
      {!res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Enter positive loan amount and duration.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5">
          <div>
            <div className="text-xs text-slate-500">Monthly EMI</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400">{fmtMoney(res.emi)}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Total Interest</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{fmtMoney(res.totalInterest)}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Total Repayment</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{fmtMoney(res.totalPayment)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function CompoundInterestTool() {
  const [principal, setPrincipal] = useState('10000');
  const [monthly, setMonthly] = useState('250');
  const [rate, setRate] = useState('8');
  const [years, setYears] = useState('15');
  const [freq, setFreq] = useState('12');

  const res = useMemo(() => {
    if (principal.trim() === '' || monthly.trim() === '' || rate.trim() === '' || years.trim() === '') return null;
    return calculateCompoundInterest({
      principal: Number(principal),
      monthlyContribution: Number(monthly),
      annualRatePct: Number(rate),
      years: Number(years),
      compoundsPerYear: Number(freq),
    });
  }, [principal, monthly, rate, years, freq]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label htmlFor="ci-p" className={labelCls}>Initial Principal ($)</label>
          <input id="ci-p" type="number" min="0" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ci-m" className={labelCls}>Monthly Deposit ($)</label>
          <input id="ci-m" type="number" min="0" value={monthly} onChange={(e) => setMonthly(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ci-r" className={labelCls}>Annual Rate (%)</label>
          <input id="ci-r" type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ci-y" className={labelCls}>Years</label>
          <input id="ci-y" type="number" min="1" max="80" value={years} onChange={(e) => setYears(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ci-f" className={labelCls}>Compounding</label>
          <select id="ci-f" value={freq} onChange={(e) => setFreq(e.target.value)} className={inputCls}>
            <option value="1">Annually</option>
            <option value="4">Quarterly</option>
            <option value="12">Monthly</option>
            <option value="365">Daily</option>
          </select>
        </div>
      </div>

      {!res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Enter valid non-negative inputs.</p>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5">
            <div>
              <div className="text-xs text-slate-500">Projected Future Balance</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400">{fmtMoney(res.finalBalance)}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Total Contributions</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{fmtMoney(res.totalContributions)}</div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Compound Interest Earned</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">{fmtMoney(res.totalInterest)}</div>
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead className="bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 sticky top-0">
                <tr>
                  <th className="px-4 py-2">Year</th>
                  <th className="px-4 py-2 text-right">Contributions</th>
                  <th className="px-4 py-2 text-right">Interest</th>
                  <th className="px-4 py-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {res.yearly.map((row) => (
                  <tr key={row.year}>
                    <td className="px-4 py-2">{row.year}</td>
                    <td className="px-4 py-2 text-right">{fmtMoney(row.contributions)}</td>
                    <td className="px-4 py-2 text-right">{fmtMoney(row.interest)}</td>
                    <td className="px-4 py-2 text-right font-semibold">{fmtMoney(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export function CreditCardPayoffTool() {
  const [balance, setBalance] = useState('5000');
  const [apr, setApr] = useState('21.9');
  const [payment, setPayment] = useState('200');

  const res = useMemo(() => {
    if (balance.trim() === '' || apr.trim() === '' || payment.trim() === '') return null;
    return calculateCreditCardPayoff(Number(balance), Number(apr), Number(payment));
  }, [balance, apr, payment]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="cc-bal" className={labelCls}>Card Balance ($)</label>
          <input id="cc-bal" type="number" min="1" value={balance} onChange={(e) => setBalance(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="cc-apr" className={labelCls}>APR (%)</label>
          <input id="cc-apr" type="number" min="0" step="0.1" value={apr} onChange={(e) => setApr(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="cc-pay" className={labelCls}>Monthly Payment ($)</label>
          <input id="cc-pay" type="number" min="1" value={payment} onChange={(e) => setPayment(e.target.value)} className={inputCls} />
        </div>
      </div>

      {!res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Enter positive balance and payment amounts.</p>
      ) : res.impossible ? (
        <div role="alert" className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-4 text-sm text-rose-700 dark:text-rose-300">
          Your monthly payment does not exceed monthly interest accrued. Increase payment above{' '}
          <strong className="font-mono">{fmtMoney(res.minRequiredPayment)}</strong> to reduce principal.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5">
          <div>
            <div className="text-xs text-slate-500">Time to Pay Off</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400">
              {res.months} months ({(res.months / 12).toFixed(1)} yrs)
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Total Interest Cost</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{fmtMoney(res.totalInterest)}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Total Amount Paid</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{fmtMoney(res.totalPaid)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AnnuityCalculatorTool() {
  const [principal, setPrincipal] = useState('250000');
  const [rate, setRate] = useState('5');
  const [years, setYears] = useState('20');
  const [freq, setFreq] = useState<'1' | '4' | '12'>('12');

  const res = useMemo(() => {
    if (principal.trim() === '' || rate.trim() === '' || years.trim() === '') return null;
    return calculateAnnuity({
      startingPrincipal: Number(principal),
      annualRatePct: Number(rate),
      years: Number(years),
      payoutFrequency: Number(freq) as 1 | 4 | 12,
    });
  }, [principal, rate, years, freq]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div>
          <label htmlFor="ann-p" className={labelCls}>Starting Principal ($)</label>
          <input id="ann-p" type="number" min="1" value={principal} onChange={(e) => setPrincipal(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ann-r" className={labelCls}>Annual Return (%)</label>
          <input id="ann-r" type="number" min="0" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ann-y" className={labelCls}>Payout Duration (yrs)</label>
          <input id="ann-y" type="number" min="1" max="60" value={years} onChange={(e) => setYears(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ann-f" className={labelCls}>Payout Frequency</label>
          <select id="ann-f" value={freq} onChange={(e) => setFreq(e.target.value as '1' | '4' | '12')} className={inputCls}>
            <option value="12">Monthly</option>
            <option value="4">Quarterly</option>
            <option value="1">Annually</option>
          </select>
        </div>
      </div>
      {!res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Enter positive starting principal and duration.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5">
          <div>
            <div className="text-xs text-slate-500">Periodic Payout</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400">{fmtMoney(res.periodicPayout)}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Total Payouts</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{fmtMoney(res.totalPayouts)}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Interest Earned</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">{fmtMoney(res.totalInterestEarned)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function TipCalculatorTool() {
  const [bill, setBill] = useState('84.50');
  const [tipPct, setTipPct] = useState('18');
  const [split, setSplit] = useState('2');

  const res = useMemo(() => {
    if (bill.trim() === '' || tipPct.trim() === '' || split.trim() === '') return null;
    return calculateTip(Number(bill), Number(tipPct), Number(split));
  }, [bill, tipPct, split]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="tip-bill" className={labelCls}>Bill Subtotal ($)</label>
          <input id="tip-bill" type="number" min="0" step="0.01" value={bill} onChange={(e) => setBill(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="tip-pct" className={labelCls}>Tip Percentage (%)</label>
          <input id="tip-pct" type="number" min="0" step="1" value={tipPct} onChange={(e) => setTipPct(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="tip-split" className={labelCls}>Split Between (people)</label>
          <input id="tip-split" type="number" min="1" step="1" value={split} onChange={(e) => setSplit(e.target.value)} className={inputCls} />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[10, 15, 18, 20, 25].map((pct) => (
          <button
            key={pct}
            type="button"
            onClick={() => setTipPct(String(pct))}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border cursor-pointer ${
              Number(tipPct) === pct
                ? 'bg-blue-600 text-white border-blue-600'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {pct}%
          </button>
        ))}
      </div>

      {!res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Enter valid non-negative bill/tip and at least 1 person.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 sm:p-5">
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Tip Amount</div>
            <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums break-words">{fmtMoney(res.tipAmount)}</div>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Total Bill</div>
            <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums break-words">{fmtMoney(res.totalAmount)}</div>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Per Person Total</div>
            <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400 break-words">{fmtMoney(res.perPersonTotal)}</div>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Per Person Tip</div>
            <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums break-words">{fmtMoney(res.perPersonTip)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function OvertimeCalculatorTool() {
  const [rate, setRate] = useState('28');
  const [regHours, setRegHours] = useState('40');
  const [otHours, setOtHours] = useState('8');
  const [mult, setMult] = useState('1.5');

  const res = useMemo(() => {
    if (rate.trim() === '' || regHours.trim() === '' || otHours.trim() === '') return null;
    return calculateOvertime({
      hourlyRate: Number(rate),
      regularHours: Number(regHours),
      overtimeHours: Number(otHours),
      overtimeMultiplier: Number(mult),
    });
  }, [rate, regHours, otHours, mult]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <label htmlFor="ot-rate" className={labelCls}>Hourly Rate ($)</label>
          <input id="ot-rate" type="number" min="0" step="0.25" value={rate} onChange={(e) => setRate(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ot-reg" className={labelCls}>Regular Hours</label>
          <input id="ot-reg" type="number" min="0" step="0.5" value={regHours} onChange={(e) => setRegHours(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ot-hrs" className={labelCls}>Overtime Hours</label>
          <input id="ot-hrs" type="number" min="0" step="0.5" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ot-mult" className={labelCls}>Multiplier</label>
          <select id="ot-mult" value={mult} onChange={(e) => setMult(e.target.value)} className={inputCls}>
            <option value="1.5">1.5× (Time &amp; Half)</option>
            <option value="2">2.0× (Double Time)</option>
          </select>
        </div>
      </div>

      {!res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Enter valid non-negative hours and rate.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 sm:p-5">
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Regular Pay</div>
            <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums break-words">{fmtMoney(res.regularPay)}</div>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Overtime Rate</div>
            <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums break-words">{fmtMoney(res.overtimeRate)}/hr</div>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Overtime Pay</div>
            <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums break-words">{fmtMoney(res.overtimePay)}</div>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-500">Total Gross Pay</div>
            <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400 break-words">{fmtMoney(res.totalPay)}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function PercentageCalculatorTool() {
  const [p1, setP1] = useState('15');
  const [v1, setV1] = useState('240');
  const [x2, setX2] = useState('45');
  const [y2, setY2] = useState('180');
  const [from3, setFrom3] = useState('80');
  const [to3, setTo3] = useState('100');

  const r1 = p1.trim() !== '' && v1.trim() !== '' ? (Number(p1) / 100) * Number(v1) : null;
  const r2 = x2.trim() !== '' && y2.trim() !== '' && Number(y2) !== 0 ? (Number(x2) / Number(y2)) * 100 : null;
  const r3 =
    from3.trim() !== '' && to3.trim() !== '' && Number(from3) !== 0
      ? ((Number(to3) - Number(from3)) / Math.abs(Number(from3))) * 100
      : null;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/40">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>What is</span>
          <input type="number" aria-label="Percentage" value={p1} onChange={(e) => setP1(e.target.value)} className="w-24 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums" />
          <span>% of</span>
          <input type="number" aria-label="Base value" value={v1} onChange={(e) => setV1(e.target.value)} className="w-28 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums" />
          <span>?</span>
        </div>
        <div className="text-xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400">
          {r1 !== null && Number.isFinite(r1) ? Number(r1.toPrecision(10)) : 'Enter values'}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/40">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <input type="number" aria-label="Part value" value={x2} onChange={(e) => setX2(e.target.value)} className="w-24 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums" />
          <span>is what % of</span>
          <input type="number" aria-label="Whole value" value={y2} onChange={(e) => setY2(e.target.value)} className="w-28 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums" />
          <span>?</span>
        </div>
        <div className="text-xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400">
          {r2 !== null && Number.isFinite(r2) ? `${Number(r2.toPrecision(8))}%` : 'Undefined'}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/40">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span>% Change from</span>
          <input type="number" aria-label="Initial value" value={from3} onChange={(e) => setFrom3(e.target.value)} className="w-24 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums" />
          <span>to</span>
          <input type="number" aria-label="New value" value={to3} onChange={(e) => setTo3(e.target.value)} className="w-28 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums" />
        </div>
        <div className="text-xl font-mono font-bold tabular-nums text-[#2E7D32] dark:text-emerald-400">
          {r3 !== null && Number.isFinite(r3) ? `${r3 > 0 ? '+' : ''}${Number(r3.toPrecision(8))}%` : 'Undefined'}
        </div>
      </div>
    </div>
  );
}

export function AutoLoanCalculatorTool() {
  const [price, setPrice] = useState('35000');
  const [down, setDown] = useState('5000');
  const [tradeIn, setTradeIn] = useState('4000');
  const [taxPct, setTaxPct] = useState('7.0');
  const [apr, setApr] = useState('5.9');
  const [months, setMonths] = useState('60');
  const [fees, setFees] = useState('600');

  const res = useMemo(() => {
    if (price.trim() === '' || months.trim() === '') return null;
    return calculateAutoLoan({
      vehiclePrice: Number(price),
      downPayment: Number(down) || 0,
      tradeInValue: Number(tradeIn) || 0,
      salesTaxPct: Number(taxPct) || 0,
      annualRatePct: Number(apr) || 0,
      months: Number(months),
      titleFees: Number(fees) || 0,
    });
  }, [price, down, tradeIn, taxPct, apr, months, fees]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="auto-price" className={labelCls}>Auto Price ($)</label>
          <input id="auto-price" type="number" min="100" value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="auto-down" className={labelCls}>Down Payment ($)</label>
          <input id="auto-down" type="number" min="0" value={down} onChange={(e) => setDown(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="auto-trade" className={labelCls}>Trade-in Value ($)</label>
          <input id="auto-trade" type="number" min="0" value={tradeIn} onChange={(e) => setTradeIn(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="auto-term" className={labelCls}>Loan Term (months)</label>
          <select id="auto-term" value={months} onChange={(e) => setMonths(e.target.value)} className={inputCls}>
            <option value="36">36 months (3 yrs)</option>
            <option value="48">48 months (4 yrs)</option>
            <option value="60">60 months (5 yrs)</option>
            <option value="72">72 months (6 yrs)</option>
            <option value="84">84 months (7 yrs)</option>
          </select>
        </div>
        <div>
          <label htmlFor="auto-apr" className={labelCls}>Interest Rate (% APR)</label>
          <input id="auto-apr" type="number" min="0" step="0.1" value={apr} onChange={(e) => setApr(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="auto-tax" className={labelCls}>Sales Tax (%)</label>
          <input id="auto-tax" type="number" min="0" step="0.1" value={taxPct} onChange={(e) => setTaxPct(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="auto-fees" className={labelCls}>Title &amp; Doc Fees ($)</label>
          <input id="auto-fees" type="number" min="0" value={fees} onChange={(e) => setFees(e.target.value)} className={inputCls} />
        </div>
      </div>

      {!res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Enter a valid vehicle price and loan term.</p>
      ) : (
        <div className={resultPanelCls}>
          <div className={resultHeaderCls}>
            <span>Monthly Payment: {fmtMoney(res.monthlyPayment)}</span>
            <span className="font-mono text-xs opacity-90">{months} months</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 sm:p-5">
            <div className="min-w-0">
              <div className="text-xs text-slate-600 dark:text-slate-400">Total Loan Amount</div>
              <div className="mt-1 text-base sm:text-lg font-mono font-bold tabular-nums text-slate-950 dark:text-white break-words">{fmtMoney(res.loanPrincipal)}</div>
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-600 dark:text-slate-400">Sales Tax</div>
              <div className="mt-1 text-base sm:text-lg font-mono font-bold tabular-nums text-slate-950 dark:text-white break-words">{fmtMoney(res.salesTaxAmount)}</div>
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-600 dark:text-slate-400">Total Loan Interest</div>
              <div className="mt-1 text-base sm:text-lg font-mono font-bold tabular-nums text-slate-950 dark:text-white break-words">{fmtMoney(res.totalInterest)}</div>
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-600 dark:text-slate-400">Total Cost (Price + Tax + Int)</div>
              <div className="mt-1 text-base sm:text-lg font-mono font-bold tabular-nums text-[#2E7D32] dark:text-emerald-400 break-words">{fmtMoney(res.totalVehicleCost)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function RetirementCalculatorTool() {
  const [curAge, setCurAge] = useState('32');
  const [retAge, setRetAge] = useState('65');
  const [savings, setSavings] = useState('45000');
  const [monthly, setMonthly] = useState('900');
  const [retPct, setRetPct] = useState('7.5');
  const [infPct, setInfPct] = useState('2.5');

  const res = useMemo(() => {
    if (curAge.trim() === '' || retAge.trim() === '') return null;
    return calculateRetirement({
      currentAge: Number(curAge),
      retirementAge: Number(retAge),
      currentSavings: Number(savings) || 0,
      monthlyContribution: Number(monthly) || 0,
      annualReturnPct: Number(retPct) || 0,
      inflationPct: Number(infPct) || 0,
    });
  }, [curAge, retAge, savings, monthly, retPct, infPct]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <div>
          <label htmlFor="ret-cage" className={labelCls}>Current Age</label>
          <input id="ret-cage" type="number" min="18" max="90" value={curAge} onChange={(e) => setCurAge(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ret-rage" className={labelCls}>Retire Age</label>
          <input id="ret-rage" type="number" min="25" max="100" value={retAge} onChange={(e) => setRetAge(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ret-sav" className={labelCls}>Current Savings ($)</label>
          <input id="ret-sav" type="number" min="0" value={savings} onChange={(e) => setSavings(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ret-mon" className={labelCls}>Monthly Contrib ($)</label>
          <input id="ret-mon" type="number" min="0" value={monthly} onChange={(e) => setMonthly(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ret-pct" className={labelCls}>Annual Return (%)</label>
          <input id="ret-pct" type="number" step="0.1" value={retPct} onChange={(e) => setRetPct(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="ret-inf" className={labelCls}>Inflation (%)</label>
          <input id="ret-inf" type="number" step="0.1" value={infPct} onChange={(e) => setInfPct(e.target.value)} className={inputCls} />
        </div>
      </div>

      {!res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Retirement age must exceed current age.</p>
      ) : (
        <div className={resultPanelCls}>
          <div className={resultHeaderCls}>
            <span>Projected Nest Egg at Age {retAge}: {fmtMoney(res.nominalBalance)}</span>
            <span className="font-mono text-xs opacity-90">{res.yearsToGrow} years</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 sm:p-5">
            <div className="min-w-0">
              <div className="text-xs text-slate-600 dark:text-slate-400">Today&apos;s Purchasing Power</div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums text-[#2E7D32] dark:text-emerald-400 break-words">{fmtMoney(res.realBalance)}</div>
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-600 dark:text-slate-400">4% Rule Monthly Income (Real)</div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white break-words">{fmtMoney(res.safeMonthlyIncomeReal)}/mo</div>
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-600 dark:text-slate-400">Total Contributions</div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white break-words">{fmtMoney(res.totalContributions)}</div>
            </div>
            <div className="min-w-0">
              <div className="text-xs text-slate-600 dark:text-slate-400">Compound Growth</div>
              <div className="mt-1 text-lg sm:text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white break-words">{fmtMoney(res.investmentGrowth)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SalaryCalculatorTool() {
  const [amount, setAmount] = useState('45');
  const [basis, setBasis] = useState<'hourly' | 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'annual'>('hourly');
  const [hoursPerWeek, setHoursPerWeek] = useState('40');
  const [daysPerWeek, setDaysPerWeek] = useState('5');
  const [weeksPerYear, setWeeksPerYear] = useState('52');

  const res = useMemo(() => {
    if (amount.trim() === '' || hoursPerWeek.trim() === '' || daysPerWeek.trim() === '' || weeksPerYear.trim() === '') {
      return null;
    }
    return calculateSalaryConversions({
      amount: Number(amount),
      basis,
      hoursPerWeek: Number(hoursPerWeek),
      daysPerWeek: Number(daysPerWeek),
      weeksPerYear: Number(weeksPerYear),
    });
  }, [amount, basis, hoursPerWeek, daysPerWeek, weeksPerYear]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label htmlFor="sal-amt" className={labelCls}>Salary Amount ($)</label>
          <input id="sal-amt" type="number" min="0" step="0.5" value={amount} onChange={(e) => setAmount(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="sal-basis" className={labelCls}>Pay Period</label>
          <select id="sal-basis" value={basis} onChange={(e) => setBasis(e.target.value as typeof basis)} className={inputCls}>
            <option value="hourly">Per Hour</option>
            <option value="daily">Per Day</option>
            <option value="weekly">Per Week</option>
            <option value="biweekly">Bi-weekly</option>
            <option value="monthly">Per Month</option>
            <option value="annual">Per Year</option>
          </select>
        </div>
        <div>
          <label htmlFor="sal-hrs" className={labelCls}>Hours / Week</label>
          <input id="sal-hrs" type="number" min="1" max="100" value={hoursPerWeek} onChange={(e) => setHoursPerWeek(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="sal-days" className={labelCls}>Days / Week</label>
          <input id="sal-days" type="number" min="1" max="7" value={daysPerWeek} onChange={(e) => setDaysPerWeek(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="sal-wks" className={labelCls}>Paid Weeks / Year</label>
          <input id="sal-wks" type="number" min="1" max="52" value={weeksPerYear} onChange={(e) => setWeeksPerYear(e.target.value)} className={inputCls} />
        </div>
      </div>

      {!res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Enter positive pay schedule values.</p>
      ) : (
        <div className={resultPanelCls}>
          <div className={resultHeaderCls}>
            <span>Annual Gross Salary: {fmtMoney(res.annual)}</span>
            <span className="font-mono text-xs opacity-90">{weeksPerYear} weeks × {hoursPerWeek} hrs</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4 p-4 sm:p-5">
            {[
              { label: 'Hourly', val: res.hourly },
              { label: 'Daily', val: res.daily },
              { label: 'Weekly', val: res.weekly },
              { label: 'Bi-weekly', val: res.biweekly },
              { label: 'Monthly', val: res.monthly },
              { label: 'Annual', val: res.annual },
            ].map((row) => (
              <div key={row.label} className="min-w-0">
                <div className="text-xs text-slate-600 dark:text-slate-400">{row.label}</div>
                <div className="mt-1 text-base font-mono font-bold tabular-nums text-slate-950 dark:text-white break-words">{fmtMoney(row.val)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function FractionCalculatorTool() {
  const [n1, setN1] = useState('3');
  const [d1, setD1] = useState('4');
  const [op, setOp] = useState<'+' | '-' | '*' | '/'>('+');
  const [n2, setN2] = useState('2');
  const [d2, setD2] = useState('5');

  const res = useMemo(
    () => calculateFractionOp(Number(n1), Number(d1), Number(n2), Number(d2), op),
    [n1, d1, n2, d2, op]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-6">
        <div className="flex flex-col items-center gap-1.5 w-24">
          <input type="number" step="1" aria-label="First numerator" value={n1} onChange={(e) => setN1(e.target.value)} className={`${inputCls} text-center`} />
          <div className="w-full h-0.5 bg-slate-700 dark:bg-slate-300" />
          <input type="number" step="1" aria-label="First denominator" value={d1} onChange={(e) => setD1(e.target.value)} className={`${inputCls} text-center`} />
        </div>

        <select aria-label="Fraction operator" value={op} onChange={(e) => setOp(e.target.value as typeof op)} className="w-20 h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-lg text-center font-bold">
          <option value="+">+</option>
          <option value="-">−</option>
          <option value="*">×</option>
          <option value="/">÷</option>
        </select>

        <div className="flex flex-col items-center gap-1.5 w-24">
          <input type="number" step="1" aria-label="Second numerator" value={n2} onChange={(e) => setN2(e.target.value)} className={`${inputCls} text-center`} />
          <div className="w-full h-0.5 bg-slate-700 dark:bg-slate-300" />
          <input type="number" step="1" aria-label="Second denominator" value={d2} onChange={(e) => setD2(e.target.value)} className={`${inputCls} text-center`} />
        </div>
      </div>

      {!res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Enter non-zero integer denominators (and non-zero divisor numerator when dividing).</p>
      ) : (
        <div className={resultPanelCls}>
          <div className={resultHeaderCls}>
            <span>Simplified Result: {res.num}/{res.den}</span>
            <span className="font-mono text-xs opacity-90">Reduced exact form</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5">
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Improper Fraction</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{res.num}/{res.den}</div>
            </div>
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Mixed Number</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-[#2E7D32] dark:text-emerald-400">{res.mixed}</div>
            </div>
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Decimal Equivalent</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{res.decimal}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

