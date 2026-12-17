# CalcQuick — URL Audit & Migration Plan

## Pre-Rebuild URL Mapping Strategy
Because this workspace started from a clean repository without an upstream crawl export of legacy calcquick.online URLs, common short utility paths are preserved via `LEGACY_REDIRECTS` in `src/context/RouterContext.tsx`:

| Legacy Path | Target Canonical Path |
| :--- | :--- |
| `/scientific` | `/calculators/scientific-calculator` |
| `/bmi` | `/calculators/bmi-calculator` |
| `/bmr` | `/calculators/bmr-calculator` |
| `/mortgage` | `/calculators/mortgage-calculator` |
| `/compress-image` | `/tools/image-compressor` |
| `/merge-pdf` | `/tools/pdf-merger` |
| `/json` | `/tools/json-formatter` |
| `/qr` | `/tools/qr-code-generator` |
| `/privacy` | `/privacy-policy` |
| `/terms` | `/terms-of-use` |

Before cutting over DNS on `calcquick.online`, export any additional indexed URLs from Google Search Console and add 301 rules to your static host `_redirects` file.
