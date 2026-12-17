# CalcQuick — Deployment Guide

## Build & Static Hosting
- Run `npm run build` to output production assets into `dist/`.
- Deploy `dist/` to Cloudflare Pages, Vercel, or Netlify with SPA fallback (`/* /index.html 200`) and edge 301 redirects for legacy URLs.
- Verify `https://calcquick.online/robots.txt`, `https://calcquick.online/sitemap.xml`, `https://calcquick.online/ads.txt`, HTTPS enforcement, and canonical tags after deployment.
