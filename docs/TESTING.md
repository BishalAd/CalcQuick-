# CalcQuick — Testing Strategy

## Automated Unit Tests
- Run via `npx --yes tsx --test src/lib/math/scientificEngine.test.ts src/lib/calculators/calculators.test.ts`.
- Covers arithmetic precedence, DEG/RAD/GRAD trig, factorials, domain errors, quadratic/linear solvers, numerical calculus, statistics, matrices, Base-N, health, finance, text, developer tools, and unit converters.

## End-to-End Browser Verification
- Verify Hero Scientific Calculator evaluation, equation solving, calculation tape persistence, global search, category browsing, file tools (Image Compressor & QR Code), theme switching, and 404/SEO metadata in headless Chromium (`playwright-cli`).
