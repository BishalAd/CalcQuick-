# CalcQuick — Deployment Guide

## Build & Static Hosting
- Run `npm run build` to generate `homeCatalog.ts`/`liteCatalog.ts`, build production assets into `dist/`, pre-render flat static HTML files for all 127 canonical routes plus `dist/404.html`, inline the homepage CSS into `dist/index.html`, and sync `sitemap.xml`, `_redirects`, and `llms.txt` in both `dist/` and `public/`.
- Deploy `dist/` to Cloudflare Pages, Vercel, or Netlify using the explicit legacy redirects in `public/_redirects` and response headers in `public/_headers`. Do **not** add a wildcard trailing-slash rule (`/*/ /:splat 301`) to `_redirects`, as it conflicts with clean-URL/directory handling and causes `ERR_TOO_MANY_REDIRECTS` loops.
- If using Cloudflare Workers/Pages SPA fallback routing, ensure static files under `/.well-known/` (specifically `/.well-known/ard.json` and `/.well-known/ai-catalog.json`) are served directly as JSON and never rewritten to `index.html`.
- When running the built-in Express server (`npm start`), `dotfiles: 'allow'` in `server.ts` serves `/.well-known/*.json` with `Content-Type: application/json; charset=utf-8` and returns HTTP `404` for unknown routes.

## Post-Deploy Verification
- `curl -ILs https://calcquick.online/calculators/` (must resolve to `200 OK` without looping)
- `curl -sI https://calcquick.online/.well-known/ard.json` (must return `200 OK` and `Content-Type: application/json`)
- `curl -sI https://calcquick.online/.well-known/ai-catalog.json` (must return `200 OK` and `Content-Type: application/json`)
- `curl -sI https://calcquick.online/llms.txt` (must return `200 OK` and `Content-Type: text/plain`)
- `curl -sI https://calcquick.online/nonexistent-test-page` (must return `404 Not Found`)
- Verify `/robots.txt`, `/sitemap.xml`, `/ads.txt`, HTTPS enforcement, canonical tags, and re-run mobile PageSpeed Insights (Performance & 4/4 Agentic Browsing).
