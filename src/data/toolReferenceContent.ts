export interface ReferenceTableSpec {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface OfficialSource {
  label: string;
  url: string;
}

export interface ToolDeepReference {
  equation?: string;
  equationNote?: string;
  table: ReferenceTableSpec;
  inDepthParagraphs: string[];
}

export const TOOL_DEEP_REFERENCE_BY_ID: Record<string, ToolDeepReference> = {
  'mortgage-calculator': {
    equation: 'M = P × [ r(1 + r)ⁿ ] / [ (1 + r)ⁿ − 1 ]',
    equationNote: 'Where M is monthly P&I, P is loan principal, r = annual rate ÷ 12, and n = years × 12.',
    table: {
      caption: 'Sample Monthly P&I and Lifetime Interest on a $400,000 Loan at 6.5% APR',
      headers: ['Loan Term', 'Monthly P&I', 'Total Interest Paid', 'Total Repayment'],
      rows: [
        ['15 Years (180 mo)', '$3,484.43', '$227,197.30', '$627,197.30'],
        ['20 Years (240 mo)', '$2,982.29', '$315,750.21', '$715,750.21'],
        ['30 Years (360 mo)', '$2,528.27', '$510,177.95', '$910,177.95'],
      ],
    },
    inDepthParagraphs: [
      'A fixed-rate mortgage keeps your principal-and-interest (P&I) installment identical over the entire life of the loan, while the proportion going toward principal steadily grows each month as unpaid debt declines.',
      'Beyond the loan itself, total housing affordability (often called PITI) incorporates local property taxes, homeowners hazard insurance, homeowners association (HOA) dues, and private mortgage insurance (PMI) if your initial equity is under 20%.',
    ],
  },
  'auto-loan-calculator': {
    equation: 'Loan Principal = Vehicle Price + Tax + Title Fees − Down Payment − Trade-In',
    equationNote: 'In most U.S. states, sales tax is levied on (Vehicle Price − Trade-In Value).',
    table: {
      caption: 'Effect of Loan Term on a $30,000 Auto Loan at 6.0% APR',
      headers: ['Term Length', 'Monthly Payment', 'Total Interest Paid', 'Total Repaid'],
      rows: [
        ['36 Months', '$912.66', '$2,855.69', '$32,855.69'],
        ['48 Months', '$704.55', '$3,818.44', '$33,818.44'],
        ['60 Months', '$579.98', '$4,799.04', '$34,799.04'],
        ['72 Months', '$497.19', '$5,797.46', '$35,797.46'],
        ['84 Months', '$438.26', '$6,813.52', '$36,813.52'],
      ],
    },
    inDepthParagraphs: [
      'Shorter auto loan terms minimize total interest charges and help ensure your remaining loan balance drops faster than vehicle depreciation.',
      'Pre-approval from a bank or credit union prior to visiting a dealership establishes a clear APR benchmark so you can negotiate the out-the-door purchase price separately from monthly financing.',
    ],
  },
  'bmi-calculator': {
    equation: 'BMI = weight (kg) / [height (m)]²   |   US: 703 × weight (lbs) / [height (in)]²',
    equationNote: 'Adults age 20+ are classified against World Health Organization (WHO) screening ranges.',
    table: {
      caption: 'World Health Organization (WHO) Adult BMI Classification',
      headers: ['WHO Category', 'BMI Range (kg/m²)', 'General Screening Interpretation'],
      rows: [
        ['Underweight', '< 18.5', 'May indicate insufficient caloric intake or underlying condition'],
        ['Normal weight', '18.5 – 24.9', 'Standard healthy population reference range'],
        ['Overweight', '25.0 – 29.9', 'Elevated weight relative to height; evaluate waist & muscle mass'],
        ['Obesity Class I', '30.0 – 34.9', 'Higher cardiometabolic screening risk tier'],
        ['Obesity Class II', '35.0 – 39.9', 'Significant clinical risk tier; medical review advised'],
        ['Obesity Class III', '≥ 40.0', 'High clinical risk tier'],
      ],
    },
    inDepthParagraphs: [
      'Originally developed by Belgian mathematician Adolphe Quetelet in the 1830s, BMI remains the fastest population-wide weight screening metric because it requires only weight and height.',
      'Because BMI does not separate lean skeletal muscle from visceral fat or bone density, athletes and older adults should pair BMI with waist circumference or body fat percentage estimates.',
    ],
  },
  'scientific-calculator': {
    equation: 'sin²(θ) + cos²(θ) = 1   |   log_b(x) = ln(x) / ln(b)   |   nCr = n! / (r!(n−r)!)',
    equationNote: 'CalcQuick cleans floating-point noise below 10⁻¹⁴ and supports DEG, RAD, and GRAD.',
    table: {
      caption: 'Exact Reference Trigonometric & Combinatorial Benchmarks',
      headers: ['Angle (DEG)', 'Angle (RAD)', 'sin(θ)', 'cos(θ)', 'tan(θ)'],
      rows: [
        ['0°', '0', '0', '1', '0'],
        ['30°', 'π/6', '0.5 (1/2)', '0.866025 (√3/2)', '0.577350 (1/√3)'],
        ['45°', 'π/4', '0.707107 (√2/2)', '0.707107 (√2/2)', '1'],
        ['60°', 'π/3', '0.866025 (√3/2)', '0.5 (1/2)', '1.732051 (√3)'],
        ['90°', 'π/2', '1', '0', 'Undefined'],
      ],
    },
    inDepthParagraphs: [
      'Modern engineering workflows frequently combine algebraic expressions, trigonometric conversions, linear equation solving, derivatives, and base conversions.',
      'Switch between DEG (360° circle), RAD (2π circle), and GRAD (400 gon circle) before evaluating trigonometric functions, and use the History Tape to audit multi-step computations.',
    ],
  },
  'gpa-calculator': {
    equation: 'GPA = Σ (Course Credits × Grade Point Value) ÷ Σ (Attempted GPA Credits)',
    equationNote: 'On a standard 4.0 unweighted/credit-weighted U.S. transcript scale, A = 4.0, A− = 3.7, B+ = 3.3, B = 3.0.',
    table: {
      caption: 'Standard 4.0 Letter Grade to Quality Point Scale',
      headers: ['Letter Grade', 'Typical % Range', 'Grade Point Value', '3-Credit Quality Points'],
      rows: [
        ['A / A+', '93% – 100%', '4.0', '12.0'],
        ['A−', '90% – 92%', '3.7', '11.1'],
        ['B+', '87% – 89%', '3.3', '9.9'],
        ['B', '83% – 86%', '3.0', '9.0'],
        ['B−', '80% – 82%', '2.7', '8.1'],
        ['C+', '77% – 79%', '2.3', '6.9'],
        ['C', '73% – 76%', '2.0', '6.0'],
      ],
    },
    inDepthParagraphs: [
      'Credit weighting ensures high-hour laboratory or core courses count proportionally more than 1-credit seminars when computing both semester and cumulative GPA.',
      'To project cumulative GPA, combine prior completed GPA credits × prior GPA with your current term quality points before dividing by combined GPA credits.',
    ],
  },
  'standard-deviation-calculator': {
    equation: 'Sample SD: s = √[ Σ(xᵢ − x̄)² / (n − 1) ]   |   Population SD: σ = √[ Σ(xᵢ − μ)² / N ]',
    equationNote: 'Dividing by (n − 1) applies Bessel’s correction to provide an unbiased variance estimate from sample subsets.',
    table: {
      caption: 'Sample vs. Population Standard Deviation Decision Guide',
      headers: ['Metric', 'Divisor', 'When to Choose'],
      rows: [
        ['Sample Standard Deviation (s)', 'n − 1', 'Data comes from a survey, clinical sample, or quality-control batch'],
        ['Population Standard Deviation (σ)', 'N', 'Dataset contains every member of the entire group being studied'],
        ['Variance (s² or σ²)', 'n − 1 or N', 'Squared spread used in ANOVA, portfolio risk, and statistical modeling'],
      ],
    },
    inDepthParagraphs: [
      'Standard deviation expresses typical dispersion in the exact same units as your original data, making it easier to interpret than variance.',
      'For bell-shaped normal distributions, roughly 68% of observations fall within ±1 standard deviation of the mean and 95% within ±2 standard deviations.',
    ],
  },
  'compound-interest-calculator': {
    equation: 'A = P(1 + r/n)^(nt) + PMT × [ ((1 + r/n)^(nt) − 1) / (r/n) ]',
    equationNote: 'Where P is starting principal, r is nominal annual rate, n is compounding periods per year, t is years, and PMT is recurring deposit.',
    table: {
      caption: 'How Compounding Frequency Affects $10,000 at 7% Nominal Rate Over 10 Years',
      headers: ['Compounding Frequency', 'n / Year', 'Effective Annual Yield', 'Ending Balance'],
      rows: [
        ['Annual', '1', '7.000%', '$19,671.51'],
        ['Quarterly', '4', '7.186%', '$20,015.97'],
        ['Monthly', '12', '7.229%', '$20,096.61'],
        ['Daily', '365', '7.250%', '$20,136.18'],
      ],
    },
    inDepthParagraphs: [
      'Compounding turns prior earned interest into interest-bearing principal, causing total growth to curve upward rather than climb in a straight line.',
      'You can also estimate doubling time rapidly with the Rule of 72: divide 72 by your annual percentage yield (e.g., 72 ÷ 8% ≈ 9 years).',
    ],
  },
  'calorie-calculator': {
    equation: 'TDEE = [ 10 × weight(kg) + 6.25 × height(cm) − 5 × age + S ] × PAL',
    equationNote: 'Mifflin-St Jeor constant S = +5 for males and −161 for females; PAL ranges from 1.2 (sedentary) to 1.9 (extra active).',
    table: {
      caption: 'Evidence-Based Daily Calorie Adjustments Relative to Maintenance (TDEE)',
      headers: ['Nutrition Goal', 'Daily Calorie Adjustment', 'Typical Weekly Pace'],
      rows: [
        ['Maintain Weight', '0 kcal (100% TDEE)', 'Weight-stable equilibrium'],
        ['Mild Fat Loss', '−250 kcal / day', '~0.25 kg (0.5 lb) / week'],
        ['Steady Fat Loss', '−500 kcal / day', '~0.45 kg (1.0 lb) / week'],
        ['Lean Muscle Gain', '+250 to +350 kcal / day', 'Gradual hypertrophy with minimal fat'],
      ],
    },
    inDepthParagraphs: [
      'Estimating Total Daily Energy Expenditure establishes an informed baseline; tracking body-weight averages across 14–21 days reveals how your individual metabolism responds.',
      'Avoid dropping intake significantly below your Resting BMR without medical supervision, as overly steep deficits reduce training output and lean tissue retention.',
    ],
  },
  'percentage-calculator': {
    equation: 'P% of V = (P / 100) × V   |   % Change = [ (New − Old) / |Old| ] × 100',
    equationNote: 'Notice that a +20% increase followed by a −20% drop leaves 1.20 × 0.80 = 0.96 (−4% net), not the starting value.',
    table: {
      caption: 'Common Mental & Business Percentage Benchmarks',
      headers: ['Percentage', 'Exact Fraction', 'Decimal Multiplier'],
      rows: [
        ['5%', '1 / 20', '0.05'],
        ['12.5%', '1 / 8', '0.125'],
        ['20%', '1 / 5', '0.20'],
        ['25%', '1 / 4', '0.25'],
        ['33.33%', '1 / 3', '0.3333...'],
      ],
    },
    inDepthParagraphs: [
      'Percentage change measures directional shift relative to the starting number, whereas percentage difference divides the absolute difference by the average of two symmetric numbers.',
      'Always verify which baseline number sits in the denominator before comparing growth rates or margin changes.',
    ],
  },
  'discount-calculator': {
    equation: 'Final Price = List Price × (1 − d₁) × (1 − d₂) × (1 + Tax Rate)',
    equationNote: 'Successive promo codes multiply sequentially rather than adding together.',
    table: {
      caption: 'Effective Discount of Stacked Coupons vs. Naive Addition',
      headers: ['First Sale %', 'Extra Coupon %', 'True Combined Off', 'Price on $100'],
      rows: [
        ['20% off', '+10% extra', '28.0% total off', '$72.00'],
        ['25% off', '+20% extra', '40.0% total off', '$60.00'],
        ['30% off', '+15% extra', '40.5% total off', '$59.50'],
        ['50% off', '+20% extra', '60.0% total off', '$40.00'],
      ],
    },
    inDepthParagraphs: [
      'Retail checkout systems apply an extra coupon percentage against the already-discounted subtotal, which is why "30% off + extra 20% off" equals 44% total savings rather than 50%.',
      'Toggle sales tax in CalcQuick to compare total out-the-door checkout cost across promotions.',
    ],
  },
  'sales-tax-calculator': {
    equation: 'Gross = Net × (1 + r)   |   Reverse Net = Gross ÷ (1 + r)',
    equationNote: 'Divide tax-inclusive receipts by (1 + rate) instead of multiplying Gross × rate.',
    table: {
      caption: 'Forward vs. Reverse Tax Example on a $100.00 Base Item',
      headers: ['Tax / VAT Rate', 'Pre-Tax Net', 'Tax Portion', 'Total Receipt'],
      rows: [
        ['5.00%', '$100.00', '$5.00', '$105.00'],
        ['7.25%', '$100.00', '$7.25', '$107.25'],
        ['8.25%', '$100.00', '$8.25', '$108.25'],
        ['20.00% (VAT)', '$100.00', '$20.00', '$120.00'],
      ],
    },
    inDepthParagraphs: [
      'Multiplying a tax-inclusive receipt total by 8% and subtracting yields $99.36 instead of $100.00 because the tax percentage was originally added on top of $100.00.',
      'Use Reverse Tax mode anytime you need to record the exact pre-tax expense line for bookkeeping or VAT filings.',
    ],
  },
  'image-size-reducer': {
    equation: 'Target Bytes = Target KB × 1,024   (Binary Search q ∈ [0.08, 0.96], 0.12 fallback)',
    equationNote: 'Runs 7 quality iterations per pass across up to 6 resolution-scaling steps (0.72× width down to 64 px minimum) until bytes fit your KB cap.',
    table: {
      caption: 'Typical Portal Upload File Size Limits',
      headers: ['Portal / Application Type', 'Common Limit', 'Recommended Output'],
      rows: [
        ['Government / Exam ID Photo', '20 KB – 50 KB', 'JPEG at 20K or 50K preset'],
        ['Passport & Visa Forms', '50 KB – 200 KB', 'JPEG at 100K preset'],
        ['Job Resume / Avatar', '100 KB – 500 KB', 'JPEG or WebP at 200K preset'],
        ['E-Commerce Product Page', '< 150 KB', 'WebP for crisp edges & speed'],
      ],
    },
    inDepthParagraphs: [
      'Online application forms often reject photos that exceed strict 20 KB, 50 KB, or 100 KB limits while still requiring sharp legibility.',
      'If hitting a strict limit like 20 KB requires softer compression than full resolution allows, CalcQuick gradually scales pixel dimensions downward automatically while keeping aspect ratio intact.',
    ],
  },
  'audio-converter': {
    equation: 'Uncompressed PCM Bitrate = Sample Rate × Bit Depth × Channels   (44,100 × 16 × 2 = 1,411.2 kbps)',
    equationNote: 'MP3 psychoacoustic encoding reduces 1,411 kbps WAV streams by 75%–95% with minimal perceived loss.',
    table: {
      caption: 'Recommended MP3 Bitrates by Recording Type',
      headers: ['Content Type', 'Bitrate & Channels', 'Approx. Size / Min', 'Use Case'],
      rows: [
        ['Spoken Voice / Podcast', '64–96 kbps Mono', '480–720 KB/min', 'Lectures, voice notes, audiobooks'],
        ['General Web Music', '128–192 kbps Stereo', '0.96–1.44 MB/min', 'Balanced clarity & fast downloads'],
        ['Archival / Critical Listening', '320 kbps Stereo', '2.40 MB/min', 'Highest standard CBR MP3 fidelity'],
      ],
    },
    inDepthParagraphs: [
      'Converting uncompressed PCM WAV files to MP3 locally lets you shrink huge studio exports for email, podcasts, or LMS platforms without uploading private audio.',
      'When speech recordings only use one microphone, checking "Mix down to Mono" doubles encoding efficiency cleanly.',
    ],
  },
  'background-remover': {
    table: {
      caption: 'Recommended Background Removal & Export Presets by Subject',
      headers: ['Subject Type', 'Detection Mode', 'Tolerance / Smoothness', 'Best Export Format'],
      rows: [
        ['Studio Product on Plain Backdrop', 'Auto Edge Flood', '28–38% / 2–4 px', 'Transparent PNG or WebP'],
        ['Headshot / Portrait with Hair Edge', 'Auto Edge Flood + Restore Brush', '24–34% / 4–6 px', 'PNG with Soft Alpha'],
        ['Logo / Icon with Interior Holes', 'Click Color Remover (Eyedropper)', '22–32% / 1–2 px', 'PNG (Sharp Transparency)'],
        ['Marketplace Listing Replacement', 'Auto Edge Flood + White Backdrop', '30–36% / 3 px', 'JPEG or WebP (Solid White)'],
      ],
    },
    inDepthParagraphs: [
      'CalcQuick evaluates perceptual color distance from sampled perimeter pixels and blends alpha cleanly across edge feather pixels to avoid harsh pixelated haloes.',
      'Switch to the Restore or Erase brush whenever a foreground sleeve or rim shares colors with a studio backdrop.',
    ],
  },
  'image-editor': {
    table: {
      caption: 'Image Redaction & Watermarking Guidelines',
      headers: ['Layer Type', 'Recommended Settings', 'Primary Purpose'],
      rows: [
        ['Tiled Diagonal Watermark', '18–28% opacity, -25° angle', 'Copyright proofing across entire canvas'],
        ['Privacy Mosaic Blur Box', '12–20 px pixel block size', 'Irreversible pixelation of names, plates & keys'],
        ['Callout Highlight Box', '3–5 px bold stroke (#ef4444 or #23832b)', 'Drawing reader attention inside UI docs'],
        ['Text Caption Label', '24–36 px bold sans-serif', 'Quick step labels and annotations'],
      ],
    },
    inDepthParagraphs: [
      'Pixelation averages RGBA values inside grid cells rather than stacking translucent color bars, preventing recoverable text leakage.',
    ],
  },
  'pdf-signer': {
    table: {
      caption: 'Standard PDF Page Coordinates & Signature Placement Benchmarks',
      headers: ['Standard Page Size', 'Dimensions (Points)', 'Typical Signature Box Width'],
      rows: [
        ['US Letter (8.5 × 11 in)', '612 × 792 pt', '140–175 pt (23–28% width)'],
        ['A4 (210 × 297 mm)', '595 × 842 pt', '135–170 pt (23–28% width)'],
        ['Footer Bottom Margin', 'Y: 10% – 18% from bottom', 'Standard signature & date line zone'],
      ],
    },
    inDepthParagraphs: [
      'Coordinates map proportionally from the bottom-left origin of PDF user space, keeping signature sizing consistent across mixed A4 and US Letter packets.',
    ],
  },
  'markdown-editor': {
    table: {
      caption: 'Markdown Syntax Quick Reference Supported Live',
      headers: ['Element', 'Markdown Syntax', 'Rendered Output'],
      rows: [
        ['Headings H1–H6', '# Title / ## Section', 'Semantic <h1>..<h6> tags'],
        ['Task Checklist', '- [x] Done / - [ ] Open', 'Formatted completion checkboxes'],
        ['Code Fence', '```ts ... ```', 'Monospace <pre><code> block'],
        ['Tables', '| Col A | Col B |', 'Styled HTML <table>'],
      ],
    },
    inDepthParagraphs: [
      'Every input character is sanitized before HTML generation so untrusted snippets pasted into your draft never execute inline scripts.',
    ],
  },
  'css-gradient-editor': {
    table: {
      caption: 'CSS Visual Surface Properties Reference',
      headers: ['Studio Module', 'Primary CSS Properties', 'Browser Support Notes'],
      rows: [
        ['Linear & Radial Gradients', 'background: linear-gradient(...) / radial-gradient(...)', 'Hardware-accelerated across all browsers'],
        ['Layered Shadows', 'box-shadow: X Y blur spread rgba(...)', 'Keep alpha 0.15–0.32 for natural depth'],
        ['Glassmorphism Card', 'backdrop-filter: blur(...) saturate(...) + rgba fill', 'Pairs best over vibrant multi-stop backdrops'],
      ],
    },
    inDepthParagraphs: [
      'Use multi-layered soft shadows with slight negative spread and dark slate RGBA values rather than harsh pure-black opacity for crisp UI elevation.',
    ],
  },
  'date-calculator': {
    equation: 'Elapsed Days = (End UTC Timestamp − Start UTC Timestamp) ÷ 86,400,000',
    equationNote: 'Computing differences in UTC avoids 1-hour Daylight Saving Time shifts that can otherwise skew whole-day counts.',
    table: {
      caption: 'Common Calendar Time-Span Reference Constants',
      headers: ['Period', 'Exact or Average Duration', 'Calendar Notes'],
      rows: [
        ['1 Standard Year', '365 days (52 weeks + 1 day)', 'Divides into 12 calendar months'],
        ['1 Leap Year', '366 days (52 weeks + 2 days)', 'Feb 29 added when year ÷ 4 (century rules apply)'],
        ['Average Month', '30.4369 days (365.2425 ÷ 12)', 'Gregorian 400-year mean cycle'],
        ['1 Business Week', '5 weekdays (Mon–Fri)', 'Excludes Saturday & Sunday weekend days'],
      ],
    },
    inDepthParagraphs: [
      'Gregorian leap years occur in years divisible by 4, except century years not divisible by 400 (so 2000 was a leap year, while 1900 and 2100 are not).',
      'Always compare date spans in UTC midnight coordinates when counting deadlines, project days, or contract terms across Daylight Saving Time transitions.',
    ],
  },
};

export const CATEGORY_REFERENCE_BY_ID: Record<string, ReferenceTableSpec> = {
  'financial-calculators': {
    caption: 'Standard Financial Mathematics Equations Used Across CalcQuick',
    headers: ['Metric', 'Formula', 'Primary Use Case'],
    rows: [
      ['Fixed Monthly Payment', 'P × r(1+r)ⁿ / ((1+r)ⁿ − 1)', 'Mortgages, Auto Loans & EMIs'],
      ['Compound Growth', 'P(1 + r/k)^(kt)', 'Investments, 401(k) & Savings'],
      ['Present Value Annuity', 'PMT × (1 − (1+r)^−n) / r', 'Retirement Income Payouts'],
      ['Effective Annual Rate', '(1 + r/k)^k − 1', 'Comparing Nominal Loan APRs'],
    ],
  },
  'health-calculators': {
    caption: 'Physical Activity Level (PAL) Multipliers Applied to Resting BMR',
    headers: ['Activity Tier', 'Multiplier', 'Weekly Lifestyle Profile'],
    rows: [
      ['Sedentary', '× 1.200', 'Desk-bound workday with minimal deliberate exercise'],
      ['Lightly Active', '× 1.375', 'Light exercise or sports 1–3 days per week'],
      ['Moderately Active', '× 1.550', 'Moderate training or active job 3–5 days per week'],
      ['Very Active', '× 1.725', 'Hard structured exercise 6–7 days per week'],
      ['Extra Active', '× 1.900', 'Physical labor occupation plus daily intense training'],
    ],
  },
  'math-calculators': {
    caption: 'Mathematical Constants & Order of Precedence Hierarchy',
    headers: ['Priority', 'Operator / Construct', 'Example'],
    rows: [
      ['1 (Highest)', 'Parentheses & Function Calls', '(3 + 4), sin(30), sqrt(16)'],
      ['2', 'Postfixes (Factorial & Percent)', '5! = 120, 25% = 0.25'],
      ['3', 'Exponentiation (Right-Associative)', '2^3^2 = 512'],
      ['4', 'Unary Sign & Implicit Multiplication', '−x², 2pi, 3(x + 1)'],
      ['5', 'Multiplication & Division', '×, ÷, mod'],
      ['6 (Lowest)', 'Addition & Subtraction', '+, −'],
    ],
  },
  'image-tools': {
    caption: 'Comparison of Web Image Formats (JPG, PNG, WebP)',
    headers: ['Format', 'Compression Type', 'Alpha Transparency', 'Best Suited For'],
    rows: [
      ['WebP', 'Lossy or Lossless', 'Yes', 'Modern websites, photos & transparent UI graphics'],
      ['JPEG / JPG', 'Lossy', 'No', 'Legacy email attachments & standard photography'],
      ['PNG', 'Lossless', 'Yes', 'Sharp diagrams, screenshots, icons & crisp text'],
    ],
  },
  'pdf-tools': {
    caption: 'Client-Side PDF Processing Operations Supported Without Server Uploads',
    headers: ['Operation', 'Underlying Modification', 'Privacy Guarantee'],
    rows: [
      ['Merge & Organize', 'Copies & reorders page trees via pdf-lib', '100% browser memory only'],
      ['Images to PDF', 'Embeds JPEG/PNG streams natively on A4/Letter/Fit pages', 'Zero remote file transfer'],
      ['Watermark & Numbers', 'Stamps vector text overlays & “Page X of Y” footers', 'Lossless vector text'],
      ['Metadata Scrubbing', 'Clears Title, Author, Subject, Creator & Keywords tags', 'Re-serialized locally'],
    ],
  },
  'audio-tools': {
    caption: 'Typical File Size Comparison: Uncompressed WAV vs. Compressed MP3 (Per Minute of Audio)',
    headers: ['Format / Bitrate', 'Channels', 'Data Rate', 'Size Per Minute'],
    rows: [
      ['PCM WAV (44.1 kHz, 16-bit)', 'Stereo', '1,411 kbps', '~10.1 MB / min'],
      ['MP3 (320 kbps)', 'Stereo', '320 kbps', '~2.4 MB / min'],
      ['MP3 (192 kbps)', 'Stereo', '192 kbps', '~1.4 MB / min'],
      ['MP3 (128 kbps)', 'Stereo', '128 kbps', '~960 KB / min'],
      ['MP3 (64 kbps Voice)', 'Mono', '64 kbps', '~480 KB / min'],
    ],
  },
  'video-tools': {
    caption: 'Supported Local Video & Audio Extraction Specifications',
    headers: ['Input Container', 'Supported Audio Export', 'Output Options', 'Compliance Rule'],
    rows: [
      ['Local MP4 / MOV / WebM', 'MP3 (128–320 kbps) or WAV', 'Playable preview + download', 'Local authorized files only'],
      ['Local Video Frames', 'Full-Resolution PNG Still', 'Native frame dimensions', 'Zero server upload'],
    ],
  },
  'converters': {
    caption: 'Decimal SI vs. Binary IEC Digital Storage Standards',
    headers: ['Decimal (SI)', 'Value in Bytes', 'Binary (IEC)', 'Value in Bytes'],
    rows: [
      ['1 Kilobyte (KB)', '1,000 B (10³)', '1 Kibibyte (KiB)', '1,024 B (2¹⁰)'],
      ['1 Megabyte (MB)', '1,000,000 B (10⁶)', '1 Mebibyte (MiB)', '1,048,576 B (2²⁰)'],
      ['1 Gigabyte (GB)', '1,000,000,000 B (10⁹)', '1 Gibibyte (GiB)', '1,073,741,824 B (2³⁰)'],
      ['1 Terabyte (TB)', '10¹² B', '1 Tebibyte (TiB)', '2⁴⁰ B (~1.0995 × 10¹² B)'],
    ],
  },
  'text-tools': {
    caption: 'Common Text, SEO & Social Character / Word Length Benchmarks',
    headers: ['Content Format', 'Recommended Length', 'Practical Note'],
    rows: [
      ['SEO Title Tag', '50 – 60 characters', 'Prevents mid-word truncation in search snippets'],
      ['Meta Description', '140 – 155 characters', 'Fits cleanly on desktop and most mobile cards'],
      ['Standard Reading Pace', '200 – 250 words / min', 'Used to estimate article reading time'],
      ['Standard Speaking Pace', '130 – 150 words / min', 'Baseline for presentations and video scripts'],
    ],
  },
  'productivity-tools': {
    caption: 'Common Focus Interval & Reference Calibration Standards',
    headers: ['Workflow / Standard', 'Baseline Value', 'Recommended Usage'],
    rows: [
      ['Classic Pomodoro', '25 min focus / 5 min break', '4 cycles followed by a 15–30 min long break'],
      ['Deep-Work Block', '50 min focus / 10 min break', 'Best for writing, coding, or analytical tasks'],
      ['ISO/IEC 7810 ID-1 Card', '85.60 × 53.98 mm (3.370 × 2.125 in)', 'Standard bank card used to calibrate screen rulers'],
      ['Standard CSS DPI', '96 px per inch', 'Nominal assumption; actual monitor PPI varies'],
    ],
  },
  'developer-tools': {
    caption: 'Common Web Encoding, Formatting & Identifier Specifications',
    headers: ['Standard / Format', 'Key Rule or Overhead', 'Primary Developer Use Case'],
    rows: [
      ['JSON (RFC 8259)', 'Double-quoted keys, no trailing commas', 'REST APIs, config files & data exchange'],
      ['Base64 (RFC 4648)', '+33% size overhead (4 chars per 3 bytes)', 'Binary-safe UTF-8 / data URI encoding'],
      ['URL Percent-Encoding', 'Encodes reserved chars as %XX UTF-8 hex', 'Safe query strings & path segments'],
      ['UUID v4 (RFC 4122)', '122 random bits (36-char hyphenated string)', 'Client-side database keys & request IDs'],
    ],
  },
  'generators': {
    caption: 'Password Entropy & Generator Security Benchmarks',
    headers: ['Configuration', 'Approx. Pool Size', 'Entropy (Bits)', 'Typical Use Case'],
    rows: [
      ['12 chars, lower + digits', '36 chars', '~62 bits', 'Low-risk PINs or temporary codes'],
      ['16 chars, mixed + digits + symbols', '94 chars', '~105 bits', 'Strong unique login credentials'],
      ['20 chars, mixed + digits + symbols', '94 chars', '~131 bits', 'High-value accounts & password vaults'],
      ['QR Error Correction (L / M / Q / H)', '7% / 15% / 25% / 30%', 'Recovery %', 'Choose M for digital screens, H for print'],
    ],
  },
};

export const LAST_VERIFIED_ISO = '2026-12-17';
export const LAST_VERIFIED_DISPLAY = 'December 17, 2026';

export const TOOL_OFFICIAL_SOURCES_BY_ID: Record<string, OfficialSource[]> = {
  'mortgage-calculator': [
    {
      label: 'Consumer Financial Protection Bureau (CFPB) — Owning a Home Guide',
      url: 'https://www.consumerfinance.gov/owning-a-home/',
    },
    {
      label: 'Consumer Financial Protection Bureau (CFPB) — What is a mortgage?',
      url: 'https://www.consumerfinance.gov/ask-cfpb/what-is-a-mortgage-en-99/',
    },
  ],
  'auto-loan-calculator': [
    {
      label: 'Consumer Financial Protection Bureau (CFPB) — Auto Loans',
      url: 'https://www.consumerfinance.gov/consumer-tools/auto-loans/',
    },
  ],
  'credit-card-payoff-calculator': [
    {
      label: 'Consumer Financial Protection Bureau (CFPB) — Credit Cards',
      url: 'https://www.consumerfinance.gov/consumer-tools/credit-cards/',
    },
  ],
  'retirement-calculator': [
    {
      label: 'Consumer Financial Protection Bureau (CFPB) — Planning for Retirement',
      url: 'https://www.consumerfinance.gov/consumer-tools/retirement/',
    },
  ],
  'overtime-calculator': [
    {
      label: 'U.S. Department of Labor — Wage and Hour Division (Overtime Pay)',
      url: 'https://www.dol.gov/agencies/whd/overtime',
    },
  ],
  'salary-calculator': [
    {
      label: 'U.S. Department of Labor — Wage and Hour Division (Overtime Pay & Wage Rules)',
      url: 'https://www.dol.gov/agencies/whd/overtime',
    },
  ],
  'bmi-calculator': [
    {
      label: 'World Health Organization (WHO) — Adult BMI Screening Fact Sheet',
      url: 'https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight',
    },
    {
      label: 'CDC — Adult BMI Categories',
      url: 'https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html',
    },
    {
      label: 'NIH NHLBI — Body Mass Index Clinical Guide',
      url: 'https://www.nhlbi.nih.gov/calculate-your-bmi',
    },
  ],
  'ideal-weight-calculator': [
    {
      label: 'CDC — Adult BMI Categories',
      url: 'https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html',
    },
    {
      label: 'NIH NHLBI — Body Mass Index Clinical Guide',
      url: 'https://www.nhlbi.nih.gov/calculate-your-bmi',
    },
  ],
  'body-fat-calculator': [
    {
      label: 'CDC — Adult BMI & Body Composition Context',
      url: 'https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html',
    },
  ],
  'calorie-calculator': [
    {
      label: 'U.S. Dietary Guidelines for Americans',
      url: 'https://www.dietaryguidelines.gov/',
    },
  ],
  'bmr-calculator': [
    {
      label: 'U.S. Dietary Guidelines for Americans',
      url: 'https://www.dietaryguidelines.gov/',
    },
  ],
  'tdee-calculator': [
    {
      label: 'U.S. Dietary Guidelines for Americans',
      url: 'https://www.dietaryguidelines.gov/',
    },
  ],
  'water-intake-calculator': [
    {
      label: 'U.S. Dietary Guidelines for Americans',
      url: 'https://www.dietaryguidelines.gov/',
    },
  ],
  'due-date-calculator': [
    {
      label: 'ACOG — How Your Fetus Grows During Pregnancy',
      url: 'https://www.acog.org/womens-health/faqs/how-your-fetus-grows-during-pregnancy',
    },
  ],
};

export const CATEGORY_OFFICIAL_SOURCES_BY_ID: Record<string, OfficialSource[]> = {
  'financial-calculators': [
    {
      label: 'Consumer Financial Protection Bureau (CFPB) — Consumer Loan & Credit Guides',
      url: 'https://www.consumerfinance.gov/owning-a-home/',
    },
  ],
  'health-calculators': [
    {
      label: 'CDC — Adult BMI & Screening Guidelines',
      url: 'https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html',
    },
  ],
};

export function getOfficialSourcesForTool(toolId: string, categoryId: string): OfficialSource[] {
  return TOOL_OFFICIAL_SOURCES_BY_ID[toolId] ?? CATEGORY_OFFICIAL_SOURCES_BY_ID[categoryId] ?? [];
}

export function getDeepReferenceForTool(toolId: string, categoryId: string): ToolDeepReference | null {
  if (TOOL_DEEP_REFERENCE_BY_ID[toolId]) return TOOL_DEEP_REFERENCE_BY_ID[toolId];
  const catTable = CATEGORY_REFERENCE_BY_ID[categoryId];
  if (!catTable) return null;
  return {
    table: catTable,
    inDepthParagraphs: [
      'Every calculator and utility on CalcQuick validates input bounds in real time and executes deterministically inside your browser so numbers update immediately without waiting on remote servers.',
      'Use the side-by-side reference benchmarks above to verify how standard inputs, conversion factors, or classification cutoffs map to real-world ranges.',
    ],
  };
}
