import { TOOLS_REGISTRY } from '../data/toolsRegistry';
import { CATEGORIES } from '../data/categories';

export const STATIC_ALIASES: Record<string, string> = {
  '/scientific': '/calculators/scientific-calculator',
  '/bmi': '/calculators/bmi-calculator',
  '/bim': '/calculators/bmi-calculator',
  '/bim-calculator': '/calculators/bmi-calculator',
  '/bmr': '/calculators/bmr-calculator',
  '/mortgage': '/calculators/mortgage-calculator',
  '/auto-loan': '/calculators/auto-loan-calculator',
  '/retirement': '/calculators/retirement-calculator',
  '/salary': '/calculators/salary-calculator',
  '/body-fat': '/calculators/body-fat-calculator',
  '/ideal-weight': '/calculators/ideal-weight-calculator',
  '/fraction': '/calculators/fraction-calculator',
  '/date': '/calculators/date-calculator',
  '/compress-image': '/tools/image-compressor',
  '/reduce-image-size': '/tools/image-size-reducer',
  '/merge-pdf': '/tools/pdf-merger',
  '/images-to-pdf': '/tools/images-to-pdf',
  '/wav-to-mp3': '/tools/audio-converter',
  '/compress-audio': '/tools/audio-size-reducer',
  '/video-to-mp3': '/tools/video-to-mp3',
  '/gpa': '/calculators/gpa-calculator',
  '/discount': '/calculators/discount-calculator',
  '/sales-tax': '/calculators/sales-tax-calculator',
  '/standard-deviation': '/calculators/standard-deviation-calculator',
  '/json': '/tools/json-formatter',
  '/qr': '/tools/qr-code-generator',
  '/privacy': '/privacy-policy',
  '/terms': '/terms-of-use',
  '/about-us': '/about',
  '/financial-calculator': '/calculators/financial-calculators',
  '/fitness-and-health-calculator': '/calculators/health-calculators',
  '/health-calculator': '/calculators/health-calculators',
  '/math-calculator': '/calculators/math-calculators',
  '/other-calculator': '/tools',
};

export const ROOT_SLUG_TO_CANONICAL: Record<string, string> = {
  ...STATIC_ALIASES,
  ...Object.fromEntries(TOOLS_REGISTRY.map((t) => [`/${t.slug}`, t.path])),
  ...Object.fromEntries(TOOLS_REGISTRY.map((t) => [`/${t.id}`, t.path])),
  ...Object.fromEntries(CATEGORIES.map((c) => [`/${c.id}`, c.path])),
};

export function normalizeUrlPath(raw: string): string {
  if (!raw || raw === '/') return '/';
  const cleaned = raw
    .split('?')[0]
    .split('#')[0]
    .replace(/\.(html|htm)$/i, '')
    .replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export function resolveCanonicalPath(raw: string): string {
  const norm = normalizeUrlPath(raw);
  return ROOT_SLUG_TO_CANONICAL[norm] ?? norm;
}
