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
        ws: false,
      },
      appType: 'custom',
    });

    // Vite 8's /@vite/client still attempts a WebSocket connection to port 24678
    // even when hmr: false and ws: false. Neutralize only transport.connect()
    // while keeping style helpers (updateStyle/removeStyle) intact.
    app.get('/@vite/client', async (req, res, next) => {
      try {
        const result = await vite!.transformRequest('/@vite/client');
        if (!result?.code) return next();
        const patched = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* WebSocket HMR disabled in this environment */'
        );
        return res
          .status(200)
          .set('Content-Type', 'application/javascript; charset=utf-8')
          .set('Cache-Control', 'no-cache')
          .send(patched);
      } catch (err) {
        return next(err);
      }
    });
  }

  // 1. Handle legacy .html / .htm extensions cleanly via 301 redirect before express.static
  // so flat pre-rendered files (e.g. dist/calculators.html) never serve as duplicate URLs.
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return next();
    }
    const reqPath = req.path;
    if (/\.html?$/i.test(reqPath)) {
      const stripped = normalizeUrlPath(reqPath);
      const canonical = ROOT_SLUG_TO_CANONICAL[stripped] ?? stripped;
      if (resolveRoutePayload(canonical)) {
        const rawQueryIndex = req.originalUrl.indexOf('?');
        const querySuffix = rawQueryIndex >= 0 ? req.originalUrl.slice(rawQueryIndex) : '';
        return res.redirect(301, `${canonical}${querySuffix}`);
      }
    }
    return next();
  });

  if (IS_PROD && fs.existsSync(DIST_DIR)) {
    app.use(
      express.static(DIST_DIR, {
        index: false,
        redirect: false,
        dotfiles: 'allow',
        maxAge: '1d',
        setHeaders: (res, filePath) => {
          if (filePath.includes(`${path.sep}.well-known${path.sep}`) && filePath.endsWith('.json')) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Access-Control-Allow-Origin', '*');
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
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

    // 2. Let Vite dev middleware / static assets serve files & modules directly
    if (isInternalOrAssetPath(reqPath)) {
      if (vite) {
        return vite.middlewares(req, res, next);
      }
      return next();
    }

    // 3. Enforce no trailing slash on all non-root paths via 301 permanent redirect
    // Collapse multiple leading slashes so browsers never interpret Location as protocol-relative (e.g. //calculators)
    if (reqPath.length > 1 && reqPath.endsWith('/')) {
      const safePath = `/${reqPath.replace(/^\/+/, '').replace(/\/+$/, '')}`;
      const normalized = safePath === '/' ? '/' : safePath;
      const canonical = ROOT_SLUG_TO_CANONICAL[normalized] ?? normalized;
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
        const cleanRel = reqPath.replace(/^\/+/, '').replace(/\/+$/, '');
        const flatFilePath =
          reqPath === '/'
            ? path.join(DIST_DIR, 'index.html')
            : path.join(DIST_DIR, `${cleanRel}.html`);
        const dirIndexPath = path.join(DIST_DIR, cleanRel, 'index.html');
        if (fs.existsSync(flatFilePath)) {
          return res.status(200).sendFile(flatFilePath);
        }
        if (fs.existsSync(dirIndexPath)) {
          return res.status(200).sendFile(dirIndexPath);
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
