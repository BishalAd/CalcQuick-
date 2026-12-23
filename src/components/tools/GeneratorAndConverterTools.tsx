import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Download, RefreshCw, Copy, Check, ArrowLeftRight } from 'lucide-react';
import {
  contrastRatio,
  generatePassword,
  hexToRgb,
  hslToHex,
  rgbToHsl,
} from '../../lib/calculators/developer';
import { convertUnit, UNIT_CATEGORIES, UnitCategoryKey } from '../../lib/calculators/converters';

export function QrCodeGeneratorTool() {
  const [text, setText] = useState('');
  const [ecc, setEcc] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [fg, setFg] = useState('#0F172A');
  const [bg, setBg] = useState('#FFFFFF');
  const [pngUrl, setPngUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');

  useEffect(() => {
    const content = text.trim();
    if (!content) {
      setPngUrl('');
      setSvgMarkup('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(content, {
      errorCorrectionLevel: ecc,
      margin: 2,
      width: 512,
      color: { dark: fg, light: bg },
    })
      .then((url) => !cancelled && setPngUrl(url))
      .catch(() => {});

    QRCode.toString(content, {
      type: 'svg',
      errorCorrectionLevel: ecc,
      margin: 2,
      color: { dark: fg, light: bg },
    })
      .then((svg) => !cancelled && setSvgMarkup(svg))
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [text, ecc, fg, bg]);

  const downloadSvg = () => {
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calcquick-qrcode.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-4">
        <div>
          <label htmlFor="qr-text" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
            URL, Text, or Wi-Fi String
          </label>
          <textarea
            id="qr-text"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="https://calcquick.online"
            className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="qr-ecc" className="block text-xs text-slate-500 mb-1">Error Correction</label>
            <select id="qr-ecc" value={ecc} onChange={(e) => setEcc(e.target.value as typeof ecc)} className="w-full h-10 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
              <option value="L">L (7%)</option>
              <option value="M">M (15%)</option>
              <option value="Q">Q (25%)</option>
              <option value="H">H (30%)</option>
            </select>
          </div>
          <div>
            <label htmlFor="qr-fg" className="block text-xs text-slate-500 mb-1">Foreground</label>
            <input id="qr-fg" type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="w-full h-10 p-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer" />
          </div>
          <div>
            <label htmlFor="qr-bg" className="block text-xs text-slate-500 mb-1">Background</label>
            <input id="qr-bg" type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="w-full h-10 p-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer" />
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-6 flex flex-col items-center gap-4">
        {pngUrl ? (
          <img
            src={pngUrl}
            alt="Generated QR code"
            data-testid="qr-preview-img"
            className="w-52 h-52 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-2"
          />
        ) : (
          <div className="w-52 h-52 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center p-4 text-center text-xs text-slate-500 dark:text-slate-400">
            Enter a URL or text to generate your QR code preview.
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {pngUrl && (
            <a href={pngUrl} download="calcquick-qrcode.png" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium">
              <Download className="w-3.5 h-3.5" />
              <span>Download PNG</span>
            </a>
          )}
          {svgMarkup && (
            <button type="button" onClick={downloadSvg} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer">
              <Download className="w-3.5 h-3.5" />
              <span>Download SVG</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function PasswordGeneratorTool() {
  const [length, setLength] = useState(18);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState(false);

  const generated = useMemo(
    () =>
      generatePassword({
        length,
        uppercase: upper,
        lowercase: lower,
        numbers,
        symbols,
        excludeAmbiguous,
      }),
    [length, upper, lower, numbers, symbols, excludeAmbiguous, seed]
  );

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] p-5 flex flex-wrap items-center justify-between gap-4">
        <code className="text-lg sm:text-xl font-mono font-semibold text-slate-950 dark:text-white break-all">
          {generated.password}
        </code>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            aria-label="Regenerate password"
            className="p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(generated.password);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs font-mono text-slate-500">
        <span>Estimated entropy: <strong className="text-slate-900 dark:text-white">{generated.entropyBits} bits</strong></span>
        <span>Length: {length} characters</span>
      </div>

      <input type="range" min="8" max="64" value={length} onChange={(e) => setLength(Number(e.target.value))} aria-label="Password length" className="w-full accent-blue-600" />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
        {[
          { label: 'Uppercase (A–Z)', val: upper, set: setUpper },
          { label: 'Lowercase (a–z)', val: lower, set: setLower },
          { label: 'Numbers (0–9)', val: numbers, set: setNumbers },
          { label: 'Symbols (!@#$)', val: symbols, set: setSymbols },
          { label: 'Exclude 0/O/1/l/I', val: excludeAmbiguous, set: setExcludeAmbiguous },
        ].map((opt) => (
          <label key={opt.label} className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer">
            <input type="checkbox" checked={opt.val} onChange={(e) => opt.set(e.target.checked)} />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function ColorPaletteTool() {
  const [baseHex, setBaseHex] = useState('#2563EB');
  const [harmony, setHarmony] = useState<'monochromatic' | 'analogous' | 'complementary' | 'triadic'>('monochromatic');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const palette = useMemo(() => {
    const rgb = hexToRgb(baseHex) ?? { r: 37, g: 99, b: 235 };
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    if (harmony === 'monochromatic') {
      return [18, 34, hsl.l, Math.min(82, hsl.l + 18), Math.min(94, hsl.l + 32)].map((l) =>
        hslToHex(hsl.h, hsl.s, l)
      );
    }
    if (harmony === 'analogous') {
      return [-40, -20, 0, 20, 40].map((dh) => hslToHex(hsl.h + dh, hsl.s, hsl.l));
    }
    if (harmony === 'complementary') {
      return [
        hslToHex(hsl.h, hsl.s, Math.max(18, hsl.l - 15)),
        hslToHex(hsl.h, hsl.s, hsl.l),
        hslToHex(hsl.h, hsl.s, Math.min(88, hsl.l + 22)),
        hslToHex(hsl.h + 180, hsl.s, hsl.l),
        hslToHex(hsl.h + 180, hsl.s, Math.min(88, hsl.l + 20)),
      ];
    }
    return [0, 120, 240, 60, 180].map((dh) => hslToHex(hsl.h + dh, hsl.s, hsl.l));
  }, [baseHex, harmony]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <input type="color" aria-label="Base color picker" value={hexToRgb(baseHex) ? baseHex : '#2563EB'} onChange={(e) => setBaseHex(e.target.value.toUpperCase())} className="w-11 h-10 p-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white cursor-pointer" />
          <input type="text" aria-label="Base HEX code" value={baseHex} onChange={(e) => setBaseHex(e.target.value)} className="w-28 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm uppercase" />
        </div>
        <select aria-label="Color harmony rule" value={harmony} onChange={(e) => setHarmony(e.target.value as typeof harmony)} className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
          <option value="monochromatic">Monochromatic Tones</option>
          <option value="analogous">Analogous</option>
          <option value="complementary">Complementary</option>
          <option value="triadic">Triadic</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        {palette.map((hex, idx) => {
          const onWhite = contrastRatio(hex, '#FFFFFF') ?? 1;
          const onDark = contrastRatio(hex, '#0F172A') ?? 1;
          return (
            <button
              key={hex + idx}
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(hex);
                setCopiedHex(hex);
                setTimeout(() => setCopiedHex(null), 1200);
              }}
              className="text-left rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 cursor-pointer hover:border-blue-500 transition-colors"
            >
              <div className="h-24 w-full" style={{ backgroundColor: hex }} />
              <div className="p-3 space-y-1 font-mono text-xs">
                <div className="font-bold text-slate-900 dark:text-white">
                  {copiedHex === hex ? 'Copied!' : hex}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  vs White: {onWhite}:1
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  vs Dark: {onDark}:1
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function UnitConverterTool({ fixedCategory }: { fixedCategory?: UnitCategoryKey }) {
  const [category, setCategory] = useState<UnitCategoryKey>(fixedCategory ?? 'length');
  const activeCat = fixedCategory ?? category;
  const units = UNIT_CATEGORIES[activeCat].units;

  const [fromId, setFromId] = useState(units[0].id);
  const [toId, setToId] = useState(units[1]?.id ?? units[0].id);
  const [value, setValue] = useState('');

  useEffect(() => {
    const list = UNIT_CATEGORIES[activeCat].units;
    setFromId(list[0].id);
    setToId(list[1]?.id ?? list[0].id);
  }, [activeCat]);

  const numVal = Number(value);
  const result = useMemo(
    () => (value.trim() === '' || Number.isNaN(numVal) ? null : convertUnit(activeCat, numVal, fromId, toId)),
    [activeCat, numVal, value, fromId, toId]
  );

  return (
    <div className="space-y-6">
      {!fixedCategory && (
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(UNIT_CATEGORIES) as UnitCategoryKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                activeCat === key
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {UNIT_CATEGORIES[key].label}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-end">
        <div className="md:col-span-5 space-y-2">
          <label htmlFor="uc-val" className="block text-xs text-slate-500">From</label>
          <div className="flex gap-2">
            <input
              id="uc-val"
              type="number"
              step="any"
              placeholder="e.g. 1"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-1/2 h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums placeholder:text-slate-400"
            />
            <select
              aria-label="From unit"
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="w-1/2 h-11 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>{u.label} ({u.symbol})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="md:col-span-1 flex justify-center">
          <button
            type="button"
            aria-label="Swap units"
            onClick={() => { setFromId(toId); setToId(fromId); }}
            className="h-11 w-11 rounded-lg border border-slate-300 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
        </div>

        <div className="md:col-span-5 space-y-2">
          <label htmlFor="uc-out" className="block text-xs text-slate-500">To</label>
          <div className="flex gap-2">
            <input
              id="uc-out"
              type="text"
              readOnly
              value={result !== null ? String(result) : '—'}
              className="w-1/2 h-11 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 font-mono text-sm font-bold tabular-nums text-blue-600 dark:text-blue-400"
            />
            <select
              aria-label="To unit"
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="w-1/2 h-11 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>{u.label} ({u.symbol})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {result !== null ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-4 py-2 bg-slate-100 dark:bg-slate-900 text-xs font-semibold">
            All {UNIT_CATEGORIES[activeCat].label} Equivalents
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:gap-px bg-slate-200 dark:bg-slate-800">
            {units.map((u) => {
              const converted = convertUnit(activeCat, numVal, fromId, u.id);
              return (
                <div key={u.id} className="bg-white dark:bg-slate-900 px-4 py-2.5 flex items-center justify-between text-xs font-mono tabular-nums">
                  <span className="text-slate-500">{u.label}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{converted !== null ? `${converted} ${u.symbol}` : 'Overflow'}</span>
                </div>
              );
            })}
          </div>
        </div>
      ) : value.trim() === '' ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 p-5 text-sm text-slate-500 dark:text-slate-400 text-center">
          Enter a value above to convert instantly across all {UNIT_CATEGORIES[activeCat].label.toLowerCase()} units.
        </div>
      ) : (
        <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">
          Enter a valid finite number to convert between units.
        </p>
      )}
    </div>
  );
}
