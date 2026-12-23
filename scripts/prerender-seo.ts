import fs from 'node:fs';
import path from 'node:path';
import {
  SITE_ORIGIN,
  buildNotFoundPayload,
  buildRouteHtml,
  getAllRoutePayloads,
} from '../src/lib/routeSeoHtml';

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

function getSitemapPriority(routePath: string): string {
  if (routePath === '/') return '1.0';
  if (routePath === '/calculators' || routePath === '/tools') return '0.9';
  if (
    routePath === '/calculators/scientific-calculator' ||
    routePath === '/tools/background-remover' ||
    routePath === '/tools/pdf-signer'
  ) {
    return '0.9';
  }
  if (routePath === '/blog' || routePath === '/guides') return '0.85';
  if (routePath.startsWith('/blog/')) return '0.8';
  if (routePath.startsWith('/calculators/') || routePath.startsWith('/tools/')) return '0.8';
  if (routePath === '/sitemap' || routePath === '/about' || routePath === '/methodology' || routePath === '/contact') {
    return '0.6';
  }
  return '0.5';
}

function buildSitemapXml(routePaths: string[]): string {
  const uniquePaths = Array.from(new Set(routePaths));
  const lines = uniquePaths.map((rp) => {
    const loc = rp === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${rp}`;
    return `  <url><loc>${loc}</loc><priority>${getSitemapPriority(rp)}</priority></url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lines.join('\n')}\n</urlset>\n`;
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

  // Keep sitemap.xml automatically synchronized in both dist/ and public/
  const sitemapXml = buildSitemapXml(routes.map((r) => r.routePath));
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  if (fs.existsSync(PUBLIC_DIR)) {
    fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf-8');
  }

  console.log(
    `Pre-rendered static SEO HTML for ${routes.length} routes + 404.html + synced sitemap.xml into dist/`
  );
}

run();
