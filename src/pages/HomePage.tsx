import { useEffect } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Calculator,
  Code2,
  Eye,
  FileSignature,
  HeartPulse,
  HelpCircle,
  Image as ImageIcon,
  Landmark,
  ShieldCheck,
  Sigma,
  Smartphone,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ScientificCalculator } from '../components/ScientificCalculator';
import { ToolSearchBar } from '../components/ToolSearchBar';
import { FaqAccordion } from '../components/FaqAccordion';
import { AdSlot } from '../components/AdSlot';
import { TOOLS_REGISTRY } from '../data/toolsRegistry';
import { CATEGORY_REFERENCE_BY_ID, TOOL_DEEP_REFERENCE_BY_ID } from '../data/toolReferenceContent';
import { ARTICLES } from '../data/articles';
import { Link } from '../context/RouterContext';
import { applyPageMeta } from '../lib/seo';
import { getArticleCategoryIcon } from '../lib/categoryIcons';

const HOME_FAQS = [
  {
    question: 'Are CalcQuick calculators and file utilities completely free to use?',
    answer:
      'Yes. Every calculator, converter, and browser-based image, PDF, audio, video, and developer utility on CalcQuick is free with no account sign-up required.',
  },
  {
    question: 'Do image, PDF, or audio files get uploaded to a server?',
    answer:
      'No. Image compression, PDF merging/splitting, audio trimming, video frame extraction, and JSON/Base64 formatting run locally inside your browser tab.',
  },
  {
    question: 'How does CalcQuick verify calculation accuracy?',
    answer:
      'Core formulas—including fixed-rate mortgage and auto amortization, Mifflin-St Jeor BMR, U.S. Navy body fat, WHO BMI, continued fractions, and trigonometric evaluations—are decoupled into tested TypeScript modules and documented transparently on every tool page.',
  },
  {
    question: 'Can health or financial calculators replace professional advice?',
    answer:
      'No. Health and financial calculators provide educational estimates based on standard formulas. Always verify major medical or financial decisions with a qualified professional.',
  },
];

function DirectoryIcon({ kind }: { kind: 'finance' | 'health' | 'math' | 'tools' }) {
  const cls = 'w-7 h-7 text-[#003366] dark:text-slate-200 shrink-0';
  if (kind === 'finance') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={cls} aria-hidden="true">
        <rect x="3" y="4" width="22" height="20" rx="3" stroke="currentColor" strokeWidth="1.75" />
        <path d="M8 18v-4M14 18v-7M20 18v-9" stroke="#23832b" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'health') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={cls} aria-hidden="true">
        <circle cx="14" cy="14" r="10.5" stroke="currentColor" strokeWidth="1.75" />
        <path d="M7.5 14.5h3.2l2-4.5 2.8 7 1.9-3.5h3.1" stroke="#23832b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === 'math') {
    return (
      <svg viewBox="0 0 28 28" fill="none" className={cls} aria-hidden="true">
        <rect x="3.5" y="3.5" width="21" height="21" rx="3" stroke="currentColor" strokeWidth="1.75" />
        <path d="M9 10h4M11 8v4M15.5 10h3.5M9 17.5h10M9 20h10" stroke="#23832b" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 28" fill="none" className={cls} aria-hidden="true">
      <rect x="4" y="4" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <rect x="15.5" y="4" width="8.5" height="8.5" rx="2" stroke="#23832b" strokeWidth="1.75" />
      <rect x="4" y="15.5" width="8.5" height="8.5" rx="2" stroke="#23832b" strokeWidth="1.75" />
      <rect x="15.5" y="15.5" width="8.5" height="8.5" rx="2" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

export function HomePage() {
  useEffect(() => {
    applyPageMeta({
      title: 'CalcQuick — Free Online Calculators & Browser Utilities',
      description:
        'Free online scientific, mortgage, auto loan, retirement, BMI, body fat, and fraction calculators, plus local browser PDF, image, and developer tools.',
      canonicalPath: '/',
      jsonLdExtra: [
        {
          '@type': 'Organization',
          name: 'CalcQuick',
          url: 'https://calcquick.online',
        },
        {
          '@type': 'WebSite',
          name: 'CalcQuick',
          url: 'https://calcquick.online',
          potentialAction: {
            '@type': 'SearchAction',
            target: 'https://calcquick.online/calculators?q={search_term_string}',
            'query-input': 'required name=search_term_string',
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: HOME_FAQS.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        },
      ],
    });
  }, []);

  const financialTools = TOOLS_REGISTRY.filter((t) => t.categoryId === 'financial-calculators');
  const healthTools = TOOLS_REGISTRY.filter((t) => t.categoryId === 'health-calculators');
  const mathAndTimeTools = [
    ...TOOLS_REGISTRY.filter((t) => t.categoryId === 'math-calculators'),
    ...TOOLS_REGISTRY.filter((t) => t.categoryId === 'productivity-tools'),
  ];
  const fileMediaTools = TOOLS_REGISTRY.filter(
    (t) =>
      t.categoryId === 'image-tools' ||
      t.categoryId === 'pdf-tools' ||
      t.categoryId === 'audio-tools' ||
      t.categoryId === 'video-tools'
  );
  const devTextTools = TOOLS_REGISTRY.filter(
    (t) => t.categoryId === 'developer-tools' || t.categoryId === 'text-tools'
  );
  const converterGenTools = TOOLS_REGISTRY.filter(
    (t) => t.categoryId === 'converters' || t.categoryId === 'generators'
  );

  const featuredArticles = ARTICLES.slice(0, 3);
  const financeEquations = CATEGORY_REFERENCE_BY_ID['financial-calculators'];
  const bmiRef = TOOL_DEEP_REFERENCE_BY_ID['bmi-calculator'];

  return (
    <div className="pb-12">
      {/* HERO BAND: Scientific Calculator on top, centered CalcQuick title, description & search underneath */}
      <section className="bg-[#E7EFF6] dark:bg-[#0D1526] border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6 pb-8 sm:pb-10 space-y-6">
          <ScientificCalculator />

          <div className="mx-auto max-w-2xl text-center space-y-3 pt-1">
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#003366] dark:text-white text-balance">
              CalcQuick — Instant Answers. Everyday Tools.
            </h1>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              Fast calculators for math, finance, and health plus private browser tools for PDFs, images, audio, and code—with zero sign-up.
            </p>
            <div className="pt-1 max-w-xl mx-auto text-left">
              <ToolSearchBar centered placeholder="Search calculators & tools..." />
            </div>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-300">
              <Link
                href="/calculators/mortgage-calculator"
                className="inline-flex items-center gap-1 hover:text-[#003366] dark:hover:text-emerald-400 hover:underline"
              >
                <Landmark className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400" aria-hidden="true" />
                <span>Mortgage</span>
              </Link>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <Link
                href="/calculators/bmi-calculator"
                className="inline-flex items-center gap-1 hover:text-[#003366] dark:hover:text-emerald-400 hover:underline"
              >
                <HeartPulse className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400" aria-hidden="true" />
                <span>BMI</span>
              </Link>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <Link
                href="/tools/background-remover"
                className="inline-flex items-center gap-1 hover:text-[#003366] dark:hover:text-emerald-400 hover:underline"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400" aria-hidden="true" />
                <span>BG Remover</span>
              </Link>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <Link
                href="/tools/pdf-signer"
                className="inline-flex items-center gap-1 hover:text-[#003366] dark:hover:text-emerald-400 hover:underline"
              >
                <FileSignature className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400" aria-hidden="true" />
                <span>Sign PDF</span>
              </Link>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
              <Link
                href="/tools/json-formatter"
                className="inline-flex items-center gap-1 hover:text-[#003366] dark:hover:text-emerald-400 hover:underline"
              >
                <Code2 className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400" aria-hidden="true" />
                <span>JSON Formatter</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FULL 4-COLUMN TYPOGRAPHIC DIRECTORY (Click-Depth = 1 to every tool) */}
      <section className="bg-white dark:bg-[#090D16] border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-9 sm:py-12 space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
                Every Calculator &amp; Tool, One Click Away
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                All {TOOLS_REGISTRY.length} tools load instantly in your browser with transparent formulas.
              </p>
            </div>
            <Link
              href="/sitemap"
              className="text-sm font-medium text-[#003366] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0"
            >
              Browse HTML Sitemap →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
            {/* Column 1: Financial */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                <DirectoryIcon kind="finance" />
                <h3 className="font-display text-base font-bold">
                  <Link
                    href="/calculators/financial-calculators"
                    className="text-[#23832b] dark:text-emerald-400 hover:underline"
                  >
                    Financial Calculators
                  </Link>
                </h3>
              </div>
              <ul className="space-y-2 text-sm">
                {financialTools.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      href={tool.path}
                      className="text-[#003366] dark:text-slate-200 hover:text-[#23832b] dark:hover:text-emerald-400 hover:underline"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 2: Health & Fitness */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                <DirectoryIcon kind="health" />
                <h3 className="font-display text-base font-bold">
                  <Link
                    href="/calculators/health-calculators"
                    className="text-[#23832b] dark:text-emerald-400 hover:underline"
                  >
                    Fitness &amp; Health
                  </Link>
                </h3>
              </div>
              <ul className="space-y-2 text-sm">
                {healthTools.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      href={tool.path}
                      className="text-[#003366] dark:text-slate-200 hover:text-[#23832b] dark:hover:text-emerald-400 hover:underline"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3: Math, Date & Time */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                <DirectoryIcon kind="math" />
                <h3 className="font-display text-base font-bold">
                  <Link
                    href="/calculators/math-calculators"
                    className="text-[#23832b] dark:text-emerald-400 hover:underline"
                  >
                    Math, Date &amp; Time
                  </Link>
                </h3>
              </div>
              <ul className="space-y-2 text-sm">
                {mathAndTimeTools.map((tool) => (
                  <li key={tool.id}>
                    <Link
                      href={tool.path}
                      className="text-[#003366] dark:text-slate-200 hover:text-[#23832b] dark:hover:text-emerald-400 hover:underline"
                    >
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4: Image, PDF, Dev & Converters */}
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
                <DirectoryIcon kind="tools" />
                <h3 className="font-display text-base font-bold">
                  <Link
                    href="/tools"
                    className="text-[#23832b] dark:text-emerald-400 hover:underline"
                  >
                    File, Dev &amp; Converters
                  </Link>
                </h3>
              </div>
              <div className="space-y-4 text-sm">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400" aria-hidden="true" />
                    <span>Image, PDF, Audio &amp; Video</span>
                  </div>
                  <ul className="space-y-1.5">
                    {fileMediaTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={tool.path}
                          className="text-[#003366] dark:text-slate-200 hover:text-[#23832b] dark:hover:text-emerald-400 hover:underline"
                        >
                          {tool.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    <Code2 className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400" aria-hidden="true" />
                    <span>Developer &amp; Text</span>
                  </div>
                  <ul className="space-y-1.5">
                    {devTextTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={tool.path}
                          className="text-[#003366] dark:text-slate-200 hover:text-[#23832b] dark:hover:text-emerald-400 hover:underline"
                        >
                          {tool.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400" aria-hidden="true" />
                    <span>Converters &amp; Generators</span>
                  </div>
                  <ul className="space-y-1.5">
                    {converterGenTools.map((tool) => (
                      <li key={tool.id}>
                        <Link
                          href={tool.path}
                          className="text-[#003366] dark:text-slate-200 hover:text-[#23832b] dark:hover:text-emerald-400 hover:underline"
                        >
                          {tool.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-center">
            <Link
              href="/sitemap"
              className="inline-flex items-center gap-2 rounded-lg bg-[#23832b] hover:bg-[#1c6a23] px-6 py-2.5 text-sm font-semibold text-white transition-colors"
            >
              <span>All Calculators &amp; Full Directory</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 space-y-14">
        <AdSlot placement="in-content" />

        {/* STANDARD FORMULAS & CLINICAL BENCHMARKS (Authentic Reference Standards) */}
        <section className="space-y-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <Sigma className="w-5 h-5 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Core Formulas &amp; Clinical Standards</span>
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Published mathematical equations and international classification ranges behind CalcQuick tools.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {financeEquations && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="px-4 py-3 bg-[#003366] dark:bg-slate-800 text-white flex items-center justify-between gap-3">
                  <h3 className="font-display text-sm font-semibold">
                    {financeEquations.caption}
                  </h3>
                  <Link href="/calculators/financial-calculators" className="text-xs text-emerald-300 hover:underline shrink-0 whitespace-nowrap">
                    Open tools →
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      <tr>
                        {financeEquations.headers.map((h, idx) => (
                          <th key={`${h}-${idx}`} className="px-3.5 sm:px-4 py-2.5 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                      {financeEquations.rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-3.5 sm:px-4 py-2.5 ${
                                cIdx === 1 ? 'font-mono text-xs sm:text-sm whitespace-nowrap' : cIdx === 0 ? 'font-medium' : ''
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {bmiRef && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="px-4 py-3 bg-[#003366] dark:bg-slate-800 text-white flex items-center justify-between gap-3">
                  <h3 className="font-display text-sm font-semibold">
                    {bmiRef.table.caption}
                  </h3>
                  <Link href="/calculators/bmi-calculator" className="text-xs text-emerald-300 hover:underline shrink-0 whitespace-nowrap">
                    Open tool →
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      <tr>
                        {bmiRef.table.headers.map((h, idx) => (
                          <th key={`${h}-${idx}`} className="px-3.5 sm:px-4 py-2.5 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                      {bmiRef.table.rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className={`px-3.5 sm:px-4 py-2.5 ${cIdx === 1 ? 'font-mono tabular-nums whitespace-nowrap' : ''}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* HELPFUL GUIDES */}
        <section className="space-y-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
                <BookOpen className="w-5 h-5 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Formula Guides &amp; Documentation</span>
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Fact-checked explanations of equations, file formats, and calculation pitfalls.
              </p>
            </div>
            <Link href="/guides" className="text-sm font-medium text-[#003366] dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0">
              All {ARTICLES.length} guides →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredArticles.map((art) => {
              const ArtIcon = getArticleCategoryIcon(art.category);
              return (
                <Link
                  key={art.slug}
                  href={art.path}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden hover:border-[#003366] dark:hover:border-emerald-500 transition-colors flex flex-col"
                >
                  {art.image && (
                    <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <img
                        src={art.image}
                        alt={art.imageAlt ?? art.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    </div>
                  )}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <ArtIcon className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                        <span>{art.category} · {art.readTime}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-base font-semibold text-slate-950 dark:text-white group-hover:text-[#003366] dark:group-hover:text-emerald-400 leading-snug">
                        {art.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                        {art.summary}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#23832b] dark:text-emerald-400">
                      <span>Read guide</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-semibold text-slate-800 dark:text-slate-200">More popular guides:</span>
            {ARTICLES.slice(3, 8).map((art) => (
              <Link
                key={art.slug}
                href={art.path}
                className="text-[#003366] dark:text-slate-300 hover:text-[#23832b] dark:hover:text-emerald-400 hover:underline"
              >
                {art.seoTitle ? art.seoTitle.replace(/\s*\|\s*CalcQuick$/i, '') : art.title}
              </Link>
            ))}
          </div>
        </section>

        {/* ABOUT CALCQUICK */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <div className="max-w-3xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white">
              About CalcQuick
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              CalcQuick was built to give you rapid, clear answers across mathematics, personal finance, health metrics, and local file utilities—without registration walls or server file uploads.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Zap,
                title: 'Instant Local Processing',
                desc: 'Calculations, image compression, and PDF edits execute directly in your browser with zero server round-trips.',
              },
              {
                icon: ShieldCheck,
                title: 'Privacy-Conscious Design',
                desc: 'Uploaded files never leave your tab. Closing or refreshing the browser immediately releases working memory.',
              },
              {
                icon: Calculator,
                title: 'Transparent Formulas',
                desc: 'Every calculator documents its underlying math, lookup tables, worked examples, and real-world limitations.',
              },
              {
                icon: Smartphone,
                title: 'Clean Mobile Usability',
                desc: 'Responsive controls, tabular numeric alignment, and full dark/light theme support without horizontal overflow.',
              },
              {
                icon: Eye,
                title: 'No Account Walls',
                desc: 'Open any calculator or converter directly from the homepage directory and get immediate answers.',
              },
              {
                icon: BookOpen,
                title: 'Fact-Checked References',
                desc: 'Original reference guides explain formulas and edge cases so you can verify results confidently.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-2">
                  <Icon className="w-5 h-5 text-[#23832b] dark:text-emerald-400" aria-hidden="true" />
                  <h3 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* FREQUENTLY ASKED QUESTIONS */}
        <section className="space-y-5 max-w-4xl">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-950 dark:text-white flex items-center gap-2.5">
              <HelpCircle className="w-5 h-5 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Frequently Asked Questions</span>
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Answers about calculation accuracy, browser privacy, and how CalcQuick operates.
            </p>
          </div>
          <FaqAccordion items={HOME_FAQS} />
        </section>
      </div>
    </div>
  );
}
