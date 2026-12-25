import { useEffect, useRef, useState } from 'react';
import { PDFDocument, degrees, rgb, StandardFonts } from 'pdf-lib';
import JSZip from 'jszip';
import { Upload, Download, ArrowUp, ArrowDown, Trash2, Sparkles, RotateCw, PenTool, Eraser } from 'lucide-react';

function fmtSize(bytes: number) {
  return bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1048576).toFixed(2)} MB`;
}

async function createSamplePdfFile(title = 'CalcQuick Sample Document', pagesCount = 3): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pagesCount; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`${title} — Page ${i} of ${pagesCount}`, { x: 50, y: 760, size: 18, font });
    page.drawText('Generated locally inside your browser for testing CalcQuick PDF tools.', { x: 50, y: 725, size: 12, font });
  }
  const bytes = await doc.save();
  return new File([new Uint8Array(bytes)], `${title.toLowerCase().replace(/\s+/g, '-')}.pdf`, { type: 'application/pdf' });
}

function parsePageRanges(input: string, maxPages: number): number[] {
  const result: number[] = [];
  const parts = input.split(',').map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    if (part.includes('-')) {
      const [sStr, eStr] = part.split('-');
      const s = Number(sStr), e = Number(eStr);
      if (!Number.isInteger(s) || !Number.isInteger(e) || s < 1 || e > maxPages || s > e) {
        throw new Error(`Invalid page range "${part}". Document has ${maxPages} pages.`);
      }
      for (let p = s; p <= e; p++) result.push(p - 1);
    } else {
      const p = Number(part);
      if (!Number.isInteger(p) || p < 1 || p > maxPages) {
        throw new Error(`Invalid page number "${part}". Document has ${maxPages} pages.`);
      }
      result.push(p - 1);
    }
  }
  if (result.length === 0) throw new Error('Specify at least one page number or range.');
  return result;
}

export function PdfMergerTool() {
  const [files, setFiles] = useState<Array<{ id: string; file: File; pages: number }>>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mergedUrl, setMergedUrl] = useState<string | null>(null);
  const [mergedSize, setMergedSize] = useState(0);
  const mergedUrlRef = useRef<string | null>(null);
  mergedUrlRef.current = mergedUrl;

  useEffect(() => {
    return () => {
      if (mergedUrlRef.current) URL.revokeObjectURL(mergedUrlRef.current);
    };
  }, []);

  const addFiles = async (list: FileList | File[]) => {
    setError(null);
    if (mergedUrlRef.current) {
      URL.revokeObjectURL(mergedUrlRef.current);
      mergedUrlRef.current = null;
    }
    setMergedUrl(null);
    const added: Array<{ id: string; file: File; pages: number }> = [];
    for (const file of Array.from(list)) {
      try {
        const buf = await file.arrayBuffer();
        const doc = await PDFDocument.load(buf);
        added.push({ id: `${file.name}-${Date.now()}-${Math.random()}`, file, pages: doc.getPageCount() });
      } catch {
        setError(`Could not load "${file.name}". Ensure it is a valid, unencrypted PDF.`);
      }
    }
    setFiles((prev) => [...prev, ...added]);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= files.length) return;
    const copy = [...files];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setFiles(copy);
  };

  const mergeAll = async () => {
    if (files.length < 2) {
      setError('Add at least two PDF files to merge.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const merged = await PDFDocument.create();
      for (const item of files) {
        const src = await PDFDocument.load(await item.file.arrayBuffer());
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const bytes = await merged.save({ useObjectStreams: true });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      if (mergedUrl) URL.revokeObjectURL(mergedUrl);
      setMergedUrl(URL.createObjectURL(blob));
      setMergedSize(blob.size);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PDF merge failed');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (files.length < 2) return;
    const t = window.setTimeout(() => {
      mergeAll();
    }, 240);
    return () => window.clearTimeout(t);
  }, [files]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>Add PDF Files</span>
          <input type="file" accept="application/pdf" multiple onChange={(e) => e.target.files && addFiles(e.target.files)} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={async () => addFiles([await createSamplePdfFile('Packet A', 2), await createSamplePdfFile('Packet B', 2)])}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load 2 Sample PDFs</span>
        </button>
      </div>

      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {files.length > 0 && (
        <div className="space-y-4">
          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {files.map((f, i) => (
              <li key={f.id} className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 dark:text-white truncate">{i + 1}. {f.file.name}</div>
                  <div className="text-xs font-mono text-slate-500">{f.pages} pages · {fmtSize(f.file.size)}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === files.length - 1} aria-label="Move down" className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))} aria-label="Remove PDF" className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </li>
            ))}
          </ul>

          <button type="button" onClick={mergeAll} disabled={busy || files.length < 2} className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer">
            {busy ? 'Merging PDFs...' : `Merge ${files.length} PDFs`}
          </button>
        </div>
      )}

      {mergedUrl && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex items-center justify-between gap-4">
          <div className="text-sm text-emerald-900 dark:text-emerald-200">
            Merged PDF ready (<span className="font-mono">{fmtSize(mergedSize)}</span>)
          </div>
          <a href={mergedUrl} download="calcquick-merged.pdf" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium">
            <Download className="w-3.5 h-3.5" />
            <span>Download Merged PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}

export function SinglePdfProcessorTool({ mode }: { mode: 'split' | 'extract' | 'rotate' | 'compress' }) {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeText, setRangeText] = useState('1-2');
  const [splitMode, setSplitMode] = useState<'all' | 'ranges'>('all');
  const [rotationDeg, setRotationDeg] = useState<90 | 180 | 270>(90);
  const [stripMeta, setStripMeta] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState('output.pdf');
  const [resultInfo, setResultInfo] = useState<string | null>(null);
  const downloadUrlRef = useRef<string | null>(null);
  downloadUrlRef.current = downloadUrl;

  useEffect(() => {
    return () => {
      if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current);
    };
  }, []);

  const loadPdf = async (f: File) => {
    setError(null);
    if (downloadUrlRef.current) {
      URL.revokeObjectURL(downloadUrlRef.current);
      downloadUrlRef.current = null;
    }
    setDownloadUrl(null);
    setResultInfo(null);
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer());
      setFile(f);
      const total = doc.getPageCount();
      setPageCount(total);
      setRangeText(total > 1 ? `1-${Math.min(2, total)}` : '1');
    } catch {
      setError(`Could not read "${f.name}". Ensure it is a valid, unencrypted PDF.`);
    }
  };

  const runProcess = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      if (mode === 'split') {
        const zip = new JSZip();
        if (splitMode === 'all') {
          for (let i = 0; i < pageCount; i++) {
            const out = await PDFDocument.create();
            const [p] = await out.copyPages(src, [i]);
            out.addPage(p);
            zip.file(`page-${i + 1}.pdf`, await out.save());
          }
        } else {
          const groups = rangeText.split(',').map((g) => g.trim()).filter(Boolean);
          for (let gi = 0; gi < groups.length; gi++) {
            const indices = parsePageRanges(groups[gi], pageCount);
            const out = await PDFDocument.create();
            const pages = await out.copyPages(src, indices);
            pages.forEach((p) => out.addPage(p));
            zip.file(`part-${gi + 1}-pages-${groups[gi]}.pdf`, await out.save());
          }
        }
        const blob = await zip.generateAsync({ type: 'blob' });
        if (downloadUrl) URL.revokeObjectURL(downloadUrl);
        setDownloadUrl(URL.createObjectURL(blob));
        setDownloadName('calcquick-split-pdfs.zip');
        setResultInfo(`Created ZIP archive (${fmtSize(blob.size)})`);
      } else if (mode === 'extract') {
        const indices = parsePageRanges(rangeText, pageCount);
        const out = await PDFDocument.create();
        const pages = await out.copyPages(src, indices);
        pages.forEach((p) => out.addPage(p));
        const bytes = await out.save({ useObjectStreams: true });
        const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
        if (downloadUrl) URL.revokeObjectURL(downloadUrl);
        setDownloadUrl(URL.createObjectURL(blob));
        setDownloadName('calcquick-extracted.pdf');
        setResultInfo(`Extracted ${indices.length} page(s) · ${fmtSize(blob.size)}`);
      } else if (mode === 'rotate') {
        const indices = rangeText.trim().toLowerCase() === 'all' ? src.getPageIndices() : parsePageRanges(rangeText, pageCount);
        indices.forEach((idx) => {
          const page = src.getPage(idx);
          const cur = page.getRotation().angle;
          page.setRotation(degrees((cur + rotationDeg) % 360));
        });
        const bytes = await src.save({ useObjectStreams: true });
        const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
        if (downloadUrl) URL.revokeObjectURL(downloadUrl);
        setDownloadUrl(URL.createObjectURL(blob));
        setDownloadName('calcquick-rotated.pdf');
        setResultInfo(`Rotated ${indices.length} page(s) by ${rotationDeg}° · ${fmtSize(blob.size)}`);
      } else {
        const out = await PDFDocument.create();
        const copied = await out.copyPages(src, src.getPageIndices());
        copied.forEach((p) => out.addPage(p));
        if (!stripMeta) {
          out.setTitle(src.getTitle() ?? '');
          out.setAuthor(src.getAuthor() ?? '');
        }
        const bytes = await out.save({ useObjectStreams: true });
        const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
        if (downloadUrl) URL.revokeObjectURL(downloadUrl);
        setDownloadUrl(URL.createObjectURL(blob));
        setDownloadName('calcquick-optimized.pdf');
        const diff = file.size - blob.size;
        setResultInfo(`Original ${fmtSize(file.size)} → Optimized ${fmtSize(blob.size)} (${diff >= 0 ? `saved ${fmtSize(diff)}` : 'rebuilt cleanly'})`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'PDF processing failed');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!file || pageCount === 0) return;
    const t = window.setTimeout(() => {
      runProcess();
    }, 280);
    return () => window.clearTimeout(t);
  }, [file, pageCount, mode, rangeText, splitMode, rotationDeg, stripMeta]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{file ? 'Change PDF' : 'Select PDF File'}</span>
          <input type="file" accept="application/pdf" onChange={(e) => e.target.files?.[0] && loadPdf(e.target.files[0])} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={async () => loadPdf(await createSamplePdfFile('Sample Report', 4))}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load 4-Page Sample PDF</span>
        </button>
        {file && <span className="text-xs font-mono text-slate-500">{file.name} · {pageCount} pages · {fmtSize(file.size)}</span>}
      </div>

      {file && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-900/40 space-y-4">
          {mode === 'split' && (
            <div className="space-y-3">
              <div className="flex gap-3">
                <button type="button" onClick={() => setSplitMode('all')} className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${splitMode === 'all' ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 dark:border-slate-700'}`}>Split Every Page</button>
                <button type="button" onClick={() => setSplitMode('ranges')} className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${splitMode === 'ranges' ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-300 dark:border-slate-700'}`}>Custom Ranges</button>
              </div>
              {splitMode === 'ranges' && (
                <div>
                  <label htmlFor="pdf-ranges" className="block text-xs text-slate-500 mb-1">Comma-separated ranges (e.g. 1-2, 3-4)</label>
                  <input id="pdf-ranges" type="text" value={rangeText} onChange={(e) => setRangeText(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm" />
                </div>
              )}
            </div>
          )}

          {mode === 'extract' && (
            <div>
              <label htmlFor="pdf-extract" className="block text-xs text-slate-500 mb-1">Pages to extract (1–{pageCount}, e.g. 1, 3-4)</label>
              <input id="pdf-extract" type="text" value={rangeText} onChange={(e) => setRangeText(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm" />
            </div>
          )}

          {mode === 'rotate' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pdf-rot-deg" className="block text-xs text-slate-500 mb-1">Rotation Angle</label>
                <select id="pdf-rot-deg" value={rotationDeg} onChange={(e) => setRotationDeg(Number(e.target.value) as 90 | 180 | 270)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm">
                  <option value={90}>90° Clockwise</option>
                  <option value={180}>180°</option>
                  <option value={270}>270° (90° Counter-Clockwise)</option>
                </select>
              </div>
              <div>
                <label htmlFor="pdf-rot-pages" className="block text-xs text-slate-500 mb-1">Pages (e.g. all or 1, 3)</label>
                <input id="pdf-rot-pages" type="text" value={rangeText} onChange={(e) => setRangeText(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm" />
              </div>
            </div>
          )}

          {mode === 'compress' && (
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" checked={stripMeta} onChange={(e) => setStripMeta(e.target.checked)} />
              <span>Strip non-essential document metadata &amp; re-pack object streams</span>
            </label>
          )}

          <button type="button" onClick={runProcess} disabled={busy} className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer">
            {busy ? 'Processing...' : 'Process PDF'}
          </button>
        </div>
      )}

      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {downloadUrl && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-emerald-900 dark:text-emerald-200">{resultInfo}</span>
          <a href={downloadUrl} download={downloadName} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium">
            <Download className="w-3.5 h-3.5" />
            <span>Download {downloadName}</span>
          </a>
        </div>
      )}
    </div>
  );
}

interface OrganizedPage {
  origIndex: number;
  width: number;
  height: number;
  rotateDeg: number;
  deleted: boolean;
}

export function PdfOrganizerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<OrganizedPage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outSize, setOutSize] = useState(0);

  const loadPdf = async (f: File) => {
    setError(null);
    if (outUrl) URL.revokeObjectURL(outUrl);
    setOutUrl(null);
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer());
      const items: OrganizedPage[] = doc.getPages().map((p, idx) => {
        const { width, height } = p.getSize();
        return {
          origIndex: idx,
          width: Math.round(width),
          height: Math.round(height),
          rotateDeg: 0,
          deleted: false,
        };
      });
      setFile(f);
      setPages(items);
    } catch {
      setError(`Could not open "${f.name}". Ensure it is a valid, unencrypted PDF.`);
    }
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= pages.length) return;
    const copy = [...pages];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setPages(copy);
  };

  const saveOrganized = async () => {
    if (!file) return;
    const kept = pages.filter((p) => !p.deleted);
    if (kept.length === 0) {
      setError('Keep at least one page before saving the PDF.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const out = await PDFDocument.create();
      const copied = await out.copyPages(
        src,
        kept.map((p) => p.origIndex)
      );
      copied.forEach((p, idx) => {
        const delta = kept[idx].rotateDeg;
        if (delta !== 0) {
          p.setRotation(degrees((p.getRotation().angle + delta) % 360));
        }
        out.addPage(p);
      });
      const bytes = await out.save({ useObjectStreams: true });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      if (outUrl) URL.revokeObjectURL(outUrl);
      setOutUrl(URL.createObjectURL(blob));
      setOutSize(blob.size);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save organized PDF.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!file || pages.length === 0) return;
    if (pages.every((p) => p.deleted)) return;
    const t = window.setTimeout(() => {
      saveOrganized();
    }, 260);
    return () => window.clearTimeout(t);
  }, [file, pages]);

  const activeCount = pages.filter((p) => !p.deleted).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{file ? 'Change PDF' : 'Select PDF File'}</span>
          <input type="file" accept="application/pdf" onChange={(e) => e.target.files?.[0] && loadPdf(e.target.files[0])} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={async () => loadPdf(await createSamplePdfFile('Organized Packet', 5))}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load 5-Page Sample PDF</span>
        </button>
        {file && (
          <span className="text-xs font-mono text-slate-500">
            {file.name} · Keeping {activeCount} of {pages.length} pages
          </span>
        )}
      </div>

      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {pages.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pages.map((p, idx) => (
              <div
                key={p.origIndex}
                className={`rounded-xl border p-3.5 flex items-center justify-between gap-2 ${
                  p.deleted
                    ? 'border-rose-300 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20 opacity-65'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    Page {p.origIndex + 1} {p.rotateDeg ? `(${p.rotateDeg}°)` : ''}
                  </div>
                  <div className="text-xs font-mono text-slate-500">
                    Pos #{idx + 1} · {p.width}×{p.height}pt
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => movePage(idx, -1)}
                    disabled={idx === 0}
                    aria-label={`Move page ${p.origIndex + 1} earlier`}
                    className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => movePage(idx, 1)}
                    disabled={idx === pages.length - 1}
                    aria-label={`Move page ${p.origIndex + 1} later`}
                    className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPages((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, rotateDeg: (row.rotateDeg + 90) % 360 } : row))
                      )
                    }
                    aria-label={`Rotate page ${p.origIndex + 1} by 90 degrees`}
                    className="p-1.5 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPages((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, deleted: !row.deleted } : row))
                      )
                    }
                    aria-label={p.deleted ? `Restore page ${p.origIndex + 1}` : `Delete page ${p.origIndex + 1}`}
                    className={`p-1.5 rounded border cursor-pointer ${
                      p.deleted
                        ? 'border-emerald-500 text-emerald-600'
                        : 'border-slate-200 dark:border-slate-700 text-rose-600'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={saveOrganized}
            disabled={busy || activeCount === 0}
            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
          >
            {busy ? 'Saving Organized PDF...' : `Save PDF (${activeCount} pages)`}
          </button>
        </div>
      )}

      {outUrl && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-emerald-900 dark:text-emerald-200">
            Organized PDF ready ({activeCount} pages · <span className="font-mono">{fmtSize(outSize)}</span>)
          </span>
          <a href={outUrl} download="calcquick-organized.pdf" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium">
            <Download className="w-3.5 h-3.5" />
            <span>Download Organized PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}

export function PdfWatermarkAndPageNumbersTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [watermarkText, setWatermarkText] = useState('');
  const [fontSize, setFontSize] = useState(44);
  const [opacity, setOpacity] = useState(0.25);
  const [addPageNumbers, setAddPageNumbers] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outSize, setOutSize] = useState(0);

  const loadPdf = async (f: File) => {
    setError(null);
    if (outUrl) URL.revokeObjectURL(outUrl);
    setOutUrl(null);
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer());
      setFile(f);
      setPageCount(doc.getPageCount());
    } catch {
      setError(`Could not load "${f.name}". Ensure it is a valid, unencrypted PDF.`);
    }
  };

  const applyMarks = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const regularFont = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;

      pages.forEach((page, i) => {
        const { width, height } = page.getSize();
        const text = watermarkText.trim();
        if (text) {
          const textW = font.widthOfTextAtSize(text, fontSize);
          page.drawText(text, {
            x: Math.max(24, (width - textW * 0.72) / 2),
            y: height * 0.42,
            size: fontSize,
            font,
            color: rgb(0.2, 0.27, 0.38),
            opacity,
            rotate: degrees(35),
          });
        }
        if (addPageNumbers) {
          const label = `Page ${i + 1} of ${total}`;
          const lw = regularFont.widthOfTextAtSize(label, 10);
          page.drawText(label, {
            x: (width - lw) / 2,
            y: 22,
            size: 10,
            font: regularFont,
            color: rgb(0.3, 0.35, 0.42),
          });
        }
      });

      const bytes = await doc.save({ useObjectStreams: true });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      if (outUrl) URL.revokeObjectURL(outUrl);
      setOutUrl(URL.createObjectURL(blob));
      setOutSize(blob.size);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to stamp PDF.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!file || pageCount === 0) return;
    const t = window.setTimeout(() => {
      applyMarks();
    }, 260);
    return () => window.clearTimeout(t);
  }, [file, pageCount, watermarkText, fontSize, opacity, addPageNumbers]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{file ? 'Change PDF' : 'Select PDF File'}</span>
          <input type="file" accept="application/pdf" onChange={(e) => e.target.files?.[0] && loadPdf(e.target.files[0])} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={async () => loadPdf(await createSamplePdfFile('Draft Contract', 3))}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load 3-Page Sample PDF</span>
        </button>
        {file && <span className="text-xs font-mono text-slate-500">{file.name} · {pageCount} pages</span>}
      </div>

      {/* Live Visual Watermark Page Mockup */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-900/40 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-3">
              <label htmlFor="wm-text" className="block text-xs text-slate-500 mb-1">Watermark Text</label>
              <input id="wm-text" type="text" placeholder="e.g. CONFIDENTIAL" value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm placeholder:text-slate-400" />
            </div>
            <div className="sm:col-span-1">
              <label htmlFor="wm-size" className="block text-xs text-slate-500 mb-1">Size: {fontSize}pt</label>
              <input id="wm-size" type="range" min="18" max="76" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="wm-op" className="block text-xs text-slate-500 mb-1">Opacity: {Math.round(opacity * 100)}%</label>
              <input id="wm-op" type="range" min="0.08" max="0.8" step="0.02" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-blue-600 mt-1" />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input type="checkbox" checked={addPageNumbers} onChange={(e) => setAddPageNumbers(e.target.checked)} />
            <span>Add centered footer page numbers (“Page X of Y”)</span>
          </label>

          {file && (
            <button type="button" onClick={applyMarks} disabled={busy} className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer">
              {busy ? 'Stamping PDF...' : 'Rebuild Stamped PDF'}
            </button>
          )}
        </div>

        <div className="lg:col-span-5 flex flex-col items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/70 p-4">
          <div className="text-[11px] font-medium text-slate-500 mb-2">Live Page Layout Preview</div>
          <div className="relative w-44 h-60 rounded bg-white border border-slate-300 shadow-sm overflow-hidden flex flex-col justify-between p-4 select-none">
            <div className="space-y-1.5 opacity-30">
              <div className="h-2.5 w-28 bg-slate-400 rounded" />
              <div className="h-1.5 w-full bg-slate-300 rounded" />
              <div className="h-1.5 w-5/6 bg-slate-300 rounded" />
              <div className="h-1.5 w-4/5 bg-slate-300 rounded" />
              <div className="h-1.5 w-full bg-slate-300 rounded mt-3" />
              <div className="h-1.5 w-3/4 bg-slate-300 rounded" />
            </div>

            {watermarkText.trim() && (
              <div
                style={{
                  opacity,
                  fontSize: `${Math.max(10, Math.round(fontSize * 0.34))}px`,
                  transform: 'translate(-50%, -50%) rotate(-35deg)',
                }}
                className="absolute left-1/2 top-1/2 font-bold text-slate-700 whitespace-nowrap pointer-events-none tracking-wider"
              >
                {watermarkText}
              </div>
            )}

            {addPageNumbers && (
              <div className="text-center text-[9px] font-mono text-slate-500">
                Page 1 of {pageCount || 3}
              </div>
            )}
          </div>
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {outUrl && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-emerald-900 dark:text-emerald-200">
            Live Stamped PDF ready (<span className="font-mono">{fmtSize(outSize)}</span>)
          </span>
          <a href={outUrl} download="calcquick-watermarked.pdf" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium">
            <Download className="w-3.5 h-3.5" />
            <span>Download Stamped PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}

export function ImagesToPdfTool() {
  const [images, setImages] = useState<Array<{ id: string; file: File; previewUrl: string }>>([]);
  const [pagePreset, setPagePreset] = useState<'a4' | 'letter' | 'fit'>('a4');
  const [marginPt, setMarginPt] = useState(24);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outSize, setOutSize] = useState(0);

  const addImages = (list: FileList | File[]) => {
    setError(null);
    const items = Array.from(list).map((f) => ({
      id: `${f.name}-${Date.now()}-${Math.random()}`,
      file: f,
      previewUrl: URL.createObjectURL(f),
    }));
    setImages((prev) => [...prev, ...items]);
  };

  const addSampleImages = async () => {
    const samples: File[] = [];
    for (const [idx, color] of ['#1d4ed8', '#0d9488'].entries()) {
      const c = document.createElement('canvas');
      c.width = 800;
      c.height = 600;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 800, 600);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.fillText(`CalcQuick Sample Image ${idx + 1}`, 90, 310);
      const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/png'));
      samples.push(new File([blob], `sample-${idx + 1}.png`, { type: 'image/png' }));
    }
    addImages(samples);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setImages(copy);
  };

  const buildPdf = async () => {
    if (images.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const pdf = await PDFDocument.create();
      for (const item of images) {
        let embedded;
        const mime = item.file.type.toLowerCase();
        if (mime === 'image/jpeg' || mime === 'image/jpg') {
          embedded = await pdf.embedJpg(await item.file.arrayBuffer());
        } else if (mime === 'image/png') {
          embedded = await pdf.embedPng(await item.file.arrayBuffer());
        } else {
          // Convert WebP/GIF/other browser-decoded images via Canvas -> PNG bytes
          const url = URL.createObjectURL(item.file);
          const img = await new Promise<HTMLImageElement>((res, rej) => {
            const el = new Image();
            el.onload = () => { URL.revokeObjectURL(url); res(el); };
            el.onerror = () => { URL.revokeObjectURL(url); rej(new Error(`Unable to decode ${item.file.name}`)); };
            el.src = url;
          });
          const c = document.createElement('canvas');
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          c.getContext('2d')!.drawImage(img, 0, 0);
          const pngBlob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), 'image/png'));
          embedded = await pdf.embedPng(await pngBlob.arrayBuffer());
        }

        const { width: iw, height: ih } = embedded.scale(1);
        if (pagePreset === 'fit') {
          const page = pdf.addPage([iw + marginPt * 2, ih + marginPt * 2]);
          page.drawImage(embedded, { x: marginPt, y: marginPt, width: iw, height: ih });
        } else {
          const pw = pagePreset === 'a4' ? 595.28 : 612;
          const ph = pagePreset === 'a4' ? 841.89 : 792;
          const availW = pw - marginPt * 2;
          const availH = ph - marginPt * 2;
          const scale = Math.min(availW / iw, availH / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          const page = pdf.addPage([pw, ph]);
          page.drawImage(embedded, {
            x: (pw - dw) / 2,
            y: (ph - dh) / 2,
            width: dw,
            height: dh,
          });
        }
      }
      const bytes = await pdf.save({ useObjectStreams: true });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      if (outUrl) URL.revokeObjectURL(outUrl);
      setOutUrl(URL.createObjectURL(blob));
      setOutSize(blob.size);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Images to PDF conversion failed.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (images.length === 0) return;
    const t = window.setTimeout(() => {
      buildPdf();
    }, 240);
    return () => window.clearTimeout(t);
  }, [images, pagePreset, marginPt]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>Add Images (JPG / PNG / WebP)</span>
          <input type="file" accept="image/*" multiple onChange={(e) => e.target.files && addImages(e.target.files)} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={addSampleImages}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load 2 Sample Images</span>
        </button>
      </div>

      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {images.length > 0 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/50 dark:bg-slate-900/40">
            <div>
              <label htmlFor="i2p-size" className="block text-xs text-slate-500 mb-1">PDF Page Size</label>
              <select id="i2p-size" value={pagePreset} onChange={(e) => setPagePreset(e.target.value as 'a4' | 'letter' | 'fit')} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm">
                <option value="a4">A4 (595 × 842 pt)</option>
                <option value="letter">US Letter (612 × 792 pt)</option>
                <option value="fit">Fit Page to Image Dimensions</option>
              </select>
            </div>
            <div>
              <label htmlFor="i2p-margin" className="block text-xs text-slate-500 mb-1">Page Margin: {marginPt} pt</label>
              <input id="i2p-margin" type="range" min="0" max="60" value={marginPt} onChange={(e) => setMarginPt(Number(e.target.value))} className="w-full accent-blue-600 mt-2" />
            </div>
          </div>

          <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {images.map((im, i) => (
              <li key={im.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={im.previewUrl} alt={im.file.name} className="w-10 h-10 rounded object-cover border border-slate-200 dark:border-slate-700 shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{i + 1}. {im.file.name}</div>
                    <div className="text-xs font-mono text-slate-500">{fmtSize(im.file.size)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up" className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label="Move down" className="p-1.5 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                  <button type="button" onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))} aria-label="Remove image" className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-rose-600 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </li>
            ))}
          </ul>

          <button type="button" onClick={buildPdf} disabled={busy} className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer">
            {busy ? 'Creating PDF...' : `Convert ${images.length} Image(s) to PDF`}
          </button>
        </div>
      )}

      {outUrl && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-emerald-900 dark:text-emerald-200">
            PDF created from {images.length} image(s) (<span className="font-mono">{fmtSize(outSize)}</span>)
          </span>
          <a href={outUrl} download="calcquick-images.pdf" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium">
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}

export function PdfMetadataEditorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState('');
  const [keywords, setKeywords] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outSize, setOutSize] = useState(0);

  const loadPdf = async (f: File) => {
    setError(null);
    if (outUrl) URL.revokeObjectURL(outUrl);
    setOutUrl(null);
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer());
      setFile(f);
      setTitle(doc.getTitle() ?? '');
      setAuthor(doc.getAuthor() ?? '');
      setSubject(doc.getSubject() ?? '');
      setKeywords(doc.getKeywords() ?? '');
    } catch {
      setError(`Could not read metadata from "${f.name}".`);
    }
  };

  const saveMetadata = async (clearAll = false) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      doc.setTitle(clearAll ? '' : title);
      doc.setAuthor(clearAll ? '' : author);
      doc.setSubject(clearAll ? '' : subject);
      doc.setKeywords(clearAll ? [] : keywords.split(',').map((k) => k.trim()).filter(Boolean));
      if (clearAll) {
        doc.setCreator('');
        doc.setProducer('');
      }
      const bytes = await doc.save({ useObjectStreams: true });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      if (outUrl) URL.revokeObjectURL(outUrl);
      setOutUrl(URL.createObjectURL(blob));
      setOutSize(blob.size);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update metadata.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{file ? 'Change PDF' : 'Select PDF File'}</span>
          <input type="file" accept="application/pdf" onChange={(e) => e.target.files?.[0] && loadPdf(e.target.files[0])} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={async () => loadPdf(await createSamplePdfFile('Metadata Sample', 2))}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load Sample PDF</span>
        </button>
        {file && <span className="text-xs font-mono text-slate-500">{file.name} · {fmtSize(file.size)}</span>}
      </div>

      {file && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-5 bg-slate-50/50 dark:bg-slate-900/40 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="meta-title" className="block text-xs text-slate-500 mb-1">Document Title</label>
              <input id="meta-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm" />
            </div>
            <div>
              <label htmlFor="meta-author" className="block text-xs text-slate-500 mb-1">Author</label>
              <input id="meta-author" type="text" value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm" />
            </div>
            <div>
              <label htmlFor="meta-subj" className="block text-xs text-slate-500 mb-1">Subject</label>
              <input id="meta-subj" type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm" />
            </div>
            <div>
              <label htmlFor="meta-kw" className="block text-xs text-slate-500 mb-1">Keywords (comma-separated)</label>
              <input id="meta-kw" type="text" value={keywords} onChange={(e) => setKeywords(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm" />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => saveMetadata(false)} disabled={busy} className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer">
              {busy ? 'Saving...' : 'Save Metadata'}
            </button>
            <button type="button" onClick={() => saveMetadata(true)} disabled={busy} className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer">
              Clear All Metadata Fields
            </button>
          </div>
        </div>
      )}

      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {outUrl && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-emerald-900 dark:text-emerald-200">
            Updated PDF saved (<span className="font-mono">{fmtSize(outSize)}</span>)
          </span>
          <a href={outUrl} download="calcquick-metadata-updated.pdf" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium">
            <Download className="w-3.5 h-3.5" />
            <span>Download Updated PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}

export function PdfSignerTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [targetPage, setTargetPage] = useState<'all' | number>(1);
  const [sigMode, setSigMode] = useState<'draw' | 'type'>('type');
  const [typedName, setTypedName] = useState('');
  const [inkColor, setInkColor] = useState('#0f172a');
  const [includeDate, setIncludeDate] = useState(true);
  const [posX, setPosX] = useState(62);
  const [posY, setPosY] = useState(14);
  const [scalePct, setScalePct] = useState(26);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outSize, setOutSize] = useState(0);
  const [drawSeq, setDrawSeq] = useState(0);

  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const outUrlRef = useRef<string | null>(null);
  outUrlRef.current = outUrl;

  useEffect(() => {
    return () => {
      if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
    };
  }, []);

  const clearDrawPad = () => {
    const c = sigCanvasRef.current;
    if (!c) return;
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    setDrawSeq((n) => n + 1);
  };

  const renderSignaturePng = (): Promise<Blob> => {
    return new Promise((resolve) => {
      const c = document.createElement('canvas');
      c.width = 480;
      c.height = 170;
      const ctx = c.getContext('2d')!;
      if (sigMode === 'draw' && sigCanvasRef.current) {
        ctx.drawImage(sigCanvasRef.current, 0, 0, c.width, 130);
      } else {
        ctx.fillStyle = inkColor;
        ctx.font = 'italic 54px Georgia, "Times New Roman", serif';
        ctx.textBaseline = 'middle';
        ctx.fillText(typedName.trim() || 'Signature', 20, 68);
      }
      if (includeDate) {
        ctx.fillStyle = '#475569';
        ctx.font = '18px monospace';
        ctx.fillText(`Signed: ${new Date().toISOString().slice(0, 10)}`, 20, 146);
      }
      c.toBlob((b) => resolve(b!), 'image/png');
    });
  };

  const loadPdf = async (f: File) => {
    setError(null);
    if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
    setOutUrl(null);
    try {
      const doc = await PDFDocument.load(await f.arrayBuffer());
      setFile(f);
      setPageCount(doc.getPageCount());
      setTargetPage(1);
    } catch {
      setError(`Could not open "${f.name}". Ensure it is a valid unencrypted PDF.`);
    }
  };

  const applySignature = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer());
      const sigBlob = await renderSignaturePng();
      const embedded = await doc.embedPng(await sigBlob.arrayBuffer());
      const pages = doc.getPages();
      const indices =
        targetPage === 'all'
          ? pages.map((_, idx) => idx)
          : [Math.min(pages.length - 1, Math.max(0, targetPage - 1))];

      for (const idx of indices) {
        const page = pages[idx];
        const { width, height } = page.getSize();
        const drawW = (width * scalePct) / 100;
        const drawH = (drawW * embedded.height) / embedded.width;
        const x = Math.min(width - drawW, Math.max(0, (posX / 100) * width));
        const y = Math.min(height - drawH, Math.max(0, (posY / 100) * height));
        page.drawImage(embedded, { x, y, width: drawW, height: drawH });
      }

      const bytes = await doc.save({ useObjectStreams: true });
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
      setOutUrl(URL.createObjectURL(blob));
      setOutSize(blob.size);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to sign PDF.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!file || pageCount === 0) return;
    const t = window.setTimeout(() => {
      applySignature();
    }, 300);
    return () => window.clearTimeout(t);
  }, [file, pageCount, targetPage, sigMode, typedName, inkColor, includeDate, posX, posY, scalePct, drawSeq]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#003366] hover:bg-[#00264d] dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{file ? 'Change PDF' : 'Select PDF Document'}</span>
          <input type="file" accept="application/pdf" onChange={(e) => e.target.files?.[0] && loadPdf(e.target.files[0])} className="sr-only" />
        </label>
        <button
          type="button"
          onClick={async () => loadPdf(await createSamplePdfFile('Agreement Draft', 2))}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Load 2-Page Sample Agreement</span>
        </button>
        {file && <span className="text-xs font-mono text-slate-500">{file.name} · {pageCount} pages</span>}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 bg-slate-50/50 dark:bg-slate-900/40 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
              <button type="button" onClick={() => setSigMode('type')} className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${sigMode === 'type' ? 'bg-[#003366] text-white' : 'text-slate-500'}`}>
                Type Signature
              </button>
              <button type="button" onClick={() => setSigMode('draw')} className={`px-3 py-1.5 rounded-md font-medium cursor-pointer ${sigMode === 'draw' ? 'bg-[#003366] text-white' : 'text-slate-500'}`}>
                Draw Freehand
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500">Ink:</span>
              {['#0f172a', '#1d4ed8', '#b91c1c'].map((col) => (
                <button
                  key={col}
                  type="button"
                  aria-label={`Ink color ${col}`}
                  onClick={() => setInkColor(col)}
                  style={{ backgroundColor: col }}
                  className={`w-6 h-6 rounded-full border-2 cursor-pointer ${inkColor === col ? 'border-emerald-500 scale-110' : 'border-white'}`}
                />
              ))}
            </div>
          </div>

          {sigMode === 'type' ? (
            <div>
              <label htmlFor="sig-typed" className="block text-xs text-slate-500 mb-1">Full Name / Signature Text</label>
              <input
                id="sig-typed"
                type="text"
                placeholder="Type your full name"
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-lg italic font-serif placeholder:text-slate-400 placeholder:not-italic"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Sign inside the pad below:</span>
                <button type="button" onClick={clearDrawPad} className="inline-flex items-center gap-1 text-rose-600 cursor-pointer">
                  <Eraser className="w-3.5 h-3.5" />
                  <span>Clear Pad</span>
                </button>
              </div>
              <canvas
                ref={sigCanvasRef}
                width={480}
                height={130}
                onPointerDown={(e) => {
                  const c = sigCanvasRef.current!;
                  const r = c.getBoundingClientRect();
                  drawingRef.current = true;
                  lastPtRef.current = { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
                }}
                onPointerMove={(e) => {
                  if (!drawingRef.current || !lastPtRef.current || !sigCanvasRef.current) return;
                  const c = sigCanvasRef.current;
                  const r = c.getBoundingClientRect();
                  const nx = ((e.clientX - r.left) / r.width) * c.width;
                  const ny = ((e.clientY - r.top) / r.height) * c.height;
                  const ctx = c.getContext('2d')!;
                  ctx.strokeStyle = inkColor;
                  ctx.lineWidth = 3.2;
                  ctx.lineCap = 'round';
                  ctx.beginPath();
                  ctx.moveTo(lastPtRef.current.x, lastPtRef.current.y);
                  ctx.lineTo(nx, ny);
                  ctx.stroke();
                  lastPtRef.current = { x: nx, y: ny };
                }}
                onPointerUp={() => {
                  if (drawingRef.current) {
                    setDrawSeq((n) => n + 1);
                  }
                  drawingRef.current = false;
                  lastPtRef.current = null;
                }}
                className="w-full h-32 rounded-lg border border-dashed border-slate-400 bg-white touch-none cursor-crosshair"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-slate-500 mb-1">Apply to Page</label>
              <select
                value={targetPage}
                onChange={(e) => setTargetPage(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="all">All Pages</option>
                {Array.from({ length: Math.max(1, pageCount) }, (_, i) => (
                  <option key={i + 1} value={i + 1}>Page {i + 1}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Horizontal X: {posX}%</label>
              <input type="range" min="5" max="72" value={posX} onChange={(e) => setPosX(Number(e.target.value))} className="w-full mt-1" />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Bottom Offset Y: {posY}%</label>
              <input type="range" min="4" max="82" value={posY} onChange={(e) => setPosY(Number(e.target.value))} className="w-full mt-1" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={includeDate} onChange={(e) => setIncludeDate(e.target.checked)} />
              <span>Include ISO Date Stamp ({new Date().toISOString().slice(0, 10)})</span>
            </label>
            <div className="flex items-center gap-2">
              <span className="text-slate-500">Size: {scalePct}%</span>
              <input type="range" min="15" max="48" value={scalePct} onChange={(e) => setScalePct(Number(e.target.value))} className="w-28" />
            </div>
          </div>

          {file && (
            <button type="button" onClick={applySignature} disabled={busy} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#003366] hover:bg-[#00264d] dark:bg-emerald-600 text-white text-xs font-semibold cursor-pointer">
              <PenTool className="w-3.5 h-3.5" />
              <span>{busy ? 'Signing PDF...' : 'Update Signed PDF'}</span>
            </button>
          )}
        </div>

        {/* Live Placement Mockup */}
        <div className="lg:col-span-5 flex flex-col items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/70 p-4">
          <div className="text-[11px] font-medium text-slate-500 mb-2">Live Signature Placement Preview</div>
          <div className="relative w-48 h-64 rounded bg-white border border-slate-300 shadow-sm overflow-hidden p-4 select-none">
            <div className="space-y-1.5 opacity-25">
              <div className="h-2.5 w-32 bg-slate-500 rounded" />
              <div className="h-1.5 w-full bg-slate-400 rounded" />
              <div className="h-1.5 w-5/6 bg-slate-400 rounded" />
              <div className="h-1.5 w-full bg-slate-400 rounded" />
              <div className="h-1.5 w-2/3 bg-slate-400 rounded" />
            </div>
            <div
              style={{
                left: `${posX}%`,
                bottom: `${posY}%`,
                width: `${scalePct}%`,
                color: inkColor,
              }}
              className="absolute border border-dashed border-emerald-500/80 bg-emerald-50/40 rounded px-1 py-0.5 leading-tight"
            >
              <div className="font-serif italic text-[11px] truncate">
                {sigMode === 'type' ? typedName || 'Signature' : 'Handwritten Sig'}
              </div>
              {includeDate && <div className="font-mono text-[7px] text-slate-600">{new Date().toISOString().slice(0, 10)}</div>}
            </div>
          </div>
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {outUrl && (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-4">
          <span className="text-sm text-emerald-900 dark:text-emerald-200">
            Live Signed PDF ready (<span className="font-mono">{fmtSize(outSize)}</span>)
          </span>
          <a href={outUrl} download={`signed-${file?.name ?? 'document.pdf'}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#23832b] hover:bg-[#1c6a23] text-white text-xs font-semibold">
            <Download className="w-3.5 h-3.5" />
            <span>Download Signed PDF</span>
          </a>
        </div>
      )}
    </div>
  );
}


