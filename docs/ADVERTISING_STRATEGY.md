# CalcQuick — Advertising Strategy

## AdSense Readiness & Gating
- Controlled via `VITE_ADS_ENABLED` (default `"false"` in `.env.example`) and `VITE_ADSENSE_PUBLISHER_ID`.
- When `VITE_ADS_ENABLED !== "true"`, `src/components/AdSlot.tsx` renders `null`, leaving zero empty gaps or layout shifts.
- `public/ads.txt` is provisioned as a ready template; replace the placeholder Publisher ID before enabling ads.
- Placement policy: never disguise ads as tool controls, never place ads over upload/download buttons, and reserve explicit `min-h` space when active to prevent CLS.
