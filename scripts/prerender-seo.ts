import fs from 'node:fs';
import path from 'node:path';
import {
  buildNotFoundPayload,
  buildRouteHtml,
  getAllRoutePayloads,
} from '../src/lib/routeSeoHtml';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

function writeRouteFile(routePath: string, html: string) {
  if (routePath === '/') {
    fs.writeFileSync(TEMPLATE_PATH, html, 'utf-8');
    return;
  }
  const cleanRel = routePath.replace(/^\/+/, '').replace(/\/+$/, '');
  const dirPath = path.join(DIST_DIR, cleanRel);
  fs.mkdirSync(dirPath, { recursive: true });
  fs.writeFileSync(path.join(dirPath, 'index.html'), html, 'utf-8');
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

  console.log(`Pre-rendered static SEO HTML for ${routes.length} routes + 404.html into dist/`);
}

run();
