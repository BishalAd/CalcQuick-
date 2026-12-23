import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Check, Delete, RotateCcw, Trash2 } from 'lucide-react';
import {
  AngleMode,
  computeStatistics,
  convertBase,
  evaluateExpression,
  formatCalculatorNumber,
  matrixDeterminant,
  numericalDerivative,
  numericalIntegral,
  solveLinearSystem2x2,
  solveQuadratic,
} from '../lib/math/scientificEngine';

type CalcTab = 'scientific' | 'equations' | 'calculus-stats' | 'programmer';

interface HistoryItem {
  id: string;
  expr: string;
  result: string;
  numericValue: number;
  angleMode: AngleMode;
}

const HISTORY_STORAGE_KEY = 'calcquick-sci-history';

export function ScientificCalculator({ compact = false }: { compact?: boolean }) {
  const [activeTab, setActiveTab] = useState<CalcTab>('scientific');
  const [expr, setExpr] = useState('');
  const [angleMode, setAngleMode] = useState<AngleMode>('DEG');
  const [secondFn, setSecondFn] = useState(false);
  const [notation, setNotation] = useState<'standard' | 'fraction' | 'scientific'>('standard');
  const [memory, setMemory] = useState<number>(0);
  const [ans, setAns] = useState<number>(0);
  const [varX, setVarX] = useState<string>('2');
  const [submittedError, setSubmittedError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (saved) return JSON.parse(saved) as HistoryItem[];
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 25)));
    } catch {
      // ignore
    }
  }, [history]);

  const parsedVarX = Number(varX);
  const variables = useMemo(
    () => (Number.isFinite(parsedVarX) ? { x: parsedVarX } : undefined),
    [parsedVarX]
  );

  const liveEval = useMemo(
    () => evaluateExpression(expr, { angleMode, ans, variables }),
    [expr, angleMode, ans, variables]
  );

  const displayResult = useMemo(() => {
    if (!expr.trim()) return '0';
    if (!liveEval.ok) return '—';
    if (notation === 'fraction' && liveEval.fraction) return liveEval.fraction;
    if (notation === 'scientific') return liveEval.scientific;
    return liveEval.formatted;
  }, [expr, liveEval, notation]);

  const commitEvaluation = () => {
    const res = evaluateExpression(expr, { angleMode, ans, variables });
    if (!res.ok) {
      setSubmittedError(res.error);
      return;
    }
    setSubmittedError(null);
    setAns(res.value);
    const out =
      notation === 'fraction' && res.fraction
        ? res.fraction
        : notation === 'scientific'
          ? res.scientific
          : res.formatted;

    const item: HistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      expr: expr.trim(),
      result: out,
      numericValue: res.value,
      angleMode,
    };
    setHistory((prev) => [item, ...prev.slice(0, 24)]);
    setExpr(res.formatted);
  };

  const appendToken = (token: string) => {
    setSubmittedError(null);
    setExpr((prev) => prev + token);
    inputRef.current?.focus();
  };

  const handleBackspace = () => {
    setSubmittedError(null);
    setExpr((prev) => prev.slice(0, -1));
    inputRef.current?.focus();
  };

  const handleClear = () => {
    setSubmittedError(null);
    setExpr('');
    inputRef.current?.focus();
  };

  const handleCopy = async () => {
    if (!liveEval.ok) return;
    try {
      await navigator.clipboard.writeText(displayResult);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  // Equations state
  const [qa, setQa] = useState('');
  const [qb, setQb] = useState('');
  const [qc, setQc] = useState('');
  const quadSolution = useMemo(() => {
    if ([qa, qb, qc].some((s) => s.trim() === '')) return null;
    const a = Number(qa), b = Number(qb), c = Number(qc);
    if ([a, b, c].some((n) => !Number.isFinite(n))) return null;
    return solveQuadratic(a, b, c);
  }, [qa, qb, qc]);

  const [sa1, setSa1] = useState('');
  const [sb1, setSb1] = useState('');
  const [sc1, setSc1] = useState('');
  const [sa2, setSa2] = useState('');
  const [sb2, setSb2] = useState('');
  const [sc2, setSc2] = useState('');
  const sysSolution = useMemo(() => {
    const raw = [sa1, sb1, sc1, sa2, sb2, sc2];
    if (raw.some((s) => s.trim() === '')) return null;
    const vals = raw.map(Number);
    if (vals.some((n) => !Number.isFinite(n))) return null;
    return solveLinearSystem2x2(vals[0], vals[1], vals[2], vals[3], vals[4], vals[5]);
  }, [sa1, sb1, sc1, sa2, sb2, sc2]);

  // Calculus & Stats state
  const [calcExpr, setCalcExpr] = useState('');
  const [derivPoint, setDerivPoint] = useState('');
  const [intA, setIntA] = useState('');
  const [intB, setIntB] = useState('');
  const derivResult = useMemo(() => {
    if (calcExpr.trim() === '' || derivPoint.trim() === '') return 'Enter f(x) and x₀';
    const x0 = Number(derivPoint);
    if (!Number.isFinite(x0)) return 'Enter a valid number for x₀';
    return numericalDerivative(calcExpr, x0, 'RAD');
  }, [calcExpr, derivPoint]);
  const integralResult = useMemo(() => {
    if (calcExpr.trim() === '' || intA.trim() === '' || intB.trim() === '') return 'Enter f(x) and [a, b]';
    const a = Number(intA), b = Number(intB);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return 'Enter valid bounds [a, b]';
    return numericalIntegral(calcExpr, a, b, 'RAD');
  }, [calcExpr, intA, intB]);

  const [statsInput, setStatsInput] = useState('');
  const statsResult = useMemo(() => {
    const nums = statsInput
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isFinite(n));
    return computeStatistics(nums);
  }, [statsInput]);

  const [mat, setMat] = useState<string[]>(['', '', '', '', '', '', '', '', '']);
  const matDet = useMemo(() => {
    if (mat.some((s) => s.trim() === '')) return null;
    const nums = mat.map(Number);
    if (nums.some((n) => !Number.isFinite(n))) return null;
    return matrixDeterminant([
      [nums[0], nums[1], nums[2]],
      [nums[3], nums[4], nums[5]],
      [nums[6], nums[7], nums[8]],
    ]);
  }, [mat]);

  // Programmer Base-N state
  const [baseInput, setBaseInput] = useState('');
  const [activeBase, setActiveBase] = useState<2 | 8 | 10 | 16>(10);
  const baseConverted = useMemo(() => (baseInput.trim() === '' ? null : convertBase(baseInput, activeBase)), [baseInput, activeBase]);
  const [bitA, setBitA] = useState('');
  const [bitB, setBitB] = useState('');
  const bitwiseResults = useMemo(() => {
    const a = parseInt(bitA, 10);
    const b = parseInt(bitB, 10);
    if (Number.isNaN(a) || Number.isNaN(b)) return null;
    return {
      and: a & b,
      or: a | b,
      xor: a ^ b,
      shl: a << Math.min(16, Math.max(0, b)),
      shr: a >> Math.min(16, Math.max(0, b)),
    };
  }, [bitA, bitB]);

  const keyBase =
    'h-11 rounded-lg text-sm font-medium transition-colors select-none cursor-pointer flex items-center justify-center focus-visible:outline-2 focus-visible:outline-blue-600';
  const numKey = `${keyBase} bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 font-mono text-base font-semibold`;
  const fnKey = `${keyBase} bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-xs sm:text-sm`;
  const opKey = `${keyBase} bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/70 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60 font-mono text-base font-semibold`;

  return (
    <section
      aria-label="Scientific All-In-One Calculator"
      data-testid="hero-scientific-calculator"
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1624] overflow-hidden"
    >
      {/* Top Mode Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#131C2E] px-3 sm:px-6 py-3 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5">
        <div role="tablist" aria-label="Calculator modes" className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900/90">
          {(
            [
              { id: 'scientific', label: 'Scientific' },
              { id: 'equations', label: 'Equation Solver' },
              { id: 'calculus-stats', label: 'Calculus & Stats' },
              { id: 'programmer', label: 'Base-N & Bitwise' },
            ] as Array<{ id: CalcTab; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium text-center whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'scientific' && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Angle Mode Segmented Control */}
            <div className="flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" role="group" aria-label="Angle unit">
              {(['DEG', 'RAD', 'GRAD'] as AngleMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setAngleMode(mode)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold cursor-pointer transition-colors ${
                    angleMode === mode
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Notation Format Toggle */}
            <div className="flex items-center p-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" role="group" aria-label="Display notation">
              {(
                [
                  { id: 'standard', label: 'DEC' },
                  { id: 'fraction', label: 'a/b' },
                  { id: 'scientific', label: 'SCI' },
                ] as const
              ).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setNotation(n.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold cursor-pointer transition-colors ${
                    notation === n.id
                      ? 'bg-slate-900 dark:bg-slate-700 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {n.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* TAB 1: SCIENTIFIC CALCULATOR */}
      {activeTab === 'scientific' && (
        <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-12' : 'lg:grid-cols-12'} divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800`}>
          {/* Main Display & Keypad */}
          <div className="lg:col-span-8 p-3 sm:p-5 space-y-3 min-w-0">
            {/* Dual Readout Screen */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#090D16] p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 mb-2">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>MODE: {angleMode}</span>
                  <span>MEM: {formatCalculatorNumber(memory)}</span>
                  <span>ANS: {formatCalculatorNumber(ans)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="sci-var-x" className="text-xs">x =</label>
                  <input
                    id="sci-var-x"
                    type="number"
                    value={varX}
                    onChange={(e) => setVarX(e.target.value)}
                    aria-label="Variable x value"
                    className="w-16 px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs font-mono tabular-nums"
                  />
                </div>
              </div>

              <label htmlFor="sci-expression-input" className="sr-only">
                Mathematical expression input
              </label>
              <input
                ref={inputRef}
                id="sci-expression-input"
                type="text"
                value={expr}
                onChange={(e) => {
                  setSubmittedError(null);
                  setExpr(e.target.value);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitEvaluation();
                  }
                }}
                placeholder="Type expression, e.g. (sin(30) + sqrt(144)) * 2^3"
                className="w-full bg-transparent text-base sm:text-xl font-mono text-slate-800 dark:text-slate-200 focus:outline-none placeholder:text-slate-400"
              />

              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  {submittedError ? (
                    <p role="alert" className="text-sm font-medium text-rose-600 dark:text-rose-400">
                      {submittedError}
                    </p>
                  ) : !liveEval.ok && expr.trim() ? (
                    <p className="text-xs font-mono text-amber-600 dark:text-amber-400">
                      {liveEval.error}
                    </p>
                  ) : liveEval.ok && liveEval.fraction && notation === 'standard' ? (
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      Exact fraction: {liveEval.fraction}
                    </p>
                  ) : (
                    <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {expr.trim() ? 'Live preview' : 'Ready'}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <output
                    htmlFor="sci-expression-input"
                    data-testid="sci-result-output"
                    className="text-3xl sm:text-4xl font-mono font-bold tabular-nums text-slate-950 dark:text-white tracking-tight"
                  >
                    {displayResult}
                  </output>
                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!liveEval.ok}
                    aria-label="Copy result"
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Memory & Constants Strip */}
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
              {[
                { label: 'MC', onClick: () => setMemory(0), title: 'Memory Clear' },
                { label: 'MR', onClick: () => appendToken(formatCalculatorNumber(memory)), title: 'Memory Recall' },
                { label: 'M+', onClick: () => liveEval.ok && setMemory((m) => m + liveEval.value), title: 'Add to Memory' },
                { label: 'M-', onClick: () => liveEval.ok && setMemory((m) => m - liveEval.value), title: 'Subtract from Memory' },
                { label: 'MS', onClick: () => liveEval.ok && setMemory(liveEval.value), title: 'Store in Memory' },
                { label: 'π', onClick: () => appendToken('pi'), title: 'Pi (3.14159...)' },
                { label: 'e', onClick: () => appendToken('e'), title: 'Euler constant' },
                { label: 'φ', onClick: () => appendToken('phi'), title: 'Golden ratio' },
                { label: 'ANS', onClick: () => appendToken('ANS'), title: 'Previous Answer' },
                { label: 'x', onClick: () => appendToken('x'), title: 'Variable x' },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  title={btn.title}
                  onClick={btn.onClick}
                  className="h-9 rounded-md border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900 text-xs font-mono font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Main Scientific Keypad Grid */}
            <div className="grid grid-cols-5 sm:grid-cols-7 gap-1.5 sm:gap-2">
              {/* Row 1 */}
              <button
                type="button"
                onClick={() => setSecondFn((v) => !v)}
                className={`${keyBase} ${
                  secondFn
                    ? 'bg-blue-600 text-white border border-blue-600'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                } text-xs font-semibold`}
              >
                2nd
              </button>
              <button type="button" onClick={() => appendToken(secondFn ? 'asin(' : 'sin(')} className={fnKey}>
                {secondFn ? 'sin⁻¹' : 'sin'}
              </button>
              <button type="button" onClick={() => appendToken(secondFn ? 'acos(' : 'cos(')} className={fnKey}>
                {secondFn ? 'cos⁻¹' : 'cos'}
              </button>
              <button type="button" onClick={() => appendToken(secondFn ? 'atan(' : 'tan(')} className={fnKey}>
                {secondFn ? 'tan⁻¹' : 'tan'}
              </button>
              <button type="button" onClick={() => appendToken(secondFn ? 'sinh(' : 'ln(')} className={fnKey}>
                {secondFn ? 'sinh' : 'ln'}
              </button>
              <button type="button" onClick={() => appendToken(secondFn ? 'cosh(' : 'log10(')} className={`${fnKey} hidden sm:flex`}>
                {secondFn ? 'cosh' : 'log'}
              </button>
              <button type="button" onClick={() => appendToken(secondFn ? 'tanh(' : 'log2(')} className={`${fnKey} hidden sm:flex`}>
                {secondFn ? 'tanh' : 'log₂'}
              </button>

              {/* Mobile-only uniform 5-button row (log, n!, comma, Backspace, AC) */}
              <button type="button" onClick={() => appendToken(secondFn ? 'cosh(' : 'log10(')} className={`${fnKey} sm:hidden`}>
                {secondFn ? 'cosh' : 'log'}
              </button>
              <button type="button" onClick={() => appendToken('!')} className={`${fnKey} sm:hidden`}>
                n!
              </button>
              <button type="button" onClick={() => appendToken(', ')} className={`${fnKey} sm:hidden`}>
                ,
              </button>
              <button type="button" onClick={handleBackspace} className={`${fnKey} sm:hidden`} aria-label="Backspace mobile">
                <Delete className="w-4 h-4" />
              </button>
              <button type="button" onClick={handleClear} className={`${fnKey} sm:hidden text-rose-600 dark:text-rose-400 font-semibold`}>
                AC
              </button>

              {/* Row 2 */}
              <button type="button" onClick={() => appendToken(secondFn ? 'cbrt(' : 'sqrt(')} className={fnKey}>
                {secondFn ? '∛x' : '√x'}
              </button>
              <button type="button" onClick={() => appendToken('^2')} className={fnKey}>x²</button>
              <button type="button" onClick={() => appendToken('^')} className={fnKey}>xʸ</button>
              <button type="button" onClick={() => appendToken('(')} className={fnKey}>(</button>
              <button type="button" onClick={() => appendToken(')')} className={fnKey}>)</button>
              <button type="button" onClick={() => appendToken('!')} className={`${fnKey} hidden sm:flex`}>n!</button>
              <button type="button" onClick={() => appendToken('nCr(')} className={`${fnKey} hidden sm:flex`}>nCr</button>

              {/* Row 3 */}
              <button type="button" onClick={() => appendToken(secondFn ? 'exp(' : '10^')} className={fnKey}>
                {secondFn ? 'eˣ' : '10ˣ'}
              </button>
              <button type="button" onClick={() => appendToken('7')} className={numKey}>7</button>
              <button type="button" onClick={() => appendToken('8')} className={numKey}>8</button>
              <button type="button" onClick={() => appendToken('9')} className={numKey}>9</button>
              <button type="button" onClick={() => appendToken(' / ')} className={opKey} aria-label="Divide">÷</button>
              <button type="button" onClick={handleBackspace} className={`${fnKey} hidden sm:flex`} aria-label="Backspace">
                <Delete className="w-4 h-4" />
              </button>
              <button type="button" onClick={handleClear} className={`${fnKey} hidden sm:flex text-rose-600 dark:text-rose-400 font-semibold`}>
                AC
              </button>

              {/* Row 4 */}
              <button type="button" onClick={() => appendToken('abs(')} className={fnKey}>|x|</button>
              <button type="button" onClick={() => appendToken('4')} className={numKey}>4</button>
              <button type="button" onClick={() => appendToken('5')} className={numKey}>5</button>
              <button type="button" onClick={() => appendToken('6')} className={numKey}>6</button>
              <button type="button" onClick={() => appendToken(' * ')} className={opKey} aria-label="Multiply">×</button>
              <button type="button" onClick={() => appendToken('mod(')} className={`${fnKey} hidden sm:flex`}>mod</button>
              <button type="button" onClick={() => appendToken('gcd(')} className={`${fnKey} hidden sm:flex`}>gcd</button>

              {/* Row 5 */}
              <button type="button" onClick={() => appendToken('%')} className={fnKey}>%</button>
              <button type="button" onClick={() => appendToken('1')} className={numKey}>1</button>
              <button type="button" onClick={() => appendToken('2')} className={numKey}>2</button>
              <button type="button" onClick={() => appendToken('3')} className={numKey}>3</button>
              <button type="button" onClick={() => appendToken(' - ')} className={opKey} aria-label="Subtract">−</button>
              <button type="button" onClick={() => appendToken(', ')} className={`${fnKey} hidden sm:flex`}>,</button>
              <button type="button" onClick={() => appendToken('nPr(')} className={`${fnKey} hidden sm:flex`}>nPr</button>

              {/* Row 6 */}
              <button type="button" onClick={() => appendToken('1/(')} className={fnKey}>1/x</button>
              <button type="button" onClick={() => appendToken('0')} className={numKey}>0</button>
              <button type="button" onClick={() => appendToken('.')} className={numKey}>.</button>
              <button
                type="button"
                onClick={commitEvaluation}
                aria-label="Calculate result"
                className={`${keyBase} bg-blue-600 hover:bg-blue-700 text-white font-mono text-lg font-bold`}
              >
                =
              </button>
              <button type="button" onClick={() => appendToken(' + ')} className={opKey} aria-label="Add">+</button>
              <button
                type="button"
                onClick={() => appendToken('e')}
                className={`${fnKey} hidden sm:flex`}
                title="Scientific exponent or Euler constant"
              >
                EXP
              </button>
              <button
                type="button"
                onClick={() => {
                  setExpr('');
                  setSubmittedError(null);
                }}
                className={`${fnKey} hidden sm:flex`}
                title="Reset expression"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Calculation History Tape */}
          <div className="lg:col-span-4 p-4 sm:p-6 bg-slate-50/50 dark:bg-[#0B101B] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Calculation Tape
                </h2>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400 py-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  Press = or Enter to record calculations in your tape. Click any entry to reuse it.
                </p>
              ) : (
                <ul className="space-y-2 max-h-[340px] overflow-y-auto pr-1" data-testid="sci-history-list">
                  {history.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setExpr(item.expr);
                          setAngleMode(item.angleMode);
                        }}
                        className="w-full text-left p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                          {item.expr} · {item.angleMode}
                        </div>
                        <div className="mt-0.5 text-base font-mono font-semibold tabular-nums text-slate-950 dark:text-white">
                          = {item.result}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1">
              <p className="font-medium text-slate-700 dark:text-slate-300">Supported syntax</p>
              <p className="font-mono text-[11px] leading-relaxed">
                sin, cos, tan, asin, sinh, ln, log(x,b), sqrt, root(n,x), nCr(n,r), nPr(n,r), gcd, lcm, mod, pi, e, ANS, !
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EQUATION SOLVER */}
      {activeTab === 'equations' && (
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quadratic & Linear Equation */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-900/40 space-y-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Quadratic &amp; Linear Solver
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Solves ax² + bx + c = 0 (set a = 0 for linear bx + c = 0)
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'a (x²)', val: qa, set: setQa, id: 'quad-a', ph: 'e.g. 2' },
                { label: 'b (x)', val: qb, set: setQb, id: 'quad-b', ph: 'e.g. -5' },
                { label: 'c (const)', val: qc, set: setQc, id: 'quad-c', ph: 'e.g. 2' },
              ].map((f) => (
                <div key={f.id}>
                  <label htmlFor={f.id} className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {f.label}
                  </label>
                  <input
                    id={f.id}
                    type="number"
                    step="any"
                    placeholder={f.ph}
                    value={f.val}
                    onChange={(e) => f.set(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums text-slate-900 dark:text-white placeholder:text-slate-400"
                  />
                </div>
              ))}
            </div>

            {quadSolution && (
              <div data-testid="quadratic-solution-box" className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-2">
                <p className="text-xs font-medium text-blue-600 dark:text-blue-400">{quadSolution.summary}</p>
                {quadSolution.roots.length > 0 && (
                  <div className="font-mono text-base font-semibold text-slate-950 dark:text-white tabular-nums">
                    {quadSolution.roots.map((r, i) => (
                      <div key={i}>x{quadSolution.roots.length > 1 ? i + 1 : ''} = {r}</div>
                    ))}
                  </div>
                )}
                {quadSolution.vertex && (
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Vertex: ({quadSolution.vertex.x}, {quadSolution.vertex.y})
                  </p>
                )}
              </div>
            )}
          </div>

          {/* 2x2 Linear System */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-900/40 space-y-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                2×2 Linear System Solver
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Solves a₁x + b₁y = c₁ and a₂x + b₂y = c₂
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="grid grid-cols-3 gap-2 items-center">
                <input type="number" step="any" aria-label="a1" placeholder="a₁" value={sa1} onChange={(e) => setSa1(e.target.value)} className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums placeholder:text-slate-400" />
                <input type="number" step="any" aria-label="b1" placeholder="b₁" value={sb1} onChange={(e) => setSb1(e.target.value)} className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums placeholder:text-slate-400" />
                <input type="number" step="any" aria-label="c1" placeholder="c₁" value={sc1} onChange={(e) => setSc1(e.target.value)} className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums placeholder:text-slate-400" />
              </div>
              <div className="grid grid-cols-3 gap-2 items-center">
                <input type="number" step="any" aria-label="a2" placeholder="a₂" value={sa2} onChange={(e) => setSa2(e.target.value)} className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums placeholder:text-slate-400" />
                <input type="number" step="any" aria-label="b2" placeholder="b₂" value={sb2} onChange={(e) => setSb2(e.target.value)} className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums placeholder:text-slate-400" />
                <input type="number" step="any" aria-label="c2" placeholder="c₂" value={sc2} onChange={(e) => setSc2(e.target.value)} className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums placeholder:text-slate-400" />
              </div>
            </div>

            {sysSolution && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-1">
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Determinant D = {sysSolution.determinant}
                </p>
                {sysSolution.status === 'unique' ? (
                  <div className="font-mono text-base font-semibold text-slate-950 dark:text-white tabular-nums">
                    x = {sysSolution.x} · y = {sysSolution.y}
                  </div>
                ) : (
                  <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
                    {sysSolution.status === 'infinite'
                      ? 'Infinitely many solutions (dependent equations)'
                      : 'No solution (parallel lines)'}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: CALCULUS, MATRIX & STATS */}
      {activeTab === 'calculus-stats' && (
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calculus */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/40">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Numerical Calculus f(x)
            </h2>
            <div>
              <label htmlFor="calc-fx" className="block text-xs text-slate-500 mb-1">Function f(x)</label>
              <input
                id="calc-fx"
                type="text"
                placeholder="e.g. x^2 + 3*x"
                value={calcExpr}
                onChange={(e) => setCalcExpr(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm placeholder:text-slate-400"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="calc-x0" className="block text-xs text-slate-500 mb-1">x₀ (deriv)</label>
                <input id="calc-x0" type="number" step="any" placeholder="2" value={derivPoint} onChange={(e) => setDerivPoint(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs tabular-nums placeholder:text-slate-400" />
              </div>
              <div>
                <label htmlFor="calc-a" className="block text-xs text-slate-500 mb-1">From a</label>
                <input id="calc-a" type="number" step="any" placeholder="0" value={intA} onChange={(e) => setIntA(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs tabular-nums placeholder:text-slate-400" />
              </div>
              <div>
                <label htmlFor="calc-b" className="block text-xs text-slate-500 mb-1">To b</label>
                <input id="calc-b" type="number" step="any" placeholder="3" value={intB} onChange={(e) => setIntB(e.target.value)} className="w-full h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs tabular-nums placeholder:text-slate-400" />
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-1 font-mono text-xs tabular-nums">
              <div>f′({derivPoint || 'x₀'}) ≈ <strong className="text-slate-950 dark:text-white">{String(derivResult)}</strong></div>
              <div>∫[{intA || 'a'}, {intB || 'b'}] f(x)dx ≈ <strong className="text-slate-950 dark:text-white">{String(integralResult)}</strong></div>
            </div>
          </div>

          {/* 3x3 Matrix Determinant */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/40">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              3×3 Matrix Determinant
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {mat.map((val, idx) => (
                <input
                  key={idx}
                  type="number"
                  step="any"
                  aria-label={`Matrix cell ${Math.floor(idx / 3) + 1},${(idx % 3) + 1}`}
                  placeholder="0"
                  value={val}
                  onChange={(e) => {
                    const next = [...mat];
                    next[idx] = e.target.value;
                    setMat(next);
                  }}
                  className="h-9 px-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm text-center tabular-nums placeholder:text-slate-400"
                />
              ))}
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 font-mono text-sm tabular-nums">
              det(A) = <strong className="text-slate-950 dark:text-white">{matDet ?? '—'}</strong>
            </div>
          </div>

          {/* Statistics */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/40">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Dataset Statistics
            </h2>
            <div>
              <label htmlFor="stats-data" className="block text-xs text-slate-500 mb-1">Values (comma or space separated)</label>
              <input
                id="stats-data"
                type="text"
                placeholder="e.g. 12, 15, 18, 22, 27"
                value={statsInput}
                onChange={(e) => setStatsInput(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs placeholder:text-slate-400"
              />
            </div>
            {statsResult ? (
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-xs tabular-nums">
                <div>Count: <strong>{statsResult.count}</strong></div>
                <div>Sum: <strong>{statsResult.sum}</strong></div>
                <div>Mean: <strong>{statsResult.mean}</strong></div>
                <div>Median: <strong>{statsResult.median}</strong></div>
                <div>StdDev (s): <strong>{statsResult.sampleStdDev}</strong></div>
                <div>IQR: <strong>{statsResult.iqr}</strong></div>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Enter numeric values to inspect statistics.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PROGRAMMER BASE-N */}
      {activeTab === 'programmer' && (
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-900/40 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Base-N Converter (HEX / DEC / OCT / BIN)
            </h2>
            <div className="flex gap-2">
              <select
                aria-label="Input number base"
                value={activeBase}
                onChange={(e) => setActiveBase(Number(e.target.value) as 2 | 8 | 10 | 16)}
                className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
              >
                <option value={10}>DEC (10)</option>
                <option value={16}>HEX (16)</option>
                <option value={8}>OCT (8)</option>
                <option value={2}>BIN (2)</option>
              </select>
              <input
                type="text"
                aria-label="Base-N input value"
                placeholder="e.g. 255"
                value={baseInput}
                onChange={(e) => setBaseInput(e.target.value)}
                className="flex-1 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm placeholder:text-slate-400"
              />
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 font-mono text-sm tabular-nums">
              {[
                { label: 'HEX', val: baseConverted?.hex ?? '—' },
                { label: 'DEC', val: baseConverted?.dec ?? '—' },
                { label: 'OCT', val: baseConverted?.oct ?? '—' },
                { label: 'BIN', val: baseConverted?.bin ?? '—' },
              ].map((row) => (
                <div key={row.label} className="px-4 py-2.5 flex items-center justify-between gap-4">
                  <span className="text-xs text-slate-500 font-semibold">{row.label}</span>
                  <span className="text-slate-950 dark:text-white break-all text-right">{row.val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-900/40 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Bitwise Integer Operations
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="bit-a" className="block text-xs text-slate-500 mb-1">Integer A (decimal)</label>
                <input id="bit-a" type="number" placeholder="e.g. 42" value={bitA} onChange={(e) => setBitA(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums placeholder:text-slate-400" />
              </div>
              <div>
                <label htmlFor="bit-b" className="block text-xs text-slate-500 mb-1">Integer B / Shift</label>
                <input id="bit-b" type="number" placeholder="e.g. 15" value={bitB} onChange={(e) => setBitB(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums placeholder:text-slate-400" />
              </div>
            </div>
            {bitwiseResults && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                <div>A AND B: <strong>{bitwiseResults.and}</strong></div>
                <div>A OR B: <strong>{bitwiseResults.or}</strong></div>
                <div>A XOR B: <strong>{bitwiseResults.xor}</strong></div>
                <div>A &lt;&lt; B: <strong>{bitwiseResults.shl}</strong></div>
                <div>A &gt;&gt; B: <strong>{bitwiseResults.shr}</strong></div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
