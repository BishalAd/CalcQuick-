import { useMemo, useState } from 'react';
import { Copy, Check } from 'lucide-react';
import {
  decodeBase64Utf8,
  encodeBase64Utf8,
  formatAndValidateJson,
  formatHtml,
  generateUuidV4,
} from '../../lib/calculators/developer';

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // ignore
        }
      }}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

export function JsonFormatterTool() {
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState<2 | 4>(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [minifiedView, setMinifiedView] = useState(false);

  const isEmpty = input.trim() === '';
  const res = useMemo(() => formatAndValidateJson(input, indent, sortKeys), [input, indent, sortKeys]);
  const output = res.valid ? (minifiedView ? res.minified ?? '' : res.formatted ?? '') : '';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Indentation" value={indent} onChange={(e) => setIndent(Number(e.target.value) as 2 | 4)} className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
          <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer px-2">
            <input type="checkbox" checked={sortKeys} onChange={(e) => setSortKeys(e.target.checked)} />
            <span>Sort keys</span>
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer px-2">
            <input type="checkbox" checked={minifiedView} onChange={(e) => setMinifiedView(e.target.checked)} />
            <span>Minify</span>
          </label>
          <button
            type="button"
            onClick={() => setInput('{"platform":"CalcQuick","version":2,"privacy":"client-side","features":["Background Remover","PDF Signer","Scientific Calculator"],"metrics":{"latencyMs":0,"uploads":0}}')}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Load Sample JSON
          </button>
        </div>
        {res.valid && <CopyButton text={output} />}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label htmlFor="json-raw" className="block text-xs text-slate-500 mb-1">Input JSON</label>
          <textarea
            id="json-raw"
            rows={12}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='{"key": "value"}'
            className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs leading-relaxed"
          />
        </div>
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-xs text-slate-500">Output / Validation</span>
            {isEmpty ? (
              <span className="text-xs font-mono text-slate-400">Ready for JSON</span>
            ) : res.valid ? (
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
                Valid JSON · {res.keysCount} keys · depth {res.depth}
              </span>
            ) : (
              <span className="text-xs font-mono text-rose-600 dark:text-rose-400">Invalid JSON</span>
            )}
          </div>
          {isEmpty ? (
            <div className="w-full h-[276px] p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-[#090D16] flex items-center justify-center text-center text-xs text-slate-500">
              Paste or type JSON on the left to format, sort keys, minify, or validate.
            </div>
          ) : res.valid ? (
            <pre className="w-full h-[276px] overflow-auto p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100">
              {output}
            </pre>
          ) : (
            <div role="alert" className="p-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-xs font-mono text-rose-700 dark:text-rose-300">
              {res.error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Base64Tool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [input, setInput] = useState('');

  const result = useMemo(() => {
    if (input === '') return { ok: true as const, text: '' };
    if (mode === 'encode') {
      return { ok: true as const, text: encodeBase64Utf8(input) };
    }
    return decodeBase64Utf8(input);
  }, [mode, input]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button type="button" onClick={() => setMode('encode')} className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${mode === 'encode' ? 'bg-white dark:bg-slate-800 shadow-xs' : 'text-slate-500'}`}>Encode</button>
            <button type="button" onClick={() => setMode('decode')} className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${mode === 'decode' ? 'bg-white dark:bg-slate-800 shadow-xs' : 'text-slate-500'}`}>Decode</button>
          </div>
          <button type="button" onClick={() => setInput(mode === 'encode' ? 'CalcQuick UTF-8 ✓ 2026' : 'Q2FsY1F1aWNrIFVURi04IOKckyAyMDI2')} className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            Sample
          </button>
        </div>
        {result.ok && result.text && <CopyButton text={result.text} />}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea rows={8} aria-label="Base64 input" value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === 'encode' ? 'Enter UTF-8 text to encode...' : 'Paste Base64 string to decode...'} className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs" />
        {result.ok ? (
          <textarea rows={8} readOnly aria-label="Base64 output" value={result.text} placeholder="Result appears here..." className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] font-mono text-xs" />
        ) : (
          <div role="alert" className="p-4 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-700 dark:text-rose-300">{result.error}</div>
        )}
      </div>
    </div>
  );
}

export function UrlEncoderTool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [input, setInput] = useState('');

  const output = useMemo(() => {
    try {
      return { ok: true as const, text: mode === 'encode' ? encodeURIComponent(input) : decodeURIComponent(input) };
    } catch {
      return { ok: false as const, error: 'Malformed URI percent-encoding sequence' };
    }
  }, [mode, input]);

  const queryParams = useMemo(() => {
    if (!input.trim()) return [];
    try {
      const url = new URL(input.startsWith('http') ? input : `https://example.com/${input.startsWith('?') ? input : `?${input}`}`);
      return [...url.searchParams.entries()];
    } catch {
      return [];
    }
  }, [input]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button type="button" onClick={() => setMode('encode')} className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${mode === 'encode' ? 'bg-white dark:bg-slate-800 shadow-xs' : 'text-slate-500'}`}>Encode Component</button>
          <button type="button" onClick={() => setMode('decode')} className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${mode === 'decode' ? 'bg-white dark:bg-slate-800 shadow-xs' : 'text-slate-500'}`}>Decode Component</button>
        </div>
        {output.ok && output.text && <CopyButton text={output.text} />}
      </div>

      <textarea rows={4} aria-label="URL input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste a URL or query string to encode/decode..." className="w-full p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs" />
      {output.ok ? (
        <textarea rows={4} readOnly aria-label="URL output" value={output.text} placeholder="Encoded or decoded output appears here..." className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] font-mono text-xs" />
      ) : (
        <p role="alert" className="text-xs text-rose-600">{output.error}</p>
      )}

      {queryParams.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-4 py-2 bg-slate-100 dark:bg-slate-900 text-xs font-semibold">Parsed Query Parameters</div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs font-mono">
            {queryParams.map(([k, v], i) => (
              <div key={i} className="px-4 py-2 flex justify-between gap-4">
                <span className="text-blue-600 dark:text-blue-400">{k}</span>
                <span className="text-slate-800 dark:text-slate-200 break-all">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function HtmlFormatterTool() {
  const [input, setInput] = useState('<section style="font-family:sans-serif;padding:16px"><h2>CalcQuick HTML Live Preview</h2><p>Edit raw markup on the left to inspect formatted code and live browser output.</p></section>');
  const [indent, setIndent] = useState(2);
  const [outputTab, setOutputTab] = useState<'formatted' | 'preview'>('formatted');
  const formatted = useMemo(() => (input.trim() ? formatHtml(input, indent) : ''), [input, indent]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="HTML indent size" value={indent} onChange={(e) => setIndent(Number(e.target.value))} className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>
          <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
            <button type="button" onClick={() => setOutputTab('formatted')} className={`px-2.5 py-1 rounded font-medium cursor-pointer ${outputTab === 'formatted' ? 'bg-white dark:bg-slate-800 shadow-xs' : 'text-slate-500'}`}>
              Formatted Code
            </button>
            <button type="button" onClick={() => setOutputTab('preview')} className={`px-2.5 py-1 rounded font-medium cursor-pointer ${outputTab === 'preview' ? 'bg-white dark:bg-slate-800 shadow-xs' : 'text-slate-500'}`}>
              Live Rendered Preview
            </button>
          </div>
        </div>
        {formatted && <CopyButton text={formatted} />}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea rows={10} aria-label="Raw HTML" value={input} onChange={(e) => setInput(e.target.value)} placeholder="<section><h1>Title</h1></section>" className="w-full h-64 p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs" />
        {outputTab === 'formatted' ? (
          <pre className="w-full h-64 overflow-auto p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] font-mono text-xs text-slate-800 dark:text-slate-100">{formatted || 'Formatted HTML appears here...'}</pre>
        ) : (
          <iframe
            title="Live HTML preview"
            sandbox=""
            srcDoc={input}
            className="w-full h-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white"
          />
        )}
      </div>
    </div>
  );
}

export function UuidGeneratorTool() {
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [list, setList] = useState<string[]>(() => Array.from({ length: 5 }, () => generateUuidV4()));

  const regenerate = (n = count) => {
    const safe = Math.max(1, Math.min(100, n));
    setList(Array.from({ length: safe }, () => generateUuidV4()));
  };

  const formatted = list.map((id) => {
    let s = hyphens ? id : id.replace(/-/g, '');
    return uppercase ? s.toUpperCase() : s;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs flex items-center gap-2">
            <span>Count:</span>
            <input type="number" min="1" max="100" value={count} onChange={(e) => { const n = Number(e.target.value) || 1; setCount(n); regenerate(n); }} className="w-20 h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs" />
          </label>
          <label className="text-xs flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} />
            <span>Uppercase</span>
          </label>
          <label className="text-xs flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={hyphens} onChange={(e) => setHyphens(e.target.checked)} />
            <span>Hyphens</span>
          </label>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => regenerate()} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">Generate New</button>
          <CopyButton text={formatted.join('\n')} />
        </div>
      </div>

      <pre className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] font-mono text-xs leading-loose max-h-80 overflow-y-auto">
        {formatted.join('\n')}
      </pre>
    </div>
  );
}
