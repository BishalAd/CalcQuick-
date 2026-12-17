import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  GRADE_POINTS,
  calculateDiscount,
  calculateGpa,
  calculateSalesTax,
  calculateStandardDeviation,
  parseNumericDataset,
} from '../../lib/calculators/extras';

function money(val: number): string {
  return val.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function GpaCalculatorTool() {
  const [courses, setCourses] = useState<Array<{ id: string; name: string; credits: string; grade: string }>>([
    { id: 'c1', name: 'Calculus II', credits: '4', grade: 'A' },
    { id: 'c2', name: 'Physics I', credits: '4', grade: 'B+' },
    { id: 'c3', name: 'Data Structures', credits: '3', grade: 'A-' },
    { id: 'c4', name: 'Technical Writing', credits: '3', grade: 'B' },
  ]);
  const [priorGpa, setPriorGpa] = useState('');
  const [priorCredits, setPriorCredits] = useState('');

  const result = useMemo(() => {
    const mapped = courses.map((c) => ({ credits: Number(c.credits), grade: c.grade }));
    const pGpa = priorGpa.trim() === '' ? 0 : Number(priorGpa);
    const pCred = priorCredits.trim() === '' ? 0 : Number(priorCredits);
    return calculateGpa(mapped, pGpa, pCred);
  }, [courses, priorGpa, priorCredits]);

  const addCourse = () => {
    setCourses((prev) => [
      ...prev,
      { id: `c-${Date.now()}-${prev.length}`, name: `Course ${prev.length + 1}`, credits: '3', grade: 'A' },
    ]);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="grid grid-cols-12 gap-2 text-xs font-medium text-slate-500 px-1">
          <div className="col-span-5 sm:col-span-6">Course Name (Optional)</div>
          <div className="col-span-3 sm:col-span-2">Credits</div>
          <div className="col-span-3">Grade</div>
          <div className="col-span-1" />
        </div>

        {courses.map((c, idx) => (
          <div key={c.id} className="grid grid-cols-12 gap-2 items-center">
            <input
              type="text"
              aria-label={`Course ${idx + 1} name`}
              value={c.name}
              onChange={(e) =>
                setCourses((prev) => prev.map((row) => (row.id === c.id ? { ...row, name: e.target.value } : row)))
              }
              className="col-span-5 sm:col-span-6 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            />
            <input
              type="number"
              min="0.5"
              step="0.5"
              aria-label={`Course ${idx + 1} credits`}
              value={c.credits}
              onChange={(e) =>
                setCourses((prev) => prev.map((row) => (row.id === c.id ? { ...row, credits: e.target.value } : row)))
              }
              className="col-span-3 sm:col-span-2 h-10 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
            />
            <select
              aria-label={`Course ${idx + 1} grade`}
              value={c.grade}
              onChange={(e) =>
                setCourses((prev) => prev.map((row) => (row.id === c.id ? { ...row, grade: e.target.value } : row)))
              }
              className="col-span-3 h-10 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
            >
              {Object.keys(GRADE_POINTS).map((g) => (
                <option key={g} value={g}>
                  {g} ({GRADE_POINTS[g].toFixed(1)})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setCourses((prev) => prev.filter((row) => row.id !== c.id))}
              disabled={courses.length <= 1}
              aria-label={`Remove course ${idx + 1}`}
              className="col-span-1 h-10 flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-rose-600 disabled:opacity-30 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={addCourse}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Course</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-4">
        <div>
          <label htmlFor="gpa-prior" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Prior Cumulative GPA (Optional, 0–4.0)
          </label>
          <input
            id="gpa-prior"
            type="number"
            min="0"
            max="4"
            step="0.01"
            placeholder="e.g. 3.45"
            value={priorGpa}
            onChange={(e) => setPriorGpa(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
          />
        </div>
        <div>
          <label htmlFor="gpa-prior-cr" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Prior Credits Completed (Optional)
          </label>
          <input
            id="gpa-prior-cr"
            type="number"
            min="0"
            step="0.5"
            placeholder="e.g. 45"
            value={priorCredits}
            onChange={(e) => setPriorCredits(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
          />
        </div>
      </div>

      {result ? (
        <div data-testid="gpa-result" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[#003366] text-white p-4">
            <div className="text-xs text-blue-100">Semester GPA</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums">{result.semesterGpa.toFixed(2)}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500">Cumulative GPA</div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#23832b] dark:text-emerald-400">{result.cumulativeGpa.toFixed(2)}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500">Term Credits</div>
            <div className="mt-1 text-lg font-semibold font-mono tabular-nums">{result.semesterCredits}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500">Quality Points</div>
            <div className="mt-1 text-lg font-semibold font-mono tabular-nums">{result.semesterQualityPoints.toFixed(1)}</div>
          </div>
        </div>
      ) : (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Enter valid positive course credits and a prior GPA between 0.0 and 4.0.
        </p>
      )}
    </div>
  );
}

export function DiscountCalculatorTool() {
  const [price, setPrice] = useState('120');
  const [discount1, setDiscount1] = useState('25');
  const [discount2, setDiscount2] = useState('10');
  const [taxRate, setTaxRate] = useState('8');

  const res = useMemo(() => {
    if (price.trim() === '' || discount1.trim() === '') return null;
    return calculateDiscount(Number(price), Number(discount1), Number(discount2) || 0, Number(taxRate) || 0);
  }, [price, discount1, discount2, taxRate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label htmlFor="disc-price" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Original Price ($)</label>
          <input id="disc-price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm" />
        </div>
        <div>
          <label htmlFor="disc-1" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Discount 1 (%)</label>
          <input id="disc-1" type="number" min="0" max="100" step="0.5" value={discount1} onChange={(e) => setDiscount1(e.target.value)} className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm" />
        </div>
        <div>
          <label htmlFor="disc-2" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Extra Stacked Discount (%)</label>
          <input id="disc-2" type="number" min="0" max="100" step="0.5" value={discount2} onChange={(e) => setDiscount2(e.target.value)} className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm" />
        </div>
        <div>
          <label htmlFor="disc-tax" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Sales Tax (%)</label>
          <input id="disc-tax" type="number" min="0" max="100" step="0.1" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm" />
        </div>
      </div>

      {res ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-[#003366] text-white p-4">
            <div className="text-xs text-blue-100">Final Total</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums">{money(res.finalPrice)}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500">You Save</div>
            <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-[#23832b] dark:text-emerald-400">{money(res.discountAmount)} ({res.effectiveDiscountPct}%)</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500">Sale Subtotal</div>
            <div className="mt-1 text-lg font-semibold font-mono tabular-nums">{money(res.discountedSubtotal)}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500">Sales Tax</div>
            <div className="mt-1 text-lg font-semibold font-mono tabular-nums">{money(res.taxAmount)}</div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-rose-600 dark:text-rose-400">Enter a valid non-negative price and percentages between 0% and 100%.</p>
      )}
    </div>
  );
}

export function SalesTaxCalculatorTool() {
  const [amount, setAmount] = useState('250');
  const [rate, setRate] = useState('8.25');
  const [mode, setMode] = useState<'add' | 'reverse'>('add');

  const res = useMemo(() => {
    if (amount.trim() === '' || rate.trim() === '') return null;
    return calculateSalesTax(Number(amount), Number(rate), mode);
  }, [amount, rate, mode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMode('add')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
            mode === 'add' ? 'bg-[#003366] text-white border-[#003366]' : 'border-slate-300 dark:border-slate-700'
          }`}
        >
          Add Tax to Pre-Tax Price
        </button>
        <button
          type="button"
          onClick={() => setMode('reverse')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
            mode === 'reverse' ? 'bg-[#003366] text-white border-[#003366]' : 'border-slate-300 dark:border-slate-700'
          }`}
        >
          Reverse Tax from Receipt Total
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="st-amount" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            {mode === 'add' ? 'Pre-Tax Price ($)' : 'Tax-Inclusive Total ($)'}
          </label>
          <input id="st-amount" type="number" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm" />
        </div>
        <div>
          <label htmlFor="st-rate" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Sales Tax / VAT Rate (%)</label>
          <input id="st-rate" type="number" min="0" max="100" step="0.05" value={rate} onChange={(e) => setRate(e.target.value)} className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm" />
        </div>
      </div>

      {res ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500">Net Pre-Tax Price</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums">{money(res.netPrice)}</div>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs text-slate-500">Tax Amount ({res.taxRatePct}%)</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">{money(res.taxAmount)}</div>
          </div>
          <div className="rounded-xl bg-[#003366] text-white p-4">
            <div className="text-xs text-blue-100">Gross Total</div>
            <div className="mt-1 text-xl font-bold font-mono tabular-nums">{money(res.grossPrice)}</div>
          </div>
        </div>
      ) : (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Enter a valid non-negative amount and tax rate between 0% and 100%.
        </p>
      )}
    </div>
  );
}

export function StandardDeviationCalculatorTool() {
  const [rawInput, setRawInput] = useState('12, 15, 18, 22, 24, 29, 31, 35');

  const stats = useMemo(() => {
    const nums = parseNumericDataset(rawInput);
    return calculateStandardDeviation(nums);
  }, [rawInput]);

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="sd-data" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
          Numeric Dataset (separated by commas, spaces, or line breaks)
        </label>
        <textarea
          id="sd-data"
          rows={4}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
        />
      </div>

      {stats ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#003366] text-white p-4">
              <div className="text-xs text-blue-100">Sample Std Dev (s)</div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums">{stats.sampleStdDev}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500">Population Std Dev (σ)</div>
              <div className="mt-1 text-xl font-bold font-mono tabular-nums">{stats.populationStdDev}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500">Mean (Average)</div>
              <div className="mt-1 text-lg font-semibold font-mono tabular-nums">{stats.mean}</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs text-slate-500">Median</div>
              <div className="mt-1 text-lg font-semibold font-mono tabular-nums">{stats.median}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3"><span className="text-slate-500 block">Count (N)</span><strong>{stats.count}</strong></div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3"><span className="text-slate-500 block">Sum (Σx)</span><strong>{stats.sum}</strong></div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3"><span className="text-slate-500 block">Min / Max</span><strong>{stats.min} / {stats.max}</strong></div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3"><span className="text-slate-500 block">Sample Var (s²)</span><strong>{stats.sampleVariance}</strong></div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-3"><span className="text-slate-500 block">Pop Var (σ²)</span><strong>{stats.populationVariance}</strong></div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500">Enter at least one valid number to calculate variance and standard deviation.</p>
      )}
    </div>
  );
}
