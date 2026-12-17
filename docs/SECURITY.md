# CalcQuick — Security & Privacy

## Client-Side Privacy Architecture
- All file processing (images, PDFs, audio, video) and developer utilities (JSON, Base64, UUID, Passwords) execute in browser memory with zero remote uploads.
- Expression evaluation uses a custom tokenizer and recursive-descent AST evaluator (`src/lib/math/scientificEngine.ts`) rather than `eval()` or `new Function()`.
- Password and UUID generators use Web Crypto CSPRNG (`crypto.getRandomValues` / `crypto.randomUUID`).
- No API keys or secrets are embedded in client bundles.
