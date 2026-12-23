import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Flag, Copy, Check } from 'lucide-react';
import { analyzeText } from '../../lib/calculators/productivity';

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 750);
  } catch {
    // ignore audio block
  }
}

export function WordAndCharacterCounterTool({ mode }: { mode: 'word' | 'character' }) {
  const [text, setText] = useState('');
  const stats = useMemo(() => analyzeText(text), [text]);

  const charLimits = [
    { label: 'SEO Title', limit: 60 },
    { label: 'Meta Description', limit: 160 },
    { label: 'X / Post', limit: 280 },
    { label: 'SMS Segment', limit: 160 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="text-counter-input" className="text-xs font-medium text-slate-600 dark:text-slate-400">
            Enter or paste text below
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setText('CalcQuick processes calculations, text metrics, and document edits locally inside your browser. Fast live counters help writers optimize headlines, readability, and keyword balance without losing privacy.')}
              className="text-xs text-blue-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Load Sample Text
            </button>
            <button
              type="button"
              onClick={() => setText('')}
              className="text-xs text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
            >
              Clear text
            </button>
          </div>
        </div>
        <textarea
          id="text-counter-input"
          rows={7}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Start typing or paste your text..."
          className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm leading-relaxed text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Words', val: stats.words },
          { label: 'Characters', val: stats.characters },
          { label: 'No Spaces', val: stats.charactersNoSpaces },
          { label: 'Sentences', val: stats.sentences },
          { label: 'Paragraphs', val: stats.paragraphs },
          { label: 'Read Time', val: `${stats.readingTimeMinutes} min` },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-3.5">
            <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
            <div className="mt-1 text-xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">{item.val}</div>
          </div>
        ))}
      </div>

      {mode === 'character' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {charLimits.map((cl) => {
            const pct = Math.min(100, Math.round((stats.characters / cl.limit) * 100));
            const over = stats.characters > cl.limit;
            return (
              <div key={cl.label} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-medium text-slate-800 dark:text-slate-200">{cl.label}</span>
                  <span className={`font-mono tabular-nums ${over ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-slate-500'}`}>
                    {stats.characters} / {cl.limit}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className={`h-full ${over ? 'bg-rose-500' : 'bg-blue-600'}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        stats.topKeywords.length > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">Top Keywords</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
              {stats.topKeywords.map((kw) => (
                <div key={kw.word} className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                  <span className="truncate">{kw.word}</span>
                  <span className="text-slate-500 dark:text-slate-400 tabular-nums">{kw.count} ({kw.densityPct}%)</span>
                </div>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
}

export function PomodoroTimerTool() {
  const [phase, setPhase] = useState<'focus' | 'short' | 'long'>('focus');
  const [durations, setDurations] = useState({ focus: 25, short: 5, long: 15 });
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);
  const targetEndRef = useRef<number | null>(null);

  const switchPhase = (next: 'focus' | 'short' | 'long') => {
    setRunning(false);
    targetEndRef.current = null;
    setPhase(next);
    setSecondsLeft(durations[next] * 60);
  };

  useEffect(() => {
    if (!running) return;
    targetEndRef.current = Date.now() + secondsLeft * 1000;
    const id = window.setInterval(() => {
      if (!targetEndRef.current) return;
      const rem = Math.max(0, Math.round((targetEndRef.current - Date.now()) / 1000));
      setSecondsLeft(rem);
      if (rem === 0) {
        setRunning(false);
        targetEndRef.current = null;
        playChime();
        if (phase === 'focus') setCompletedSessions((c) => c + 1);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [running, phase]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              { id: 'focus', label: 'Focus' },
              { id: 'short', label: 'Short Break' },
              { id: 'long', label: 'Long Break' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => switchPhase(p.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                phase === p.id ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono text-slate-500">Completed focus blocks: {completedSessions}</span>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] py-10 px-6 text-center">
        <div className="text-6xl sm:text-7xl font-mono font-bold tabular-nums text-slate-950 dark:text-white tracking-tight">
          {mins}:{secs}
        </div>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Pause' : 'Start'}</span>
          </button>
          <button
            type="button"
            onClick={() => switchPhase(phase)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {(['focus', 'short', 'long'] as const).map((k) => (
          <div key={k}>
            <label htmlFor={`pomo-${k}`} className="block text-xs text-slate-500 mb-1 capitalize">{k} (min)</label>
            <input
              id={`pomo-${k}`}
              type="number"
              min="1"
              max="120"
              value={durations[k]}
              onChange={(e) => {
                const v = Math.max(1, Number(e.target.value) || 1);
                setDurations((prev) => ({ ...prev, [k]: v }));
                if (phase === k && !running) setSecondsLeft(v * 60);
              }}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CountdownTimerTool() {
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [seconds, setSeconds] = useState('');
  const [remaining, setRemaining] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const targetRef = useRef<number | null>(null);

  const applyCustom = (h: number, m: number, s: number) => {
    setRunning(false);
    setFinished(false);
    setRemaining(Math.max(0, h * 3600 + m * 60 + s));
  };

  useEffect(() => {
    if (!running) return;
    targetRef.current = Date.now() + remaining * 1000;
    const id = window.setInterval(() => {
      if (!targetRef.current) return;
      const rem = Math.max(0, Math.round((targetRef.current - Date.now()) / 1000));
      setRemaining(rem);
      if (rem === 0) {
        setRunning(false);
        setFinished(true);
        playChime();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [running]);

  const hh = String(Math.floor(remaining / 3600)).padStart(2, '0');
  const mm = String(Math.floor((remaining % 3600) / 60)).padStart(2, '0');
  const ss = String(remaining % 60).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label htmlFor="cd-h" className="block text-xs text-slate-500 mb-1">Hours</label>
          <input id="cd-h" type="number" min="0" max="99" placeholder="00" value={hours} onChange={(e) => { setHours(e.target.value); applyCustom(Number(e.target.value) || 0, Number(minutes) || 0, Number(seconds) || 0); }} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums placeholder:text-slate-400" />
        </div>
        <div>
          <label htmlFor="cd-m" className="block text-xs text-slate-500 mb-1">Minutes</label>
          <input id="cd-m" type="number" min="0" max="59" placeholder="05" value={minutes} onChange={(e) => { setMinutes(e.target.value); applyCustom(Number(hours) || 0, Number(e.target.value) || 0, Number(seconds) || 0); }} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums placeholder:text-slate-400" />
        </div>
        <div>
          <label htmlFor="cd-s" className="block text-xs text-slate-500 mb-1">Seconds</label>
          <input id="cd-s" type="number" min="0" max="59" placeholder="00" value={seconds} onChange={(e) => { setSeconds(e.target.value); applyCustom(Number(hours) || 0, Number(minutes) || 0, Number(e.target.value) || 0); }} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums placeholder:text-slate-400" />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] py-10 px-6 text-center">
        <div className="text-5xl sm:text-7xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">
          {hh}:{mm}:{ss}
        </div>
        {finished && <p className="mt-2 text-sm font-medium text-blue-600 dark:text-blue-400">Time is up!</p>}
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={remaining === 0 && !running}
            onClick={() => { setFinished(false); setRunning((r) => !r); }}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Pause' : 'Start'}</span>
          </button>
          <button
            type="button"
            onClick={() => applyCustom(Number(hours), Number(minutes), Number(seconds))}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function StopwatchTool() {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<Array<{ num: number; splitMs: number; totalMs: number }>>([]);
  const [copied, setCopied] = useState(false);
  const startRef = useRef<number>(0);
  const baseMsRef = useRef<number>(0);

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now();
    let rafId = 0;
    const tick = () => {
      setElapsedMs(baseMsRef.current + (performance.now() - startRef.current));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [running]);

  const toggle = () => {
    if (running) {
      baseMsRef.current += performance.now() - startRef.current;
      setRunning(false);
    } else {
      setRunning(true);
    }
  };

  const reset = () => {
    setRunning(false);
    baseMsRef.current = 0;
    setElapsedMs(0);
    setLaps([]);
  };

  const addLap = () => {
    const prevTotal = laps.length > 0 ? laps[0].totalMs : 0;
    setLaps((prev) => [{ num: prev.length + 1, splitMs: elapsedMs - prevTotal, totalMs: elapsedMs }, ...prev]);
  };

  const fmt = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  const copyLaps = async () => {
    const lines = laps.map((l) => `Lap ${l.num}\t${fmt(l.splitMs)}\t${fmt(l.totalMs)}`).join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] py-10 px-6 text-center">
        <div className="text-5xl sm:text-7xl font-mono font-bold tabular-nums text-slate-950 dark:text-white">
          {fmt(elapsedMs)}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={toggle}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer"
          >
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{running ? 'Pause' : 'Start'}</span>
          </button>
          <button
            type="button"
            onClick={addLap}
            disabled={!running && elapsedMs === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium disabled:opacity-40 cursor-pointer"
          >
            <Flag className="w-4 h-4" />
            <span>Lap</span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {laps.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-100 dark:bg-slate-900 flex items-center justify-between text-xs font-medium">
            <span>Lap Splits ({laps.length})</span>
            <button type="button" onClick={copyLaps} className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 cursor-pointer">
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Laps'}</span>
            </button>
          </div>
          <div className="max-h-56 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800 font-mono text-xs tabular-nums">
            {laps.map((l) => (
              <div key={l.num} className="px-4 py-2.5 flex justify-between">
                <span>Lap {l.num}</span>
                <span>+{fmt(l.splitMs)}</span>
                <span className="font-semibold">{fmt(l.totalMs)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function OnlineRulerTool() {
  const [ppi, setPpi] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('calcquick-ruler-ppi');
      return saved ? Number(saved) : 96;
    } catch {
      return 96;
    }
  });

  const updatePpi = (val: number) => {
    setPpi(val);
    try {
      localStorage.setItem('calcquick-ruler-ppi', String(val));
    } catch {
      // ignore
    }
  };

  // Standard ISO credit card width is 85.60 mm = 3.37008 in
  const cardWidthPx = Math.round((85.6 / 25.4) * ppi);
  const pxPerCm = ppi / 2.54;
  const cmCount = 15;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="ruler-ppi" className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Calibration PPI: <span className="font-mono font-bold">{ppi} px/in</span>
          </label>
          <button type="button" onClick={() => updatePpi(96)} className="text-xs text-blue-600 dark:text-blue-400 cursor-pointer">
            Reset 96 PPI
          </button>
        </div>
        <input
          id="ruler-ppi"
          type="range"
          min="60"
          max="220"
          step="1"
          value={ppi}
          onChange={(e) => updatePpi(Number(e.target.value))}
          className="w-full accent-blue-600"
        />
        <div className="text-xs text-slate-500">
          Place a standard credit/ID card (85.6 mm wide) against the box below and adjust the slider until it matches:
        </div>
        <div className="overflow-x-auto pb-1">
          <div
            style={{ width: `${cardWidthPx}px` }}
            className="h-12 rounded-md border-2 border-dashed border-blue-600 bg-blue-500/10 flex items-center justify-center text-xs font-mono text-blue-700 dark:text-blue-300 overflow-hidden"
          >
            85.6 mm Card Guide
          </div>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div
          style={{ width: `${Math.round(cmCount * pxPerCm)}px` }}
          className="relative h-28 rounded-lg border border-slate-300 dark:border-slate-700 bg-amber-50/70 dark:bg-slate-900 select-none"
        >
          {/* Centimeter ticks along top */}
          {Array.from({ length: cmCount * 10 + 1 }).map((_, mm) => {
            const left = (mm / 10) * pxPerCm;
            const isCm = mm % 10 === 0;
            const isHalf = mm % 5 === 0 && !isCm;
            return (
              <div
                key={`cm-${mm}`}
                style={{ left: `${left}px` }}
                className="absolute top-0"
              >
                <div className={`w-px bg-slate-800 dark:bg-slate-200 ${isCm ? 'h-7' : isHalf ? 'h-5' : 'h-3'}`} />
                {isCm && (
                  <span className="absolute top-7 -translate-x-1/2 text-[10px] font-mono text-slate-700 dark:text-slate-300">
                    {mm / 10}
                  </span>
                )}
              </div>
            );
          })}
          <span className="absolute left-2 top-11 text-[10px] font-mono text-slate-500">CM / MM</span>

          {/* Inch ticks along bottom */}
          {Array.from({ length: 6 * 8 + 1 }).map((_, eighth) => {
            const left = (eighth / 8) * ppi;
            if (left > cmCount * pxPerCm) return null;
            const isIn = eighth % 8 === 0;
            const isHalf = eighth % 4 === 0 && !isIn;
            return (
              <div key={`in-${eighth}`} style={{ left: `${left}px` }} className="absolute bottom-0">
                <div className={`w-px bg-slate-800 dark:bg-slate-200 ${isIn ? 'h-7' : isHalf ? 'h-5' : 'h-3'}`} />
                {isIn && (
                  <span className="absolute bottom-7 -translate-x-1/2 text-[10px] font-mono text-slate-700 dark:text-slate-300">
                    {eighth / 8}″
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
