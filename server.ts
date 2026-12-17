import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer, type ViteDevServer } from 'vite';
import { ROOT_SLUG_TO_CANONICAL, normalizeUrlPath } from './src/lib/routeAliases';
import {
  buildNotFoundPayload,
  buildRouteHtml,
  resolveRoutePayload,
} from './src/lib/routeSeoHtml';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const DIST_DIR = path.resolve(ROOT_DIR, 'dist');
const INDEX_HTML_PATH = path.resolve(ROOT_DIR, 'index.html');

const STATIC_EXT_RE =
  /\.(?:js|mjs|cjs|ts|tsx|jsx|css|map|svg|jpg|jpeg|png|webp|gif|ico|woff|woff2|ttf|eot|json|xml|txt|webmanifest|mp3|wav|pdf)$/i;

function isInternalOrAssetPath(reqPath: string): boolean {
  if (
    reqPath.startsWith('/@') ||
    reqPath.startsWith('/src/') ||
    reqPath.startsWith('/node_modules/') ||
    reqPath.startsWith('/__vite')
  ) {
    return true;
  }
  return STATIC_EXT_RE.test(reqPath);
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  let vite: ViteDevServer | null = null;

  if (!IS_PROD) {
    vite = await createViteServer({
      root: ROOT_DIR,
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'custom',
    });
  } else if (fs.existsSync(DIST_DIR)) {
    app.use(
      express.static(DIST_DIR, {
        index: false,
        redirect: false,
        maxAge: '1d',
      })
    );
  }

  // Handle permanent redirects and per-route SSR/prerendered HTML + real HTTP 404s
  app.use(async (req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return next();
    }

    const reqPath = req.path;
    const rawQueryIndex = req.originalUrl.indexOf('?');
    const querySuffix = rawQueryIndex >= 0 ? req.originalUrl.slice(rawQueryIndex) : '';

    // 1. Handle legacy .html / .htm extensions cleanly via 301 redirect if canonical route exists
    if (/\.html?$/i.test(reqPath)) {
      const stripped = normalizeUrlPath(reqPath);
      const canonical = ROOT_SLUG_TO_CANONICAL[stripped] ?? stripped;
      if (resolveRoutePayload(canonical)) {
        return res.redirect(301, `${canonical}${querySuffix}`);
      }
    }

    // 2. Let Vite dev middleware / static assets serve files & modules directly
    if (isInternalOrAssetPath(reqPath)) {
      if (vite) {
        return vite.middlewares(req, res, next);
      }
      return next();
    }

    // 3. Enforce no trailing slash on all non-root paths via 301 permanent redirect
    if (reqPath.length > 1 && reqPath.endsWith('/')) {
      const withoutSlash = reqPath.replace(/\/+$/, '') || '/';
      const canonical = ROOT_SLUG_TO_CANONICAL[withoutSlash] ?? withoutSlash;
      return res.redirect(301, `${canonical}${querySuffix}`);
    }

    // 4. Permanent 301 redirects from short/legacy aliases (e.g. /percentage-calculator, /bmi-calculator)
    const aliasTarget = ROOT_SLUG_TO_CANONICAL[reqPath];
    if (aliasTarget && aliasTarget !== reqPath) {
      return res.redirect(301, `${aliasTarget}${querySuffix}`);
    }

    // 5. Match canonical route or return real HTTP 404
    const matched = resolveRoutePayload(reqPath);
    const statusCode = matched ? 200 : 404;
    const payload = matched ?? buildNotFoundPayload(reqPath);

    try {
      if (!IS_PROD && vite) {
        const rawTemplate = fs.readFileSync(INDEX_HTML_PATH, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const html = buildRouteHtml(transformed, payload);
        return res.status(statusCode).set('Content-Type', 'text/html; charset=utf-8').send(html);
      }

      if (matched) {
        const filePath =
          reqPath === '/'
            ? path.join(DIST_DIR, 'index.html')
            : path.join(DIST_DIR, reqPath.replace(/^\/+/, ''), 'index.html');
        if (fs.existsSync(filePath)) {
          return res.status(200).sendFile(filePath);
        }
      } else {
        const notFoundPath = path.join(DIST_DIR, '404.html');
        if (fs.existsSync(notFoundPath)) {
          return res.status(404).sendFile(notFoundPath);
        }
      }

      // Fallback render from built dist/index.html if individual file wasn't matched
      const baseHtmlPath = path.join(DIST_DIR, 'index.html');
      if (fs.existsSync(baseHtmlPath)) {
        const baseTemplate = fs.readFileSync(baseHtmlPath, 'utf-8');
        const html = buildRouteHtml(baseTemplate, payload);
        return res.status(statusCode).set('Content-Type', 'text/html; charset=utf-8').send(html);
      }

      return res.status(404).send('Not Found');
    } catch (err) {
      if (vite && err instanceof Error) {
        vite.ssrFixStacktrace(err);
      }
      return next(err);
    }
  });

  // Fallback 404 for any unmatched static asset or API path
  app.use((req, res) => {
    const payload = buildNotFoundPayload(req.path);
    const notFoundPath = path.join(DIST_DIR, '404.html');
    if (IS_PROD && fs.existsSync(notFoundPath)) {
      return res.status(404).sendFile(notFoundPath);
    }
    return res
      .status(404)
      .set('Content-Type', 'text/html; charset=utf-8')
      .send(`<!doctype html><html lang="en"><head><title>${payload.title}</title><meta name="robots" content="noindex, follow" /></head><body>${payload.fallbackHtml}</body></html>`);
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CalcQuick server running on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

startServer();
