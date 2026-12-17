export interface JsonValidationResult {
  valid: boolean;
  formatted?: string;
  minified?: string;
  error?: string;
  keysCount?: number;
  depth?: number;
}

function measureDepth(val: unknown): number {
  if (val === null || typeof val !== 'object') return 0;
  if (Array.isArray(val)) {
    return val.length === 0 ? 1 : 1 + Math.max(...val.map(measureDepth));
  }
  const values = Object.values(val as Record<string, unknown>);
  return values.length === 0 ? 1 : 1 + Math.max(...values.map(measureDepth));
}

function countKeys(val: unknown): number {
  if (val === null || typeof val !== 'object') return 0;
  if (Array.isArray(val)) return val.reduce((acc, item) => acc + countKeys(item), 0);
  const obj = val as Record<string, unknown>;
  return Object.keys(obj).length + Object.values(obj).reduce((acc: number, v) => acc + countKeys(v), 0);
}

function sortKeysDeep(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortKeysDeep);
  if (val !== null && typeof val === 'object') {
    const obj = val as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const k of Object.keys(obj).sort()) {
      sorted[k] = sortKeysDeep(obj[k]);
    }
    return sorted;
  }
  return val;
}

export function formatAndValidateJson(raw: string, indent = 2, sortKeys = false): JsonValidationResult {
  if (!raw.trim()) return { valid: false, error: 'Input is empty' };
  try {
    const parsed = JSON.parse(raw);
    const target = sortKeys ? sortKeysDeep(parsed) : parsed;
    return {
      valid: true,
      formatted: JSON.stringify(target, null, indent),
      minified: JSON.stringify(target),
      keysCount: countKeys(parsed),
      depth: measureDepth(parsed),
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid JSON syntax',
    };
  }
}

export function encodeBase64Utf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeBase64Utf8(input: string): { ok: true; text: string } | { ok: false; error: string } {
  try {
    const cleaned = input.trim().replace(/\s+/g, '');
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return { ok: true, text: new TextDecoder('utf-8', { fatal: true }).decode(bytes) };
  } catch {
    return { ok: false, error: 'Invalid Base64 or malformed UTF-8 byte sequence' };
  }
}

export function formatHtml(html: string, indentSize = 2): string {
  const tokens = html
    .replace(/>\s+</g, '><')
    .trim()
    .split(/(<[^>]+>)/g)
    .filter((t) => t.trim().length > 0);

  const voidTags = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  let depth = 0;
  const lines: string[] = [];

  for (const token of tokens) {
    if (token.startsWith('</')) {
      depth = Math.max(0, depth - 1);
      lines.push(`${' '.repeat(depth * indentSize)}${token}`);
    } else if (token.startsWith('<')) {
      lines.push(`${' '.repeat(depth * indentSize)}${token}`);
      const tagMatch = token.match(/^<([a-zA-Z0-9-]+)/);
      const tagName = tagMatch ? tagMatch[1].toLowerCase() : '';
      const selfClosing = token.endsWith('/>') || token.startsWith('<!') || token.startsWith('<?') || voidTags.has(tagName);
      if (!selfClosing) depth++;
    } else {
      lines.push(`${' '.repeat(depth * indentSize)}${token.trim()}`);
    }
  }
  return lines.join('\n');
}

export function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generatePassword(options: {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}): { password: string; entropyBits: number } {
  let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let lower = 'abcdefghijklmnopqrstuvwxyz';
  let nums = '0123456789';
  const syms = '!@#$%^&*()-_=+[]{};:,.<>?';

  if (options.excludeAmbiguous) {
    upper = upper.replace(/[IO]/g, '');
    lower = lower.replace(/[lo]/g, '');
    nums = nums.replace(/[01]/g, '');
  }

  let pool = '';
  const guaranteed: string[] = [];
  const randomIndex = (max: number) => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  };

  if (options.uppercase) { pool += upper; guaranteed.push(upper[randomIndex(upper.length)]); }
  if (options.lowercase) { pool += lower; guaranteed.push(lower[randomIndex(lower.length)]); }
  if (options.numbers) { pool += nums; guaranteed.push(nums[randomIndex(nums.length)]); }
  if (options.symbols) { pool += syms; guaranteed.push(syms[randomIndex(syms.length)]); }

  if (!pool) {
    pool = lower + nums;
  }

  const len = Math.max(4, Math.min(128, options.length));
  const chars: string[] = [...guaranteed];
  while (chars.length < len) {
    chars.push(pool[randomIndex(pool.length)]);
  }
  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  const password = chars.slice(0, len).join('');
  const entropyBits = Number((len * Math.log2(pool.length)).toFixed(1));
  return { password, entropyBits };
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
      case gn: h = (bn - rn) / d + 2; break;
      case bn: h = (rn - gn) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => {
    const k = (n + hn / 30) % 12;
    const color = ln - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

export function relativeLuminance(r: number, g: number, b: number): number {
  const toLin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
}

export function contrastRatio(hex1: string, hex2: string): number | null {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  if (!c1 || !c2) return null;
  const l1 = relativeLuminance(c1.r, c1.g, c1.b);
  const l2 = relativeLuminance(c2.r, c2.g, c2.b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}
