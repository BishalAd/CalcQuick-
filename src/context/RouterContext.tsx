import React, { createContext, useContext, useEffect, useState } from 'react';
import { TOOLS_REGISTRY } from '../data/toolsRegistry';
import { CATEGORIES } from '../data/categories';

// Flat root & legacy URL redirects (including Calculator.net-style .html & root slugs)
const STATIC_ALIASES: Record<string, string> = {
  '/scientific': '/calculators/scientific-calculator',
  '/bmi': '/calculators/bmi-calculator',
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
  '/sitemap': '/sitemap',
};

const ROOT_SLUG_TO_CANONICAL: Record<string, string> = {
  ...STATIC_ALIASES,
  ...Object.fromEntries(TOOLS_REGISTRY.map((t) => [`/${t.slug}`, t.path])),
  ...Object.fromEntries(TOOLS_REGISTRY.map((t) => [`/${t.id}`, t.path])),
  ...Object.fromEntries(CATEGORIES.map((c) => [`/${c.id}`, c.path])),
};

function normalizePath(raw: string): string {
  if (!raw || raw === '/') return '/';
  const cleaned = raw
    .split('?')[0]
    .split('#')[0]
    .replace(/\.(html|htm)$/i, '')
    .replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

function resolveCanonicalPath(raw: string): string {
  const norm = normalizePath(raw);
  return ROOT_SLUG_TO_CANONICAL[norm] ?? norm;
}

interface RouterContextValue {
  path: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [path, setPath] = useState<string>(() => {
    const rawPath = window.location.pathname;
    const resolved = resolveCanonicalPath(rawPath);
    if (resolved !== rawPath && resolved !== normalizePath(rawPath)) {
      window.history.replaceState({}, '', resolved + window.location.search);
    } else if (/\.html?$/i.test(rawPath)) {
      window.history.replaceState({}, '', resolved + window.location.search);
    }
    return resolved;
  });

  useEffect(() => {
    const handlePop = () => {
      setPath(resolveCanonicalPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const navigate = (to: string) => {
    const target = resolveCanonicalPath(to);
    const searchPart = to.includes('?') ? '?' + to.split('?')[1].split('#')[0] : '';
    if (target !== path || searchPart) {
      window.history.pushState({}, '', target + searchPart);
      setPath(target);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used within RouterProvider');
  return ctx;
}

export function Link({
  href,
  className = '',
  children,
  onClick,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { navigate } = useRouter();
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      href.startsWith('http') ||
      href.startsWith('mailto:')
    ) {
      return;
    }
    e.preventDefault();
    navigate(href);
  };
  return (
    <a href={href} onClick={handleClick} className={className} {...rest}>
      {children}
    </a>
  );
}
