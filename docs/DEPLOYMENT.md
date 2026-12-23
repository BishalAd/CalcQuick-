# CalcQuick — Deployment Guide

## Build & Static Hosting
- Run `npm run build` to output production assets and flat pre-rendered HTML files (`dist/calculators.html`, `dist/calculators/<slug>.html`, `dist/404.html`) into `dist/`.
- Deploy `dist/` to Cloudflare Pages, Vercel, or Netlify using the explicit legacy redirects in `public/_redirects`. Do **not** add a wildcard trailing-slash rule (`/*/ /:splat 301`) to `_redirects`, as it conflicts with clean-URL/directory handling and causes `ERR_TOO_MANY_REDIRECTS` loops.
- After deployment, verify with `curl -ILs https://calcquick.online/calculators/` (must resolve to `200 OK` without looping), plus `/robots.txt`, `/sitemap.xml`, `/ads.txt`, HTTPS enforcement, and canonical tags.
