import { useEffect, useRef, useState } from 'react';
import { Upload, Download, Play, Pause, Camera, Sparkles, Scissors, Minimize2, ArrowLeftRight } from 'lucide-react';
import {
  createSampleWavFile,
  encodeAudioBufferToMp3,
  encodeAudioBufferToWav,
  resampleAudioBuffer,
} from '../../lib/media/audioMp3';

function fmtBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

export function AudioToolsView() {
  const [fileInfo, setFileInfo] = useState<{ name: string; size: number; duration: number; sampleRate: number; channels: number } | null>(null);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [exportFormat, setExportFormat] = useState<'wav' | 'mp3'>('wav');
  const [kbps, setKbps] = useState(192);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [exportSize, setExportSize] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const srcNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const exportUrlRef = useRef<string | null>(null);
  exportUrlRef.current = exportUrl;

  useEffect(() => {
    return () => {
      try {
        srcNodeRef.current?.stop();
      } catch {
        // ignore already stopped
      }
      ctxRef.current?.close().catch(() => {});
      if (exportUrlRef.current) URL.revokeObjectURL(exportUrlRef.current);
    };
  }, []);

  const drawWaveform = (buf: AudioBuffer, sSec = startSec, eSec = endSec) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const data = buf.getChannelData(0);
    const w = canvas.width;
    const h = canvas.height;
    const dur = Math.max(0.01, buf.duration);
    const xStart = Math.max(0, Math.min(w, (sSec / dur) * w));
    const xEnd = Math.max(xStart, Math.min(w, (eSec / dur) * w));

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Highlight active trim window
    ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    ctx.fillRect(xStart, 0, Math.max(2, xEnd - xStart), h);

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const step = Math.ceil(data.length / w);
    for (let x = 0; x < w; x++) {
      let min = 1, max = -1;
      for (let i = 0; i < step; i++) {
        const val = data[x * step + i] ?? 0;
        if (val < min) min = val;
        if (val > max) max = val;
      }
      ctx.moveTo(x, ((1 + min) * h) / 2);
      ctx.lineTo(x, ((1 + max) * h) / 2);
    }
    ctx.stroke();

    // Trim marker handles
    ctx.fillStyle = '#34d399';
    ctx.fillRect(xStart, 0, 2, h);
    ctx.fillRect(Math.max(0, xEnd - 2), 0, 2, h);
  };

  useEffect(() => {
    if (!audioBuffer) return;
    drawWaveform(audioBuffer, startSec, endSec);
  }, [audioBuffer, startSec, endSec]);

  const handleLoadAudio = async (file: File) => {
    setError(null);
    if (exportUrl) URL.revokeObjectURL(exportUrl);
    setExportUrl(null);
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = ctxRef.current ?? new AudioCtx();
      ctxRef.current = ctx;
      const arr = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      setAudioBuffer(decoded);
      setFileInfo({
        name: file.name,
        size: file.size,
        duration: Number(decoded.duration.toFixed(2)),
        sampleRate: decoded.sampleRate,
        channels: decoded.numberOfChannels,
      });
      setStartSec(0);
      setEndSec(Number(decoded.duration.toFixed(2)));
      requestAnimationFrame(() => drawWaveform(decoded));
    } catch {
      setError(`Unable to decode audio file "${file.name}". Try MP3, WAV, OGG, FLAC, or M4A.`);
    }
  };

  const togglePlay = async () => {
    if (!audioBuffer || !ctxRef.current) return;
    if (playing) {
      srcNodeRef.current?.stop();
      setPlaying(false);
      return;
    }
    if (ctxRef.current.state === 'suspended') await ctxRef.current.resume();
    const node = ctxRef.current.createBufferSource();
    node.buffer = audioBuffer;
    node.connect(ctxRef.current.destination);
    const dur = Math.max(0.05, endSec - startSec);
    node.onended = () => setPlaying(false);
    node.start(0, startSec, dur);
    srcNodeRef.current = node;
    setPlaying(true);
  };

  const exportClip = async () => {
    if (!audioBuffer || !ctxRef.current) return;
    setBusy(true);
    try {
      let blob: Blob;
      if (exportFormat === 'wav') {
        blob = encodeAudioBufferToWav(audioBuffer, startSec, endSec);
      } else {
        const sr = audioBuffer.sampleRate;
        const sIdx = Math.max(0, Math.floor(startSec * sr));
        const eIdx = Math.min(audioBuffer.length, Math.floor(endSec * sr));
        const frameLen = Math.max(1, eIdx - sIdx);
        const sliced = ctxRef.current.createBuffer(audioBuffer.numberOfChannels, frameLen, sr);
        for (let c = 0; c < audioBuffer.numberOfChannels; c++) {
          sliced.copyToChannel(audioBuffer.getChannelData(c).subarray(sIdx, eIdx), c);
        }
        blob = encodeAudioBufferToMp3(sliced, kbps);
      }
      if (exportUrl) URL.revokeObjectURL(exportUrl);
      setExportUrl(URL.createObjectURL(blob));
      setExportSize(blob.size);
    } catch {
      setError('Failed to encode trimmed audio.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>Select Audio File</span>
          <input type="file" accept="audio/*" onChange={(e) => e.target.files?.[0] && handleLoadAudio(e.target.files[0])} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={() => handleLoadAudio(createSampleWavFile())}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load Sample Audio</span>
        </button>
        <span className="text-xs text-slate-500">Only process audio files you own or are authorized to modify.</span>
      </div>

      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {fileInfo && (
        <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-900/40">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div><span className="text-slate-500 block">Duration</span><strong>{fileInfo.duration}s</strong></div>
            <div><span className="text-slate-500 block">Sample Rate</span><strong>{fileInfo.sampleRate} Hz</strong></div>
            <div><span className="text-slate-500 block">Channels</span><strong>{fileInfo.channels === 1 ? 'Mono' : 'Stereo'}</strong></div>
            <div><span className="text-slate-500 block">Original Size</span><strong>{fmtBytes(fileInfo.size)}</strong></div>
          </div>

          <canvas ref={canvasRef} width={720} height={120} className="w-full h-28 rounded-lg border border-slate-800" />

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="aud-start" className="block text-xs text-slate-500 mb-1">Trim Start (sec)</label>
              <input id="aud-start" type="number" min="0" max={endSec} step="0.1" value={startSec} onChange={(e) => setStartSec(Number(e.target.value))} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm" />
            </div>
            <div>
              <label htmlFor="aud-end" className="block text-xs text-slate-500 mb-1">Trim End (sec)</label>
              <input id="aud-end" type="number" min={startSec} max={fileInfo.duration} step="0.1" value={endSec} onChange={(e) => setEndSec(Number(e.target.value))} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm" />
            </div>
            <div>
              <label htmlFor="aud-fmt" className="block text-xs text-slate-500 mb-1">Export Format</label>
              <select id="aud-fmt" value={exportFormat} onChange={(e) => setExportFormat(e.target.value as 'wav' | 'mp3')} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                <option value="wav">WAV (Lossless)</option>
                <option value="mp3">MP3 ({kbps} kbps)</option>
              </select>
            </div>
            {exportFormat === 'mp3' && (
              <div>
                <label htmlFor="aud-kbps" className="block text-xs text-slate-500 mb-1">MP3 Bitrate</label>
                <select id="aud-kbps" value={kbps} onChange={(e) => setKbps(Number(e.target.value))} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                  <option value={96}>96 kbps</option>
                  <option value={128}>128 kbps</option>
                  <option value={192}>192 kbps</option>
                  <option value={320}>320 kbps</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={togglePlay} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer">
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{playing ? 'Stop Preview' : 'Play Selection'}</span>
            </button>
            <button type="button" onClick={exportClip} disabled={busy} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
              <Scissors className="w-3.5 h-3.5" />
              <span>{busy ? 'Encoding...' : `Export Trimmed ${exportFormat.toUpperCase()}`}</span>
            </button>
            {audioBuffer && (
              <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
                Selection: {Math.max(0, endSec - startSec).toFixed(2)}s (~
                {fmtBytes(
                  exportFormat === 'wav'
                    ? Math.round(Math.max(0, endSec - startSec) * audioBuffer.sampleRate * audioBuffer.numberOfChannels * 2 + 44)
                    : Math.round((kbps * 1000 * Math.max(0, endSec - startSec)) / 8)
                )}
                )
              </span>
            )}
            {exportUrl && (
              <a href={exportUrl} download={`trimmed-${fileInfo.name.replace(/\.[^.]+$/, '')}.${exportFormat}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium">
                <Download className="w-3.5 h-3.5" />
                <span>Download {exportFormat.toUpperCase()} ({fmtBytes(exportSize)})</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AudioConverterAndReducerTool({ mode }: { mode: 'converter' | 'reducer' }) {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [audioBuf, setAudioBuf] = useState<AudioBuffer | null>(null);
  const [targetFormat, setTargetFormat] = useState<'mp3' | 'wav'>('mp3');
  const [kbps, setKbps] = useState(mode === 'reducer' ? 96 : 192);
  const [sampleRate, setSampleRate] = useState(mode === 'reducer' ? 22050 : 44100);
  const [mono, setMono] = useState(mode === 'reducer');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outSize, setOutSize] = useState(0);

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [outUrl]);

  const handleLoad = async (file: File) => {
    setError(null);
    if (outUrl) URL.revokeObjectURL(outUrl);
    setOutUrl(null);
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(await file.arrayBuffer());
      await ctx.close();
      setSourceFile(file);
      setAudioBuf(decoded);
      if (mode === 'converter') {
        setSampleRate(decoded.sampleRate >= 44100 ? 44100 : decoded.sampleRate);
      }
    } catch {
      setError(`Could not decode "${file.name}". Try a WAV, MP3, OGG, FLAC, or M4A audio file.`);
    }
  };

  const runConvertOrReduce = async () => {
    if (!audioBuf || !sourceFile) return;
    setBusy(true);
    setError(null);
    try {
      const processed = await resampleAudioBuffer(audioBuf, sampleRate, mono);
      const blob =
        targetFormat === 'mp3'
          ? encodeAudioBufferToMp3(processed, kbps)
          : encodeAudioBufferToWav(processed);
      if (outUrl) URL.revokeObjectURL(outUrl);
      setOutUrl(URL.createObjectURL(blob));
      setOutSize(blob.size);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Audio encoding failed.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!audioBuf || !sourceFile) return;
    if (audioBuf.duration > 60) return;
    const t = window.setTimeout(() => {
      runConvertOrReduce();
    }, 280);
    return () => window.clearTimeout(t);
  }, [audioBuf, sourceFile, targetFormat, kbps, sampleRate, mono]);

  const savedPct = sourceFile && outSize > 0 ? Math.round(((sourceFile.size - outSize) / sourceFile.size) * 100) : 0;
  const estBytes = audioBuf
    ? targetFormat === 'mp3'
      ? Math.round((kbps * 1000 * audioBuf.duration) / 8)
      : Math.round(sampleRate * (mono ? 1 : audioBuf.numberOfChannels) * 2 * audioBuf.duration + 44)
    : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{sourceFile ? 'Change Audio File' : 'Upload WAV / MP3 / OGG / M4A'}</span>
          <input type="file" accept="audio/*" onChange={(e) => e.target.files?.[0] && handleLoad(e.target.files[0])} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={() => handleLoad(createSampleWavFile())}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load Sample Stereo WAV</span>
        </button>
      </div>

      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {sourceFile && audioBuf && (
        <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-900/40">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div><span className="text-slate-500 block">Source File</span><strong className="truncate block">{sourceFile.name}</strong></div>
            <div><span className="text-slate-500 block">Original Size</span><strong>{fmtBytes(sourceFile.size)}</strong></div>
            <div><span className="text-slate-500 block">Duration</span><strong>{audioBuf.duration.toFixed(2)}s</strong></div>
            <div><span className="text-slate-500 block">Input Audio</span><strong>{audioBuf.sampleRate} Hz · {audioBuf.numberOfChannels === 1 ? 'Mono' : 'Stereo'}</strong></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            {mode === 'converter' && (
              <div>
                <label htmlFor="ac-fmt" className="block text-xs text-slate-500 mb-1">Output Format</label>
                <select id="ac-fmt" value={targetFormat} onChange={(e) => setTargetFormat(e.target.value as 'mp3' | 'wav')} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                  <option value="mp3">MP3 (Compressed)</option>
                  <option value="wav">WAV (Lossless 16-bit PCM)</option>
                </select>
              </div>
            )}

            {targetFormat === 'mp3' && (
              <div>
                <label htmlFor="ac-kbps" className="block text-xs text-slate-500 mb-1">MP3 Bitrate</label>
                <select id="ac-kbps" value={kbps} onChange={(e) => setKbps(Number(e.target.value))} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                  <option value={48}>48 kbps (Maximum compression / voice)</option>
                  <option value={64}>64 kbps (Small speech / podcasts)</option>
                  <option value={96}>96 kbps (Compact web audio)</option>
                  <option value={128}>128 kbps (Standard MP3)</option>
                  <option value={192}>192 kbps (High quality)</option>
                  <option value={256}>256 kbps (Very high quality)</option>
                  <option value={320}>320 kbps (Max MP3 quality)</option>
                </select>
              </div>
            )}

            <div>
              <label htmlFor="ac-sr" className="block text-xs text-slate-500 mb-1">Sample Rate</label>
              <select id="ac-sr" value={sampleRate} onChange={(e) => setSampleRate(Number(e.target.value))} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                <option value={16000}>16,000 Hz (Speech compact)</option>
                <option value={22050}>22,050 Hz (Small size)</option>
                <option value={32000}>32,000 Hz (Balanced)</option>
                <option value={44100}>44,100 Hz (CD Standard)</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer h-10">
              <input type="checkbox" checked={mono} onChange={(e) => setMono(e.target.checked)} />
              <span>Mix down to Mono (smaller size)</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
              Projected {targetFormat.toUpperCase()} size: <strong>~{fmtBytes(estBytes)}</strong> ({mono ? 'Mono' : 'Stereo'}, {sampleRate.toLocaleString()} Hz)
            </span>
            <button
              type="button"
              onClick={runConvertOrReduce}
              disabled={busy}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
            >
              {mode === 'reducer' ? <Minimize2 className="w-4 h-4" /> : <ArrowLeftRight className="w-4 h-4" />}
              <span>{busy ? 'Encoding Locally...' : mode === 'reducer' ? 'Reduce Audio Size' : `Convert to ${targetFormat.toUpperCase()}`}</span>
            </button>
          </div>
        </div>
      )}

      {outUrl && sourceFile && (
        <div data-testid="audio-output-card" className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm text-emerald-900 dark:text-emerald-200 font-mono tabular-nums">
              {fmtBytes(sourceFile.size)} → <strong>{fmtBytes(outSize)}</strong> ({savedPct >= 0 ? `-${savedPct}% smaller` : `+${Math.abs(savedPct)}%`})
            </div>
            <a
              href={outUrl}
              download={`${sourceFile.name.replace(/\.[^.]+$/, '')}-${mode}.${targetFormat}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download {targetFormat.toUpperCase()}</span>
            </a>
          </div>
          <audio controls src={outUrl} className="w-full" />
        </div>
      )}
    </div>
  );
}

export function VideoToMp3Tool() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'mp3' | 'wav'>('mp3');
  const [kbps, setKbps] = useState(192);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outSize, setOutSize] = useState(0);
  const [durationSec, setDurationSec] = useState(0);

  useEffect(() => {
    return () => {
      if (outUrl) URL.revokeObjectURL(outUrl);
    };
  }, [outUrl]);

  const extractAudio = async () => {
    if (!videoFile) return;
    setBusy(true);
    setError(null);
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const arr = await videoFile.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr);
      await ctx.close();
      setDurationSec(Number(decoded.duration.toFixed(2)));
      const blob =
        format === 'mp3'
          ? encodeAudioBufferToMp3(decoded, kbps)
          : encodeAudioBufferToWav(decoded);
      if (outUrl) URL.revokeObjectURL(outUrl);
      setOutUrl(URL.createObjectURL(blob));
      setOutSize(blob.size);
    } catch {
      setError('Could not decode an audio track from this video file. Ensure it is a valid MP4/WebM/MOV video containing audio.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        <strong>AdSense &amp; Copyright Compliance Notice:</strong> CalcQuick converts local video files stored on your device (MP4, WebM, MOV) directly to MP3 or WAV in browser memory. CalcQuick does not download or rip streams from YouTube or third-party platforms.
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{videoFile ? 'Change Video File' : 'Select Local Video (MP4 / WebM / MOV)'}</span>
          <input
            type="file"
            accept="video/*,audio/*"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setVideoFile(f);
                setError(null);
                if (outUrl) URL.revokeObjectURL(outUrl);
                setOutUrl(null);
              }
            }}
            className="sr-only"
          />
        </label>
        {videoFile && (
          <span className="text-xs font-mono text-slate-500">
            {videoFile.name} · {fmtBytes(videoFile.size)}
          </span>
        )}
      </div>

      {videoFile && (
        <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-900/40">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="v2m-fmt" className="block text-xs text-slate-500 mb-1">Output Audio Format</label>
              <select id="v2m-fmt" value={format} onChange={(e) => setFormat(e.target.value as 'mp3' | 'wav')} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                <option value="mp3">MP3 Audio</option>
                <option value="wav">WAV Uncompressed Audio</option>
              </select>
            </div>
            {format === 'mp3' && (
              <div>
                <label htmlFor="v2m-kbps" className="block text-xs text-slate-500 mb-1">MP3 Bitrate</label>
                <select id="v2m-kbps" value={kbps} onChange={(e) => setKbps(Number(e.target.value))} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                  <option value={128}>128 kbps</option>
                  <option value={192}>192 kbps (Recommended)</option>
                  <option value={320}>320 kbps</option>
                </select>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={extractAudio}
            disabled={busy}
            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
          >
            {busy ? 'Extracting Audio Track...' : `Extract Audio to ${format.toUpperCase()}`}
          </button>
        </div>
      )}

      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {outUrl && videoFile && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-mono text-emerald-900 dark:text-emerald-200">
              Extracted {durationSec}s {format.toUpperCase()} ({fmtBytes(outSize)})
            </span>
            <a
              href={outUrl}
              download={`${videoFile.name.replace(/\.[^.]+$/, '')}.${format}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download {format.toUpperCase()}</span>
            </a>
          </div>
          <audio controls src={outUrl} className="w-full" />
        </div>
      )}
    </div>
  );
}

export function VideoToolsView() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [meta, setMeta] = useState<{ name: string; width: number; height: number; duration: number; size: number } | null>(null);
  const [frameUrl, setFrameUrl] = useState<string | null>(null);
  const [autoCapture, setAutoCapture] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      if (frameUrl) URL.revokeObjectURL(frameUrl);
    };
  }, [videoUrl, frameUrl]);

  const handleFile = (file: File) => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setFrameUrl(null);
    setMeta({ name: file.name, width: 0, height: 0, duration: 0, size: file.size });
  };

  const captureFrame = () => {
    const vid = videoRef.current;
    if (!vid || !vid.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = vid.videoWidth;
    canvas.height = vid.videoHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(vid, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      if (frameUrl) URL.revokeObjectURL(frameUrl);
      setFrameUrl(URL.createObjectURL(blob));
    }, 'image/png');
  };

  const jumpPct = (pct: number) => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    v.currentTime = v.duration * pct;
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>Select Local Video (MP4 / WebM)</span>
          <input type="file" accept="video/*" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} className="sr-only" />
        </label>
        <span className="text-xs text-slate-500">Processed locally via browser media decoding. Only use with authorized videos.</span>
      </div>

      {videoUrl && (
        <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-900/40">
          <video
            ref={videoRef}
            src={videoUrl}
            controls
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              setMeta((prev) =>
                prev
                  ? { ...prev, width: v.videoWidth, height: v.videoHeight, duration: Number(v.duration.toFixed(2)) }
                  : null
              );
            }}
            onLoadedData={() => {
              if (autoCapture) captureFrame();
            }}
            onSeeked={() => {
              if (autoCapture) captureFrame();
            }}
            className="w-full max-h-96 rounded-lg bg-black"
          />

          {meta && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
              <div><span className="text-slate-500 block">Resolution</span><strong>{meta.width} × {meta.height}</strong></div>
              <div><span className="text-slate-500 block">Duration</span><strong>{meta.duration}s</strong></div>
              <div><span className="text-slate-500 block">File Size</span><strong>{(meta.size / 1048576).toFixed(2)} MB</strong></div>
              <div><span className="text-slate-500 block">Aspect</span><strong>{meta.height ? (meta.width / meta.height).toFixed(2) : '—'}</strong></div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={captureFrame} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
                <Camera className="w-4 h-4" />
                <span>Capture Frame Now</span>
              </button>
              {[0, 0.25, 0.5, 0.75].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => jumpPct(pct)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-mono cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {pct * 100}%
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" checked={autoCapture} onChange={(e) => setAutoCapture(e.target.checked)} />
              <span>Live capture on scrub</span>
            </label>
          </div>

          {frameUrl && (
            <div className="space-y-2 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Live Captured Frame Preview</span>
                <a href={frameUrl} download="calcquick-video-frame.png" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium">
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PNG</span>
                </a>
              </div>
              <img src={frameUrl} alt="Captured video frame" className="max-h-64 rounded-lg border border-slate-200 dark:border-slate-700" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
