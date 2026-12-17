# CalcQuick — Architecture

## Stack
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4
- **Pure Logic Layer (`src/lib/`)**:
  - `src/lib/math/scientificEngine.ts`: Deterministic recursive-descent parser, DEG/RAD/GRAD trig, quadratic & 2×2 linear equation solvers, 5-point numerical derivative, Simpson numerical integral, 3×3 matrix determinant, dataset statistics, Base-N converter.
  - `src/lib/calculators/*.ts`: Decoupled pure modules for health, finance, text/productivity, developer utilities, and unit converters.
- **Client-Side File Processing**:
  - Images: HTML5 Canvas + `JSZip` for batch ZIP export.
  - PDFs: `pdf-lib` + `JSZip` for client-side merging, splitting, extraction, rotation, and object-stream optimization.
  - Audio/Video: Web Audio API (`AudioContext.decodeAudioData` + WAV RIFF writer) and native `<video>` + `<canvas>` frame extraction.
  - QR Codes: `qrcode` SVG & PNG generation.
- **Registry & Routing**:
  - `src/data/categories.ts`, `src/data/toolsRegistry.ts`, `src/data/articles.ts`.
  - Clean History API routing in `src/context/RouterContext.tsx` with legacy URL redirect mappings.
