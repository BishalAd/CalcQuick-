import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Upload, Download, Archive, RotateCw, FlipHorizontal, FlipVertical, Sparkles } from 'lucide-react';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Unable to decode image "${file.name}"`));
    };
    img.src = url;
  });
}

async function createSampleImageFile(): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 800;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 1200, 800);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(0.5, '#1d4ed8');
  grad.addColorStop(1, '#0d9488');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 800);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(200 + i * 160, 400 + Math.sin(i) * 90, 90, 0, Math.PI * 2);
    ctx.fill();
  }
  const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), 'image/png'));
  return new File([blob], 'sample-landscape.png', { type: 'image/png' });
}

function renderScaledBlob(
  img: HTMLImageElement,
  targetW: number,
  targetH: number,
  format: 'image/webp' | 'image/jpeg' | 'image/png',
  quality: number
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(targetW));
  canvas.height = Math.max(1, Math.round(targetH));
  const ctx = canvas.getContext('2d')!;
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Image encoding failed'))),
      format,
      quality
    );
  });
}

async function compressToTargetBytes(
  img: HTMLImageElement,
  targetBytes: number,
  format: 'image/webp' | 'image/jpeg',
  maxWLimit: number
): Promise<{ blob: Blob; width: number; height: number }> {
  let w = maxWLimit > 0 && img.naturalWidth > maxWLimit ? maxWLimit : img.naturalWidth;
  let h = Math.round((img.naturalHeight * w) / img.naturalWidth);

  for (let pass = 0; pass < 6; pass++) {
    let lo = 0.08;
    let hi = 0.96;
    let bestUnder: Blob | null = null;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2;
      const b = await renderScaledBlob(img, w, h, format, mid);
      if (b.size <= targetBytes) {
        bestUnder = b;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    if (bestUnder) {
      return { blob: bestUnder, width: w, height: h };
    }
    w = Math.max(64, Math.round(w * 0.72));
    h = Math.max(64, Math.round((img.naturalHeight * w) / img.naturalWidth));
  }

  const fallback = await renderScaledBlob(img, w, h, format, 0.12);
  return { blob: fallback, width: w, height: h };
}

interface CompressedEntry {
  id: string;
  sourceFile: File;
  sourcePreviewUrl: string;
  originalName: string;
  outputName: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  previewUrl: string;
  blob: Blob;
}

interface CompressSettings {
  compressMode: 'quality' | 'targetKb';
  quality: number;
  targetKb: string;
  format: 'image/webp' | 'image/jpeg' | 'image/png';
  maxWidth: string;
}

async function compressSingleFile(file: File, s: CompressSettings): Promise<CompressedEntry> {
  if (!file.type.startsWith('image/')) {
    throw new Error(`Unsupported file "${file.name}". Please upload JPG, PNG, or WebP images.`);
  }
  const limitW = Math.max(0, Number(s.maxWidth) || 0);
  const targetBytes = Math.max(4, Number(s.targetKb) || 100) * 1024;
  const effectiveFmt: 'image/webp' | 'image/jpeg' | 'image/png' =
    s.compressMode === 'targetKb' && s.format === 'image/png' ? 'image/webp' : s.format;

  const img = await loadImageElement(file);
  if (!img.naturalWidth || !img.naturalHeight) {
    throw new Error(`Could not determine dimensions for "${file.name}". Please upload a valid raster image (JPG, PNG, or WebP).`);
  }
  let targetW = img.naturalWidth;
  let targetH = img.naturalHeight;
  let blob: Blob;

  if (s.compressMode === 'targetKb') {
    const out = await compressToTargetBytes(
      img,
      targetBytes,
      effectiveFmt === 'image/jpeg' ? 'image/jpeg' : 'image/webp',
      limitW
    );
    blob = out.blob;
    targetW = out.width;
    targetH = out.height;
  } else {
    if (limitW > 0 && targetW > limitW) {
      targetH = Math.round((targetH * limitW) / targetW);
      targetW = limitW;
    }
    blob = await renderScaledBlob(img, targetW, targetH, effectiveFmt, s.quality / 100);
  }

  const ext = effectiveFmt === 'image/webp' ? 'webp' : effectiveFmt === 'image/jpeg' ? 'jpg' : 'png';
  const baseName = file.name.replace(/\.[^.]+$/, '');
  return {
    id: `${file.name}-${Date.now()}-${Math.random()}`,
    sourceFile: file,
    sourcePreviewUrl: URL.createObjectURL(file),
    originalName: file.name,
    outputName: `${baseName}-${s.compressMode === 'targetKb' ? `${s.targetKb}kb` : 'compressed'}.${ext}`,
    originalSize: file.size,
    compressedSize: blob.size,
    width: targetW,
    height: targetH,
    previewUrl: URL.createObjectURL(blob),
    blob,
  };
}

export function ImageCompressorTool({ defaultTargetMode = false }: { defaultTargetMode?: boolean }) {
  const [compressMode, setCompressMode] = useState<'quality' | 'targetKb'>(
    defaultTargetMode ? 'targetKb' : 'quality'
  );
  const [quality, setQuality] = useState(80);
  const [targetKb, setTargetKb] = useState('100');
  const [format, setFormat] = useState<'image/webp' | 'image/jpeg' | 'image/png'>(
    defaultTargetMode ? 'image/jpeg' : 'image/webp'
  );
  const [maxWidth, setMaxWidth] = useState('1920');
  const [items, setItems] = useState<CompressedEntry[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const itemsRef = useRef<CompressedEntry[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((it) => {
        URL.revokeObjectURL(it.previewUrl);
        URL.revokeObjectURL(it.sourcePreviewUrl);
      });
    };
  }, []);

  useEffect(() => {
    if (itemsRef.current.length === 0) return;
    const t = window.setTimeout(() => {
      reprocessExisting();
    }, 220);
    return () => window.clearTimeout(t);
  }, [compressMode, quality, targetKb, format, maxWidth]);

  const processFiles = async (files: FileList | File[], overrides?: Partial<CompressSettings>) => {
    setError(null);
    setProcessing(true);
    const settings: CompressSettings = {
      compressMode: overrides?.compressMode ?? compressMode,
      quality: overrides?.quality ?? quality,
      targetKb: overrides?.targetKb ?? targetKb,
      format: overrides?.format ?? format,
      maxWidth: overrides?.maxWidth ?? maxWidth,
    };
    try {
      const next: CompressedEntry[] = [];
      for (const file of Array.from(files)) {
        next.push(await compressSingleFile(file, settings));
      }
      setItems((prev) => [...next, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress image');
    } finally {
      setProcessing(false);
    }
  };

  const reprocessExisting = async (overrides?: Partial<CompressSettings>) => {
    const current = itemsRef.current;
    if (current.length === 0) return;
    setError(null);
    setProcessing(true);
    const settings: CompressSettings = {
      compressMode: overrides?.compressMode ?? compressMode,
      quality: overrides?.quality ?? quality,
      targetKb: overrides?.targetKb ?? targetKb,
      format: overrides?.format ?? format,
      maxWidth: overrides?.maxWidth ?? maxWidth,
    };
    try {
      const rebuilt = await Promise.all(
        current.map((entry) => compressSingleFile(entry.sourceFile, settings))
      );
      current.forEach((entry) => {
        URL.revokeObjectURL(entry.previewUrl);
        URL.revokeObjectURL(entry.sourcePreviewUrl);
      });
      setItems(rebuilt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to re-compress images');
    } finally {
      setProcessing(false);
    }
  };

  const clearAll = () => {
    items.forEach((it) => {
      URL.revokeObjectURL(it.previewUrl);
      URL.revokeObjectURL(it.sourcePreviewUrl);
    });
    setItems([]);
  };

  const downloadZip = async () => {
    if (items.length === 0) return;
    const zip = new JSZip();
    items.forEach((it) => zip.file(it.outputName, it.blob));
    const archive = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(archive);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calcquick-compressed-images.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => {
              setCompressMode('quality');
              if (items.length > 0) reprocessExisting({ compressMode: 'quality' });
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              compressMode === 'quality' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Quality % Compression
          </button>
          <button
            type="button"
            onClick={() => {
              const nextFmt = format === 'image/png' ? 'image/jpeg' : format;
              setCompressMode('targetKb');
              if (format === 'image/png') setFormat('image/jpeg');
              if (items.length > 0) reprocessExisting({ compressMode: 'targetKb', format: nextFmt });
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              compressMode === 'targetKb' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Exact Target Size (KB)
          </button>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => reprocessExisting()}
            disabled={processing}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-medium cursor-pointer disabled:opacity-50"
          >
            {processing ? 'Updating...' : 'Re-apply Settings'}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {compressMode === 'quality' ? (
          <div>
            <label htmlFor="img-quality" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Quality: <span className="font-mono font-bold">{quality}%</span>
            </label>
            <input id="img-quality" type="range" min="10" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="w-full accent-blue-600" />
          </div>
        ) : (
          <div>
            <label htmlFor="img-targetkb" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
              Max Target Size (KB)
            </label>
            <div className="flex flex-wrap gap-1.5">
              <input id="img-targetkb" type="number" min="5" max="10240" value={targetKb} onChange={(e) => setTargetKb(e.target.value)} className="w-24 min-w-[5.5rem] flex-1 h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums" />
              <div className="flex gap-1.5">
                {[20, 50, 100, 200].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      const nextKb = String(preset);
                      setTargetKb(nextKb);
                      if (items.length > 0) reprocessExisting({ targetKb: nextKb });
                    }}
                    className={`px-2.5 h-10 rounded-lg border text-xs font-mono cursor-pointer shrink-0 ${
                      targetKb === String(preset)
                        ? 'bg-[#003366] text-white border-[#003366] dark:bg-emerald-600 dark:border-emerald-600'
                        : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {preset}K
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div>
          <label htmlFor="img-fmt" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Output Format</label>
          <select
            id="img-fmt"
            value={format}
            onChange={(e) => {
              const nextFmt = e.target.value as typeof format;
              setFormat(nextFmt);
              if (items.length > 0) reprocessExisting({ format: nextFmt });
            }}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
          >
            <option value="image/webp">WebP (Smallest &amp; Alpha)</option>
            <option value="image/jpeg">JPEG (Universal forms)</option>
            {compressMode === 'quality' && <option value="image/png">PNG (Lossless)</option>}
          </select>
        </div>

        <div>
          <label htmlFor="img-maxw" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Max Width (px, 0 = original)</label>
          <input id="img-maxw" type="number" min="0" value={maxWidth} onChange={(e) => setMaxWidth(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm tabular-nums" />
        </div>
      </div>

      <div className="rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 p-6 sm:p-8 text-center">
        <Upload className="w-7 h-7 mx-auto text-slate-400 mb-2" aria-hidden="true" />
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          Select JPG, PNG, or WebP images (processed locally in browser)
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
            <span>Choose Images</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(e) => e.target.files && processFiles(e.target.files)}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={async () => processFiles([await createSampleImageFile()])}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Load Sample Image</span>
          </button>
        </div>
      </div>

      {processing && <p className="text-xs font-mono text-blue-600">Optimizing images locally...</p>}
      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {items.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Processed {items.length} file{items.length === 1 ? '' : 's'}
            </span>
            <div className="flex gap-2">
              {items.length > 1 && (
                <button type="button" onClick={downloadZip} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 text-white text-xs font-medium cursor-pointer">
                  <Archive className="w-3.5 h-3.5" />
                  <span>Download All (ZIP)</span>
                </button>
              )}
              <button type="button" onClick={clearAll} className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs cursor-pointer">
                Clear
              </button>
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {items.map((item) => {
              const savedPct = Math.round(((item.originalSize - item.compressedSize) / item.originalSize) * 100);
              return (
                <div key={item.id} className="p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={item.previewUrl} alt={`Compressed ${item.originalName}`} className="w-14 h-14 object-cover rounded-lg border border-slate-200 dark:border-slate-700 shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{item.outputName}</div>
                        <div className="text-xs font-mono tabular-nums text-slate-500">
                          {formatBytes(item.originalSize)} → <strong className="text-slate-900 dark:text-white">{formatBytes(item.compressedSize)}</strong> ({savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`}) · {item.width}×{item.height}
                        </div>
                      </div>
                    </div>
                    <a
                      href={item.previewUrl}
                      download={item.outputName}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </a>
                  </div>

                  {/* Live Side-by-Side Original vs Compressed Visual Comparison */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-2">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 mb-1.5">
                        <span>Original</span>
                        <span>{formatBytes(item.originalSize)}</span>
                      </div>
                      <img src={item.sourcePreviewUrl} alt={`Original ${item.originalName}`} className="w-full max-h-36 object-contain rounded" />
                    </div>
                    <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 p-2">
                      <div className="flex items-center justify-between text-[11px] font-mono text-emerald-700 dark:text-emerald-300 mb-1.5">
                        <span>Live Compressed</span>
                        <span>{formatBytes(item.compressedSize)}</span>
                      </div>
                      <img src={item.previewUrl} alt={`Compressed preview ${item.outputName}`} className="w-full max-h-36 object-contain rounded" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

type CropShape = 'rect' | 'rounded' | 'circle' | 'oval' | 'hexagon' | 'star' | 'heart';

function traceCropShapePath(ctx: CanvasRenderingContext2D, shape: CropShape, w: number, h: number, radiusPct: number) {
  ctx.beginPath();
  if (shape === 'rect') {
    ctx.rect(0, 0, w, h);
  } else if (shape === 'rounded') {
    const r = Math.min(w, h) * (radiusPct / 100) * 0.5;
    ctx.roundRect(0, 0, w, h, r);
  } else if (shape === 'circle' || shape === 'oval') {
    ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  } else if (shape === 'hexagon') {
    const cx = w / 2;
    const cy = h / 2;
    const rx = w / 2;
    const ry = h / 2;
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      const x = cx + rx * Math.cos(a);
      const y = cy + ry * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else if (shape === 'star') {
    const cx = w / 2;
    const cy = h / 2;
    const outerRx = w / 2;
    const outerRy = h / 2;
    const innerRx = outerRx * 0.42;
    const innerRy = outerRy * 0.42;
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rx = i % 2 === 0 ? outerRx : innerRx;
      const ry = i % 2 === 0 ? outerRy : innerRy;
      const x = cx + rx * Math.cos(a);
      const y = cy + ry * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else if (shape === 'heart') {
    const topY = h * 0.28;
    ctx.moveTo(w / 2, h * 0.94);
    ctx.bezierCurveTo(w * 0.1, h * 0.68, 0, h * 0.42, 0, topY);
    ctx.bezierCurveTo(0, h * 0.04, w * 0.46, h * 0.04, w / 2, h * 0.27);
    ctx.bezierCurveTo(w * 0.54, h * 0.04, w, h * 0.04, w, topY);
    ctx.bezierCurveTo(w, h * 0.42, w * 0.9, h * 0.68, w / 2, h * 0.94);
    ctx.closePath();
  }
}

export function ImageTransformTool({ mode }: { mode: 'resize' | 'crop' | 'convert' | 'rotate' }) {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [width, setWidth] = useState('800');
  const [height, setHeight] = useState('600');
  const [lockAspect, setLockAspect] = useState(true);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [angle, setAngle] = useState(90);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [cropAspect, setCropAspect] = useState<'free' | '1:1' | '4:3' | '16:9' | '3:4' | '9:16'>('1:1');
  const [cropShape, setCropShape] = useState<CropShape>('rect');
  const [roundRadiusPct, setRoundRadiusPct] = useState(28);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropW, setCropW] = useState(800);
  const [cropH, setCropH] = useState(450);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputSize, setOutputSize] = useState<number>(0);
  const [outputDims, setOutputDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const outputUrlRef = useRef<string | null>(null);
  outputUrlRef.current = outputUrl;

  useEffect(() => {
    return () => {
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    };
  }, []);

  const handleLoad = async (file: File) => {
    setSourceFile(file);
    const img = await loadImageElement(file);
    setSourceImg(img);
    setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    setWidth(String(img.naturalWidth));
    setHeight(String(img.naturalHeight));
    const minSide = Math.min(img.naturalWidth, img.naturalHeight);
    const sq = Math.round(minSide * 0.85);
    setCropX(Math.round((img.naturalWidth - sq) / 2));
    setCropY(Math.round((img.naturalHeight - sq) / 2));
    setCropW(sq);
    setCropH(sq);
    if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    setOutputUrl(null);
  };

  useEffect(() => {
    if (mode !== 'crop' || !sourceImg || !previewCanvasRef.current || !naturalSize.w) return;
    const canvas = previewCanvasRef.current;
    const maxW = 540;
    const maxH = 260;
    const scale = Math.min(maxW / naturalSize.w, maxH / naturalSize.h, 1);
    canvas.width = Math.max(1, Math.round(naturalSize.w * scale));
    canvas.height = Math.max(1, Math.round(naturalSize.h * scale));
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw dimmed full source image
    ctx.drawImage(sourceImg, 0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw crisp active crop shape mask in full brightness
    const sx = Math.max(0, Math.min(naturalSize.w - 1, cropX));
    const sy = Math.max(0, Math.min(naturalSize.h - 1, cropY));
    const cw = Math.max(1, Math.min(naturalSize.w - sx, cropW));
    const ch = Math.max(1, Math.min(naturalSize.h - sy, cropH));
    const dx = sx * scale;
    const dy = sy * scale;
    const dw = cw * scale;
    const dh = ch * scale;

    ctx.save();
    ctx.translate(dx, dy);
    traceCropShapePath(ctx, cropShape, dw, dh, roundRadiusPct);
    ctx.save();
    ctx.clip();
    ctx.translate(-dx, -dy);
    ctx.drawImage(sourceImg, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    traceCropShapePath(ctx, cropShape, dw, dh, roundRadiusPct);
    ctx.stroke();
    ctx.restore();
  }, [mode, sourceImg, naturalSize, cropShape, roundRadiusPct, cropX, cropY, cropW, cropH]);

  const applyTransform = async (loadedImg?: HTMLImageElement) => {
    const img = loadedImg ?? sourceImg ?? (sourceFile ? await loadImageElement(sourceFile) : null);
    if (!img) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    if (mode === 'resize') {
      const tw = Math.max(1, Number(width) || img.naturalWidth);
      const th = Math.max(1, Number(height) || img.naturalHeight);
      canvas.width = tw;
      canvas.height = th;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, tw, th);
    } else if (mode === 'crop') {
      const sx = Math.max(0, Math.min(img.naturalWidth - 1, cropX));
      const sy = Math.max(0, Math.min(img.naturalHeight - 1, cropY));
      const cw = Math.max(1, Math.min(img.naturalWidth - sx, cropW));
      const ch = Math.max(1, Math.min(img.naturalHeight - sy, cropH));
      canvas.width = cw;
      canvas.height = ch;
      if (cropShape !== 'rect') {
        ctx.save();
        traceCropShapePath(ctx, cropShape, cw, ch, roundRadiusPct);
        ctx.clip();
      }
      ctx.drawImage(img, sx, sy, cw, ch, 0, 0, cw, ch);
      if (cropShape !== 'rect') ctx.restore();
    } else if (mode === 'convert') {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
    } else {
      const rad = (angle * Math.PI) / 180;
      const sin = Math.abs(Math.sin(rad));
      const cos = Math.abs(Math.cos(rad));
      canvas.width = Math.round(img.naturalWidth * cos + img.naturalHeight * sin);
      canvas.height = Math.round(img.naturalWidth * sin + img.naturalHeight * cos);
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(rad);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    }

    const exportFmt = mode === 'crop' && cropShape !== 'rect' && format === 'image/jpeg' ? 'image/png' : format;
    const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), exportFmt, 0.92));
    if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    setOutputUrl(URL.createObjectURL(blob));
    setOutputSize(blob.size);
    setOutputDims({ w: canvas.width, h: canvas.height });
  };

  useEffect(() => {
    if (!sourceImg) return;
    const t = window.setTimeout(() => {
      applyTransform(sourceImg);
    }, 140);
    return () => window.clearTimeout(t);
  }, [sourceImg, mode, width, height, format, angle, flipH, flipV, cropShape, roundRadiusPct, cropX, cropY, cropW, cropH]);

  const applyAspectPreset = (preset: typeof cropAspect) => {
    setCropAspect(preset);
    if (preset === 'free' || !naturalSize.w) return;
    const ratioMap = { '1:1': 1, '4:3': 4 / 3, '16:9': 16 / 9, '3:4': 3 / 4, '9:16': 9 / 16 };
    const ratio = ratioMap[preset];
    let w = Math.round(naturalSize.w * 0.85);
    let h = Math.round(w / ratio);
    if (h > naturalSize.h) {
      h = Math.round(naturalSize.h * 0.85);
      w = Math.round(h * ratio);
    }
    setCropX(Math.max(0, Math.round((naturalSize.w - w) / 2)));
    setCropY(Math.max(0, Math.round((naturalSize.h - h) / 2)));
    setCropW(w);
    setCropH(h);
  };

  const selectShape = (shape: CropShape) => {
    setCropShape(shape);
    if (shape !== 'rect' && format === 'image/jpeg') {
      setFormat('image/png');
    }
    if (shape === 'circle' || shape === 'star' || shape === 'heart' || shape === 'hexagon') {
      applyAspectPreset('1:1');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{sourceFile ? 'Change Image' : 'Upload Image'}</span>
          <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleLoad(e.target.files[0])} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={async () => handleLoad(await createSampleImageFile())}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load Sample Image</span>
        </button>
        {sourceFile && (
          <span className="text-xs font-mono text-slate-500">
            {sourceFile.name} · {naturalSize.w}×{naturalSize.h}px
          </span>
        )}
      </div>

      {sourceFile && (
        <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-900/40">
          {mode === 'resize' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label htmlFor="res-w" className="block text-xs text-slate-500 mb-1">Width (px)</label>
                <input
                  id="res-w"
                  type="number"
                  value={width}
                  onChange={(e) => {
                    const nw = e.target.value;
                    setWidth(nw);
                    if (lockAspect && naturalSize.w > 0) {
                      setHeight(String(Math.round((Number(nw) * naturalSize.h) / naturalSize.w)));
                    }
                  }}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
                />
              </div>
              <div>
                <label htmlFor="res-h" className="block text-xs text-slate-500 mb-1">Height (px)</label>
                <input
                  id="res-h"
                  type="number"
                  value={height}
                  onChange={(e) => {
                    const nh = e.target.value;
                    setHeight(nh);
                    if (lockAspect && naturalSize.h > 0) {
                      setWidth(String(Math.round((Number(nh) * naturalSize.w) / naturalSize.h)));
                    }
                  }}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer h-10">
                <input type="checkbox" checked={lockAspect} onChange={(e) => setLockAspect(e.target.checked)} />
                <span>Lock aspect ratio</span>
              </label>
            </div>
          )}

          {mode === 'crop' && (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">Crop Shape</div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'rect', label: 'Rectangle' },
                      { id: 'rounded', label: 'Rounded Box' },
                      { id: 'circle', label: 'Circle' },
                      { id: 'oval', label: 'Oval / Ellipse' },
                      { id: 'hexagon', label: 'Hexagon' },
                      { id: 'star', label: 'Star' },
                      { id: 'heart', label: 'Heart' },
                    ] as const
                  ).map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      onClick={() => selectShape(sh.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        cropShape === sh.id ? 'bg-[#003366] text-white border-[#003366] dark:bg-emerald-600 dark:border-emerald-600' : 'border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {sh.label}
                    </button>
                  ))}
                </div>
              </div>

              {cropShape === 'rounded' && (
                <div>
                  <label htmlFor="crop-rad" className="block text-xs text-slate-500 mb-1">Corner Radius: {roundRadiusPct}%</label>
                  <input id="crop-rad" type="range" min="5" max="100" value={roundRadiusPct} onChange={(e) => setRoundRadiusPct(Number(e.target.value))} className="w-full accent-blue-600" />
                </div>
              )}

              <div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">Aspect Ratio Preset</div>
                <div className="flex flex-wrap gap-2">
                  {(['free', '1:1', '4:3', '16:9', '3:4', '9:16'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => applyAspectPreset(p)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        cropAspect === p ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {p === 'free' ? 'Freeform' : p}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                  <span>Live Shape &amp; Framing Preview</span>
                  <button
                    type="button"
                    onClick={() => {
                      const cw = Math.min(cropW, naturalSize.w);
                      const ch = Math.min(cropH, naturalSize.h);
                      setCropX(Math.max(0, Math.round((naturalSize.w - cw) / 2)));
                      setCropY(Math.max(0, Math.round((naturalSize.h - ch) / 2)));
                    }}
                    className="text-blue-600 dark:text-emerald-400 hover:underline font-medium cursor-pointer"
                  >
                    Center Crop
                  </button>
                </div>
                <div className="p-3 rounded-lg bg-[repeating-conic-gradient(#e2e8f0_0%_25%,_transparent_0%_50%)] dark:bg-[repeating-conic-gradient(#1e293b_0%_25%,_transparent_0%_50%)] bg-[length:14px_14px] flex justify-center border border-slate-200 dark:border-slate-700">
                  <canvas
                    ref={previewCanvasRef}
                    data-testid="image-crop-preview"
                    className="max-w-full max-h-64 rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="crop-x" className="block text-xs text-slate-500 mb-1">X Offset</label>
                  <input id="crop-x" type="number" min="0" value={cropX} onChange={(e) => setCropX(Number(e.target.value))} className="w-full h-9 px-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs" />
                </div>
                <div>
                  <label htmlFor="crop-y" className="block text-xs text-slate-500 mb-1">Y Offset</label>
                  <input id="crop-y" type="number" min="0" value={cropY} onChange={(e) => setCropY(Number(e.target.value))} className="w-full h-9 px-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs" />
                </div>
                <div>
                  <label htmlFor="crop-w" className="block text-xs text-slate-500 mb-1">Crop Width</label>
                  <input id="crop-w" type="number" min="1" value={cropW} onChange={(e) => setCropW(Number(e.target.value))} className="w-full h-9 px-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs" />
                </div>
                <div>
                  <label htmlFor="crop-h" className="block text-xs text-slate-500 mb-1">Crop Height</label>
                  <input id="crop-h" type="number" min="1" value={cropH} onChange={(e) => setCropH(Number(e.target.value))} className="w-full h-9 px-2.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs" />
                </div>
              </div>
            </div>
          )}

          {mode === 'rotate' && (
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => setAngle((a) => (a + 90) % 360)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer">
                <RotateCw className="w-3.5 h-3.5" />
                <span>+90° ({angle}°)</span>
              </button>
              <button type="button" onClick={() => setFlipH((f) => !f)} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${flipH ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 dark:border-slate-700'}`}>
                <FlipHorizontal className="w-3.5 h-3.5" />
                <span>Flip H</span>
              </button>
              <button type="button" onClick={() => setFlipV((f) => !f)} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${flipV ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 dark:border-slate-700'}`}>
                <FlipVertical className="w-3.5 h-3.5" />
                <span>Flip V</span>
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div>
              <label htmlFor="trans-fmt" className="sr-only">Output Format</label>
              <select id="trans-fmt" value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                <option value="image/png">PNG (Transparent-safe)</option>
                {!(mode === 'crop' && cropShape !== 'rect') && <option value="image/jpeg">JPEG</option>}
                <option value="image/webp">WebP (Transparent-safe)</option>
              </select>
            </div>
            <button type="button" onClick={() => applyTransform()} className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer">
              {mode === 'crop' ? `Refresh ${cropShape === 'rect' ? 'Crop' : `${cropShape} Crop`}` : 'Refresh Output'}
            </button>
          </div>
        </div>
      )}

      {outputUrl && (
        <div data-testid="image-transform-output" className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-white dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
              Live Output · {outputDims.w}×{outputDims.h}px · <strong>{formatBytes(outputSize)}</strong>
            </span>
            <a
              href={outputUrl}
              download={`calcquick-${mode}.${format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png'}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Output</span>
            </a>
          </div>
          <div className="p-3 rounded-lg bg-[repeating-conic-gradient(#e2e8f0_0%_25%,_transparent_0%_50%)] dark:bg-[repeating-conic-gradient(#1e293b_0%_25%,_transparent_0%_50%)] bg-[length:16px_16px] flex justify-center">
            <img src={outputUrl} alt="Processed image preview" className="max-h-72 object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}

export function ImageFiltersTool() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [grayscale, setGrayscale] = useState(0);
  const [sepia, setSepia] = useState(0);
  const [blur, setBlur] = useState(0);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadSize, setDownloadSize] = useState<number>(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const downloadUrlRef = useRef<string | null>(null);
  downloadUrlRef.current = downloadUrl;

  useEffect(() => {
    return () => {
      if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    };
  }, []);

  const loadSource = async (f: File) => {
    const img = await loadImageElement(f);
    setSourceFile(f);
    setImgEl(img);
    if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    setDownloadUrl(null);
  };

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = imgEl.naturalWidth;
    canvas.height = imgEl.naturalHeight;
    const ctx = canvas.getContext('2d')!;
    ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) grayscale(${grayscale}%) sepia(${sepia}%) blur(${blur}px)`;
    ctx.drawImage(imgEl, 0, 0);
    ctx.filter = 'none';

    const timer = window.setTimeout(() => {
      canvas.toBlob((blob) => {
        if (!blob) return;
        if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
        setDownloadUrl(URL.createObjectURL(blob));
        setDownloadSize(blob.size);
      }, format, 0.92);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [imgEl, brightness, contrast, saturate, grayscale, sepia, blur, format]);

  const applyFilterPreset = (preset: 'reset' | 'vivid' | 'noir' | 'vintage' | 'crisp') => {
    if (preset === 'reset') {
      setBrightness(100); setContrast(100); setSaturate(100); setGrayscale(0); setSepia(0); setBlur(0);
    } else if (preset === 'vivid') {
      setBrightness(108); setContrast(118); setSaturate(145); setGrayscale(0); setSepia(0); setBlur(0);
    } else if (preset === 'noir') {
      setBrightness(102); setContrast(132); setSaturate(0); setGrayscale(100); setSepia(0); setBlur(0);
    } else if (preset === 'vintage') {
      setBrightness(104); setContrast(95); setSaturate(85); setGrayscale(0); setSepia(65); setBlur(0);
    } else {
      setBrightness(105); setContrast(128); setSaturate(112); setGrayscale(0); setSepia(0); setBlur(0);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{sourceFile ? 'Change Image' : 'Upload Image'}</span>
          <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && loadSource(e.target.files[0])} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={async () => loadSource(await createSampleImageFile())}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load Sample Image</span>
        </button>
      </div>

      {imgEl && (
        <div className="space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-900/40">
          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              { id: 'reset', label: 'Original' },
              { id: 'vivid', label: 'Vivid Boost' },
              { id: 'noir', label: 'B&W Noir' },
              { id: 'vintage', label: 'Warm Vintage' },
              { id: 'crisp', label: 'High Contrast' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyFilterPreset(p.id as 'reset' | 'vivid' | 'noir' | 'vintage' | 'crisp')}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {[
              { id: 'flt-br', label: 'Brightness', val: brightness, set: setBrightness, min: 20, max: 200, unit: '%' },
              { id: 'flt-ct', label: 'Contrast', val: contrast, set: setContrast, min: 20, max: 200, unit: '%' },
              { id: 'flt-sat', label: 'Saturation', val: saturate, set: setSaturate, min: 0, max: 200, unit: '%' },
              { id: 'flt-gs', label: 'Grayscale', val: grayscale, set: setGrayscale, min: 0, max: 100, unit: '%' },
              { id: 'flt-sep', label: 'Sepia', val: sepia, set: setSepia, min: 0, max: 100, unit: '%' },
              { id: 'flt-bl', label: 'Blur', val: blur, set: setBlur, min: 0, max: 12, unit: 'px' },
            ].map((ctrl) => (
              <div key={ctrl.id}>
                <label htmlFor={ctrl.id} className="block text-slate-600 dark:text-slate-400 mb-1">
                  {ctrl.label}: <span className="font-mono font-bold">{ctrl.val}{ctrl.unit}</span>
                </label>
                <input id={ctrl.id} type="range" min={ctrl.min} max={ctrl.max} value={ctrl.val} onChange={(e) => ctrl.set(Number(e.target.value))} className="w-full accent-blue-600" />
              </div>
            ))}
          </div>

          <canvas ref={canvasRef} className="max-h-80 w-auto max-w-full mx-auto rounded-lg border border-slate-200 dark:border-slate-700" />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => applyFilterPreset('reset')} className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer">
                Reset Filters
              </button>
              <select aria-label="Filter export format" value={format} onChange={(e) => setFormat(e.target.value as typeof format)} className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs">
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPEG</option>
                <option value="image/webp">WebP</option>
              </select>
              {downloadSize > 0 && (
                <span className="text-xs font-mono text-slate-500">{formatBytes(downloadSize)}</span>
              )}
            </div>
            {downloadUrl && (
              <a href={downloadUrl} download={`calcquick-filtered.${format === 'image/jpeg' ? 'jpg' : format === 'image/webp' ? 'webp' : 'png'}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium">
                <Download className="w-3.5 h-3.5" />
                <span>Download Filtered Image</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
