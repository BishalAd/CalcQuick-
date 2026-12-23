import { useState } from 'react';
import { Calculator, Menu, X, Sun, Moon } from 'lucide-react';
import { Link, useRouter } from '../context/RouterContext';
import { useTheme } from '../context/ThemeContext';
import { TOOLS_REGISTRY } from '../data/toolsRegistry';

const PRIMARY_NAV = [
  { label: 'Calculators', href: '/calculators' },
  { label: 'Image & PDF', href: '/tools/image-tools' },
  { label: 'Dev & Text', href: '/tools/developer-tools' },
  { label: 'Converters', href: '/tools/converters' },
  { label: 'Guides', href: '/guides' },
];

const TOOL_BY_PATH = Object.fromEntries(TOOLS_REGISTRY.map((t) => [t.path, t]));

export function Header() {
  const { path } = useRouter();
  const { resolvedTheme, cycleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDark = resolvedTheme === 'dark';
  const ThemeIcon = isDark ? Sun : Moon;
  const themeActionLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  const activeTool = TOOL_BY_PATH[path];

  const isNavActive = (href: string) => {
    if (href === '/calculators') {
      return path === '/calculators' || path.startsWith('/calculators/');
    }
    if (href === '/tools/image-tools') {
      return (
        path === '/tools' ||
        path.startsWith('/tools/image-') ||
        path.startsWith('/tools/pdf-') ||
        path.startsWith('/tools/audio-') ||
        path.startsWith('/tools/video-') ||
        (activeTool != null &&
          ['image-tools', 'pdf-tools', 'audio-tools', 'video-tools'].includes(activeTool.categoryId))
      );
    }
    if (href === '/tools/developer-tools') {
      return (
        path.startsWith('/tools/developer-') ||
        path.startsWith('/tools/text-') ||
        (activeTool != null &&
          ['developer-tools', 'text-tools'].includes(activeTool.categoryId))
      );
    }
    if (href === '/tools/converters') {
      return (
        path.startsWith('/tools/converters') ||
        path.startsWith('/tools/generators') ||
        path.startsWith('/tools/productivity-') ||
        (activeTool != null &&
          ['converters', 'generators', 'productivity-tools'].includes(activeTool.categoryId))
      );
    }
    if (href === '/guides') {
      return path === '/guides' || path === '/blog' || path.startsWith('/blog/');
    }
    return path === href || path.startsWith(href + '/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#002244] dark:border-slate-800 bg-[#003366] dark:bg-[#0B1324] text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-15 flex items-center justify-between gap-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-400"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-white/10 border border-white/15 text-emerald-300 shrink-0">
            <Calculator className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>CalcQuick</span>
        </Link>

        {/* Zone 2: Clean Single-Line Nav Links (5 links) */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          {PRIMARY_NAV.map((item) => {
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 py-1 ${
                  active
                    ? 'border-emerald-400 text-white'
                    : 'border-transparent text-slate-200 hover:text-white hover:border-slate-400/60'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Icon-Only Theme Switcher + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="theme-toggle"
            onClick={cycleTheme}
            aria-label={themeActionLabel}
            title={themeActionLabel}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/20 bg-white/10 hover:bg-white/15 text-white shrink-0 transition-colors cursor-pointer"
          >
            <ThemeIcon className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/15 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-[#002244] dark:border-slate-800 bg-[#002855] dark:bg-[#090D16] px-4 py-4 space-y-1 text-white"
        >
          {PRIMARY_NAV.map((item) => {
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active
                    ? 'bg-white/15 text-white'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 mt-2 border-t border-white/15 grid grid-cols-2 gap-1">
            <Link
              href="/tools"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-white/10"
            >
              All Tools
            </Link>
            <Link
              href="/tools/pdf-tools"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-white/10"
            >
              PDF Tools
            </Link>
            <Link
              href="/tools/audio-tools"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-white/10"
            >
              Audio &amp; Video
            </Link>
            <Link
              href="/sitemap"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-white/10"
            >
              Full Directory
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
