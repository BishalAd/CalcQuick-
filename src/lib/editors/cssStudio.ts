export interface GradientStop {
  color: string;
  pos: number; // 0..100
}

export interface GradientConfig {
  type: 'linear' | 'radial';
  angle: number;
  stops: GradientStop[];
}

export function buildGradientCss(cfg: GradientConfig): string {
  const ordered = [...cfg.stops].sort((a, b) => a.pos - b.pos);
  const stopStr = ordered.map((s) => `${s.color} ${s.pos}%`).join(', ');
  if (cfg.type === 'radial') {
    return `radial-gradient(circle at center, ${stopStr})`;
  }
  return `linear-gradient(${cfg.angle}deg, ${stopStr})`;
}

export interface BoxShadowConfig {
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number; // 0..1
  inset?: boolean;
}

function hexToRgbaString(hex: string, opacity: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return `rgba(15, 23, 42, ${opacity.toFixed(2)})`;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${Math.min(1, Math.max(0, opacity)).toFixed(2)})`;
}

export function buildBoxShadowCss(cfg: BoxShadowConfig): string {
  const prefix = cfg.inset ? 'inset ' : '';
  const rgba = hexToRgbaString(cfg.color, cfg.opacity);
  return `${prefix}${cfg.offsetX}px ${cfg.offsetY}px ${cfg.blur}px ${cfg.spread}px ${rgba}`;
}

export interface GlassConfig {
  tintColor: string;
  alpha: number; // 0..1
  blurPx: number;
  saturationPct: number;
  borderAlpha: number;
  radiusPx: number;
}

export function buildGlassmorphismCss(cfg: GlassConfig): string {
  const bg = hexToRgbaString(cfg.tintColor, cfg.alpha);
  const border = hexToRgbaString('#ffffff', cfg.borderAlpha);
  return [
    `background: ${bg};`,
    `backdrop-filter: blur(${cfg.blurPx}px) saturate(${cfg.saturationPct}%);`,
    `-webkit-backdrop-filter: blur(${cfg.blurPx}px) saturate(${cfg.saturationPct}%);`,
    `border: 1px solid ${border};`,
    `border-radius: ${cfg.radiusPx}px;`,
  ].join('\n');
}
