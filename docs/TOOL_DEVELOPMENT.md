# CalcQuick — Tool Development Guide

## Adding a New Tool
1. Implement pure calculation or processing logic in `src/lib/...` with zero DOM dependencies.
2. Write unit tests in `*.test.ts` using `node:test` and `node:assert/strict`, covering normal, empty, invalid, decimal, and boundary inputs.
3. Register the tool in `src/data/toolsRegistry.ts` with complete SEO metadata, related tools, and full editorial methodology.
4. Build the interactive component in `src/components/tools/` and map its ID in `src/components/ToolRenderer.tsx`.
5. Add the canonical URL to `public/sitemap.xml` and verify in browser before publishing.
