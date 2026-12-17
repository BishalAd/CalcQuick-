# CalcQuick — SEO Strategy

## Technical SEO Implementation
- **Dynamic Per-Route Metadata (`src/lib/seo.ts`)**: Updates `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph, Twitter cards, and `robots` directives (`noindex` on 404).
- **Schema.org JSON-LD**: `Organization` and `WebSite` at root; `BreadcrumbList`, `SoftwareApplication`, `FAQPage`, and `BlogPosting` dynamically injected per route.
- **Crawlability**: Clean semantic `<a href>` navigation across Header, Category Pages, Related Tools, Breadcrumbs, Footer, and `/sitemap`.
- **Sitemaps & Robots**: `public/sitemap.xml` lists canonical indexable URLs only (excluding search queries and 404s); `public/robots.txt` references `https://calcquick.online/sitemap.xml`.
- **URL Preservation**: Legacy paths map cleanly via `LEGACY_REDIRECTS` in `RouterContext` (and should be mirrored at CDN edge `_redirects` during static hosting deployment).
