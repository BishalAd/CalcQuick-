import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  FileText,
  HelpCircle,
  Search,
  Share2,
  X,
} from 'lucide-react';
import { ARTICLES, ARTICLE_BY_SLUG, ArticleDef } from '../data/articles';
import { TOOL_BY_ID } from '../data/toolsRegistry';
import { CATEGORY_BY_ID } from '../data/categories';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FaqAccordion } from '../components/FaqAccordion';
import { AdSlot } from '../components/AdSlot';
import { Link } from '../context/RouterContext';
import { applyPageMeta } from '../lib/seo';
import { getArticleCategoryIcon, getCategoryIcon } from '../lib/categoryIcons';

function ArticleCoverFallback({ article }: { article: ArticleDef }) {
  const Icon = getArticleCategoryIcon(article.category);
  return (
    <div className="aspect-[4/3] bg-gradient-to-br from-[#EDF3F8] via-slate-50 to-[#E5F2E6] dark:from-slate-900 dark:via-[#0F1729] dark:to-emerald-950/30 flex flex-col items-center justify-center p-6 text-center border-b border-slate-100 dark:border-slate-800/80">
      <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#003366] dark:text-emerald-400 shadow-xs">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <span className="mt-3 text-xs font-medium tracking-wide text-slate-600 dark:text-slate-400">
        {article.category}
      </span>
    </div>
  );
}

export function BlogIndexPage({ isGuides = false }: { isGuides?: boolean }) {
  const [selectedCat, setSelectedCat] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(ARTICLES.map((a) => a.category)))],
    []
  );

  useEffect(() => {
    applyPageMeta({
      title: isGuides
        ? 'Practical Guides & Tool Tutorials | CalcQuick'
        : 'CalcQuick Blog — Formulas, Performance & Digital Privacy',
      description: isGuides
        ? 'Step-by-step tutorials and formula walkthroughs for CalcQuick financial, health, math, image, PDF, audio, and developer utilities.'
        : 'Original, fact-checked guides on mathematics, mortgage amortization, nutrition formulas, image compression, and browser-local PDF security.',
      canonicalPath: isGuides ? '/guides' : '/blog',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: isGuides ? 'Guides' : 'Blog', path: isGuides ? '/guides' : '/blog' },
      ],
    });
  }, [isGuides]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ARTICLES.filter((a) => {
      const matchesCat = selectedCat === 'All' || a.category === selectedCat;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        (a.keywords?.some((k) => k.toLowerCase().includes(q)) ?? false)
      );
    });
  }, [selectedCat, searchQuery]);

  const showLeadStory = selectedCat === 'All' && searchQuery.trim() === '' && filtered.length > 0;
  const leadArticle = showLeadStory ? filtered[0] : null;
  const gridArticles = showLeadStory ? filtered.slice(1) : filtered;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
        <div>
          <Breadcrumbs items={[{ label: isGuides ? 'Guides' : 'Blog' }]} />
          <div className="flex items-start sm:items-center gap-3">
            <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E7EFF6] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#003366] dark:text-emerald-400 shrink-0 mt-0.5 sm:mt-0">
              <BookOpen className="w-4.5 h-4.5 sm:w-5 sm:h-5" aria-hidden="true" />
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-950 dark:text-white leading-tight">
              {isGuides ? 'Practical Guides' : 'CalcQuick Editorial Blog'}
            </h1>
          </div>
          <p className="mt-2.5 text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            Fact-checked explanations of mathematical formulas, financial mechanics, and browser-first file workflows.
          </p>
        </div>

        <div className="w-full md:w-72 relative shrink-0">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="blog-search" className="sr-only">
            Search guides and articles
          </label>
          <input
            id="blog-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search guides by topic..."
            className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear guide search"
              className="absolute right-2.5 top-2.5 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => {
            const CatIcon = cat === 'All' ? BookOpen : getArticleCategoryIcon(cat);
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCat(cat)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#003366] text-white border-[#003366] dark:bg-emerald-600 dark:border-emerald-600'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <CatIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          Showing {filtered.length} of {ARTICLES.length} guides
          {selectedCat !== 'All' ? ` in ${selectedCat}` : ''}
        </div>
      </div>

      {leadArticle && (
        <Link
          href={leadArticle.path}
          className="group grid grid-cols-1 md:grid-cols-12 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden hover:border-[#003366] dark:hover:border-emerald-500 transition-colors"
        >
          <div className="md:col-span-5 bg-slate-100 dark:bg-slate-800 overflow-hidden aspect-[4/3] md:aspect-auto">
            {leadArticle.image ? (
              <img
                src={leadArticle.image}
                alt={leadArticle.imageAlt ?? leadArticle.title}
                width={1200}
                height={896}
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
            ) : (
              <ArticleCoverFallback article={leadArticle} />
            )}
          </div>
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <FileText className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400" aria-hidden="true" />
                <span>
                  Featured · {leadArticle.category} · {leadArticle.updatedDate} · {leadArticle.readTime}
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#003366] dark:text-white group-hover:text-[#23832b] dark:group-hover:text-emerald-400 leading-snug text-balance">
                {leadArticle.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                {leadArticle.summary}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#23832b] dark:text-emerald-400">
              <span>Read complete guide</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
          </div>
        </Link>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No guides matched your filter.{' '}
          <button
            type="button"
            onClick={() => {
              setSelectedCat('All');
              setSearchQuery('');
            }}
            className="text-[#003366] dark:text-emerald-400 underline font-medium cursor-pointer"
          >
            Show all {ARTICLES.length} guides
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {gridArticles.map((art) => {
            const CatIcon = getArticleCategoryIcon(art.category);
            return (
              <Link
                key={art.slug}
                href={art.path}
                className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden hover:border-[#003366] dark:hover:border-emerald-500 transition-colors flex flex-col"
              >
                {art.image ? (
                  <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={art.image}
                      alt={art.imageAlt ?? art.title}
                      width={1200}
                      height={896}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  </div>
                ) : (
                  <ArticleCoverFallback article={art} />
                )}
                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <CatIcon className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>
                        {art.category} · {art.updatedDate} · {art.readTime}
                      </span>
                    </div>
                    <h2 className="mt-1.5 font-display text-base font-semibold text-[#003366] dark:text-white group-hover:text-[#23832b] dark:group-hover:text-emerald-400 leading-snug">
                      {art.title}
                    </h2>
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
      )}
    </div>
  );
}

export function ArticleRoutePage({ slug }: { slug: string }) {
  const article = ARTICLE_BY_SLUG[slug];
  if (!article) return null;
  return <ArticleDetailPage article={article} />;
}

export function ArticleDetailPage({ article }: { article: ArticleDef }) {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShareArticle = async () => {
    const shareUrl = `${window.location.origin}${article.path}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  useEffect(() => {
    const jsonLdExtra: Array<Record<string, unknown>> = [
      {
        '@type': 'BlogPosting',
        headline: article.title,
        description: article.seoDescription ?? article.summary,
        datePublished: article.publishedDate,
        dateModified: article.updatedDate,
        inLanguage: 'en',
        mainEntityOfPage: { '@type': 'WebPage', '@id': `https://calcquick.online${article.path}` },
        author: { '@type': 'Person', '@id': 'https://calcquick.online/about#author', name: article.author, url: 'https://calcquick.online/about' },
        publisher: { '@type': 'Organization', '@id': 'https://calcquick.online/#organization', name: 'CalcQuick', url: 'https://calcquick.online' },
        ...(article.keywords ? { keywords: article.keywords.join(', ') } : {}),
      },
    ];
    if (article.faqs && article.faqs.length > 0) {
      jsonLdExtra.push({
        '@type': 'FAQPage',
        mainEntity: article.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      });
    }
    const fallbackCategory = article.relatedToolIds
      .map((id) => TOOL_BY_ID[id])
      .filter(Boolean)
      .map((t) => CATEGORY_BY_ID[t.categoryId])
      .find((c) => c?.ogImage);
    applyPageMeta({
      title: article.seoTitle ?? `${article.title} | CalcQuick`,
      description: article.seoDescription ?? article.summary,
      canonicalPath: article.path,
      ogType: 'article',
      ogImage: article.image ?? fallbackCategory?.ogImage,
      keywords: article.keywords,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: article.title, path: article.path },
      ],
      jsonLdExtra,
    });
  }, [article]);

  const relatedTools = article.relatedToolIds.map((id) => TOOL_BY_ID[id]).filter(Boolean);
  const CatIcon = getArticleCategoryIcon(article.category);

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div>
        <Breadcrumbs items={[{ label: 'Blog', href: '/blog' }, { label: article.title }]} />
        <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-2">
          <CatIcon className="w-3.5 h-3.5 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>
            {article.category} · Published {article.publishedDate} · Updated {article.updatedDate} · {article.readTime}
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white leading-tight text-balance">
          {article.title}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {article.summary}
        </p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>
            By{' '}
            <Link href="/about" className="text-[#003366] dark:text-emerald-400 hover:underline font-medium">
              {article.author}
            </Link>{' '}
            · Reviewed by {article.reviewer}
          </span>
          <button
            type="button"
            onClick={handleShareArticle}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Share Guide</span>
              </>
            )}
          </button>
          <span role="status" aria-live="polite" className="sr-only">
            {copiedLink ? 'Guide link copied to clipboard.' : ''}
          </span>
        </div>
      </div>

      {article.image && (
        <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
          <img
            src={article.image}
            alt={article.imageAlt ?? article.title}
            width={1200}
            height={896}
            decoding="async"
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {article.keyTakeaways && article.keyTakeaways.length > 0 && (
        <section className="rounded-xl border border-[#C6DFB8] dark:border-emerald-900/60 bg-[#F3F8EF] dark:bg-emerald-950/20 p-5 space-y-3">
          <h2 className="font-display text-sm font-semibold text-[#23832b] dark:text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Key Takeaways</span>
          </h2>
          <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
            {article.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                <CheckCircle2
                  className="w-4 h-4 text-[#23832b] dark:text-emerald-400 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {article.sections.length >= 3 && (
        <nav
          aria-label="Article contents"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-2"
        >
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5 text-[#003366] dark:text-emerald-400" aria-hidden="true" />
            <span>In This Guide</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
            {article.sections.map((sec, idx) => (
              <li key={sec.heading}>
                <a
                  href={`#section-${idx}`}
                  className="text-[#003366] dark:text-slate-300 hover:text-[#23832b] dark:hover:text-emerald-400 hover:underline"
                >
                  {sec.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="space-y-8">
        {article.sections.map((sec, idx) => (
          <section key={sec.heading} id={`section-${idx}`} className="space-y-3 scroll-mt-20">
            <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              {sec.heading}
            </h2>
            {sec.paragraphs.map((p, i) => (
              <p key={i} className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>

      {article.tables && article.tables.length > 0 && (
        <div className="space-y-6">
          {article.tables.map((tbl) => (
            <section key={tbl.caption} className="space-y-2.5">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                {tbl.caption}
              </h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <table className="min-w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200">
                    <tr>
                      {tbl.headers.map((h) => (
                        <th key={h} scope="col" className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    {tbl.rows.map((row, rIdx) => (
                      <tr key={rIdx}>
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-3.5 py-2.5 align-top ${cIdx === 0 ? 'font-medium text-slate-900 dark:text-white whitespace-nowrap' : ''}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}

      {article.sources && article.sources.length > 0 && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-5 space-y-3">
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            Sources &amp; Primary References
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {article.sources.map((src) => (
              <li key={src.url} className="leading-relaxed">
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[#003366] dark:text-indigo-400 hover:underline"
                >
                  {src.label}
                </a>
                <span className="text-slate-600 dark:text-slate-400"> — {src.citation}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {article.faqs && article.faqs.length > 0 && (
        <section className="pt-4 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-950 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#003366] dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>Frequently Asked Questions</span>
          </h2>
          <FaqAccordion items={article.faqs} />
        </section>
      )}

      <section
        aria-label="About the author"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 p-5 flex flex-col sm:flex-row items-start gap-4"
      >
        <div
          aria-hidden="true"
          className="w-11 h-11 rounded-full bg-[#003366] dark:bg-indigo-600 text-white font-display font-bold text-sm flex items-center justify-center shrink-0"
        >
          BA
        </div>
        <div className="space-y-1.5 text-sm">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <Link href="/about" className="font-display font-bold text-slate-950 dark:text-white hover:underline">
              {article.author}
            </Link>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Founder &amp; Maintainer, CalcQuick
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Maintains CalcQuick’s browser-local calculators, digital utilities, and formula reference guides for readers across the United States, Canada, India, and worldwide. Numerical examples are checked against CalcQuick’s automated unit tests.
          </p>
          <div className="pt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs font-medium text-[#003366] dark:text-emerald-400">
            <Link href="/about" className="hover:underline">About CalcQuick</Link>
            <Link href="/methodology" className="hover:underline">Methodology</Link>
            <Link href="/editorial-policy" className="hover:underline">Editorial Policy</Link>
            <Link
              href={`/contact?topic=${encodeURIComponent('Bug or Calculation Correction')}&tool=${encodeURIComponent(article.title)}`}
              className="hover:underline"
            >
              Report a correction
            </Link>
          </div>
        </div>
      </section>

      <AdSlot placement="bottom-article" />

      {relatedTools.length > 0 && (
        <section className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            Try Related CalcQuick Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedTools.map((rt) => {
              const ToolIcon = getCategoryIcon(rt.categoryId);
              return (
                <Link
                  key={rt.id}
                  href={rt.path}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-[#003366] dark:hover:border-emerald-500 transition-colors flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#003366] dark:text-emerald-400 shrink-0">
                        <ToolIcon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="font-display text-sm font-semibold text-slate-950 dark:text-white group-hover:text-[#23832b] dark:group-hover:text-emerald-400">
                        {rt.name}
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {rt.shortDesc}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#23832b] dark:text-emerald-400">
                    <span>Open tool</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {(() => {
        const moreGuides = ARTICLES.filter(
          (a) =>
            a.slug !== article.slug &&
            (a.category === article.category || a.relatedToolIds.some((id) => article.relatedToolIds.includes(id)))
        ).slice(0, 3);
        if (moreGuides.length === 0) return null;
        return (
          <section className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                Keep Reading
              </h2>
              <Link href="/blog" className="text-xs font-medium text-[#003366] dark:text-emerald-400 hover:underline">
                All {ARTICLES.length} guides →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {moreGuides.map((g) => (
                <Link
                  key={g.slug}
                  href={g.path}
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-[#003366] dark:hover:border-emerald-500 transition-colors flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {g.category} · {g.readTime}
                    </div>
                    <div className="mt-1 font-display text-sm font-semibold text-slate-950 dark:text-white group-hover:text-[#23832b] dark:group-hover:text-emerald-400 leading-snug">
                      {g.title}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#23832b] dark:text-emerald-400">
                    <span>Read guide</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );
      })()}
    </article>
  );
}

