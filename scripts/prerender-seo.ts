import fs from 'node:fs';
import path from 'node:path';
import {
  SITE_ORIGIN,
  buildNotFoundPayload,
  buildRouteHtml,
  getAllRoutePayloads,
} from '../src/lib/routeSeoHtml';
import { TOOLS_REGISTRY } from '../src/data/toolsRegistry';
import { ARTICLES, ARTICLE_BY_SLUG } from '../src/data/articles';
import { LAST_VERIFIED_ISO } from '../src/data/toolReferenceContent';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

function writeRouteFile(routePath: string, html: string) {
  if (routePath === '/') {
    fs.writeFileSync(TEMPLATE_PATH, html, 'utf-8');
    return;
  }
  const cleanRel = routePath.replace(/^\/+/, '').replace(/\/+$/, '');
  const htmlPath = path.join(DIST_DIR, `${cleanRel}.html`);
  fs.mkdirSync(path.dirname(htmlPath), { recursive: true });
  fs.writeFileSync(htmlPath, html, 'utf-8');
}

const HIGH_PRIORITY_ROUTES = new Set([
  '/calculators/scientific-calculator',
  '/calculators/bmi-calculator',
  '/calculators/mortgage-calculator',
  '/calculators/percentage-calculator',
  '/calculators/calorie-calculator',
  '/calculators/age-calculator',
  '/calculators/loan-emi-calculator',
  '/calculators/compound-interest-calculator',
  '/tools/background-remover',
  '/tools/pdf-signer',
  '/tools/image-compressor',
  '/tools/pdf-merger',
]);

function getSitemapPriority(routePath: string): string {
  if (routePath === '/') return '1.0';
  if (routePath === '/calculators' || routePath === '/tools') return '0.9';
  if (HIGH_PRIORITY_ROUTES.has(routePath)) return '0.9';
  if (routePath === '/blog' || routePath === '/guides') return '0.85';
  if (routePath.startsWith('/blog/')) return '0.8';
  if (routePath.startsWith('/calculators/') || routePath.startsWith('/tools/')) return '0.8';
  if (routePath === '/sitemap' || routePath === '/about' || routePath === '/methodology' || routePath === '/contact') {
    return '0.6';
  }
  return '0.5';
}

function getLastMod(routePath: string): string {
  if (routePath.startsWith('/blog/')) {
    const slug = routePath.slice('/blog/'.length);
    const article = ARTICLE_BY_SLUG[slug];
    if (article?.updatedDate) return article.updatedDate;
  }
  return LAST_VERIFIED_ISO;
}

function buildSitemapXml(routePaths: string[]): string {
  const uniquePaths = Array.from(new Set(routePaths));
  const lines = uniquePaths.map((rp) => {
    const loc = rp === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${rp}`;
    return `  <url><loc>${loc}</loc><lastmod>${getLastMod(rp)}</lastmod><priority>${getSitemapPriority(rp)}</priority></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lines.join('\n')}\n</urlset>\n`;
}

function buildLlmsTxt(): string {
  const calcLines = TOOLS_REGISTRY.filter((t) => t.section === 'calculators').map(
    (t) => `- [${t.name}](${SITE_ORIGIN}${t.path}): ${t.shortDesc}`
  );
  const toolLines = TOOLS_REGISTRY.filter((t) => t.section === 'tools').map(
    (t) => `- [${t.name}](${SITE_ORIGIN}${t.path}): ${t.shortDesc}`
  );
  const guideLines = ARTICLES.map(
    (a) => `- [${a.title}](${SITE_ORIGIN}${a.path}): ${a.summary}`
  );

  return [
    '# CalcQuick',
    '',
    '> Free, privacy-first online calculators and browser-local utilities for math, finance, health, images, PDFs, audio, video, and developer workflows. Zero sign-up required; inputs and files stay in the user browser.',
    '',
    `- Website: ${SITE_ORIGIN}`,
    `- Author: Bishal Adhikari (${SITE_ORIGIN}/about)`,
    `- Methodology: ${SITE_ORIGIN}/methodology`,
    `- Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    `- Last Verified: ${LAST_VERIFIED_ISO}`,
    '',
    `## Calculators (${calcLines.length})`,
    ...calcLines,
    '',
    `## Browser Tools & Utilities (${toolLines.length})`,
    ...toolLines,
    '',
    `## Guides & Formula Documentation (${guideLines.length})`,
    ...guideLines,
    '',
  ].join('\n');
}

function run() {
  if (!fs.existsSync(TEMPLATE_PATH)) {
    throw new Error(`Missing built index.html at ${TEMPLATE_PATH}. Run vite build first.`);
  }
  const template = fs.readFileSync(TEMPLATE_PATH, 'utf-8');
  const routes = getAllRoutePayloads();

  for (const payload of routes) {
    const rendered = buildRouteHtml(template, payload);
    writeRouteFile(payload.routePath, rendered);
  }

  // Write static 404.html for CDN/static edge hosting
  const notFoundHtml = buildRouteHtml(template, buildNotFoundPayload('/404'));
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf-8');

  // Keep sitemap.xml and llms.txt automatically synchronized in both dist/ and public/
  const sitemapXml = buildSitemapXml(routes.map((r) => r.routePath));
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');

  const llmsTxt = buildLlmsTxt();
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf-8');

  if (fs.existsSync(PUBLIC_DIR)) {
    fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
    fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt, 'utf-8');
  }

  console.log(
    `Pre-rendered static SEO HTML for ${routes.length} routes + 404.html + synced sitemap.xml & llms.txt into dist/`
  );
}

run();
