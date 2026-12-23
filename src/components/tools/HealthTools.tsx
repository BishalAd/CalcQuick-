import { useMemo, useState } from 'react';
import {
  calculateAge,
  calculateBmi,
  calculateBmrAndTdee,
  calculateBodyFat,
  calculateDateDifference,
  calculateDueDate,
  calculateIdealWeight,
  calculateWaterIntake,
} from '../../lib/calculators/health';

const inputCls =
  'w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono tabular-nums text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-600';
const labelCls = 'block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5';
const resetBtnCls =
  'px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer';
const emptyStateCls =
  'rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 p-5 text-sm text-slate-500 dark:text-slate-400 text-center';

const WHO_BMI_RANGES = [
  { label: 'Underweight', range: 'Below 18.5', test: (b: number) => b < 18.5 },
  { label: 'Normal weight', range: '18.5 – 24.9', test: (b: number) => b >= 18.5 && b < 25 },
  { label: 'Overweight', range: '25.0 – 29.9', test: (b: number) => b >= 25 && b < 30 },
  { label: 'Obesity Class I', range: '30.0 – 34.9', test: (b: number) => b >= 30 && b < 35 },
  { label: 'Obesity Class II', range: '35.0 – 39.9', test: (b: number) => b >= 35 && b < 40 },
  { label: 'Obesity Class III', range: '40.0 and above', test: (b: number) => b >= 40 },
];

export function AgeCalculatorTool() {
  const today = new Date().toISOString().slice(0, 10);
  const [birthDate, setBirthDate] = useState('');
  const [targetDate, setTargetDate] = useState(today);

  const isEmpty = birthDate.trim() === '' || targetDate.trim() === '';
  const result = useMemo(
    () => (isEmpty ? null : calculateAge(birthDate, targetDate)),
    [birthDate, targetDate, isEmpty]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="age-birth" className={labelCls}>Date of Birth</label>
          <input id="age-birth" type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="age-target" className={labelCls}>Calculate Age As Of</label>
          <input id="age-target" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} className={inputCls} />
        </div>
      </div>

      <div className="flex justify-end">
        <button type="button" onClick={() => { setBirthDate(''); setTargetDate(today); }} className={resetBtnCls}>
          Clear
        </button>
      </div>

      {isEmpty ? (
        <div className={emptyStateCls}>Select your date of birth above to calculate your exact age.</div>
      ) : !result ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Please enter a valid birth date earlier than or equal to the target date.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Exact Age</div>
            <div className="mt-1 text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">
              {result.years}y {result.months}m {result.days}d
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Days</div>
            <div className="mt-1 text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">
              {result.totalDays.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Weeks</div>
            <div className="mt-1 text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">
              {result.totalWeeks.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Next Birthday</div>
            <div className="mt-1 text-xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400">
              {result.nextBirthdayDays === 0 ? 'Today!' : `${result.nextBirthdayDays} days`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function BmiCalculatorTool() {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightLb, setWeightLb] = useState('');
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');

  const isEmpty =
    unit === 'metric'
      ? weightKg.trim() === '' || heightCm.trim() === ''
      : weightLb.trim() === '' || heightFt.trim() === '';

  const computedWeightKg = unit === 'metric' ? Number(weightKg) : Number(weightLb) * 0.45359237;
  const computedHeightCm =
    unit === 'metric' ? Number(heightCm) : (Number(heightFt) * 12 + (Number(heightIn) || 0)) * 2.54;

  const result = useMemo(() => {
    if (isEmpty) return null;
    return calculateBmi(computedWeightKg, computedHeightCm);
  }, [isEmpty, computedWeightKg, computedHeightCm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setUnit('metric')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${unit === 'metric' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'}`}
          >
            Metric (kg / cm)
          </button>
          <button
            type="button"
            onClick={() => setUnit('imperial')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${unit === 'imperial' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'}`}
          >
            Imperial (lb / ft-in)
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            setWeightKg(''); setHeightCm('');
            setWeightLb(''); setHeightFt(''); setHeightIn('');
          }}
          className={resetBtnCls}
        >
          Clear
        </button>
      </div>

      {unit === 'metric' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bmi-kg" className={labelCls}>Weight (kg)</label>
            <input id="bmi-kg" type="number" min="1" step="0.1" placeholder="e.g. 70" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="bmi-cm" className={labelCls}>Height (cm)</label>
            <input id="bmi-cm" type="number" min="30" step="0.1" placeholder="e.g. 175" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className={inputCls} />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="bmi-lb" className={labelCls}>Weight (lbs)</label>
            <input id="bmi-lb" type="number" min="1" step="0.1" placeholder="e.g. 154" value={weightLb} onChange={(e) => setWeightLb(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="bmi-ft" className={labelCls}>Height (feet)</label>
            <input id="bmi-ft" type="number" min="1" max="8" placeholder="e.g. 5" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="bmi-in" className={labelCls}>Height (inches)</label>
            <input id="bmi-in" type="number" min="0" max="11" step="0.5" placeholder="e.g. 9" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} className={inputCls} />
          </div>
        </div>
      )}

      {isEmpty ? (
        <div className={emptyStateCls}>Enter your weight and height above to see your live BMI and WHO category.</div>
      ) : !result ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Enter positive weight and height values to calculate BMI.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Body Mass Index</div>
            <div data-testid="bmi-value" className="mt-1 text-3xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">
              {result.bmi}
            </div>
            <div className="text-xs text-slate-500 mt-0.5">Ponderal Index: {result.ponduralIndex}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">WHO Category</div>
            <div className="mt-1 text-lg font-semibold text-blue-600 dark:text-blue-400">
              {result.category}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Healthy Weight Range</div>
            <div className="mt-1 text-lg font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {unit === 'metric'
                ? `${result.healthyMinKg} – ${result.healthyMaxKg} kg`
                : `${(result.healthyMinKg * 2.20462).toFixed(1)} – ${(result.healthyMaxKg * 2.20462).toFixed(1)} lbs`}
            </div>
          </div>
        </div>
      )}

      {/* WHO Adult BMI Classification Reference Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="bg-slate-100/80 dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
          WHO Adult BMI Classification
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {WHO_BMI_RANGES.map((row) => {
                const active = result !== null && row.test(result.bmi);
                return (
                  <tr
                    key={row.label}
                    className={
                      active
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 font-semibold'
                        : 'text-slate-600 dark:text-slate-400'
                    }
                  >
                    <td className="px-4 py-2">{row.label}{active ? ' (Your result)' : ''}</td>
                    <td className="px-4 py-2 text-right font-mono tabular-nums">{row.range}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function BmrCalorieTdeeTool({ mode }: { mode: 'bmr' | 'calorie' | 'tdee' }) {
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [activity, setActivity] = useState<'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive'>('moderate');

  const isEmpty = age.trim() === '' || weightKg.trim() === '' || heightCm.trim() === '';
  const res = useMemo(() => {
    if (isEmpty) return null;
    return calculateBmrAndTdee(sex, Number(age), Number(weightKg), Number(heightCm));
  }, [isEmpty, sex, age, weightKg, heightCm]);

  const selectedTdee = res
    ? {
        sedentary: res.tdeeSedentary,
        light: res.tdeeLight,
        moderate: res.tdeeModerate,
        active: res.tdeeActive,
        veryActive: res.tdeeVeryActive,
      }[activity]
    : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <label htmlFor="bmr-sex" className={labelCls}>Biological Sex</label>
          <select id="bmr-sex" value={sex} onChange={(e) => setSex(e.target.value as 'male' | 'female')} className={inputCls}>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div>
          <label htmlFor="bmr-age" className={labelCls}>Age (years)</label>
          <input id="bmr-age" type="number" min="10" max="120" placeholder="e.g. 30" value={age} onChange={(e) => setAge(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="bmr-wt" className={labelCls}>Weight (kg)</label>
          <input id="bmr-wt" type="number" min="20" step="0.1" placeholder="e.g. 75" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="bmr-ht" className={labelCls}>Height (cm)</label>
          <input id="bmr-ht" type="number" min="80" step="0.1" placeholder="e.g. 180" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className={inputCls} />
        </div>
      </div>

      {mode !== 'bmr' && (
        <div>
          <label htmlFor="bmr-act" className={labelCls}>Weekly Activity Level</label>
          <select
            id="bmr-act"
            value={activity}
            onChange={(e) => setActivity(e.target.value as typeof activity)}
            className={inputCls}
          >
            <option value="sedentary">Sedentary (desk job, little exercise · 1.2×)</option>
            <option value="light">Lightly Active (1–3 days/week · 1.375×)</option>
            <option value="moderate">Moderately Active (3–5 days/week · 1.55×)</option>
            <option value="active">Very Active (6–7 days/week · 1.725×)</option>
            <option value="veryActive">Extra Active (physical job + daily training · 1.9×)</option>
          </select>
        </div>
      )}

      {isEmpty ? (
        <div className={emptyStateCls}>Enter your age, weight, and height above to calculate daily energy needs.</div>
      ) : !res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Please provide valid positive age (1–120), weight, and height values.
        </p>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-5">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Mifflin-St Jeor BMR</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">
                {res.mifflinStJeor.toLocaleString()} kcal/day
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Harris-Benedict BMR</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">
                {res.harrisBenedict.toLocaleString()} kcal/day
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Maintenance (TDEE)</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400">
                {selectedTdee.toLocaleString()} kcal/day
              </div>
            </div>
          </div>

          {mode === 'calorie' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              {[
                { label: 'Mild Loss (−250)', val: Math.max(1200, selectedTdee - 250) },
                { label: 'Weight Loss (−500)', val: Math.max(1200, selectedTdee - 500) },
                { label: 'Maintain', val: selectedTdee },
                { label: 'Lean Gain (+300)', val: selectedTdee + 300 },
              ].map((tier) => (
                <div key={tier.label} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-white dark:bg-slate-900">
                  <div className="text-xs text-slate-500 dark:text-slate-400">{tier.label}</div>
                  <div className="mt-1 text-lg font-mono font-bold tabular-nums text-slate-950 dark:text-white">
                    {tier.val.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function WaterIntakeCalculatorTool() {
  const [weightKg, setWeightKg] = useState('');
  const [exerciseMin, setExerciseMin] = useState('');
  const [climate, setClimate] = useState<'temperate' | 'warm' | 'hot'>('temperate');

  const isEmpty = weightKg.trim() === '';
  const res = useMemo(() => {
    if (isEmpty) return null;
    return calculateWaterIntake(Number(weightKg), exerciseMin.trim() === '' ? 0 : Number(exerciseMin), climate);
  }, [isEmpty, weightKg, exerciseMin, climate]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="water-wt" className={labelCls}>Body Weight (kg)</label>
          <input id="water-wt" type="number" min="10" step="0.5" placeholder="e.g. 70" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="water-ex" className={labelCls}>Daily Exercise (minutes)</label>
          <input id="water-ex" type="number" min="0" step="5" placeholder="e.g. 30" value={exerciseMin} onChange={(e) => setExerciseMin(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="water-clim" className={labelCls}>Climate</label>
          <select id="water-clim" value={climate} onChange={(e) => setClimate(e.target.value as typeof climate)} className={inputCls}>
            <option value="temperate">Temperate</option>
            <option value="warm">Warm</option>
            <option value="hot">Hot / Humid</option>
          </select>
        </div>
      </div>

      {isEmpty ? (
        <div className={emptyStateCls}>Enter your body weight above to estimate daily water intake.</div>
      ) : !res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Enter valid weight (&gt; 0) and non-negative exercise minutes.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 sm:p-5">
          <div>
            <div className="text-xs text-slate-500">Liters / Day</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-blue-600 dark:text-blue-400">{res.liters} L</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">US Fluid Ounces</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{res.ounces} oz</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">250 mL Glasses</div>
            <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{res.cups250ml}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function DueDateCalculatorTool() {
  const [lmp, setLmp] = useState('');
  const [cycle, setCycle] = useState('');

  const isEmpty = lmp.trim() === '';
  const res = useMemo(() => {
    if (isEmpty) return null;
    const cycleLen = cycle.trim() === '' ? 28 : Number(cycle);
    return calculateDueDate(lmp, cycleLen);
  }, [isEmpty, lmp, cycle]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="due-lmp" className={labelCls}>First Day of Last Menstrual Period (LMP)</label>
          <input id="due-lmp" type="date" value={lmp} onChange={(e) => setLmp(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="due-cycle" className={labelCls}>Average Cycle Length (days)</label>
          <input id="due-cycle" type="number" min="18" max="45" placeholder="28 (default)" value={cycle} onChange={(e) => setCycle(e.target.value)} className={inputCls} />
        </div>
      </div>

      {isEmpty ? (
        <div className={emptyStateCls}>Select the first day of your last menstrual period to estimate your due date.</div>
      ) : !res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Select a valid LMP date and cycle length (18–45 days).
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-xl border border-[#B8D4A6] dark:border-emerald-800/70 bg-[#F3F8EF] dark:bg-emerald-950/25 p-5">
          <div>
            <div className="text-xs text-slate-500">Estimated Due Date</div>
            <div className="mt-1 text-lg font-mono font-bold tabular-nums text-[#2E7D32] dark:text-emerald-400">{res.estimatedDueDate}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Gestational Age</div>
            <div className="mt-1 text-lg font-mono font-bold tabular-nums text-slate-950 dark:text-white">
              {res.gestationalWeeks}w {res.gestationalDays}d
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Trimester</div>
            <div className="mt-1 text-lg font-mono font-bold tabular-nums text-slate-950 dark:text-white">
              Trimester {res.trimester}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Days Remaining</div>
            <div className="mt-1 text-lg font-mono font-bold tabular-nums text-slate-950 dark:text-white">
              {res.daysRemaining} days
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function BodyFatCalculatorTool() {
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [weightKg, setWeightKg] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [neckCm, setNeckCm] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [hipCm, setHipCm] = useState('');

  const isEmpty =
    weightKg.trim() === '' ||
    heightCm.trim() === '' ||
    neckCm.trim() === '' ||
    waistCm.trim() === '' ||
    (sex === 'female' && hipCm.trim() === '');

  const res = useMemo(() => {
    if (isEmpty) return null;
    return calculateBodyFat({
      sex,
      weightKg: Number(weightKg),
      heightCm: Number(heightCm),
      neckCm: Number(neckCm),
      waistCm: Number(waistCm),
      hipCm: Number(hipCm),
    });
  }, [isEmpty, sex, weightKg, heightCm, neckCm, waistCm, hipCm]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label htmlFor="bf-sex" className={labelCls}>Biological Sex</label>
          <select id="bf-sex" value={sex} onChange={(e) => setSex(e.target.value as 'male' | 'female')} className={inputCls}>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div>
          <label htmlFor="bf-wt" className={labelCls}>Weight (kg)</label>
          <input id="bf-wt" type="number" min="20" step="0.5" placeholder="e.g. 78" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="bf-ht" className={labelCls}>Height (cm)</label>
          <input id="bf-ht" type="number" min="100" step="0.5" placeholder="e.g. 178" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="bf-neck" className={labelCls}>Neck Circumference (cm)</label>
          <input id="bf-neck" type="number" min="20" step="0.5" placeholder="e.g. 38" value={neckCm} onChange={(e) => setNeckCm(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="bf-waist" className={labelCls}>Waist Circumference (cm)</label>
          <input id="bf-waist" type="number" min="40" step="0.5" placeholder="e.g. 84" value={waistCm} onChange={(e) => setWaistCm(e.target.value)} className={inputCls} />
        </div>
        {sex === 'female' && (
          <div>
            <label htmlFor="bf-hip" className={labelCls}>Hip Circumference (cm)</label>
            <input id="bf-hip" type="number" min="50" step="0.5" placeholder="e.g. 96" value={hipCm} onChange={(e) => setHipCm(e.target.value)} className={inputCls} />
          </div>
        )}
      </div>

      {isEmpty ? (
        <div className={emptyStateCls}>Enter your measurements above to estimate body fat percentage.</div>
      ) : !res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Ensure waist measurement exceeds neck measurement and all measurements are positive.
        </p>
      ) : (
        <div className="rounded-xl border border-[#B8D4A6] dark:border-emerald-800/70 bg-[#F3F8EF] dark:bg-emerald-950/25 overflow-hidden">
          <div className="bg-[#3A7520] dark:bg-emerald-900/80 text-white px-4 sm:px-5 py-2.5 text-sm font-display font-semibold flex flex-wrap items-center justify-between gap-2">
            <span>Body Fat: {res.bodyFatPct}%</span>
            <span>ACE Category: {res.category}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5">
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Body Fat Percentage</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-[#2E7D32] dark:text-emerald-400">{res.bodyFatPct}%</div>
            </div>
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Body Fat Mass</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{res.fatMassKg} kg</div>
            </div>
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Lean Body Mass</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{res.leanMassKg} kg</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function IdealWeightCalculatorTool() {
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const [heightCm, setHeightCm] = useState('');

  const isEmpty = heightCm.trim() === '';
  const res = useMemo(() => {
    if (isEmpty) return null;
    return calculateIdealWeight(sex, Number(heightCm));
  }, [isEmpty, sex, heightCm]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="iw-sex" className={labelCls}>Biological Sex</label>
          <select id="iw-sex" value={sex} onChange={(e) => setSex(e.target.value as 'male' | 'female')} className={inputCls}>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div>
          <label htmlFor="iw-ht" className={labelCls}>Height (cm)</label>
          <input id="iw-ht" type="number" min="120" max="250" placeholder="e.g. 178" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className={inputCls} />
        </div>
      </div>

      {isEmpty ? (
        <div className={emptyStateCls}>Enter your height above to compare ideal weight formulas.</div>
      ) : !res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Enter a height between 120 cm and 250 cm.</p>
      ) : (
        <div className="rounded-xl border border-[#B8D4A6] dark:border-emerald-800/70 bg-[#F3F8EF] dark:bg-emerald-950/25 overflow-hidden">
          <div className="bg-[#3A7520] dark:bg-emerald-900/80 text-white px-5 py-2 text-sm font-display font-semibold">
            Healthy BMI Weight Range: {res.bmiMinKg} – {res.bmiMaxKg} kg ({(res.bmiMinKg * 2.20462).toFixed(0)} – {(res.bmiMaxKg * 2.20462).toFixed(0)} lbs)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5">
            {[
              { name: 'Robinson (1983)', val: res.robinsonKg },
              { name: 'Miller (1983)', val: res.millerKg },
              { name: 'Devine (1974)', val: res.devineKg },
              { name: 'Hamwi (1964)', val: res.hamwiKg },
            ].map((row) => (
              <div key={row.name}>
                <div className="text-xs text-slate-600 dark:text-slate-400">{row.name}</div>
                <div className="mt-1 text-lg font-mono font-bold tabular-nums text-slate-950 dark:text-white">
                  {row.val} kg
                </div>
                <div className="text-xs font-mono text-slate-500">{(row.val * 2.20462).toFixed(1)} lbs</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function DateCalculatorTool() {
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  const isEmpty = start.trim() === '' || end.trim() === '';
  const res = useMemo(() => (isEmpty ? null : calculateDateDifference(start, end)), [isEmpty, start, end]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="dc-start" className={labelCls}>Start Date</label>
          <input id="dc-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="dc-end" className={labelCls}>End Date</label>
          <input id="dc-end" type="date" value={end} onChange={(e) => setEnd(e.target.value)} className={inputCls} />
        </div>
      </div>

      {isEmpty ? (
        <div className={emptyStateCls}>Select a start date and end date above to count days and weekdays.</div>
      ) : !res ? (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">Select two valid calendar dates.</p>
      ) : (
        <div className="rounded-xl border border-[#B8D4A6] dark:border-emerald-800/70 bg-[#F3F8EF] dark:bg-emerald-950/25 overflow-hidden">
          <div className="bg-[#3A7520] dark:bg-emerald-900/80 text-white px-5 py-2 text-sm font-display font-semibold">
            Difference: {res.years > 0 ? `${res.years}y ` : ''}{res.months}m {res.days}d ({res.totalDays.toLocaleString()} total days)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 sm:p-5">
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Total Calendar Days</div>
              <div className="mt-1 text-xl font-mono font-bold tabular-nums text-[#2E7D32] dark:text-emerald-400">{res.totalDays.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Weekdays (Mon–Fri)</div>
              <div className="mt-1 text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{res.weekdays.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">Weekend Days</div>
              <div className="mt-1 text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{res.weekendDays.toLocaleString()}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
