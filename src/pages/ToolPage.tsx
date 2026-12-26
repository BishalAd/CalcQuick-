import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CalendarCheck,
  Check,
  Copy,
  ExternalLink,
  Flag,
  HelpCircle,
  Info,
  Layers,
  Lightbulb,
  ListChecks,
  Share2,
  ShieldAlert,
  Sigma,
  Users,
} from 'lucide-react';
import { ToolDef, TOOLS_REGISTRY, TOOL_BY_ID, TOOL_BY_PATH } from '../data/toolsRegistry';
import { CATEGORIES, CATEGORY_BY_ID } from '../data/categories';
import { ARTICLES } from '../data/articles';
import {
  getDeepReferenceForTool,
  getOfficialSourcesForTool,
  LAST_VERIFIED_DISPLAY,
  LAST_VERIFIED_ISO,
} from '../data/toolReferenceContent';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ToolRenderer } from '../components/ToolRenderer';
import { ToolSearchBar } from '../components/ToolSearchBar';
import { FaqAccordion } from '../components/FaqAccordion';
import { AdSlot } from '../components/AdSlot';
import { Link } from '../context/RouterContext';
import { applyPageMeta } from '../lib/seo';
import { getCategoryIcon } from '../lib/categoryIcons';

export function ToolRoutePage({ path }: { path: string }) {
  const tool = TOOL_BY_PATH[path];
  if (!tool) return null;
  return <ToolPage tool={tool} />;
}

export function ToolPage({ tool }: { tool: ToolDef }) {
  const [copiedResult, setCopiedResult] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const category = CATEGORY_BY_ID[tool.categoryId];
  const sectionLabel = tool.section === 'calculators' ? 'Calculators' : 'Tools';
  const sectionPath = tool.section === 'calculators' ? '/calculators' : '/tools';

  useEffect(() => {
    const canonicalUrl = `https://calcquick.online${tool.path}`;
    applyPageMeta({
      title: tool.seoTitle,
      description: tool.seoDescription,
      canonicalPath: tool.path,
      ogImage: category?.ogImage,
      keywords: tool.keywords,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: sectionLabel, path: sectionPath },
        ...(category && category.path !== tool.path ? [{ name: category.name, path: category.path }] : []),
        { name: tool.name, path: tool.path },
      ],
      jsonLdExtra: [
        {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
          url: canonicalUrl,
          name: tool.seoTitle,
          description: tool.seoDescription,
          inLanguage: 'en',
          dateModified: LAST_VERIFIED_ISO,
          author: { '@type': 'Person', name: 'Bishal Adhikari', url: 'https://calcquick.online/about' },
          isPartOf: { '@type': 'WebSite', name: 'CalcQuick', url: 'https://calcquick.online' },
        },
        {
          '@type': 'SoftwareApplication',
          name: tool.name,
          applicationCategory: tool.section === 'calculators' ? 'UtilitiesApplication' : 'WebApplication',
          operatingSystem: 'All',
          browserRequirements: 'Requires JavaScript. Modern browser (Chrome, Firefox, Safari, Edge, Brave).',
          isAccessibleForFree: true,
          url: canonicalUrl,
          description: tool.seoDescription,
          keywords: tool.keywords.join(', '),
          dateModified: LAST_VERIFIED_ISO,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        ...(tool.editorial.howToUse.length > 0
          ? [
              {
                '@type': 'HowTo',
                name: `How to Use ${tool.name}`,
                description: tool.shortDesc,
                step: tool.editorial.howToUse.map((text, idx) => ({
                  '@type': 'HowToStep',
                  position: idx + 1,
                  text,
                })),
              },
            ]
          : []),
        ...(tool.editorial.faqs.length > 0
          ? [
              {
                '@type': 'FAQPage',
                mainEntity: tool.editorial.faqs.map((f) => ({
                  '@type': 'Question',
                  name: f.question,
                  acceptedAnswer: { '@type': 'Answer', text: f.answer },
                })),
              },
            ]
          : []),
      ],
    });
  }, [tool, category, sectionLabel, sectionPath]);

  const relatedTools = tool.relatedIds.map((id) => TOOL_BY_ID[id]).filter(Boolean);
  const siblingTools = TOOLS_REGISTRY.filter(
    (t) => t.categoryId === tool.categoryId && t.id !== tool.id
  );
  const sidebarToolsMap = new Map<string, ToolDef>();
  for (const t of [...relatedTools, ...siblingTools]) {
    if (t.id !== tool.id && !sidebarToolsMap.has(t.id)) {
      sidebarToolsMap.set(t.id, t);
    }
  }
  const sidebarTools = Array.from(sidebarToolsMap.values()).slice(0, 16);

  const deepRef = getDeepReferenceForTool(tool.id, tool.categoryId);
  const officialSources = getOfficialSourcesForTool(tool.id, tool.categoryId);
  const isHealth = tool.categoryId === 'health-calculators';
  const isFinance = tool.categoryId === 'financial-calculators';
  const reportHref = `/contact?topic=${encodeURIComponent('Bug or Calculation Correction')}&tool=${encodeURIComponent(tool.name)}`;
  const shareUrl = `https://calcquick.online${tool.path}`;

  const copyTextSafe = async (txt: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(txt);
        return true;
      }
    } catch {
      // fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  };

  const handleCopyResult = async () => {
    const el = surfaceRef.current;
    if (!el) return;
    const lines = el.innerText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 24);
    const summary = `${tool.name} (${shareUrl})\n${lines.join('\n')}`;
    if (await copyTextSafe(summary)) {
      setCopiedResult(true);
      setTimeout(() => setCopiedResult(false), 1800);
    }
  };

  const handleShareLink = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: tool.name, url: shareUrl });
        return;
      } catch {
        // user canceled or unsupported in headless; copy link
      }
    }
    if (await copyTextSafe(shareUrl)) {
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { label: sectionLabel, href: sectionPath },
          ...(category && category.path !== tool.path ? [{ label: category.name, href: category.path }] : []),
          { label: tool.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* MAIN COLUMN: Tool Surface + Formal Reference & Editorial Guides */}
        <div className="lg:col-span-8 space-y-8 min-w-0">
          <div>
            <div className="flex items-center gap-3">
              {(() => {
                const ToolCatIcon = getCategoryIcon(tool.categoryId);
                return (
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#E7EFF6] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#003366] dark:text-emerald-400 shrink-0">
                    <ToolCatIcon className="w-4.5 h-4.5" aria-hidden="true" />
                  </span>
                );
              })()}
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#003366] dark:text-white text-balance">
                {tool.name}
              </h1>
            </div>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {tool.shortDesc}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span>
                By{' '}
                <Link href="/about" className="text-[#003366] dark:text-emerald-400 hover:underline font-medium">
                  Bishal Adhikari
                </Link>
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="inline-flex items-center gap-1">
                <CalendarCheck className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400" aria-hidden="true" />
                <span>Last verified: {LAST_VERIFIED_DISPLAY}</span>
              </span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <Link href="/methodology" className="text-[#003366] dark:text-emerald-400 hover:underline font-medium">
                Methodology
              </Link>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <Link
                href={reportHref}
                className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:underline"
              >
                <Flag className="w-3 h-3" aria-hidden="true" />
                <span>Report an error</span>
              </Link>
            </div>
          </div>

          {/* Interactive Tool Surface */}
          <div id="tool-surface" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1624] overflow-hidden">
            <div ref={surfaceRef} className="p-5 sm:p-6">
              <ToolRenderer toolId={tool.id} />
            </div>
            <div className="px-5 sm:px-6 py-3 bg-slate-50/80 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Runs locally in your browser · Zero data uploaded
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyResult}
                  data-testid="copy-tool-result-btn"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {copiedResult ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Copy Result</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleShareLink}
                  data-testid="share-tool-link-btn"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {copiedShare ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span>Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Share Link</span>
                    </>
                  )}
                </button>
                <Link
                  href={reportHref}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:underline"
                >
                  <Flag className="w-3 h-3" aria-hidden="true" />
                  <span>Report Error</span>
                </Link>
              </div>
              <span role="status" aria-live="polite" className="sr-only">
                {copiedResult ? 'Result copied to clipboard.' : copiedShare ? 'Link copied to clipboard.' : ''}
              </span>
            </div>
          </div>

          {(isHealth || isFinance) && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 px-5 py-3.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#003366] dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {isHealth
                  ? 'Health Estimate Notice: Outputs are calculated from published clinical formulas for informational purposes only and do not constitute medical diagnosis or treatment advice. Consult a qualified physician or dietitian.'
                  : 'Financial Estimate Notice: Outputs are mathematical estimates based on user-entered rates and terms. Actual lender APRs, closing fees, taxes, and market returns vary; verify final figures with a licensed financial institution or advisor.'}
              </span>
            </div>
          )}

          {officialSources.length > 0 && (
            <section
              aria-label="Official sources and references"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                  Official Sources &amp; Standards
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Verified {LAST_VERIFIED_DISPLAY}
                </span>
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm">
                {officialSources.map((src) => (
                  <li key={src.url}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#003366] dark:text-emerald-400 hover:underline break-words"
                    >
                      <span>{src.label}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <AdSlot placement="in-content" />

          {/* Formal Equation + Lookup Table + Deep Context */}
          {deepRef && (
            <section className="space-y-5 pt-2">
              {deepRef.equation && (
                <div className="rounded-xl border border-[#C6DFB8] dark:border-emerald-900/60 bg-[#F3F8EF] dark:bg-emerald-950/25 p-4 sm:p-5 space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#23832b] dark:text-emerald-400">
                    <Sigma className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Standard Formula</span>
                  </div>
                  <div className="font-mono text-sm sm:text-base font-semibold text-slate-900 dark:text-emerald-100 break-words">
                    {deepRef.equation}
                  </div>
                  {deepRef.equationNote && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {deepRef.equationNote}
                    </p>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                <div className="px-4 py-2.5 bg-[#003366] dark:bg-slate-800 text-white">
                  <h2 className="font-display text-sm font-semibold">
                    {deepRef.table.caption}
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                      <tr>
                        {deepRef.table.headers.map((h, idx) => (
                          <th key={`${h}-${idx}`} className="px-4 py-2.5 font-semibold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                      {deepRef.table.rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`px-4 py-2.5 ${cIdx === 0 ? 'font-medium' : 'font-mono tabular-nums'}`}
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

              <div className="space-y-3">
                {deepRef.inDepthParagraphs.map((para, idx) => (
                  <p key={idx} className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {para}
                  </p>
                ))}
              </div>
            </section>
          )}

          {/* Original Methodology & Educational Content */}
          <article className="space-y-8 border-t border-slate-200 dark:border-slate-800 pt-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>What This Tool Does</span>
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {tool.editorial.whatItDoes}
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Who Needs It</span>
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {tool.editorial.whoNeedsIt}
                </p>
              </section>
            </div>

            <section className="space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>How to Use {tool.name}</span>
              </h2>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                {tool.editorial.howToUse.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white flex items-center gap-2">
                  <Sigma className="w-4 h-4 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Formula &amp; Methodology</span>
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {tool.editorial.methodology}
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Worked Example</span>
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {tool.editorial.workedExample}
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                  <span>Common Mistakes to Avoid</span>
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {tool.editorial.commonMistakes}
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
                  <span>Known Limitations</span>
                </h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {tool.editorial.limitations}
                </p>
              </section>
            </div>

            {tool.editorial.faqs.length > 0 && (
              <section className="space-y-4">
                <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Frequently Asked Questions</span>
                </h2>
                <FaqAccordion items={tool.editorial.faqs} />
              </section>
            )}

            {(() => {
              const relatedGuides = ARTICLES.filter((a) => a.relatedToolIds.includes(tool.id)).slice(0, 3);
              if (relatedGuides.length === 0) return null;
              return (
                <section className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>Related Guides &amp; Tutorials</span>
                    </h2>
                    <Link href="/blog" className="text-xs font-medium text-[#003366] dark:text-emerald-400 hover:underline whitespace-nowrap">
                      All guides →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {relatedGuides.map((guide) => (
                      <Link
                        key={guide.slug}
                        href={guide.path}
                        className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1624] p-4 hover:border-[#003366] dark:hover:border-emerald-500 transition-colors flex flex-col justify-between gap-2.5"
                      >
                        <div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {guide.category} · {guide.readTime}
                          </div>
                          <h3 className="mt-1 font-display text-sm font-semibold text-[#003366] dark:text-white group-hover:text-[#23832b] dark:group-hover:text-emerald-400 leading-snug">
                            {guide.title}
                          </h3>
                        </div>
                        <span className="text-xs font-medium text-[#23832b] dark:text-emerald-400">
                          Read guide →
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })()}
          </article>
        </div>

        {/* RIGHT SIDEBAR: Search + Calculator.net-inspired 2-column Sibling Link Mesh */}
        <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20 min-w-0">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1624] p-4 space-y-2.5">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Search Calculators &amp; Tools
            </h2>
            <ToolSearchBar
              compact
              inputId="sidebar-tool-search"
              placeholder="Find calculator or tool..."
            />
          </div>

          {sidebarTools.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1624] overflow-hidden">
              <div className="bg-[#003366] dark:bg-slate-800 text-white px-4 py-2.5">
                <h2 className="font-display text-sm font-semibold">
                  Related {category ? category.name : 'Tools'}
                </h2>
              </div>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2.5 sm:gap-y-2 text-sm sm:text-[13px]">
                {sidebarTools.map((rt) => (
                  <Link
                    key={rt.id}
                    href={rt.path}
                    className="text-[#003366] dark:text-slate-200 hover:text-[#23832b] dark:hover:text-emerald-400 hover:underline leading-snug"
                  >
                    {rt.name}
                  </Link>
                ))}
              </div>
              {category && (
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 text-xs">
                  <Link
                    href={category.path}
                    className="font-medium text-[#23832b] dark:text-emerald-400 hover:underline"
                  >
                    All {category.name} →
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F1624] overflow-hidden">
            <div className="bg-slate-100 dark:bg-slate-800/80 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#003366] dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Explore All Directories
              </h2>
            </div>
            <ul className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2 sm:gap-y-1.5 text-sm sm:text-[13px]">
              {CATEGORIES.slice(0, 8).map((cat) => {
                const CatIcon = getCategoryIcon(cat.id);
                return (
                  <li key={cat.id}>
                    <Link
                      href={cat.path}
                      className="inline-flex items-center gap-1.5 text-[#003366] dark:text-slate-300 hover:text-[#23832b] dark:hover:text-emerald-400 hover:underline"
                    >
                      <CatIcon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
                      <span>{cat.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 text-xs">
              <Link href="/sitemap" className="font-medium text-[#003366] dark:text-emerald-400 hover:underline">
                Complete HTML Sitemap →
              </Link>
            </div>
          </div>

          <AdSlot placement="sidebar" />
        </aside>
      </div>
    </div>
  );
}
