import { TOOL_BY_PATH } from '../data/toolsRegistry';
import { CATEGORIES } from '../data/categories';
import { ARTICLES } from '../data/articles';

const SITE_ORIGIN = 'https://calcquick.online';

export interface PageSeoMeta {
  title: string;
  description: string;
  canonicalPath: string;
  keywords?: string[];
  ogImage?: string;
  noindex?: boolean;
  ogType?: 'website' | 'article';
  breadcrumbs?: Array<{ name: string; path: string }>;
  jsonLdExtra?: Record<string, unknown>[];
}

function setMetaTag(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyPageMeta(meta: PageSeoMeta) {
  const normalizedPath = meta.canonicalPath === '/' ? '/' : meta.canonicalPath.replace(/\/+$/, '');
  const canonicalUrl = `${SITE_ORIGIN}${normalizedPath}`;
  const ogImageUrl = meta.ogImage
    ? meta.ogImage.startsWith('http')
      ? meta.ogImage
      : `${SITE_ORIGIN}${meta.ogImage}`
    : `${SITE_ORIGIN}/og-card.jpg`;

  document.title = meta.title;
  setMetaTag('meta[name="description"]', 'name', 'description', meta.description);
  if (meta.keywords && meta.keywords.length > 0) {
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', meta.keywords.join(', '));
  }
  setMetaTag(
    'meta[name="robots"]',
    'name',
    'robots',
    meta.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  );

  setMetaTag('meta[property="og:type"]', 'property', 'og:type', meta.ogType ?? 'website');
  setMetaTag('meta[property="og:locale"]', 'property', 'og:locale', 'en_US');
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', meta.title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', meta.description);
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
  setMetaTag('meta[property="og:image:alt"]', 'property', 'og:image:alt', meta.title);

  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);
  setMetaTag('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', meta.title);

  let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  for (const lang of ['en', 'x-default'] as const) {
    let alt = document.head.querySelector(`link[rel="alternate"][hreflang="${lang}"]`) as HTMLLinkElement | null;
    if (!alt) {
      alt = document.createElement('link');
      alt.setAttribute('rel', 'alternate');
      alt.setAttribute('hreflang', lang);
      document.head.appendChild(alt);
    }
    alt.setAttribute('href', canonicalUrl);
  }

  // Dynamic Route JSON-LD
  const existingRouteLd = document.head.querySelector('script[data-calcquick-ld="route"]');
  if (existingRouteLd) existingRouteLd.remove();

  const graph: Record<string, unknown>[] = [];
  if (meta.breadcrumbs && meta.breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: meta.breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: `${SITE_ORIGIN}${b.path}`,
      })),
    });
  }
  if (meta.jsonLdExtra) {
    graph.push(...meta.jsonLdExtra);
  }

  if (graph.length > 0) {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-calcquick-ld', 'route');
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
    document.head.appendChild(script);
  }
}

export function getAllIndexableUrls(): string[] {
  const staticPages = [
    '/',
    '/calculators',
    '/tools',
    '/blog',
    '/guides',
    '/about',
    '/methodology',
    '/contact',
    '/privacy-policy',
    '/terms-of-use',
    '/disclaimer',
    '/editorial-policy',
    '/how-we-build-our-tools',
    '/corrections-policy',
    '/sitemap',
  ];
  const categoryUrls = CATEGORIES.map((c) => c.path);
  const toolUrls = Object.keys(TOOL_BY_PATH);
  const articleUrls = ARTICLES.map((a) => a.path);

  return [...new Set([...staticPages, ...categoryUrls, ...toolUrls, ...articleUrls])];
}
