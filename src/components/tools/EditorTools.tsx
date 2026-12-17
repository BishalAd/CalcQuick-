import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eraser,
  Eye,
  EyeOff,
  FileCode2,
  Highlighter,
  Layers,
  Paintbrush,
  Pipette,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  Type as TypeIcon,
  Upload,
  Wand2,
} from 'lucide-react';
import {
  buildBackgroundMask,
  combineMaskWithOverrides,
  RgbColor,
} from '../../lib/editors/bgRemoval';
import { renderMarkdownToSafeHtml } from '../../lib/editors/markdown';
import {
  buildBoxShadowCss,
  buildGlassmorphismCss,
  buildGradientCss,
} from '../../lib/editors/cssStudio';

function fmtBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(2)} MB`;
}

function loadImgFromUrlOrFile(src: File | string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const isFile = typeof src !== 'string';
    const url = isFile ? URL.createObjectURL(src) : src;
    const img = new Image();
    img.onload = () => {
      if (isFile) URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      if (isFile) URL.revokeObjectURL(url);
      reject(new Error('Failed to decode image'));
    };
    img.src = url;
  });
}

async function createBgRemoverSampleFile(kind: 'product' | 'portrait'): Promise<File> {
  const c = document.createElement('canvas');
  c.width = 760;
  c.height = 540;
  const ctx = c.getContext('2d')!;

  if (kind === 'product') {
    // Clean light blue-gray studio backdrop
    const bg = ctx.createLinearGradient(0, 0, 760, 540);
    bg.addColorStop(0, '#dbeafe');
    bg.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 760, 540);

    // Subject: crisp geometric camera/product card centered
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(220, 125, 320, 290, 44);
    ctx.fill();

    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    ctx.roundRect(245, 150, 270, 240, 32);
    ctx.fill();

    // Camera lens ring (including white highlight inside enclosed subject!)
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(380, 270, 82, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(380, 270, 58, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(380, 270, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(368, 258, 8, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Portrait-style figure on solid mint/teal studio screen
    ctx.fillStyle = '#ccfbf1';
    ctx.fillRect(0, 0, 760, 540);

    // Shoulders
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(380, 470, 175, 130, 0, Math.PI, Math.PI * 2);
    ctx.lineTo(555, 540);
    ctx.lineTo(205, 540);
    ctx.closePath();
    ctx.fill();

    // Shirt collar triangle
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(335, 355);
    ctx.lineTo(425, 355);
    ctx.lineTo(380, 430);
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(380, 225, 84, 0, Math.PI * 2);
    ctx.fill();

    // Hair cap
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(380, 206, 86, Math.PI, Math.PI * 2);
    ctx.fill();
  }

  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/png'));
  return new File([blob], `sample-${kind}.png`, { type: 'image/png' });
}

type BgReplaceMode = 'transparent' | 'white' | 'dark' | 'custom' | 'gradient' | 'blur';
type BgInteractMode = 'auto' | 'eyedropper' | 'erase' | 'restore';

const GRADIENT_PRESETS: Record<string, [string, string]> = {
  ocean: ['#0f172a', '#0284c7'],
  sunset: ['#7c2d12', '#f97316'],
  emerald: ['#064e3b', '#10b981'],
  royal: ['#1e1b4b', '#4338ca'],
};

export function BackgroundRemoverTool() {
  const [sourceName, setSourceName] = useState('sample-product.png');
  const [interactMode, setInteractMode] = useState<BgInteractMode>('auto');
  const [removalAlgo, setRemovalAlgo] = useState<'edge-flood' | 'global-color'>('edge-flood');
  const [tolerance, setTolerance] = useState(28);
  const [feather, setFeather] = useState(2);
  const [brushSize, setBrushSize] = useState(24);
  const [sampledColor, setSampledColor] = useState<RgbColor | null>(null);
  const [bgMode, setBgMode] = useState<BgReplaceMode>('transparent');
  const [customBgHex, setCustomBgHex] = useState('#2563EB');
  const [gradientKey, setGradientKey] = useState<keyof typeof GRADIENT_PRESETS>('ocean');
  const [compareOriginal, setCompareOriginal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/webp' | 'image/jpeg'>('image/png');
  const [fgPercent, setFgPercent] = useState(0);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadSize, setDownloadSize] = useState(0);
  const [maskVersion, setMaskVersion] = useState(0);

  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const originalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const blurCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const originalDataRef = useRef<ImageData | null>(null);
  const overridesRef = useRef<Uint8Array | null>(null);
  const isDrawingRef = useRef(false);
  const downloadUrlRef = useRef<string | null>(null);
  downloadUrlRef.current = downloadUrl;

  useEffect(() => {
    return () => {
      if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    };
  }, []);

  const loadImageFile = useCallback(async (file: File) => {
    const img = await loadImgFromUrlOrFile(file);
    const maxDim = 960;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const ctx = off.getContext('2d')!;
    ctx.drawImage(img, 0, 0, w, h);
    const imgData = ctx.getImageData(0, 0, w, h);

    // Precompute blurred backdrop for bokeh mode
    const blurCanvas = document.createElement('canvas');
    blurCanvas.width = w;
    blurCanvas.height = h;
    const bCtx = blurCanvas.getContext('2d')!;
    bCtx.filter = 'blur(14px)';
    bCtx.drawImage(off, 0, 0);
    bCtx.filter = 'none';

    originalCanvasRef.current = off;
    blurCanvasRef.current = blurCanvas;
    originalDataRef.current = imgData;
    overridesRef.current = new Uint8Array(w * h);
    setSourceName(file.name);
    setSampledColor(null);
    setRemovalAlgo('edge-flood');
    setDims({ w, h });
    setMaskVersion((v) => v + 1);
  }, []);

  // Load default sample image on mount for immediate live editing
  useEffect(() => {
    let active = true;
    createBgRemoverSampleFile('product').then((f) => {
      if (active) loadImageFile(f);
    });
    return () => {
      active = false;
    };
  }, [loadImageFile]);

  // Re-composite live canvas whenever mask settings, brush edits, or backdrop change
  useEffect(() => {
    const src = originalDataRef.current;
    const canvas = previewCanvasRef.current;
    const origCanvas = originalCanvasRef.current;
    if (!src || !canvas || !origCanvas) return;

    const { width: w, height: h, data } = src;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, w, h);

    if (compareOriginal) {
      ctx.drawImage(origCanvas, 0, 0);
      return;
    }

    const autoMask = buildBackgroundMask(data, w, h, {
      mode: removalAlgo,
      tolerance,
      feather,
      targetColor: sampledColor ?? undefined,
    });
    const { finalAlpha, foregroundPixels } = combineMaskWithOverrides(
      autoMask,
      overridesRef.current,
      data
    );
    setFgPercent(Math.round((foregroundPixels / (w * h)) * 100));

    // Build foreground offscreen canvas
    const fgCanvas = document.createElement('canvas');
    fgCanvas.width = w;
    fgCanvas.height = h;
    const fgCtx = fgCanvas.getContext('2d')!;
    const outImg = fgCtx.createImageData(w, h);
    const outData = outImg.data;
    for (let i = 0; i < finalAlpha.length; i++) {
      const p = i * 4;
      outData[p] = data[p];
      outData[p + 1] = data[p + 1];
      outData[p + 2] = data[p + 2];
      outData[p + 3] = finalAlpha[i];
    }
    fgCtx.putImageData(outImg, 0, 0);

    // Draw selected replacement backdrop onto preview canvas
    if (bgMode === 'white') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
    } else if (bgMode === 'dark') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
    } else if (bgMode === 'custom') {
      ctx.fillStyle = customBgHex;
      ctx.fillRect(0, 0, w, h);
    } else if (bgMode === 'gradient') {
      const [c1, c2] = GRADIENT_PRESETS[gradientKey];
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (bgMode === 'blur' && blurCanvasRef.current) {
      ctx.drawImage(blurCanvasRef.current, 0, 0);
    }

    ctx.drawImage(fgCanvas, 0, 0);

    // Debounced live export blob
    const effectiveFmt =
      exportFormat === 'image/jpeg' && bgMode === 'transparent' ? 'image/png' : exportFormat;
    const timer = window.setTimeout(() => {
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
          setDownloadUrl(URL.createObjectURL(blob));
          setDownloadSize(blob.size);
        },
        effectiveFmt,
        0.93
      );
    }, 150);

    return () => window.clearTimeout(timer);
  }, [
    dims,
    removalAlgo,
    tolerance,
    feather,
    sampledColor,
    bgMode,
    customBgHex,
    gradientKey,
    compareOriginal,
    exportFormat,
    maskVersion,
  ]);

  const paintBrushAtPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = previewCanvasRef.current;
    const overrides = overridesRef.current;
    const src = originalDataRef.current;
    if (!canvas || !overrides || !src) return;

    const rect = canvas.getBoundingClientRect();
    const cx = Math.round(((e.clientX - rect.left) / rect.width) * src.width);
    const cy = Math.round(((e.clientY - rect.top) / rect.height) * src.height);

    if (interactMode === 'eyedropper') {
      if (cx >= 0 && cx < src.width && cy >= 0 && cy < src.height) {
        const p = (cy * src.width + cx) * 4;
        setSampledColor([src.data[p], src.data[p + 1], src.data[p + 2]]);
        setRemovalAlgo('global-color');
      }
      return;
    }

    if (interactMode !== 'erase' && interactMode !== 'restore') return;
    const val = interactMode === 'erase' ? 2 : 1;
    const r = Math.max(2, Math.round(brushSize / 2));
    const r2 = r * r;
    for (let dy = -r; dy <= r; dy++) {
      const ny = cy + dy;
      if (ny < 0 || ny >= src.height) continue;
      for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r2) continue;
        const nx = cx + dx;
        if (nx < 0 || nx >= src.width) continue;
        overrides[ny * src.width + nx] = val;
      }
    }
    setMaskVersion((v) => v + 1);
  };

  return (
    <div className="space-y-5">
      {/* Top Upload & Sample Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#003366] hover:bg-[#00264d] dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>Upload Image</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => e.target.files?.[0] && loadImageFile(e.target.files[0])}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={async () => loadImageFile(await createBgRemoverSampleFile('product'))}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Product Sample</span>
          </button>
          <button
            type="button"
            onClick={async () => loadImageFile(await createBgRemoverSampleFile('portrait'))}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Portrait Sample</span>
          </button>
        </div>

        <div className="text-xs font-mono text-slate-500">
          {sourceName} · {dims.w}×{dims.h}px · Subject: <strong>{fgPercent}%</strong>
        </div>
      </div>

      {/* Mode & Sliders */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'auto', label: 'Auto Edge Flood', icon: Wand2 },
                { id: 'eyedropper', label: 'Click Color Remover', icon: Pipette },
                { id: 'erase', label: 'Erase Brush', icon: Eraser },
                { id: 'restore', label: 'Restore Brush', icon: Paintbrush },
              ] as const
            ).map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    setInteractMode(tool.id);
                    if (tool.id === 'auto') {
                      setRemovalAlgo('edge-flood');
                      setSampledColor(null);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    interactMode === tool.id
                      ? 'bg-[#003366] text-white border-[#003366] dark:bg-emerald-600 dark:border-emerald-600'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tool.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              if (originalDataRef.current) {
                overridesRef.current = new Uint8Array(originalDataRef.current.width * originalDataRef.current.height);
              }
              setSampledColor(null);
              setRemovalAlgo('edge-flood');
              setTolerance(28);
              setFeather(2);
              setMaskVersion((v) => v + 1);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Mask</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label htmlFor="bg-tol" className="block text-slate-600 dark:text-slate-400 mb-1">
              Color Tolerance: <span className="font-mono font-bold">{tolerance}</span>
            </label>
            <input
              id="bg-tol"
              type="range"
              min="5"
              max="105"
              value={tolerance}
              onChange={(e) => setTolerance(Number(e.target.value))}
              className="w-full accent-[#003366] dark:accent-emerald-500"
            />
          </div>
          <div>
            <label htmlFor="bg-feather" className="block text-slate-600 dark:text-slate-400 mb-1">
              Edge Smoothness: <span className="font-mono font-bold">{feather}px</span>
            </label>
            <input
              id="bg-feather"
              type="range"
              min="0"
              max="8"
              value={feather}
              onChange={(e) => setFeather(Number(e.target.value))}
              className="w-full accent-[#003366] dark:accent-emerald-500"
            />
          </div>
          <div>
            <label htmlFor="bg-brush" className="block text-slate-600 dark:text-slate-400 mb-1">
              Brush Size: <span className="font-mono font-bold">{brushSize}px</span>
            </label>
            <input
              id="bg-brush"
              type="range"
              min="8"
              max="72"
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-full accent-[#003366] dark:accent-emerald-500"
            />
          </div>
        </div>

        {interactMode === 'eyedropper' && (
          <p className="text-xs text-blue-700 dark:text-emerald-300">
            Click anywhere on the preview image below to pick a specific background color to remove across the entire image.
            {sampledColor && (
              <span className="ml-2 inline-flex items-center gap-1 font-mono">
                Active color: <span className="inline-block w-3 h-3 rounded border border-slate-400" style={{ backgroundColor: `rgb(${sampledColor.join(',')})` }} /> rgb({sampledColor.join(', ')})
              </span>
            )}
          </p>
        )}
      </div>

      {/* Live Canvas Preview */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-medium text-slate-600 dark:text-slate-400 mr-1">New Backdrop:</span>
            {(
              [
                { id: 'transparent', label: 'Transparent' },
                { id: 'white', label: 'White' },
                { id: 'dark', label: 'Dark Navy' },
                { id: 'gradient', label: 'Gradient' },
                { id: 'blur', label: 'Blur BG' },
                { id: 'custom', label: 'Custom Color' },
              ] as const
            ).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBgMode(b.id)}
                className={`px-2.5 py-1 rounded-md border font-medium cursor-pointer ${
                  bgMode === b.id
                    ? 'bg-[#23832b] text-white border-[#23832b]'
                    : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {b.label}
              </button>
            ))}
            {bgMode === 'custom' && (
              <input
                type="color"
                aria-label="Custom background color"
                value={customBgHex}
                onChange={(e) => setCustomBgHex(e.target.value)}
                className="w-8 h-7 rounded border border-slate-300 cursor-pointer"
              />
            )}
            {bgMode === 'gradient' && (
              <select
                aria-label="Gradient preset"
                value={gradientKey}
                onChange={(e) => setGradientKey(e.target.value as keyof typeof GRADIENT_PRESETS)}
                className="h-7 px-2 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="ocean">Ocean Blue</option>
                <option value="sunset">Warm Sunset</option>
                <option value="emerald">Emerald</option>
                <option value="royal">Deep Indigo</option>
              </select>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCompareOriginal((c) => !c)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-slate-300 dark:border-slate-700 font-medium cursor-pointer"
          >
            {compareOriginal ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{compareOriginal ? 'Showing Original' : 'Show Original'}</span>
          </button>
        </div>

        <div
          className={`p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-center overflow-hidden ${
            bgMode === 'transparent' && !compareOriginal
              ? 'bg-[repeating-conic-gradient(#e2e8f0_0%_25%,_transparent_0%_50%)] dark:bg-[repeating-conic-gradient(#1e293b_0%_25%,_transparent_0%_50%)] bg-[length:16px_16px]'
              : 'bg-slate-100/80 dark:bg-slate-900/70'
          }`}
        >
          <canvas
            ref={previewCanvasRef}
            data-testid="bg-remover-canvas"
            onPointerDown={(e) => {
              isDrawingRef.current = true;
              paintBrushAtPointer(e);
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current) return;
              if (interactMode === 'erase' || interactMode === 'restore') {
                paintBrushAtPointer(e);
              }
            }}
            onPointerUp={() => {
              isDrawingRef.current = false;
            }}
            onPointerLeave={() => {
              isDrawingRef.current = false;
            }}
            className={`max-w-full max-h-96 rounded shadow-sm touch-none ${
              interactMode === 'eyedropper' || interactMode === 'erase' || interactMode === 'restore'
                ? 'cursor-crosshair'
                : 'cursor-default'
            }`}
          />
        </div>
      </div>

      {/* Live Export Bar */}
      <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <select
            aria-label="Export format"
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as typeof exportFormat)}
            className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="image/png">PNG (Transparent Alpha)</option>
            <option value="image/webp">WebP (Compact Alpha)</option>
            {bgMode !== 'transparent' && <option value="image/jpeg">JPEG (Solid Backdrop)</option>}
          </select>
          <span className="font-mono text-emerald-900 dark:text-emerald-200">
            Live output size: <strong>{fmtBytes(downloadSize)}</strong>
          </span>
        </div>

        {downloadUrl && (
          <a
            href={downloadUrl}
            download={`${sourceName.replace(/\.[^.]+$/, '')}-nobg.${
              exportFormat === 'image/jpeg' ? 'jpg' : exportFormat === 'image/webp' ? 'webp' : 'png'
            }`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#23832b] hover:bg-[#1c6a23] text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Cutout</span>
          </a>
        )}
      </div>
    </div>
  );
}

type AnnotationLayer =
  | {
      id: string;
      kind: 'watermark';
      text: string;
      color: string;
      opacity: number;
      size: number;
      tiled: boolean;
      angle: number;
    }
  | {
      id: string;
      kind: 'blur';
      xPct: number;
      yPct: number;
      wPct: number;
      hPct: number;
      pixelSize: number;
    }
  | {
      id: string;
      kind: 'rect';
      xPct: number;
      yPct: number;
      wPct: number;
      hPct: number;
      color: string;
      stroke: number;
    }
  | {
      id: string;
      kind: 'text';
      text: string;
      xPct: number;
      yPct: number;
      color: string;
      size: number;
    };

export function ImageAnnotatorEditorTool() {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [fileName, setFileName] = useState('sample-mockup.png');
  const [layers, setLayers] = useState<AnnotationLayer[]>([
    {
      id: 'wm-1',
      kind: 'watermark',
      text: 'CALCQUICK STUDIO',
      color: '#ffffff',
      opacity: 0.35,
      size: 28,
      tiled: false,
      angle: -20,
    },
  ]);
  const [selectedId, setSelectedId] = useState<string>('wm-1');
  const [exportFormat, setExportFormat] = useState<'image/png' | 'image/webp' | 'image/jpeg'>('image/png');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadSize, setDownloadSize] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const downloadUrlRef = useRef<string | null>(null);
  downloadUrlRef.current = downloadUrl;

  useEffect(() => {
    return () => {
      if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    };
  }, []);

  const loadSample = useCallback(async () => {
    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 560;
    const ctx = c.getContext('2d')!;
    const g = ctx.createLinearGradient(0, 0, 900, 560);
    g.addColorStop(0, '#0f172a');
    g.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 900, 560);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('Live Photo Editor & Privacy Redaction', 70, 120);
    ctx.fillStyle = '#93c5fd';
    ctx.font = '22px monospace';
    ctx.fillText('API_KEY = sk_demo_99482_confidential', 70, 240);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(70, 300, 340, 170);
    const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/png'));
    const file = new File([blob], 'sample-editor.png', { type: 'image/png' });
    const loaded = await loadImgFromUrlOrFile(file);
    setImgEl(loaded);
    setFileName(file.name);
  }, []);

  useEffect(() => {
    loadSample();
  }, [loadSample]);

  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const w = imgEl.naturalWidth;
    const h = imgEl.naturalHeight;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(imgEl, 0, 0);

    for (const layer of layers) {
      if (layer.kind === 'blur') {
        const bx = Math.round((layer.xPct / 100) * w);
        const by = Math.round((layer.yPct / 100) * h);
        const bw = Math.max(8, Math.round((layer.wPct / 100) * w));
        const bh = Math.max(8, Math.round((layer.hPct / 100) * h));
        const block = Math.max(4, layer.pixelSize);
        const tmp = document.createElement('canvas');
        tmp.width = Math.max(1, Math.round(bw / block));
        tmp.height = Math.max(1, Math.round(bh / block));
        const tCtx = tmp.getContext('2d')!;
        tCtx.drawImage(canvas, bx, by, bw, bh, 0, 0, tmp.width, tmp.height);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tmp, 0, 0, tmp.width, tmp.height, bx, by, bw, bh);
        ctx.restore();
      } else if (layer.kind === 'rect') {
        const rx = (layer.xPct / 100) * w;
        const ry = (layer.yPct / 100) * h;
        const rw = (layer.wPct / 100) * w;
        const rh = (layer.hPct / 100) * h;
        ctx.save();
        ctx.strokeStyle = layer.color;
        ctx.lineWidth = layer.stroke;
        ctx.strokeRect(rx, ry, rw, rh);
        ctx.restore();
      } else if (layer.kind === 'text') {
        ctx.save();
        ctx.fillStyle = layer.color;
        ctx.font = `bold ${layer.size}px sans-serif`;
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 4;
        ctx.fillText(layer.text, (layer.xPct / 100) * w, (layer.yPct / 100) * h);
        ctx.restore();
      } else if (layer.kind === 'watermark') {
        ctx.save();
        ctx.globalAlpha = layer.opacity;
        ctx.fillStyle = layer.color;
        ctx.font = `bold ${layer.size}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const rad = (layer.angle * Math.PI) / 180;
        if (layer.tiled) {
          const stepX = Math.max(140, layer.size * 8);
          const stepY = Math.max(90, layer.size * 4);
          for (let y = -h * 0.2; y < h * 1.2; y += stepY) {
            for (let x = -w * 0.2; x < w * 1.2; x += stepX) {
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate(rad);
              ctx.fillText(layer.text, 0, 0);
              ctx.restore();
            }
          }
        } else {
          ctx.translate(w / 2, h / 2);
          ctx.rotate(rad);
          ctx.fillText(layer.text, 0, 0);
        }
        ctx.restore();
      }
    }

    const timer = window.setTimeout(() => {
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
          setDownloadUrl(URL.createObjectURL(blob));
          setDownloadSize(blob.size);
        },
        exportFormat,
        0.92
      );
    }, 150);

    return () => window.clearTimeout(timer);
  }, [imgEl, layers, exportFormat]);

  const addLayer = (kind: AnnotationLayer['kind']) => {
    const id = `${kind}-${Date.now()}`;
    let next: AnnotationLayer;
    if (kind === 'blur') {
      next = { id, kind: 'blur', xPct: 8, yPct: 37, wPct: 45, hPct: 10, pixelSize: 12 };
    } else if (kind === 'rect') {
      next = { id, kind: 'rect', xPct: 7, yPct: 52, wPct: 38, hPct: 31, color: '#ef4444', stroke: 5 };
    } else if (kind === 'text') {
      next = { id, kind: 'text', text: 'Verified Output', xPct: 10, yPct: 88, color: '#facc15', size: 32 };
    } else {
      next = {
        id,
        kind: 'watermark',
        text: 'DRAFT WATERMARK',
        color: '#ffffff',
        opacity: 0.3,
        size: 26,
        tiled: true,
        angle: -24,
      };
    }
    setLayers((prev) => [...prev, next]);
    setSelectedId(id);
  };

  const activeLayer = layers.find((l) => l.id === selectedId) ?? layers[0] ?? null;

  const updateActive = (patch: Partial<AnnotationLayer>) => {
    if (!activeLayer) return;
    setLayers((prev) =>
      prev.map((l) => (l.id === activeLayer.id ? ({ ...l, ...patch } as AnnotationLayer) : l))
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#003366] hover:bg-[#00264d] dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Photo</span>
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const im = await loadImgFromUrlOrFile(f);
                setImgEl(im);
                setFileName(f.name);
              }}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={() => addLayer('watermark')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>+ Watermark</span>
          </button>
          <button
            type="button"
            onClick={() => addLayer('blur')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>+ Privacy Blur</span>
          </button>
          <button
            type="button"
            onClick={() => addLayer('rect')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Highlighter className="w-3.5 h-3.5" />
            <span>+ Highlight Box</span>
          </button>
          <button
            type="button"
            onClick={() => addLayer('text')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <TypeIcon className="w-3.5 h-3.5" />
            <span>+ Text Label</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setLayers([])}
          className="text-xs text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
        >
          Clear All Layers
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#090D16] p-3 flex justify-center">
          <canvas ref={canvasRef} data-testid="image-editor-canvas" className="max-w-full max-h-[420px] rounded shadow-xs" />
        </div>

        <div className="lg:col-span-5 space-y-4">
          {/* Active Layers */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-2.5">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Active Layers ({layers.length})
            </div>
            {layers.length === 0 ? (
              <p className="text-xs text-slate-500">Add a Watermark, Privacy Blur box, Highlight box, or Text label above.</p>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {layers.map((l, idx) => (
                  <div
                    key={l.id}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs border ${
                      activeLayer?.id === l.id
                        ? 'border-[#003366] bg-blue-50/70 dark:border-emerald-500 dark:bg-emerald-950/30 font-medium'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(l.id)}
                      className="flex-1 text-left truncate cursor-pointer capitalize"
                    >
                      {idx + 1}. {l.kind}
                      {'text' in l ? `: "${l.text}"` : ''}
                    </button>
                    <button
                      type="button"
                      aria-label="Delete layer"
                      onClick={() => setLayers((prev) => prev.filter((item) => item.id !== l.id))}
                      className="text-rose-600 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Layer Controls */}
          {activeLayer && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-white dark:bg-slate-900 text-xs">
              <div className="font-semibold capitalize text-slate-900 dark:text-white">
                Edit Selected {activeLayer.kind} Layer
              </div>

              {(activeLayer.kind === 'watermark' || activeLayer.kind === 'text') && (
                <>
                  <div>
                    <label className="block text-slate-500 mb-1">Text Content</label>
                    <input
                      type="text"
                      value={activeLayer.text}
                      onChange={(e) => updateActive({ text: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 mb-1">Font Size: {activeLayer.size}px</label>
                      <input type="range" min="14" max="96" value={activeLayer.size} onChange={(e) => updateActive({ size: Number(e.target.value) })} className="w-full" />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Color</label>
                      <input type="color" value={activeLayer.color} onChange={(e) => updateActive({ color: e.target.value })} className="w-full h-8 rounded border border-slate-300 cursor-pointer" />
                    </div>
                  </div>
                </>
              )}

              {activeLayer.kind === 'watermark' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-500 mb-1">Opacity: {Math.round(activeLayer.opacity * 100)}%</label>
                      <input type="range" min="0.08" max="1" step="0.02" value={activeLayer.opacity} onChange={(e) => updateActive({ opacity: Number(e.target.value) })} className="w-full" />
                    </div>
                    <div>
                      <label className="block text-slate-500 mb-1">Angle: {activeLayer.angle}°</label>
                      <input type="range" min="-60" max="60" value={activeLayer.angle} onChange={(e) => updateActive({ angle: Number(e.target.value) })} className="w-full" />
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={activeLayer.tiled} onChange={(e) => updateActive({ tiled: e.target.checked })} />
                    <span>Tile watermark pattern across entire image</span>
                  </label>
                </div>
              )}

              {activeLayer.kind === 'text' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1">X Position: {activeLayer.xPct}%</label>
                    <input type="range" min="2" max="90" value={activeLayer.xPct} onChange={(e) => updateActive({ xPct: Number(e.target.value) })} className="w-full" />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Y Position: {activeLayer.yPct}%</label>
                    <input type="range" min="8" max="96" value={activeLayer.yPct} onChange={(e) => updateActive({ yPct: Number(e.target.value) })} className="w-full" />
                  </div>
                </div>
              )}

              {(activeLayer.kind === 'blur' || activeLayer.kind === 'rect') && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1">Left X: {activeLayer.xPct}%</label>
                    <input type="range" min="0" max="92" value={activeLayer.xPct} onChange={(e) => updateActive({ xPct: Number(e.target.value) })} className="w-full" />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Top Y: {activeLayer.yPct}%</label>
                    <input type="range" min="0" max="92" value={activeLayer.yPct} onChange={(e) => updateActive({ yPct: Number(e.target.value) })} className="w-full" />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Width: {activeLayer.wPct}%</label>
                    <input type="range" min="4" max="95" value={activeLayer.wPct} onChange={(e) => updateActive({ wPct: Number(e.target.value) })} className="w-full" />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Height: {activeLayer.hPct}%</label>
                    <input type="range" min="4" max="95" value={activeLayer.hPct} onChange={(e) => updateActive({ hPct: Number(e.target.value) })} className="w-full" />
                  </div>
                  {activeLayer.kind === 'blur' ? (
                    <div className="col-span-2">
                      <label className="block text-slate-500 mb-1">Pixelation Intensity: {activeLayer.pixelSize}px</label>
                      <input type="range" min="6" max="32" value={activeLayer.pixelSize} onChange={(e) => updateActive({ pixelSize: Number(e.target.value) })} className="w-full" />
                    </div>
                  ) : (
                    <>
                      <div>
                        <label className="block text-slate-500 mb-1">Border Thickness</label>
                        <input type="range" min="2" max="16" value={activeLayer.stroke} onChange={(e) => updateActive({ stroke: Number(e.target.value) })} className="w-full" />
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">Border Color</label>
                        <input type="color" value={activeLayer.color} onChange={(e) => updateActive({ color: e.target.value })} className="w-full h-8 rounded border cursor-pointer" />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Export */}
          <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-3.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <select
                aria-label="Export image format"
                value={exportFormat}
                onChange={(e) => setExportFormat(e.target.value as typeof exportFormat)}
                className="h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
                <option value="image/jpeg">JPEG</option>
              </select>
              <span className="font-mono text-emerald-900 dark:text-emerald-200">{fmtBytes(downloadSize)}</span>
            </div>
            {downloadUrl && (
              <a
                href={downloadUrl}
                download={`${fileName.replace(/\.[^.]+$/, '')}-edited.${
                  exportFormat === 'image/jpeg' ? 'jpg' : exportFormat === 'image/webp' ? 'webp' : 'png'
                }`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#23832b] hover:bg-[#1c6a23] text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const SAMPLE_MARKDOWN = `# CalcQuick Live Markdown Editor

Write **Markdown** on the left and watch crisp, XSS-safe HTML render *live* on the right.

## Key Features
- [x] Instant split-pane live preview
- [x] GitHub-style checklists and tables
- [ ] Export directly to \`.html\` or \`.md\`

> Everything processes 100% inside your browser tab with zero server calls.

| Feature | Output Support |
| --- | --- |
| Headings & Lists | \`<h1>\` .. \`<h6>\`, \`<ul>\`, \`<ol>\` |
| Code Blocks | Syntax-clean monospace container |
| Tables & Quotes | Responsive styling included |

\`\`\`ts
export function greet(name: string): string {
  return \`Hello from CalcQuick, \${name}!\`;
}
\`\`\`
`;

export function MarkdownLiveEditorTool() {
  const [md, setMd] = useState(SAMPLE_MARKDOWN);
  const [viewMode, setViewMode] = useState<'split' | 'preview' | 'html'>('split');
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => renderMarkdownToSafeHtml(md), [md]);

  const insertSnippet = (snippet: string) => {
    setMd((prev) => `${prev}${prev.endsWith('\n') || prev === '' ? '' : '\n'}${snippet}`);
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {[
            { label: 'H2', snippet: '## Section Heading\n' },
            { label: 'Bold', snippet: '**bold text** ' },
            { label: 'Checklist', snippet: '- [ ] Action item\n' },
            { label: 'Table', snippet: '\n| Column A | Column B |\n| --- | --- |\n| Value 1 | Value 2 |\n' },
            { label: 'Code', snippet: '\n```js\nconsole.log("CalcQuick");\n```\n' },
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => insertSnippet(btn.snippet)}
              className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              + {btn.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setMd(SAMPLE_MARKDOWN)}
            className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Reset Sample
          </button>
        </div>

        <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
          {(
            [
              { id: 'split', label: 'Split View' },
              { id: 'preview', label: 'Live Preview' },
              { id: 'html', label: 'HTML Code' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewMode(m.id)}
              className={`px-3 py-1 rounded-md font-medium cursor-pointer ${
                viewMode === m.id ? 'bg-white dark:bg-slate-800 shadow-xs text-slate-950 dark:text-white' : 'text-slate-500'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className={`grid gap-4 ${viewMode === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
        {viewMode !== 'preview' && viewMode !== 'html' && (
          <div>
            <div className="flex items-center justify-between mb-1.5 text-xs text-slate-500">
              <label htmlFor="md-src" className="font-medium">Markdown Input</label>
              <span className="font-mono">{parsed.words} words · {parsed.readingTimeMinutes} min read</span>
            </div>
            <textarea
              id="md-src"
              rows={15}
              value={md}
              onChange={(e) => setMd(e.target.value)}
              className="w-full h-[380px] p-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#003366]"
            />
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-1.5 text-xs text-slate-500">
            <span className="font-medium">{viewMode === 'html' ? 'Compiled HTML Output' : 'Live Rendered Output'}</span>
            <span className="font-mono">{parsed.headings.length} headings</span>
          </div>
          {viewMode === 'html' ? (
            <pre className="w-full h-[380px] overflow-auto p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] font-mono text-xs text-slate-800 dark:text-slate-100">
              {parsed.html}
            </pre>
          ) : (
            <div
              data-testid="markdown-live-preview"
              className="w-full h-[380px] overflow-auto p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-200 space-y-3 [&_h1]:text-xl [&_h1]:font-bold [&_h1]:text-[#003366] dark:[&_h1]:text-white [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:pt-1 [&_h3]:text-base [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:border-emerald-500 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-slate-600 dark:[&_blockquote]:text-slate-400 [&_pre]:p-3 [&_pre]:rounded-lg [&_pre]:bg-slate-900 [&_pre]:text-slate-100 [&_pre]:text-xs [&_pre]:overflow-x-auto [&_table]:w-full [&_table]:text-xs [&_table]:border-collapse [&_th]:border [&_th]:border-slate-300 dark:[&_th]:border-slate-700 [&_th]:px-2.5 [&_th]:py-1.5 [&_th]:bg-slate-100 dark:[&_th]:bg-slate-800 [&_td]:border [&_td]:border-slate-300 dark:[&_td]:border-slate-700 [&_td]:px-2.5 [&_td]:py-1.5 [&_.md-inline-code]:px-1.5 [&_.md-inline-code]:py-0.5 [&_.md-inline-code]:rounded [&_.md-inline-code]:bg-slate-100 dark:[&_.md-inline-code]:bg-slate-800 [&_.md-inline-code]:font-mono [&_.md-inline-code]:text-xs"
              dangerouslySetInnerHTML={{ __html: parsed.html }}
            />
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-xs text-slate-500">HTML tags escaped cleanly before formatting.</span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText(parsed.html);
              setCopied(true);
              setTimeout(() => setCopied(false), 1400);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied HTML' : 'Copy HTML'}</span>
          </button>
          <button
            type="button"
            onClick={() => downloadFile(md, 'document.md', 'text/markdown')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .md</span>
          </button>
          <button
            type="button"
            onClick={() =>
              downloadFile(
                `<!doctype html><html><body style="font-family:system-ui;max-width:760px;margin:40px auto;line-height:1.6;">${parsed.html}</body></html>`,
                'document.html',
                'text/html'
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003366] hover:bg-[#00264d] dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Download .html</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function CssVisualStudioTool() {
  const [studioTab, setStudioTab] = useState<'gradient' | 'shadow' | 'glass'>('gradient');

  // Gradient
  const [gradType, setGradType] = useState<'linear' | 'radial'>('linear');
  const [gradAngle, setGradAngle] = useState(135);
  const [stop1Color, setStop1Color] = useState('#003366');
  const [stop1Pos, setStop1Pos] = useState(0);
  const [stop2Color, setStop2Color] = useState('#23832b');
  const [stop2Pos, setStop2Pos] = useState(100);

  // Box shadow
  const [offX, setOffX] = useState(0);
  const [offY, setOffY] = useState(18);
  const [blur, setBlur] = useState(36);
  const [spread, setSpread] = useState(-6);
  const [shadowColor, setShadowColor] = useState('#0f172a');
  const [shadowOpacity, setShadowOpacity] = useState(0.28);
  const [inset, setInset] = useState(false);

  // Glassmorphism
  const [glassTint, setGlassTint] = useState('#ffffff');
  const [glassAlpha, setGlassAlpha] = useState(0.2);
  const [glassBlur, setGlassBlur] = useState(14);
  const [glassSat, setGlassSat] = useState(160);
  const [glassRadius, setGlassRadius] = useState(18);

  const [copied, setCopied] = useState(false);

  const gradientVal = buildGradientCss({
    type: gradType,
    angle: gradAngle,
    stops: [
      { color: stop1Color, pos: stop1Pos },
      { color: stop2Color, pos: stop2Pos },
    ],
  });

  const shadowVal = buildBoxShadowCss({
    offsetX: offX,
    offsetY: offY,
    blur,
    spread,
    color: shadowColor,
    opacity: shadowOpacity,
    inset,
  });

  const glassCssBlock = buildGlassmorphismCss({
    tintColor: glassTint,
    alpha: glassAlpha,
    blurPx: glassBlur,
    saturationPct: glassSat,
    borderAlpha: 0.35,
    radiusPx: glassRadius,
  });

  const cssOutput =
    studioTab === 'gradient'
      ? `background: ${gradientVal};`
      : studioTab === 'shadow'
      ? `box-shadow: ${shadowVal};`
      : glassCssBlock;

  return (
    <div className="space-y-5">
      <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
        {(
          [
            { id: 'gradient', label: 'CSS Gradient' },
            { id: 'shadow', label: 'Box Shadow' },
            { id: 'glass', label: 'Glassmorphism Card' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setStudioTab(t.id)}
            className={`px-3.5 py-1.5 rounded-md font-medium cursor-pointer ${
              studioTab === t.id ? 'bg-white dark:bg-slate-800 shadow-xs text-slate-950 dark:text-white' : 'text-slate-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/60 dark:bg-slate-900/40 text-xs">
          {studioTab === 'gradient' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 mb-1">Type</label>
                  <select value={gradType} onChange={(e) => setGradType(e.target.value as 'linear' | 'radial')} className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                    <option value="linear">Linear Gradient</option>
                    <option value="radial">Radial Gradient</option>
                  </select>
                </div>
                {gradType === 'linear' && (
                  <div>
                    <label className="block text-slate-500 mb-1">Angle: {gradAngle}°</label>
                    <input type="range" min="0" max="360" value={gradAngle} onChange={(e) => setGradAngle(Number(e.target.value))} className="w-full mt-2" />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-slate-500">Start Color ({stop1Pos}%)</label>
                  <div className="flex gap-2">
                    <input type="color" value={stop1Color} onChange={(e) => setStop1Color(e.target.value)} className="w-10 h-9 rounded border cursor-pointer" />
                    <input type="range" min="0" max="100" value={stop1Pos} onChange={(e) => setStop1Pos(Number(e.target.value))} className="flex-1" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-slate-500">End Color ({stop2Pos}%)</label>
                  <div className="flex gap-2">
                    <input type="color" value={stop2Color} onChange={(e) => setStop2Color(e.target.value)} className="w-10 h-9 rounded border cursor-pointer" />
                    <input type="range" min="0" max="100" value={stop2Pos} onChange={(e) => setStop2Pos(Number(e.target.value))} className="flex-1" />
                  </div>
                </div>
              </div>
            </>
          )}

          {studioTab === 'shadow' && (
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-slate-500 mb-1">Offset X: {offX}px</label><input type="range" min="-40" max="40" value={offX} onChange={(e) => setOffX(Number(e.target.value))} className="w-full" /></div>
              <div><label className="block text-slate-500 mb-1">Offset Y: {offY}px</label><input type="range" min="-40" max="60" value={offY} onChange={(e) => setOffY(Number(e.target.value))} className="w-full" /></div>
              <div><label className="block text-slate-500 mb-1">Blur Radius: {blur}px</label><input type="range" min="0" max="80" value={blur} onChange={(e) => setBlur(Number(e.target.value))} className="w-full" /></div>
              <div><label className="block text-slate-500 mb-1">Spread: {spread}px</label><input type="range" min="-30" max="30" value={spread} onChange={(e) => setSpread(Number(e.target.value))} className="w-full" /></div>
              <div><label className="block text-slate-500 mb-1">Opacity: {Math.round(shadowOpacity * 100)}%</label><input type="range" min="0.05" max="0.95" step="0.01" value={shadowOpacity} onChange={(e) => setShadowOpacity(Number(e.target.value))} className="w-full" /></div>
              <div className="flex items-end gap-3">
                <input type="color" aria-label="Shadow color" value={shadowColor} onChange={(e) => setShadowColor(e.target.value)} className="w-10 h-9 rounded border cursor-pointer" />
                <label className="inline-flex items-center gap-1.5 cursor-pointer pb-2">
                  <input type="checkbox" checked={inset} onChange={(e) => setInset(e.target.checked)} />
                  <span>Inset</span>
                </label>
              </div>
            </div>
          )}

          {studioTab === 'glass' && (
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-slate-500 mb-1">Blur: {glassBlur}px</label><input type="range" min="2" max="32" value={glassBlur} onChange={(e) => setGlassBlur(Number(e.target.value))} className="w-full" /></div>
              <div><label className="block text-slate-500 mb-1">Fill Opacity: {Math.round(glassAlpha * 100)}%</label><input type="range" min="0.04" max="0.7" step="0.02" value={glassAlpha} onChange={(e) => setGlassAlpha(Number(e.target.value))} className="w-full" /></div>
              <div><label className="block text-slate-500 mb-1">Saturation: {glassSat}%</label><input type="range" min="100" max="220" value={glassSat} onChange={(e) => setGlassSat(Number(e.target.value))} className="w-full" /></div>
              <div><label className="block text-slate-500 mb-1">Radius: {glassRadius}px</label><input type="range" min="0" max="36" value={glassRadius} onChange={(e) => setGlassRadius(Number(e.target.value))} className="w-full" /></div>
              <div className="col-span-2 flex items-center gap-2">
                <span className="text-slate-500">Glass Tint:</span>
                <input type="color" aria-label="Glass tint" value={glassTint} onChange={(e) => setGlassTint(e.target.value)} className="w-10 h-8 rounded border cursor-pointer" />
              </div>
            </div>
          )}
        </div>

        {/* Live Visual Preview Box */}
        <div className="lg:col-span-6 space-y-3">
          {studioTab === 'gradient' && (
            <div
              data-testid="css-studio-preview"
              style={{ background: gradientVal }}
              className="h-56 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-white font-display font-bold text-lg shadow-xs"
            >
              Live CSS Gradient Preview
            </div>
          )}

          {studioTab === 'shadow' && (
            <div className="h-56 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-6">
              <div
                data-testid="css-studio-preview"
                style={{ boxShadow: shadowVal }}
                className="w-56 h-32 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center justify-center text-xs font-semibold text-slate-800 dark:text-slate-100"
              >
                Live Shadow Preview
              </div>
            </div>
          )}

          {studioTab === 'glass' && (
            <div
              style={{ background: 'linear-gradient(135deg, #003366 0%, #1d4ed8 50%, #10b981 100%)' }}
              className="h-56 rounded-xl flex items-center justify-center p-6 relative overflow-hidden"
            >
              <div className="absolute -top-6 -left-6 w-28 h-28 rounded-full bg-amber-400/70" />
              <div className="absolute -bottom-6 -right-4 w-32 h-32 rounded-full bg-pink-500/60" />
              <div
                data-testid="css-studio-preview"
                style={{
                  backgroundColor: `rgba(${parseInt(glassTint.slice(1, 3), 16) || 255}, ${parseInt(glassTint.slice(3, 5), 16) || 255}, ${parseInt(glassTint.slice(5, 7), 16) || 255}, ${glassAlpha})`,
                  backdropFilter: `blur(${glassBlur}px) saturate(${glassSat}%)`,
                  WebkitBackdropFilter: `blur(${glassBlur}px) saturate(${glassSat}%)`,
                  border: '1px solid rgba(255,255,255,0.35)',
                  borderRadius: `${glassRadius}px`,
                }}
                className="relative z-10 w-64 px-5 py-4 text-white text-center shadow-lg"
              >
                <div className="font-display font-bold text-sm">Glassmorphism Card</div>
                <div className="text-xs opacity-90 mt-1">Frosted CSS Backdrop Live</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live CSS Output */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100 p-4 flex flex-wrap items-center justify-between gap-3">
        <pre className="font-mono text-xs overflow-x-auto">{cssOutput}</pre>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard.writeText(cssOutput);
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy CSS'}</span>
        </button>
      </div>
    </div>
  );
}
