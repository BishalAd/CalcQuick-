import { useEffect, useState } from 'react';
import { ARTICLES, ArticleDef } from '../data/articles';
import { TOOL_BY_ID } from '../data/toolsRegistry';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdSlot } from '../components/AdSlot';
import { Link } from '../context/RouterContext';
import { applyPageMeta } from '../lib/seo';

export function BlogIndexPage({ isGuides = false }: { isGuides?: boolean }) {
  const [selectedCat, setSelectedCat] = useState('All');
  const categories = ['All', ...Array.from(new Set(ARTICLES.map((a) => a.category)))];

  useEffect(() => {
    applyPageMeta({
      title: isGuides ? 'Practical Guides & Tool Tutorials | CalcQuick' : 'CalcQuick Blog — Formulas, Performance & Digital Privacy',
      description: 'Original, fact-checked guides on mathematics, mortgage amortization, nutrition formulas, image compression, and browser-local PDF security.',
      canonicalPath: isGuides ? '/guides' : '/blog',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: isGuides ? 'Guides' : 'Blog', path: isGuides ? '/guides' : '/blog' },
      ],
    });
  }, [isGuides]);

  const filtered = selectedCat === 'All' ? ARTICLES : ARTICLES.filter((a) => a.category === selectedCat);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div>
        <Breadcrumbs items={[{ label: isGuides ? 'Guides' : 'Blog' }]} />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white">
          {isGuides ? 'Practical Guides' : 'CalcQuick Editorial Blog'}
        </h1>
        <p className="mt-2.5 text-base text-slate-600 dark:text-slate-300 max-w-2xl">
          Fact-checked explanations of mathematical formulas, financial mechanics, and browser-first file workflows.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
              selectedCat === cat
                ? 'bg-[#003366] text-white border-[#003366] dark:bg-emerald-600 dark:border-emerald-600'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((art) => (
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
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {art.category} · {art.updatedDate} · {art.readTime}
                </div>
                <h2 className="mt-1.5 font-display text-base font-semibold text-[#003366] dark:text-white group-hover:text-[#23832b] dark:group-hover:text-emerald-400 leading-snug">
                  {art.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {art.summary}
                </p>
              </div>
              <span className="text-xs font-medium text-[#23832b] dark:text-emerald-400">Read guide →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function ArticleDetailPage({ article }: { article: ArticleDef }) {
  useEffect(() => {
    applyPageMeta({
      title: `${article.title} | CalcQuick`,
      description: article.summary,
      canonicalPath: article.path,
      ogType: 'article',
      ogImage: article.image,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog' },
        { name: article.title, path: article.path },
      ],
      jsonLdExtra: [
        {
          '@type': 'BlogPosting',
          headline: article.title,
          description: article.summary,
          datePublished: article.publishedDate,
          dateModified: article.updatedDate,
          author: { '@type': 'Organization', name: article.author },
        },
      ],
    });
  }, [article]);

  const relatedTools = article.relatedToolIds.map((id) => TOOL_BY_ID[id]).filter(Boolean);

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div>
        <Breadcrumbs items={[{ label: 'Blog', href: '/blog' }, { label: article.title }]} />
        <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
          {article.category} · Published {article.publishedDate} · Updated {article.updatedDate} · {article.readTime}
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white leading-tight text-balance">
          {article.title}
        </h1>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {article.summary}
        </p>
        <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          By {article.author} · Reviewed by {article.reviewer}
        </div>
      </div>

      {article.image && (
        <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
          <img
            src={article.image}
            alt={article.imageAlt ?? article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="space-y-8">
        {article.sections.map((sec) => (
          <section key={sec.heading} className="space-y-3">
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

      <AdSlot placement="bottom-article" />

      {relatedTools.length > 0 && (
        <section className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
            Try Related CalcQuick Tools
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedTools.map((rt) => (
              <Link
                key={rt.id}
                href={rt.path}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-blue-500 transition-colors"
              >
                <div className="font-display text-sm font-semibold text-slate-950 dark:text-white">{rt.name}</div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{rt.shortDesc}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
