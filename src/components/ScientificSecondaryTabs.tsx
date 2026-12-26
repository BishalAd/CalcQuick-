import { useMemo, useState } from 'react';
import {
  computeStatistics,
  convertBase,
  matrixDeterminant,
  numericalDerivative,
  numericalIntegral,
  solveLinearSystem2x2,
  solveQuadratic,
} from '../lib/math/scientificEngine';

export type SecondaryCalcTab = 'equations' | 'calculus-stats' | 'programmer';

export function ScientificSecondaryTabs({ activeTab }: { activeTab: SecondaryCalcTab }) {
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

  if (activeTab === 'equations') {
    return (
      <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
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
    );
  }

  if (activeTab === 'calculus-stats') {
    return (
      <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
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
    );
  }

  return (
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
  );
}
