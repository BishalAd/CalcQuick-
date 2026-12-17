export interface ArticleDef {
  slug: string;
  path: string;
  title: string;
  category: string;
  author: string;
  reviewer: string;
  publishedDate: string;
  updatedDate: string;
  readTime: string;
  summary: string;
  image?: string;
  imageAlt?: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
  relatedToolIds: string[];
}

export const ARTICLES: ArticleDef[] = [
  {
    slug: 'scientific-calculator-precision-guide',
    path: '/blog/scientific-calculator-precision-guide',
    title: 'Order of Operations, Angle Modes, and Floating-Point Precision in Scientific Calculators',
    category: 'Mathematics',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Applied Mathematics Review',
    publishedDate: '2026-11-18',
    updatedDate: '2026-12-10',
    readTime: '6 min read',
    summary:
      'Why switching between degrees and radians causes the most common engineering calculation errors, and how CalcQuick resolves implicit multiplication and IEEE-754 rounding artifacts.',
    image: '/src/assets/images/guide_scientific_math_1797459237078.jpg',
    imageAlt: 'Drafting instruments and glass prism on a cool slate desk representing precision mathematics',
    relatedToolIds: ['scientific-calculator', 'percentage-calculator', 'unit-converter'],
    sections: [
      {
        heading: '1. Why Angle Mode Matters More Than Any Other Setting',
        paragraphs: [
          'Nearly every trigonometric error on exams and in quick engineering checks comes down to evaluating an expression in Radians when the problem specifies Degrees—or the reverse. In Degree mode, sin(30) equals 0.5 exactly; in Radian mode, sin(30) evaluates 30 radians (~1,718.87 degrees) and returns -0.98803.',
          'CalcQuick displays the active angle mode (DEG, RAD, or GRAD) prominently above the expression readout and persists your selection across calculations so you never guess which unit is active.',
        ],
      },
      {
        heading: '2. Implicit Multiplication and Precedence',
        paragraphs: [
          'Natural mathematical notation allows expressions like 2pi, 3(4 + 5), or 2sin(30). A naive text evaluator either rejects these expressions or misorders unary negation relative to exponentiation.',
          'Our parser tokenizes implicit multiplication explicitly and binds exponentiation before unary negation where standard algebra expects it, while encouraging explicit parentheses for ambiguous expressions.',
        ],
      },
      {
        heading: '3. Avoiding IEEE-754 Floating-Point Noise',
        paragraphs: [
          'Raw binary floating-point math produces artifacts such as 0.1 + 0.2 = 0.30000000000000004 or sin(pi) = 1.2246e-16. CalcQuick cleans values within machine epsilon (1e-14) and offers an instant exact-fraction converter via continued fractions.',
        ],
      },
    ],
  },
  {
    slug: 'lossy-vs-lossless-image-compression',
    path: '/blog/lossy-vs-lossless-image-compression',
    title: 'Lossy vs. Lossless Image Compression: Choosing Between JPG, PNG, and WebP',
    category: 'Web Performance',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Web Performance & Media Engineering',
    publishedDate: '2026-11-24',
    updatedDate: '2026-12-08',
    readTime: '7 min read',
    summary:
      'How image compression affects file size, alpha transparency, and visual sharpness—plus practical quality settings for websites, documentation, and social platforms.',
    image: '/src/assets/images/guide_image_compression_1797459238667.jpg',
    imageAlt: 'Optical glass lens elements arranged on matte dark slate',
    relatedToolIds: ['image-compressor', 'image-format-converter', 'image-resizer'],
    sections: [
      {
        heading: '1. What Image Compression Actually Changes',
        paragraphs: [
          'Uncompressed bitmaps store red, green, blue, and alpha bytes for every single pixel. Lossless compression (such as PNG) finds repeating patterns and compresses them reversibly—every pixel restores identically.',
          'Lossy compression (JPEG and lossy WebP) discards subtle color and high-frequency detail that human eyes barely notice, shrinking photographic files by 70% to 90% in exchange for a controlled trade-off in fidelity.',
        ],
      },
      {
        heading: '2. Comparing JPG, PNG, and WebP',
        paragraphs: [
          'Use WebP as your default for modern websites: it supports both lossy photographic compression and alpha transparency at roughly 25–35% smaller sizes than equivalent JPEGs.',
          'Use PNG for crisp UI screenshots, diagrams, or logos that require sharp edges and lossless transparency. Use JPEG only when legacy compatibility requires it on photographs without transparency.',
        ],
      },
      {
        heading: '3. Why Transparency Breaks in JPEG',
        paragraphs: [
          'The JPEG specification has no alpha channel. Converting a transparent PNG directly into JPEG replaces transparent pixels with a solid background color (white when flattened cleanly, or black if flattened uninitialized). Use our Image Format Converter or WebP export whenever transparency matters.',
        ],
      },
    ],
  },
  {
    slug: 'mortgage-amortization-and-interest-explained',
    path: '/blog/mortgage-amortization-and-interest-explained',
    title: 'How Mortgage Amortization Works and Why Early Principal Payments Save So Much Interest',
    category: 'Personal Finance',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Financial Mathematics Review',
    publishedDate: '2026-12-01',
    updatedDate: '2026-12-12',
    readTime: '6 min read',
    summary:
      'A clear walkthrough of the fixed-rate amortization formula, why early payments go mostly toward interest, and how loan term length alters lifetime borrowing cost.',
    image: '/src/assets/images/guide_financial_planning_1797459239589.jpg',
    imageAlt: 'Architectural house plans with ledger paper and steel dividers on a light surface',
    relatedToolIds: ['mortgage-calculator', 'loan-emi-calculator', 'compound-interest-calculator'],
    sections: [
      {
        heading: '1. Inside a Fixed Monthly Payment',
        paragraphs: [
          'With a fixed-rate mortgage, your monthly principal and interest (P&I) payment stays identical across 180 or 360 months, yet the split inside that payment shifts dramatically over time.',
          'Each month, interest is calculated on the remaining unpaid principal balance: Balance × (Annual Rate / 12). On a $400,000 loan at 6.5%, month one generates $2,166.67 in interest out of a $2,528.27 payment—leaving just $361.60 to reduce principal.',
        ],
      },
      {
        heading: '2. Comparing 30-Year vs. 15-Year Terms',
        paragraphs: [
          'Because interest compounds against remaining balance every month, shortening a $400,000 loan at 6.5% from 30 years to 15 years raises the monthly P&I payment from $2,528 to $3,484, while slashing total lifetime interest from $510,178 down to $227,198.',
        ],
      },
      {
        heading: '3. Remember Escrow and Closing Variables',
        paragraphs: [
          'Actual monthly housing outlays also include property taxes, homeowners insurance, HOA dues, and private mortgage insurance (PMI) when down payments are under 20%. Always test full PITI numbers rather than P&I alone.',
        ],
      },
    ],
  },
  {
    slug: 'bmr-vs-tdee-explained',
    path: '/blog/bmr-vs-tdee-explained',
    title: 'BMR vs. TDEE: Understanding Basal Metabolic Rate and Daily Energy Formulas',
    category: 'Health & Nutrition',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Health & Methodology Review',
    publishedDate: '2026-12-03',
    updatedDate: '2026-12-11',
    readTime: '5 min read',
    summary:
      'What the Mifflin-St Jeor and Harris-Benedict formulas actually measure, how activity multipliers work, and realistic limitations of calorie calculators.',
    relatedToolIds: ['bmr-calculator', 'tdee-calculator', 'calorie-calculator'],
    sections: [
      {
        heading: '1. Basal Metabolic Rate vs. Total Daily Expenditure',
        paragraphs: [
          'Basal Metabolic Rate (BMR) represents the energy your body expends solely to maintain vital organ function, circulation, and cellular repair at complete rest.',
          'Total Daily Energy Expenditure (TDEE) multiplies BMR by a Physical Activity Level (PAL) factor ranging from 1.2 (sedentary desk routine) to 1.9 (physically demanding labor or twice-daily athletic training).',
        ],
      },
      {
        heading: '2. Why CalcQuick Defaults to Mifflin-St Jeor',
        paragraphs: [
          'While we report both equations for transparency, comparative clinical studies consistently find the 1990 Mifflin-St Jeor equation estimates resting expenditure more reliably across contemporary body compositions than the 1919 Harris-Benedict formula.',
        ],
      },
      {
        heading: '3. Estimates Are Starting Points, Not Medical Prescriptions',
        paragraphs: [
          'No equation measures individual thyroid status, lean muscle proportion, or daily step variation. Treat calculated TDEE as an educated starting estimate and consult a physician or registered dietitian before making major dietary changes.',
        ],
      },
    ],
  },
  {
    slug: 'client-side-pdf-privacy-guide',
    path: '/blog/client-side-pdf-privacy-guide',
    title: 'How Client-Side PDF Processing Protects Sensitive Documents',
    category: 'Privacy & Security',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Security Architecture Review',
    publishedDate: '2026-12-05',
    updatedDate: '2026-12-14',
    readTime: '5 min read',
    summary:
      'Why uploading tax forms, contracts, and medical records to remote PDF servers creates unnecessary exposure—and how browser-local parsing solves it.',
    relatedToolIds: ['pdf-merger', 'pdf-splitter', 'pdf-page-extractor', 'pdf-rotator'],
    sections: [
      {
        heading: '1. The Hidden Cost of Server-Side PDF Tools',
        paragraphs: [
          'Traditional online PDF utilities transmit your entire document across the internet to a remote server, process it in temporary storage, and send back a download link. Even when providers promise auto-deletion, your files still traverse third-party infrastructure.',
        ],
      },
      {
        heading: '2. Local In-Browser Processing',
        paragraphs: [
          'Modern JavaScript engines and WebAssembly allow libraries such as pdf-lib to read binary PDF cross-reference tables, copy page trees, update rotation dictionaries, and assemble merged documents directly inside your browser tab’s isolated memory.',
          'When you close or refresh the page, the working memory is released immediately—nothing is stored or transmitted.',
        ],
      },
    ],
  },
  {
    slug: 'auto-loan-term-and-total-cost-guide',
    path: '/blog/auto-loan-term-and-total-cost-guide',
    title: 'Auto Loan Term vs. Monthly Payment: Avoiding the 84-Month Interest Trap',
    category: 'Personal Finance',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Financial Mathematics Review',
    publishedDate: '2026-12-08',
    updatedDate: '2026-12-15',
    readTime: '6 min read',
    summary:
      'Why stretching a car loan to 72 or 84 months lowers monthly bills at the expense of thousands in extra interest and prolonged negative equity.',
    relatedToolIds: ['auto-loan-calculator', 'loan-emi-calculator', 'salary-calculator'],
    sections: [
      {
        heading: '1. Monthly Payment Focus vs. Out-the-Door Cost',
        paragraphs: [
          'Dealership worksheets frequently highlight only a target monthly payment while extending loan duration from 48 to 72 or 84 months. On a $30,000 auto loan at 6.5% APR, switching from 48 months to 84 months lowers monthly payment from $711 to $445—yet increases total interest paid from $4,151 to $7,420.',
          'Evaluating the financed principal, state sales tax credit on trade-ins, title fees, and cumulative interest together gives you the true ownership picture.',
        ],
      },
      {
        heading: '2. Depreciation Speed and Underwater Loans',
        paragraphs: [
          'New vehicles typically lose 20% to 35% of market value in the first two years. Long-term auto loans amortize principal slowly at the outset, which can leave borrowers owing more than the vehicle’s market value ("negative equity") if they trade or sell early.',
        ],
      },
    ],
  },
  {
    slug: 'body-fat-percentage-vs-bmi-guide',
    path: '/blog/body-fat-percentage-vs-bmi-guide',
    title: 'Body Fat Percentage vs. BMI: What Each Metric Measures and When to Use Both',
    category: 'Health & Nutrition',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Health & Methodology Review',
    publishedDate: '2026-12-10',
    updatedDate: '2026-12-15',
    readTime: '5 min read',
    summary:
      'A practical comparison between the Quetelet BMI ratio and the U.S. Navy circumference body fat method, including measurement tips and clinical limitations.',
    relatedToolIds: ['body-fat-calculator', 'bmi-calculator', 'ideal-weight-calculator'],
    sections: [
      {
        heading: '1. Screening Ratio vs. Body Composition Estimate',
        paragraphs: [
          'Body Mass Index (BMI) requires only height and weight, making it effortless for population-level health screening—but it cannot distinguish adipose tissue from skeletal muscle.',
          'The U.S. Navy circumference method incorporates neck, waist, and hip girths alongside height to estimate fat mass versus lean mass without calipers or lab imaging.',
        ],
      },
      {
        heading: '2. How to Measure Consistencies',
        paragraphs: [
          'Measure first thing in the morning before meals, keep the measuring tape horizontal and snug without indenting skin, and track 2–4 week rolling trends rather than single-day readings.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-reduce-image-file-size-without-losing-quality',
    path: '/blog/how-to-reduce-image-file-size-without-losing-quality',
    title: 'How to Reduce Image File Size to 50 KB or 100 KB Without Visible Blur',
    category: 'Web Performance',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Web Performance & Media Engineering',
    publishedDate: '2026-12-11',
    updatedDate: '2026-12-16',
    readTime: '6 min read',
    summary:
      'A practical guide to hitting strict portal KB limits (20 KB, 50 KB, 100 KB) by pairing WebP or JPEG quality search with smart pixel resizing.',
    relatedToolIds: ['image-size-reducer', 'image-compressor', 'image-resizer'],
    sections: [
      {
        heading: '1. Why Resolution Controls File Size More Than Quality Alone',
        paragraphs: [
          'A 4,000 × 3,000 smartphone photo contains 12 million pixels. Even aggressively lowering JPEG quality to 30% often yields files larger than 250 KB—accompanied by heavy compression artifacts.',
          'Scaling long edges down to 1,200 px or 800 px cuts raw pixel area by over 90%, allowing a clean 80% WebP or JPEG export to land effortlessly under 50 KB or 100 KB with crisp detail.',
        ],
      },
      {
        heading: '2. Why WebP Beats Legacy JPEG at Strict KB Caps',
        paragraphs: [
          'WebP’s intra-frame predictive coding routinely saves 25% to 35% more bytes than JPEG at identical structural similarity scores. Always prefer WebP unless an older upload portal strictly requires a .jpg extension.',
        ],
      },
    ],
  },
  {
    slug: 'circle-star-heart-image-cropping-alpha-transparency-guide',
    path: '/blog/circle-star-heart-image-cropping-alpha-transparency-guide',
    title: 'Circle, Oval, Hexagon & Star Image Cropping: Preserving Transparent Corners',
    category: 'Web Performance',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Web Performance & Media Engineering',
    publishedDate: '2026-12-12',
    updatedDate: '2026-12-16',
    readTime: '5 min read',
    summary:
      'How Canvas clipping masks create circle avatars, rounded cards, stars, and hearts—and why exporting to PNG or WebP preserves invisible corners.',
    relatedToolIds: ['image-cropper', 'image-filters', 'image-format-converter'],
    sections: [
      {
        heading: '1. Bitmap Files Are Always Rectangular',
        paragraphs: [
          'Every digital raster image is stored as a rectangular width × height grid. Non-rectangular badges such as circles, hexagons, stars, or hearts rely on an alpha channel setting pixels outside the mask path to 0% opacity.',
        ],
      },
      {
        heading: '2. Pick PNG or WebP for Transparent Outputs',
        paragraphs: [
          'Because JPEG cannot store an alpha channel, CalcQuick automatically switches transparent shape crops to PNG or WebP so your circular profile avatar or sticker drops cleanly onto light or dark backgrounds without white corners.',
        ],
      },
    ],
  },
  {
    slug: 'wav-vs-mp3-audio-compression-bitrate-guide',
    path: '/blog/wav-vs-mp3-audio-compression-bitrate-guide',
    title: 'WAV vs. MP3 Audio Compression: Choosing Bitrate, Sample Rate, and Mono Channels',
    category: 'Digital Media',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Web Performance & Media Engineering',
    publishedDate: '2026-12-13',
    updatedDate: '2026-12-16',
    readTime: '6 min read',
    summary:
      'Why uncompressed CD-quality WAV files consume 10 MB per minute, and how 64–192 kbps MP3 encoding and mono mixdown reduce file sizes up to 90%.',
    relatedToolIds: ['audio-converter', 'audio-size-reducer', 'audio-tools'],
    sections: [
      {
        heading: '1. The Math Behind Uncompressed PCM WAV Sizes',
        paragraphs: [
          'Standard stereo 16-bit PCM WAV at 44,100 Hz records 44,100 × 2 channels × 2 bytes = 176,400 bytes per second—or roughly 10.1 MB per minute.',
          'Encoding that exact stereo signal at 128 kbps MP3 consumes just 16,000 bytes per second (~960 KB per minute), shrinking storage demand by roughly 91%.',
        ],
      },
      {
        heading: '2. Stereo vs. Mono for Podcasts and Speech',
        paragraphs: [
          'Voice recordings captured with a single microphone contain identical information on both left and right channels. Mixing down to Mono before MP3 encoding preserves voice fidelity at 64–96 kbps instead of wasting half the bitrate on duplicate channels.',
        ],
      },
    ],
  },
  {
    slug: 'extracting-audio-from-local-video-files-safely',
    path: '/blog/extracting-audio-from-local-video-files-safely',
    title: 'Extracting Audio from Local MP4 and WebM Video Files Without Server Uploads',
    category: 'Digital Media',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Security Architecture Review',
    publishedDate: '2026-12-14',
    updatedDate: '2026-12-16',
    readTime: '5 min read',
    summary:
      'How browser Web Audio decoding pulls standalone MP3 or WAV soundtracks from authorized local video clips while respecting copyright law.',
    relatedToolIds: ['video-to-mp3', 'video-tools', 'audio-size-reducer'],
    sections: [
      {
        heading: '1. Client-Side Demuxing vs. Cloud Converters',
        paragraphs: [
          'Cloud "MP4 to MP3" websites force you to upload multi-hundred-megabyte videos over your internet connection and store personal recordings remotely. Browser Web Audio decoding parses the local file’s audio track directly from memory in seconds.',
        ],
      },
      {
        heading: '2. Why Authorized Local Files Matter',
        paragraphs: [
          'Third-party video platform ripping violates creator terms of service and advertising safety policies. Always restrict format conversion to recordings you created, own, or hold explicit reuse permission for.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-merge-split-watermark-and-organize-pdfs-privately',
    path: '/blog/how-to-merge-split-watermark-and-organize-pdfs-privately',
    title: 'Complete Guide to Merging, Reordering, Watermarking & Scrubbing PDFs Privately',
    category: 'Privacy & Security',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Security Architecture Review',
    publishedDate: '2026-12-14',
    updatedDate: '2026-12-16',
    readTime: '6 min read',
    summary:
      'Build submission packets from images, reorder pages, stamp draft watermarks, and scrub hidden author metadata entirely in browser RAM.',
    relatedToolIds: ['pdf-organizer', 'images-to-pdf', 'pdf-watermark', 'pdf-metadata-editor'],
    sections: [
      {
        heading: '1. Vector Preservation vs. Rasterized Scans',
        paragraphs: [
          'When you print-to-PDF or screenshot pages, searchable text often degrades into blurry bitmaps. Direct PDF object copying keeps selectable text, hyperlinks, and crisp vector lines intact while reordering or deleting pages.',
        ],
      },
      {
        heading: '2. Don’t Forget Hidden Document Properties',
        paragraphs: [
          'Before publishing contracts, handbooks, or bids online, inspect Title, Author, Subject, and Creator metadata—word processors routinely embed internal employee names and system software versions.',
        ],
      },
    ],
  },
  {
    slug: 'how-cumulative-gpa-is-calculated-4-point-scale',
    path: '/blog/how-cumulative-gpa-is-calculated-4-point-scale',
    title: 'How Semester and Cumulative GPA Are Calculated on a 4.0 Scale',
    category: 'Mathematics',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Applied Mathematics Review',
    publishedDate: '2026-12-15',
    updatedDate: '2026-12-16',
    readTime: '5 min read',
    summary:
      'Why credit weights turn A- vs B+ courses into unequal quality points, and how prior completed credits anchor your cumulative average.',
    relatedToolIds: ['gpa-calculator', 'percentage-calculator', 'standard-deviation-calculator'],
    sections: [
      {
        heading: '1. Credit-Weighted Quality Points',
        paragraphs: [
          'Grade Point Average is not an unweighted average of letter grades. A 4-credit lab course contributes twice as many quality points as a 2-credit seminar: Quality Points = Credits × Grade Value.',
        ],
      },
      {
        heading: '2. Combining Current Term With Prior Credits',
        paragraphs: [
          'Cumulative GPA equals (Prior GPA × Prior Credits + Current Term Quality Points) ÷ (Prior Credits + Current Credits). As total earned credits grow, raising or lowering a cumulative average takes progressively stronger semester grades.',
        ],
      },
    ],
  },
  {
    slug: 'compound-interest-and-rule-of-72-guide',
    path: '/blog/compound-interest-and-rule-of-72-guide',
    title: 'Compound Interest Frequency and the Rule of 72 Explained With Real Numbers',
    category: 'Personal Finance',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Financial Mathematics Review',
    publishedDate: '2026-12-15',
    updatedDate: '2026-12-16',
    readTime: '6 min read',
    summary:
      'Compare annual, monthly, and daily compounding alongside the Rule of 72 shortcut for estimating how fast invested savings double.',
    relatedToolIds: ['compound-interest-calculator', 'retirement-calculator', 'annuity-calculator'],
    sections: [
      {
        heading: '1. Nominal APR vs. Effective Annual Yield (APY)',
        paragraphs: [
          'An account quoting 6.00% APR compounded annually earns exactly $60 on $1,000 in year one. Compounded monthly, the effective annual yield rises slightly to (1 + 0.06/12)^12 − 1 = 6.168%.',
        ],
      },
      {
        heading: '2. Using the Rule of 72',
        paragraphs: [
          'Dividing 72 by an expected annual return gives a quick estimate of doubling time: at 8% annualized growth, money doubles roughly every 72 ÷ 8 = 9 years.',
        ],
      },
    ],
  },
  {
    slug: 'population-vs-sample-standard-deviation-explained',
    path: '/blog/population-vs-sample-standard-deviation-explained',
    title: 'Population (σ) vs. Sample (s) Standard Deviation: When to Divide by n−1',
    category: 'Mathematics',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Applied Mathematics Review',
    publishedDate: '2026-12-16',
    updatedDate: '2026-12-16',
    readTime: '5 min read',
    summary:
      'A clear explanation of Bessel’s correction (n−1) in statistics, why sample variance differs from population variance, and worked numerical steps.',
    relatedToolIds: ['standard-deviation-calculator', 'scientific-calculator', 'gpa-calculator'],
    sections: [
      {
        heading: '1. Why Sample Spread Needs Bessel’s Correction',
        paragraphs: [
          'Because a sample mean is estimated directly from the observed subset itself, sample points cluster slightly closer to their own sample mean than to the true unknown population mean.',
          'Dividing squared deviations by (n − 1) instead of n corrects this downward bias in sample variance (s²), making sample standard deviation s an unbiased foundation for statistical inference.',
        ],
      },
      {
        heading: '2. Quick Rule of Thumb',
        paragraphs: [
          'Use Population (σ) only when your dataset contains every individual in the entire group (such as scores for all 25 students in one class); use Sample (s) whenever analyzing survey samples, lab trials, or production batches.',
        ],
      },
    ],
  },
  {
    slug: 'json-base64-url-encoding-best-practices-for-developers',
    path: '/blog/json-base64-url-encoding-best-practices-for-developers',
    title: 'JSON Validation, UTF-8 Base64, and URL Encoding Pitfalls for Web Engineers',
    category: 'Developer Guides',
    author: 'CalcQuick Editorial Team',
    reviewer: 'Security Architecture Review',
    publishedDate: '2026-12-16',
    updatedDate: '2026-12-16',
    readTime: '6 min read',
    summary:
      'Avoid broken multibyte Base64 strings, invalid trailing JSON commas, and unescaped query delimiters with RFC-compliant browser encoding tools.',
    relatedToolIds: ['json-formatter', 'base64-encoder-decoder', 'url-encoder-decoder', 'html-formatter'],
    sections: [
      {
        heading: '1. Why JavaScript’s Raw btoa() Breaks on Unicode Text',
        paragraphs: [
          'Legacy browser functions like btoa() operate strictly on Latin-1 8-bit code points and throw InvalidCharacterError exceptions on emojis or non-ASCII scripts.',
          'Encoding strings to UTF-8 bytes via TextEncoder before Base64 conversion guarantees lossless round-trips across every human script.',
        ],
      },
      {
        heading: '2. Strict JSON vs. JavaScript Object Literals',
        paragraphs: [
          'RFC 8259 JSON forbids single-quoted keys, comments, and trailing commas—common copy-paste mistakes when moving objects from JavaScript source files into REST API payloads.',
        ],
      },
    ],
  },
];

export const ARTICLE_BY_SLUG: Record<string, ArticleDef> = Object.fromEntries(
  ARTICLES.map((a) => [a.slug, a])
);
