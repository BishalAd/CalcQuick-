export type AngleMode = 'DEG' | 'RAD' | 'GRAD';

export interface EvalContext {
  angleMode?: AngleMode;
  ans?: number;
  variables?: Record<string, number>;
}

export interface EvalResult {
  ok: true;
  value: number;
  formatted: string;
  fraction: string | null;
  scientific: string;
}

export interface EvalError {
  ok: false;
  error: string;
}

type Token =
  | { type: 'number'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'comma' }
  | { type: 'factorial' }
  | { type: 'percent' };

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  π: Math.PI,
  tau: Math.PI * 2,
  e: Math.E,
  phi: (1 + Math.sqrt(5)) / 2,
  φ: (1 + Math.sqrt(5)) / 2,
  c_light: 299792458,
  g_earth: 9.80665,
  h_planck: 6.62607015e-34,
  na: 6.02214076e23,
  r_gas: 8.314462618,
};

function toRadians(val: number, mode: AngleMode): number {
  if (mode === 'DEG') return (val * Math.PI) / 180;
  if (mode === 'GRAD') return (val * Math.PI) / 200;
  return val;
}

function fromRadians(rad: number, mode: AngleMode): number {
  if (mode === 'DEG') return (rad * 180) / Math.PI;
  if (mode === 'GRAD') return (rad * 200) / Math.PI;
  return rad;
}

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0) throw new Error('Factorial requires a non-negative number');
  if (Math.abs(n - Math.round(n)) > 1e-12) throw new Error('Factorial requires an integer');
  const int = Math.round(n);
  if (int > 170) throw new Error('Factorial overflow (max 170!)');
  let res = 1;
  for (let i = 2; i <= int; i++) res *= i;
  return res;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

function lcm(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(Math.round(a) * Math.round(b)) / gcd(a, b);
}

function nCr(n: number, r: number): number {
  const ni = Math.round(n);
  const ri = Math.round(r);
  if (ni < 0 || ri < 0 || ri > ni) throw new Error('nCr requires 0 <= r <= n');
  return factorial(ni) / (factorial(ri) * factorial(ni - ri));
}

function nPr(n: number, r: number): number {
  const ni = Math.round(n);
  const ri = Math.round(r);
  if (ni < 0 || ri < 0 || ri > ni) throw new Error('nPr requires 0 <= r <= n');
  return factorial(ni) / factorial(ni - ri);
}

export function cleanFloatingZero(n: number): number {
  if (!Number.isFinite(n)) return n;
  if (Math.abs(n) < 1e-14) return 0;
  const rounded = Number(n.toPrecision(14));
  return Math.abs(rounded) < 1e-14 ? 0 : rounded;
}

export function formatCalculatorNumber(n: number): string {
  if (Number.isNaN(n)) return 'NaN';
  if (!Number.isFinite(n)) return n > 0 ? 'Infinity' : '-Infinity';
  const cleaned = cleanFloatingZero(n);
  if (cleaned === 0) return '0';
  const abs = Math.abs(cleaned);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-9)) {
    return cleaned.toExponential(8).replace(/\.?0+e/, 'e');
  }
  return Number(cleaned.toPrecision(12)).toString();
}

export function toFraction(value: number, maxDenom = 10000): string | null {
  if (!Number.isFinite(value)) return null;
  if (Math.abs(value - Math.round(value)) < 1e-10) return null;
  if (Math.abs(value) > 1e6) return null;
  const sign = value < 0 ? '-' : '';
  const x = Math.abs(value);
  let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
  let b = x;
  for (let i = 0; i < 32; i++) {
    const a = Math.floor(b);
    const auxH = a * h1 + h2;
    const auxK = a * k1 + k2;
    if (auxK > maxDenom) break;
    h2 = h1; h1 = auxH;
    k2 = k1; k1 = auxK;
    if (Math.abs(x - h1 / k1) < 1e-10) break;
    const rem = b - a;
    if (rem === 0) break;
    b = 1 / rem;
  }
  if (k1 <= 1 || k1 > maxDenom) return null;
  if (Math.abs(x - h1 / k1) < 1e-8) {
    return `${sign}${h1}/${k1}`;
  }
  return null;
}

function tokenize(raw: string): Token[] {
  const expr = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/√/g, 'sqrt')
    .trim();

  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === '.') dotCount++;
        if (dotCount > 1) throw new Error('Invalid decimal number');
        numStr += expr[i++];
      }
      // Scientific notation e.g. 1.5e-4 or 2E+6
      if (i < expr.length && (expr[i] === 'e' || expr[i] === 'E')) {
        const next = expr[i + 1];
        if (next && (/[0-9]/.test(next) || ((next === '+' || next === '-') && /[0-9]/.test(expr[i + 2] || '')))) {
          numStr += expr[i++];
          if (expr[i] === '+' || expr[i] === '-') numStr += expr[i++];
          while (i < expr.length && /[0-9]/.test(expr[i])) {
            numStr += expr[i++];
          }
        }
      }
      const parsed = Number(numStr);
      if (Number.isNaN(parsed)) throw new Error(`Invalid number "${numStr}"`);
      tokens.push({ type: 'number', value: parsed });
      continue;
    }

    if (/[a-zA-Z_πφ]/.test(ch)) {
      let id = '';
      while (i < expr.length && /[a-zA-Z0-9_πφ]/.test(expr[i])) {
        id += expr[i++];
      }
      tokens.push({ type: 'ident', value: id });
      continue;
    }

    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i++;
      continue;
    }
    if (ch === '!') {
      tokens.push({ type: 'factorial' });
      i++;
      continue;
    }
    if (ch === '%') {
      tokens.push({ type: 'percent' });
      i++;
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }

    throw new Error(`Unexpected character "${ch}"`);
  }

  // Insert implicit multiplication tokens where appropriate:
  // number|rparen|factorial|percent followed by lparen|ident|number
  const withImplicit: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const curr = tokens[idx];
    const prev = withImplicit[withImplicit.length - 1];
    if (prev) {
      const prevEndsAtom =
        prev.type === 'number' ||
        prev.type === 'rparen' ||
        prev.type === 'factorial' ||
        prev.type === 'percent';
      const currStartsAtom =
        curr.type === 'lparen' || curr.type === 'ident' || curr.type === 'number';
      if (prevEndsAtom && currStartsAtom) {
        withImplicit.push({ type: 'op', value: '*' });
      }
    }
    withImplicit.push(curr);
  }

  return withImplicit;
}

export function evaluateExpression(raw: string, ctx: EvalContext = {}): EvalResult | EvalError {
  if (!raw || !raw.trim()) {
    return { ok: false, error: 'Enter an expression to calculate' };
  }

  const angleMode: AngleMode = ctx.angleMode ?? 'DEG';
  const variables: Record<string, number> = {};
  if (ctx.variables) {
    for (const [k, v] of Object.entries(ctx.variables)) {
      variables[k.toLowerCase()] = v;
    }
  }
  if (typeof ctx.ans === 'number' && Number.isFinite(ctx.ans)) {
    variables['ans'] = ctx.ans;
  }

  try {
    const tokens = tokenize(raw);
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseExpression(): number {
      return parseAddSub();
    }

    function parseAddSub(): number {
      let left = parseMulDiv();
      while (peek()?.type === 'op' && ((peek() as { type: 'op'; value: string }).value === '+' || (peek() as { type: 'op'; value: string }).value === '-')) {
        const op = (consume() as { type: 'op'; value: string }).value;
        const right = parseMulDiv();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseMulDiv(): number {
      let left = parseUnary();
      while (peek()?.type === 'op' && ((peek() as { type: 'op'; value: string }).value === '*' || (peek() as { type: 'op'; value: string }).value === '/')) {
        const op = (consume() as { type: 'op'; value: string }).value;
        const right = parseUnary();
        if (op === '/') {
          if (right === 0) throw new Error('Division by zero');
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parseUnary(): number {
      const t = peek();
      if (t?.type === 'op' && (t.value === '+' || t.value === '-')) {
        consume();
        const val = parseUnary();
        return t.value === '-' ? -val : val;
      }
      return parsePower();
    }

    function parsePower(): number {
      const base = parsePostfix();
      const t = peek();
      if (t?.type === 'op' && t.value === '^') {
        consume();
        const exp = parseUnary();
        return Math.pow(base, exp);
      }
      return base;
    }

    function parsePostfix(): number {
      let val = parsePrimary();
      while (peek()?.type === 'factorial' || peek()?.type === 'percent') {
        const t = consume();
        if (t.type === 'factorial') {
          val = factorial(val);
        } else {
          val = val / 100;
        }
      }
      return val;
    }

    function callFunction(name: string, args: number[]): number {
      const fn = name.toLowerCase();
      const ensure = (count: number) => {
        if (args.length !== count) throw new Error(`${name}() expects ${count} argument${count === 1 ? '' : 's'}`);
      };

      switch (fn) {
        case 'sin': ensure(1); return Math.sin(toRadians(args[0], angleMode));
        case 'cos': ensure(1); return Math.cos(toRadians(args[0], angleMode));
        case 'tan': {
          ensure(1);
          const rad = toRadians(args[0], angleMode);
          if (Math.abs(Math.cos(rad)) < 1e-15) throw new Error('tan() undefined at 90° / π/2');
          return Math.tan(rad);
        }
        case 'csc': ensure(1); return 1 / Math.sin(toRadians(args[0], angleMode));
        case 'sec': ensure(1); return 1 / Math.cos(toRadians(args[0], angleMode));
        case 'cot': ensure(1); return 1 / Math.tan(toRadians(args[0], angleMode));
        case 'asin': {
          ensure(1);
          if (args[0] < -1 || args[0] > 1) throw new Error('asin() domain is [-1, 1]');
          return fromRadians(Math.asin(args[0]), angleMode);
        }
        case 'acos': {
          ensure(1);
          if (args[0] < -1 || args[0] > 1) throw new Error('acos() domain is [-1, 1]');
          return fromRadians(Math.acos(args[0]), angleMode);
        }
        case 'atan': ensure(1); return fromRadians(Math.atan(args[0]), angleMode);
        case 'sinh': ensure(1); return Math.sinh(args[0]);
        case 'cosh': ensure(1); return Math.cosh(args[0]);
        case 'tanh': ensure(1); return Math.tanh(args[0]);
        case 'asinh': ensure(1); return Math.asinh(args[0]);
        case 'acosh': {
          ensure(1);
          if (args[0] < 1) throw new Error('acosh() domain is [1, ∞)');
          return Math.acosh(args[0]);
        }
        case 'atanh': {
          ensure(1);
          if (args[0] <= -1 || args[0] >= 1) throw new Error('atanh() domain is (-1, 1)');
          return Math.atanh(args[0]);
        }
        case 'ln': {
          ensure(1);
          if (args[0] <= 0) throw new Error('ln() requires a positive number');
          return Math.log(args[0]);
        }
        case 'log':
        case 'log10': {
          if (args.length === 1) {
            if (args[0] <= 0) throw new Error('log() requires a positive number');
            return Math.log10(args[0]);
          }
          if (args.length === 2 && fn === 'log') {
            if (args[0] <= 0 || args[1] <= 0 || args[1] === 1) throw new Error('log(x, base) requires x > 0, base > 0, base != 1');
            return Math.log(args[0]) / Math.log(args[1]);
          }
          throw new Error('log() expects 1 or 2 arguments');
        }
        case 'log2': {
          ensure(1);
          if (args[0] <= 0) throw new Error('log2() requires a positive number');
          return Math.log2(args[0]);
        }
        case 'exp': ensure(1); return Math.exp(args[0]);
        case 'sqrt': {
          ensure(1);
          if (args[0] < 0) throw new Error('sqrt() requires a non-negative number');
          return Math.sqrt(args[0]);
        }
        case 'cbrt': ensure(1); return Math.cbrt(args[0]);
        case 'root': {
          ensure(2);
          const [n, x] = args;
          if (n === 0) throw new Error('Root degree cannot be 0');
          if (x < 0 && n % 2 === 0) throw new Error('Even root of negative number');
          return x < 0 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n);
        }
        case 'pow': ensure(2); return Math.pow(args[0], args[1]);
        case 'abs': ensure(1); return Math.abs(args[0]);
        case 'floor': ensure(1); return Math.floor(args[0]);
        case 'ceil': ensure(1); return Math.ceil(args[0]);
        case 'round': ensure(1); return Math.round(args[0]);
        case 'sign': ensure(1); return Math.sign(args[0]);
        case 'fact': ensure(1); return factorial(args[0]);
        case 'ncr': ensure(2); return nCr(args[0], args[1]);
        case 'npr': ensure(2); return nPr(args[0], args[1]);
        case 'gcd': ensure(2); return gcd(args[0], args[1]);
        case 'lcm': ensure(2); return lcm(args[0], args[1]);
        case 'mod': {
          ensure(2);
          if (args[1] === 0) throw new Error('Modulo by zero');
          return ((args[0] % args[1]) + args[1]) % args[1];
        }
        case 'min': {
          if (args.length === 0) throw new Error('min() requires at least 1 argument');
          return Math.min(...args);
        }
        case 'max': {
          if (args.length === 0) throw new Error('max() requires at least 1 argument');
          return Math.max(...args);
        }
        case 'sum': return args.reduce((a, b) => a + b, 0);
        case 'mean':
        case 'avg': {
          if (args.length === 0) throw new Error('mean() requires at least 1 argument');
          return args.reduce((a, b) => a + b, 0) / args.length;
        }
        case 'deg2rad': ensure(1); return (args[0] * Math.PI) / 180;
        case 'rad2deg': ensure(1); return (args[0] * 180) / Math.PI;
        default:
          throw new Error(`Unknown function "${name}"`);
      }
    }

    function parsePrimary(): number {
      const t = peek();
      if (!t) throw new Error('Unexpected end of expression');

      if (t.type === 'number') {
        consume();
        return t.value;
      }

      if (t.type === 'lparen') {
        consume();
        const val = parseExpression();
        if (peek()?.type !== 'rparen') throw new Error('Missing closing parenthesis ")"');
        consume();
        return val;
      }

      if (t.type === 'ident') {
        const name = t.value;
        consume();
        if (peek()?.type === 'lparen') {
          consume();
          const args: number[] = [];
          if (peek()?.type !== 'rparen') {
            args.push(parseExpression());
            while (peek()?.type === 'comma') {
              consume();
              args.push(parseExpression());
            }
          }
          if (peek()?.type !== 'rparen') throw new Error(`Missing ")" after ${name}(...)`);
          consume();
          return callFunction(name, args);
        }
        const key = name.toLowerCase();
        if (key in variables) return variables[key];
        if (key in CONSTANTS) return CONSTANTS[key];
        throw new Error(`Unknown symbol "${name}"`);
      }

      throw new Error('Invalid syntax in expression');
    }

    const rawVal = parseExpression();
    if (pos < tokens.length) {
      throw new Error('Unexpected trailing input in expression');
    }
    const cleaned = cleanFloatingZero(rawVal);
    if (Number.isNaN(cleaned)) throw new Error('Result is undefined (NaN)');
    if (!Number.isFinite(cleaned)) throw new Error('Result exceeds numeric range (overflow)');

    return {
      ok: true,
      value: cleaned,
      formatted: formatCalculatorNumber(cleaned),
      fraction: toFraction(cleaned),
      scientific: Number.isFinite(cleaned) ? cleaned.toExponential(6) : String(cleaned),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Calculation error',
    };
  }
}

export interface QuadraticSolution {
  type: 'linear' | 'two-real' | 'one-real' | 'complex' | 'degenerate';
  discriminant: number | null;
  roots: string[];
  vertex: { x: number; y: number } | null;
  summary: string;
}

export function solveQuadratic(a: number, b: number, c: number): QuadraticSolution {
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) {
      return {
        type: 'degenerate',
        discriminant: null,
        roots: [],
        vertex: null,
        summary: Math.abs(c) < 1e-12 ? 'Infinite solutions (0 = 0)' : 'No solution (contradiction)',
      };
    }
    const root = cleanFloatingZero(-c / b);
    return {
      type: 'linear',
      discriminant: null,
      roots: [formatCalculatorNumber(root)],
      vertex: null,
      summary: `Linear equation: x = ${formatCalculatorNumber(root)}`,
    };
  }

  const d = cleanFloatingZero(b * b - 4 * a * c);
  const vx = cleanFloatingZero(-b / (2 * a));
  const vy = cleanFloatingZero(a * vx * vx + b * vx + c);
  const vertex = { x: vx, y: vy };

  if (d > 0) {
    const sqrtD = Math.sqrt(d);
    const x1 = cleanFloatingZero((-b + sqrtD) / (2 * a));
    const x2 = cleanFloatingZero((-b - sqrtD) / (2 * a));
    return {
      type: 'two-real',
      discriminant: d,
      roots: [formatCalculatorNumber(x1), formatCalculatorNumber(x2)],
      vertex,
      summary: `Two distinct real roots (Δ = ${formatCalculatorNumber(d)})`,
    };
  }
  if (d === 0) {
    const x = cleanFloatingZero(-b / (2 * a));
    return {
      type: 'one-real',
      discriminant: 0,
      roots: [formatCalculatorNumber(x)],
      vertex,
      summary: `One repeated real root (Δ = 0)`,
    };
  }

  const realPart = formatCalculatorNumber(cleanFloatingZero(-b / (2 * a)));
  const imagPart = formatCalculatorNumber(cleanFloatingZero(Math.sqrt(-d) / (2 * a)));
  return {
    type: 'complex',
    discriminant: d,
    roots: [`${realPart} + ${imagPart}i`, `${realPart} - ${imagPart}i`],
    vertex,
    summary: `Two complex conjugate roots (Δ = ${formatCalculatorNumber(d)})`,
  };
}

export function solveLinearSystem2x2(
  a1: number, b1: number, c1: number,
  a2: number, b2: number, c2: number
): { status: 'unique' | 'infinite' | 'none'; x?: number; y?: number; determinant: number } {
  const det = cleanFloatingZero(a1 * b2 - a2 * b1);
  if (det === 0) {
    const dx = cleanFloatingZero(c1 * b2 - c2 * b1);
    const dy = cleanFloatingZero(a1 * c2 - a2 * c1);
    return {
      status: dx === 0 && dy === 0 ? 'infinite' : 'none',
      determinant: 0,
    };
  }
  return {
    status: 'unique',
    x: cleanFloatingZero((c1 * b2 - c2 * b1) / det),
    y: cleanFloatingZero((a1 * c2 - a2 * c1) / det),
    determinant: det,
  };
}

export function numericalDerivative(expr: string, xVal: number, angleMode: AngleMode = 'RAD'): number | string {
  const h = 1e-5;
  const f = (x: number) => {
    const r = evaluateExpression(expr, { angleMode, variables: { x } });
    if (!r.ok) throw new Error(r.error);
    return r.value;
  };
  try {
    // 5-point central difference stencil
    const deriv = (-f(xVal + 2 * h) + 8 * f(xVal + h) - 8 * f(xVal - h) + f(xVal - 2 * h)) / (12 * h);
    return cleanFloatingZero(deriv);
  } catch (e) {
    return e instanceof Error ? e.message : 'Error evaluating derivative';
  }
}

export function numericalIntegral(
  expr: string,
  a: number,
  b: number,
  angleMode: AngleMode = 'RAD',
  subintervals = 200
): number | string {
  if (a === b) return 0;
  const n = subintervals % 2 === 0 ? subintervals : subintervals + 1;
  const h = (b - a) / n;
  const f = (x: number) => {
    const r = evaluateExpression(expr, { angleMode, variables: { x } });
    if (!r.ok) throw new Error(r.error);
    return r.value;
  };
  try {
    let sum = f(a) + f(b);
    for (let i = 1; i < n; i++) {
      sum += (i % 2 === 0 ? 2 : 4) * f(a + i * h);
    }
    return cleanFloatingZero((h / 3) * sum);
  } catch (e) {
    return e instanceof Error ? e.message : 'Error evaluating integral';
  }
}

export interface StatisticsResult {
  count: number;
  sum: number;
  mean: number;
  median: number;
  modes: number[];
  min: number;
  max: number;
  range: number;
  popVariance: number;
  sampleVariance: number;
  popStdDev: number;
  sampleStdDev: number;
  q1: number;
  q3: number;
  iqr: number;
}

function getMedian(sorted: number[]): number {
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computeStatistics(values: number[]): StatisticsResult | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;
  const median = getMedian(sorted);

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const v of sorted) {
    const c = (freq.get(v) ?? 0) + 1;
    freq.set(v, c);
    if (c > maxFreq) maxFreq = c;
  }
  const modes = maxFreq > 1 ? [...freq.entries()].filter(([, c]) => c === maxFreq).map(([v]) => v) : [];

  const sqDiffs = sorted.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0);
  const popVariance = sqDiffs / count;
  const sampleVariance = count > 1 ? sqDiffs / (count - 1) : 0;

  const lowerHalf = sorted.slice(0, Math.floor(count / 2));
  const upperHalf = sorted.slice(Math.ceil(count / 2));
  const q1 = lowerHalf.length > 0 ? getMedian(lowerHalf) : sorted[0];
  const q3 = upperHalf.length > 0 ? getMedian(upperHalf) : sorted[count - 1];

  return {
    count,
    sum: cleanFloatingZero(sum),
    mean: cleanFloatingZero(mean),
    median: cleanFloatingZero(median),
    modes,
    min: sorted[0],
    max: sorted[count - 1],
    range: cleanFloatingZero(sorted[count - 1] - sorted[0]),
    popVariance: cleanFloatingZero(popVariance),
    sampleVariance: cleanFloatingZero(sampleVariance),
    popStdDev: cleanFloatingZero(Math.sqrt(popVariance)),
    sampleStdDev: cleanFloatingZero(Math.sqrt(sampleVariance)),
    q1: cleanFloatingZero(q1),
    q3: cleanFloatingZero(q3),
    iqr: cleanFloatingZero(q3 - q1),
  };
}

export function matrixDeterminant(m: number[][]): number {
  const n = m.length;
  if (n === 1) return m[0][0];
  if (n === 2) return cleanFloatingZero(m[0][0] * m[1][1] - m[0][1] * m[1][0]);
  if (n === 3) {
    const det =
      m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
      m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
      m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    return cleanFloatingZero(det);
  }
  throw new Error('Matrix size up to 3x3 supported');
}

export function convertBase(input: string, fromBase: 2 | 8 | 10 | 16): {
  valid: boolean;
  dec: string;
  hex: string;
  oct: string;
  bin: string;
} {
  const trimmed = input.trim().replace(/^0x/i, '').replace(/^0b/i, '').replace(/^0o/i, '');
  if (!trimmed) return { valid: false, dec: '0', hex: '0', oct: '0', bin: '0' };
  const patterns: Record<number, RegExp> = {
    2: /^-?[01]+$/,
    8: /^-?[0-7]+$/,
    10: /^-?[0-9]+$/,
    16: /^-?[0-9a-fA-F]+$/,
  };
  if (!patterns[fromBase].test(trimmed)) {
    return { valid: false, dec: 'Invalid', hex: 'Invalid', oct: 'Invalid', bin: 'Invalid' };
  }
  const num = parseInt(trimmed, fromBase);
  if (!Number.isSafeInteger(num)) {
    return { valid: false, dec: 'Overflow', hex: 'Overflow', oct: 'Overflow', bin: 'Overflow' };
  }
  return {
    valid: true,
    dec: num.toString(10),
    hex: num.toString(16).toUpperCase(),
    oct: num.toString(8),
    bin: num.toString(2),
  };
}
