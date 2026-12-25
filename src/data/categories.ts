export interface CategoryDef {
  id: string;
  name: string;
  section: 'calculators' | 'tools';
  path: string;
  shortDesc: string;
  intro: string;
  explanation: string;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
  relatedCategories: string[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'health-calculators',
    name: 'Health Calculators',
    section: 'calculators',
    path: '/calculators/health-calculators',
    shortDesc: 'BMI, BMR, TDEE, daily calorie needs, hydration, age, and due date estimators.',
    intro: 'Evidence-based health and wellness calculators built on established clinical formulas.',
    explanation:
      'These calculators use peer-reviewed equations such as the Mifflin-St Jeor equation for resting metabolic rate and World Health Organization BMI classifications. All health calculators provide educational estimates and do not replace guidance from a qualified healthcare professional.',
    seoTitle: 'Health Calculators — BMI, BMR, TDEE & Calorie | CalcQuick',
    seoDescription:
      'Calculate BMI, BMR, daily calories (TDEE), water intake, exact age, and estimated due dates with transparent clinical formulas.',
    ogImage: '/src/assets/images/og_health.jpg',
    relatedCategories: ['math-calculators', 'converters', 'productivity-tools'],
  },
  {
    id: 'financial-calculators',
    name: 'Financial Calculators',
    section: 'calculators',
    path: '/calculators/financial-calculators',
    shortDesc: 'Mortgage amortization, loan EMI, compound interest, credit card payoff, tips, and overtime.',
    intro: 'Transparent personal finance and loan calculators with full schedule breakdowns.',
    explanation:
      'Evaluate borrowing costs, savings compounding, debt payoff timelines, and payroll figures using standard amortization and compound-growth mathematics. Results are estimates for planning and comparison; verify final terms with your lender or financial advisor.',
    seoTitle: 'Financial Calculators — Mortgage & Loan Tools | CalcQuick',
    seoDescription:
      'Free financial calculators for fixed-rate mortgages, auto loans, loan EMIs, compound interest, credit card payoff, annuities, overtime, and tips.',
    ogImage: '/src/assets/images/guide_financial_planning_1797459239589.jpg',
    relatedCategories: ['math-calculators', 'converters', 'productivity-tools'],
  },
  {
    id: 'math-calculators',
    name: 'Math & Scientific Calculators',
    section: 'calculators',
    path: '/calculators/math-calculators',
    shortDesc: 'Full scientific calculator, equation solver, calculus, matrices, statistics, and percentages.',
    intro: 'Precision scientific computation, algebra solvers, numerical calculus, and statistics.',
    explanation:
      'Built around a custom recursive-descent math parser with arbitrary nested expressions, DEG/RAD/GRAD trigonometry, equation solving, numerical differentiation and integration, matrix determinants, and descriptive statistics.',
    seoTitle: 'Math & Scientific Calculators — Algebra & Stats | CalcQuick',
    seoDescription:
      'Solve scientific expressions, quadratic equations, linear systems, derivatives, integrals, standard deviation, and fractions online with step clarity.',
    ogImage: '/src/assets/images/guide_scientific_math_1797459237078.jpg',
    relatedCategories: ['financial-calculators', 'converters', 'developer-tools'],
  },
  {
    id: 'image-tools',
    name: 'Image Tools',
    section: 'tools',
    path: '/tools/image-tools',
    shortDesc: 'Background remover, layered photo annotator/blur, exact-KB reducer, shape cropper, resizer, and filters.',
    intro: 'Remove photo backgrounds, add watermarks or privacy blur, optimize to target KB, crop in circles/stars/hearts, and convert images locally.',
    explanation:
      'All image processing runs locally via the HTML5 Canvas API. Your photographs and assets never upload to external servers, protecting privacy while supporting live background cutouts, layered redaction/watermarks, batch compression, exact-KB reduction, transparent shape masks, and ZIP downloads.',
    seoTitle: 'Free Image Tools — BG Remover, Crop & Reducer | CalcQuick',
    seoDescription:
      'Remove photo backgrounds, watermark or blur images, reduce to exact KB limits, crop into circles/stars, and convert JPG, PNG, and WebP locally.',
    ogImage: '/src/assets/images/guide_image_compression_1797459238667.jpg',
    relatedCategories: ['pdf-tools', 'video-tools', 'converters'],
  },
  {
    id: 'pdf-tools',
    name: 'PDF Tools',
    section: 'tools',
    path: '/tools/pdf-tools',
    shortDesc: 'Sign PDFs, merge, split, organize pages, watermark, images-to-PDF, rotate, optimize, and edit metadata.',
    intro: 'Complete client-side PDF signing, document assembly, and editing inside browser memory.',
    explanation:
      'Draw or type e-signatures onto PDFs, merge multiple files, reorder or delete individual pages, stamp watermarks and page numbers, convert JPG/PNG/WebP images into PDFs, split ranges, rotate pages, and edit or scrub metadata without uploading sensitive documents.',
    seoTitle: 'Free PDF Tools — Sign, Merge, Watermark & Edit | CalcQuick',
    seoDescription:
      'Sign, merge, split, organize, watermark, extract, rotate, convert images to PDF, and scrub PDF metadata privately inside your browser tab.',
    ogImage: '/src/assets/images/blog_pdf_esign_privacy_1797524504201.jpg',
    relatedCategories: ['image-tools', 'productivity-tools', 'text-tools'],
  },
  {
    id: 'audio-tools',
    name: 'Audio Tools',
    section: 'tools',
    path: '/tools/audio-tools',
    shortDesc: 'WAV to MP3 converter, audio size reducer (MP3/WAV compressor), waveform trimmer & inspector.',
    intro: 'Convert WAV to MP3, compress oversized audio files, trim waveforms, and export locally via Web Audio.',
    explanation:
      'Decode WAV, MP3, OGG, and M4A recordings directly inside browser memory to inspect waveforms, convert to 64–320 kbps MP3 or lossless WAV, mix down to mono, and reduce file sizes for files you own or are authorized to edit.',
    seoTitle: 'Audio Tools — WAV to MP3 & Compressor | CalcQuick',
    seoDescription:
      'Convert WAV to MP3, compress oversized MP3 and WAV file sizes, trim clips, and inspect sample rates locally in your browser with zero uploads.',
    ogImage: '/src/assets/images/og_audio.jpg',
    relatedCategories: ['video-tools', 'image-tools', 'converters'],
  },
  {
    id: 'video-tools',
    name: 'Video Tools',
    section: 'tools',
    path: '/tools/video-tools',
    shortDesc: 'Local Video to MP3 audio extractor, full-res frame extractor, and media metadata inspector.',
    intro: 'Extract MP3/WAV audio from local videos, inspect resolution, and capture crisp still frames locally.',
    explanation:
      'Uses native browser media decoding and Canvas capture so you can convert authorized local MP4/WebM/MOV files into MP3/WAV audio, inspect technical metadata, and extract full-resolution still frames with zero server uploads.',
    seoTitle: 'Video Tools — MP4 to MP3 & Frame Capture | CalcQuick',
    seoDescription:
      'Extract MP3 or WAV audio from authorized local MP4, WebM, and MOV videos, inspect dimensions, and capture PNG frames privately in your browser.',
    ogImage: '/src/assets/images/og_video.jpg',
    relatedCategories: ['audio-tools', 'image-tools', 'converters'],
  },
  {
    id: 'text-tools',
    name: 'Text Tools',
    section: 'tools',
    path: '/tools/text-tools',
    shortDesc: 'Word counter, character counter, reading time estimator, and keyword density.',
    intro: 'Analyze manuscripts, essays, and web copy instantly with live counts and readability metrics.',
    explanation:
      'Track exact word counts, character counts with and without spaces, sentence and paragraph structure, reading and speaking duration estimates, and top keyword frequencies.',
    seoTitle: 'Text Tools — Word & Character Counters | CalcQuick',
    seoDescription:
      'Count words, characters with and without spaces, sentences, paragraphs, keyword density, and estimated reading time live in your browser.',
    ogImage: '/src/assets/images/og_text.jpg',
    relatedCategories: ['productivity-tools', 'developer-tools', 'generators'],
  },
  {
    id: 'developer-tools',
    name: 'Developer Tools',
    section: 'tools',
    path: '/tools/developer-tools',
    shortDesc: 'Live Markdown editor, CSS gradient/glassmorphism studio, JSON formatter, Base64, HTML preview & UUIDs.',
    intro: 'Fast, offline-capable Markdown, CSS visual design, encoding, formatting, validation, and identifier utilities for engineers.',
    explanation:
      'Write live-rendered Markdown, build CSS gradients and shadows, format and validate JSON payloads, encode or decode UTF-8 Base64 and URL query strings, preview HTML safely, and generate cryptographic v4 UUIDs.',
    seoTitle: 'Developer Tools — Markdown, CSS, JSON & Base64 | CalcQuick',
    seoDescription:
      'Live Markdown editor, CSS gradient and glassmorphism generator, JSON formatter, Base64, URL, HTML preview, and UUID tools locally in your browser.',
    ogImage: '/src/assets/images/blog_dev_markdown_css_1797524506611.jpg',
    relatedCategories: ['generators', 'text-tools', 'math-calculators'],
  },
  {
    id: 'productivity-tools',
    name: 'Productivity Tools',
    section: 'tools',
    path: '/tools/productivity-tools',
    shortDesc: 'Pomodoro focus timer, countdown timer, precision stopwatch, and calibrated online ruler.',
    intro: 'Distraction-free time management and measurement utilities built for everyday workflows.',
    explanation:
      'Stay focused with configurable Pomodoro work and break intervals, track intervals with a millisecond stopwatch and countdown timer, or measure physical objects with a PPI-calibrated on-screen ruler.',
    seoTitle: 'Productivity Tools — Pomodoro, Timer & Ruler | CalcQuick',
    seoDescription:
      'Boost daily focus with configurable Pomodoro timers, audio countdown alarms, lap-tracking stopwatches, and a PPI-calibrated cm/inch screen ruler.',
    ogImage: '/src/assets/images/og_productivity.jpg',
    relatedCategories: ['text-tools', 'health-calculators', 'generators'],
  },
  {
    id: 'generators',
    name: 'Generators',
    section: 'tools',
    path: '/tools/generators',
    shortDesc: 'QR code SVG/PNG generator, cryptographic password generator, and WCAG color palettes.',
    intro: 'Generate standards-compliant QR codes, high-entropy passwords, and accessible color palettes.',
    explanation:
      'Uses Web Crypto API randomness for passwords and deterministic color math with WCAG 2.1 contrast checking so generated assets are ready for production use.',
    seoTitle: 'Generators — QR Code, Password & Color Palette | CalcQuick',
    seoDescription:
      'Create downloadable SVG and PNG QR codes, CSPRNG high-entropy passwords, and WCAG-checked accessible color palettes locally in your browser.',
    ogImage: '/src/assets/images/blog_qr_print_workflow.jpg',
    relatedCategories: ['developer-tools', 'image-tools', 'converters'],
  },
  {
    id: 'converters',
    name: 'Unit Converters',
    section: 'tools',
    path: '/tools/converters',
    shortDesc: 'Universal unit converter plus dedicated length, weight, temperature, and data storage tools.',
    intro: 'Exact international standard conversions across metric, imperial, binary, and scientific units.',
    explanation:
      'Convert between SI metric, US customary/imperial, IEC binary data units (KiB/MiB/GiB vs KB/MB/GB), and thermodynamic temperature scales with transparent conversion factors.',
    seoTitle: 'Unit Converters — Length, Weight, Temp & Data | CalcQuick',
    seoDescription:
      'Convert length, weight, temperature, digital storage (KB vs KiB), area, volume, speed, and time units accurately with transparent SI conversion factors.',
    ogImage: '/src/assets/images/og_converters.jpg',
    relatedCategories: ['math-calculators', 'developer-tools', 'health-calculators'],
  },
];

export const CATEGORY_BY_ID: Record<string, CategoryDef> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);
