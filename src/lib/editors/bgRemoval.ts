export type RgbColor = [number, number, number];

export interface BgRemovalOptions {
  mode: 'edge-flood' | 'global-color';
  tolerance: number; // 0..150 (RGB perceptual distance threshold)
  feather: number; // 0..12
  targetColor?: RgbColor;
  despill?: boolean;
}

/**
 * Redmean perceptual RGB color distance (0 .. ~765).
 * More accurate to human vision than plain unweighted Euclidean RGB.
 */
export function colorDistanceRgb(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const rMean = (r1 + r2) * 0.5;
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  const weightR = 2 + rMean / 256;
  const weightG = 4;
  const weightB = 2 + (255 - rMean) / 256;
  return Math.sqrt(weightR * dr * dr + weightG * dg * dg + weightB * db * db);
}

/**
 * Samples dominant background color candidates along the outer perimeter of an image.
 */
export function computePerimeterPalette(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  maxColors = 6
): RgbColor[] {
  if (width <= 0 || height <= 0) return [];
  const buckets = new Map<string, { rSum: number; gSum: number; bSum: number; count: number }>();

  const record = (x: number, y: number) => {
    const idx = (y * width + x) * 4;
    if (data[idx + 3] < 20) return;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    // Quantize into 16-step bins so near-identical shading merges cleanly
    const qr = r >> 4;
    const qg = g >> 4;
    const qb = b >> 4;
    const key = `${qr}-${qg}-${qb}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
      existing.count += 1;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
    }
  };

  const stepX = Math.max(1, Math.floor(width / 64));
  const stepY = Math.max(1, Math.floor(height / 64));

  for (let x = 0; x < width; x += stepX) {
    record(x, 0);
    if (height > 1) record(x, height - 1);
  }
  for (let y = 0; y < height; y += stepY) {
    record(0, y);
    if (width > 1) record(width - 1, y);
  }

  return Array.from(buckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, maxColors)
    .map((b) => [
      Math.round(b.rSum / b.count),
      Math.round(b.gSum / b.count),
      Math.round(b.bSum / b.count),
    ]);
}

function minPaletteDistance(
  r: number,
  g: number,
  b: number,
  palette: RgbColor[]
): number {
  let best = Infinity;
  for (let i = 0; i < palette.length; i++) {
    const p = palette[i];
    const d = colorDistanceRgb(r, g, b, p[0], p[1], p[2]);
    if (d < best) best = d;
  }
  return best;
}

/**
 * Generates an alpha matte (0 = background removed, 255 = foreground kept)
 * from raw RGBA ImageData pixels.
 */
export function buildBackgroundMask(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  options: BgRemovalOptions
): Uint8ClampedArray {
  const total = width * height;
  const alpha = new Uint8ClampedArray(total);
  alpha.fill(255);
  if (total === 0) return alpha;

  const threshold = Math.max(4, options.tolerance * 2.6);
  const softBand = Math.max(6, options.feather * 8);

  if (options.mode === 'global-color') {
    const target: RgbColor = options.targetColor ?? [
      data[0],
      data[1],
      data[2],
    ];
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      if (data[p + 3] === 0) {
        alpha[i] = 0;
        continue;
      }
      const dist = colorDistanceRgb(data[p], data[p + 1], data[p + 2], target[0], target[1], target[2]);
      if (dist <= threshold) {
        alpha[i] = 0;
      } else if (options.feather > 0 && dist < threshold + softBand) {
        const t = (dist - threshold) / softBand;
        alpha[i] = Math.round(t * 255);
      }
    }
    return alpha;
  }

  // Edge floodfill mode
  const palette = options.targetColor
    ? [options.targetColor, ...computePerimeterPalette(data, width, height, 4)]
    : computePerimeterPalette(data, width, height, 6);

  if (palette.length === 0) return alpha;

  const visited = new Uint8Array(total);
  const isBg = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryEnqueue = (x: number, y: number) => {
    const idx = y * width + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    const p = idx * 4;
    if (data[p + 3] < 20) {
      isBg[idx] = 1;
      queue[tail++] = idx;
      return;
    }
    const dist = minPaletteDistance(data[p], data[p + 1], data[p + 2], palette);
    if (dist <= threshold) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    tryEnqueue(x, 0);
    if (height > 1) tryEnqueue(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    tryEnqueue(0, y);
    if (width > 1) tryEnqueue(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) tryEnqueue(x - 1, y);
    if (x + 1 < width) tryEnqueue(x + 1, y);
    if (y > 0) tryEnqueue(x, y - 1);
    if (y + 1 < height) tryEnqueue(x, y + 1);
  }

  for (let i = 0; i < total; i++) {
    if (isBg[i]) {
      alpha[i] = 0;
    } else if (data[i * 4 + 3] === 0) {
      alpha[i] = 0;
    }
  }

  // Soft edge feathering pass along background boundary
  if (options.feather > 0) {
    const radius = Math.min(4, Math.max(1, Math.round(options.feather / 2)));
    const nextAlpha = new Uint8ClampedArray(alpha);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (alpha[idx] === 0) continue;

        let bgNeighbors = 0;
        let totalNeighbors = 0;
        for (let dy = -radius; dy <= radius; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= height) continue;
          for (let dx = -radius; dx <= radius; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= width) continue;
            totalNeighbors++;
            if (alpha[ny * width + nx] === 0) bgNeighbors++;
          }
        }
        if (bgNeighbors > 0 && totalNeighbors > 0) {
          const edgeRatio = 1 - bgNeighbors / totalNeighbors;
          const p = idx * 4;
          const dist = minPaletteDistance(data[p], data[p + 1], data[p + 2], palette);
          const colorRamp = Math.min(1, Math.max(0.15, (dist - threshold * 0.8) / softBand));
          nextAlpha[idx] = Math.min(255, Math.max(12, Math.round(255 * Math.min(1, edgeRatio * 1.45 * colorRamp + 0.15))));
        }
      }
    }
    return nextAlpha;
  }

  return alpha;
}

/**
 * Merges base automatic mask with user brush overrides (`0 = auto`, `1 = keep`, `2 = erase`)
 * and returns foreground pixel count & matte array.
 */
export function combineMaskWithOverrides(
  autoMask: Uint8ClampedArray,
  overrides: Uint8Array | null,
  originalData: Uint8ClampedArray
): { finalAlpha: Uint8ClampedArray; foregroundPixels: number } {
  const len = autoMask.length;
  const finalAlpha = new Uint8ClampedArray(len);
  let fg = 0;

  for (let i = 0; i < len; i++) {
    const ov = overrides ? overrides[i] : 0;
    let a = autoMask[i];
    if (ov === 1) a = originalData[i * 4 + 3] || 255;
    else if (ov === 2) a = 0;
    else a = Math.round((a * originalData[i * 4 + 3]) / 255);

    finalAlpha[i] = a;
    if (a > 24) fg++;
  }

  return { finalAlpha, foregroundPixels: fg };
}
