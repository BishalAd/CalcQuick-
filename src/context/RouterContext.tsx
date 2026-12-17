import React, { createContext, useContext, useEffect, useState } from 'react';
import { normalizeUrlPath, resolveCanonicalPath } from '../lib/routeAliases';

function normalizePath(raw: string): string {
  return normalizeUrlPath(raw);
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
