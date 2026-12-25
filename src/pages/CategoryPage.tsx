import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calculator, Layers, Search, X } from 'lucide-react';
import { CATEGORIES, CATEGORY_BY_ID } from '../data/categories';
import { TOOLS_REGISTRY, ToolDef } from '../data/toolsRegistry';
import { CATEGORY_REFERENCE_BY_ID } from '../data/toolReferenceContent';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Link } from '../context/RouterContext';
import { applyPageMeta } from '../lib/seo';
import { getCategoryIcon } from '../lib/categoryIcons';

const CATEGORY_SUBGROUPS: Record<string, Array<{ title: string; ids: string[] }>> = {
  'financial-calculators': [
    {
      title: 'Mortgage, Auto & Loans',
      ids: ['mortgage-calculator', 'auto-loan-calculator', 'loan-emi-calculator', 'credit-card-payoff-calculator'],
    },
    {
      title: 'Investment, Retirement & Salary',
      ids: ['retirement-calculator', 'compound-interest-calculator', 'annuity-calculator', 'salary-calculator', 'overtime-calculator'],
    },
    {
      title: 'Shopping, Tax & Everyday Money',
      ids: ['discount-calculator', 'sales-tax-calculator', 'tip-calculator'],
    },
  ],
  'health-calculators': [
    {
      title: 'Body Composition & Weight',
      ids: ['bmi-calculator', 'body-fat-calculator', 'ideal-weight-calculator'],
    },
    {
      title: 'Metabolism, Calories & Dates',
      ids: ['bmr-calculator', 'calorie-calculator', 'tdee-calculator', 'water-intake-calculator', 'age-calculator', 'due-date-calculator'],
    },
  ],
  'math-calculators': [
    {
      title: 'Scientific, Statistics & Academics',
      ids: ['scientific-calculator', 'standard-deviation-calculator', 'gpa-calculator', 'fraction-calculator', 'percentage-calculator', 'date-calculator'],
    },
  ],
};

function ToolDirectoryGrid({ items }: { items: ToolDef[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map((tool) => {
        const Icon = getCategoryIcon(tool.categoryId);
        return (
          <Link
            key={tool.id}
            href={tool.path}
            className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-[#003366] dark:hover:border-emerald-500 transition-colors flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-800 text-[#003366] dark:text-emerald-400 shrink-0">
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                <span>{CATEGORY_BY_ID[tool.categoryId]?.name}</span>
              </div>
              <h3 className="font-display text-base font-semibold text-[#003366] dark:text-white group-hover:text-[#23832b] dark:group-hover:text-emerald-400">
                {tool.name}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {tool.shortDesc}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#23832b] dark:text-emerald-400">
              <span>{tool.section === 'calculators' ? 'Open calculator' : 'Open tool'}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export function CategoryDirectoryPage({
  section,
  categoryId,
}: {
  section: 'calculators' | 'tools';
  categoryId?: string;
}) {
  const [filterQuery, setFilterQuery] = useState(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('q');
      return q ?? '';
    } catch {
      return '';
    }
  });
  const category = categoryId ? CATEGORY_BY_ID[categoryId] : undefined;

  const sectionLabel = section === 'calculators' ? 'Calculators' : 'Digital Utilities & Tools';
  const sectionPath = section === 'calculators' ? '/calculators' : '/tools';

  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get('q');
      setFilterQuery(q ?? '');
    } catch {
      setFilterQuery('');
    }
    if (category) {
      applyPageMeta({
        title: category.seoTitle,
        description: category.seoDescription,
        canonicalPath: category.path,
        ogImage: category.ogImage,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: sectionLabel, path: sectionPath },
          { name: category.name, path: category.path },
        ],
      });
    } else {
      applyPageMeta({
        title:
          section === 'calculators'
            ? 'Online Calculators — Math, Finance & Health | CalcQuick'
            : 'Free Online Tools — PDF, Image, Audio & Dev | CalcQuick',
        description:
          section === 'calculators'
            ? 'Explore free online calculators for scientific math, loans, mortgages, retirement, compound interest, BMI, body fat, BMR, and daily nutrition.'
            : 'Explore browser-local image, PDF, audio, video, text, developer, productivity, generator, and unit conversion tools.',
        canonicalPath: sectionPath,
        breadcrumbs: [
          { name: 'Home', path: '/' },
          { name: sectionLabel, path: sectionPath },
        ],
      });
    }
  }, [category, section, sectionLabel, sectionPath]);

  const tools = useMemo(() => {
    const base = category
      ? TOOLS_REGISTRY.filter((t) => t.categoryId === category.id)
      : TOOLS_REGISTRY.filter((t) => t.section === section);

    const q = filterQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [category, section, filterQuery]);

  const subgroups = useMemo(() => {
    if (!category || filterQuery.trim() !== '') return null;
    const defs = CATEGORY_SUBGROUPS[category.id];
    if (!defs) return null;
    const grouped = defs
      .map((g) => ({
        title: g.title,
        items: g.ids
          .map((id) => tools.find((t) => t.id === id))
          .filter((t): t is ToolDef => Boolean(t)),
      }))
      .filter((g) => g.items.length > 0);
    const covered = new Set(grouped.flatMap((g) => g.items.map((t) => t.id)));
    const remaining = tools.filter((t) => !covered.has(t.id));
    if (remaining.length > 0) {
      grouped.push({ title: `More ${category.name}`, items: remaining });
    }
    return grouped;
  }, [category, filterQuery, tools]);

  const categoryTable = category ? CATEGORY_REFERENCE_BY_ID[category.id] : undefined;
  const relatedCategories = category
    ? category.relatedCategories.map((id) => CATEGORY_BY_ID[id]).filter(Boolean)
    : CATEGORIES.filter((c) => c.section === section);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      <div>
        <Breadcrumbs
          items={
            category
              ? [{ label: sectionLabel, href: sectionPath }, { label: category.name }]
              : [{ label: sectionLabel }]
          }
        />
        <div className="flex items-center gap-3.5">
          {(() => {
            const HeaderIcon = category ? getCategoryIcon(category.id) : section === 'calculators' ? Calculator : Layers;
            return (
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#E7EFF6] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#003366] dark:text-emerald-400 shrink-0">
                <HeaderIcon className="w-5 h-5" aria-hidden="true" />
              </span>
            );
          })()}
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#003366] dark:text-white text-balance">
            {category ? category.name : sectionLabel}
          </h1>
        </div>
        <p className="mt-3 text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          {category
            ? category.intro
            : section === 'calculators'
              ? 'Fast, accurate calculators across mathematics, personal finance, and evidence-based health.'
              : 'Client-side utilities for images, PDFs, audio, video, code formatting, generators, and unit conversions.'}
        </p>
        {category && (
          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 max-w-3xl leading-relaxed">
            {category.explanation}
          </p>
        )}
      </div>

      {/* Category Filter Search + Count */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="w-full max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" aria-hidden="true" />
          <label htmlFor="cat-filter" className="sr-only">Filter tools in this category</label>
          <input
            id="cat-filter"
            type="search"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder={`Filter ${category ? category.name.toLowerCase() : section}...`}
            className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
          />
          {filterQuery && (
            <button
              type="button"
              onClick={() => setFilterQuery('')}
              aria-label="Clear filter"
              className="absolute right-2.5 top-2.5 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {tools.length} {tools.length === 1 ? 'tool' : 'tools'}{filterQuery.trim() ? ' matching filter' : ''}
        </div>
      </div>

      {/* Tool Listings */}
      {tools.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
          No tools matched “{filterQuery}”.{' '}
          <button type="button" onClick={() => setFilterQuery('')} className="text-[#003366] dark:text-emerald-400 underline cursor-pointer">
            Reset filter
          </button>
        </div>
      ) : subgroups ? (
        <div className="space-y-8">
          {subgroups.map((grp) => (
            <section key={grp.title} className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#23832b] dark:text-emerald-400 border-b border-slate-200 dark:border-slate-800 pb-2">
                {grp.title}
              </h2>
              <ToolDirectoryGrid items={grp.items} />
            </section>
          ))}
        </div>
      ) : (
        <ToolDirectoryGrid items={tools} />
      )}

      {/* Category Benchmark Table */}
      {categoryTable && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-4 py-2.5 bg-[#003366] dark:bg-slate-800 text-white">
            <h2 className="font-display text-sm font-semibold">
              {categoryTable.caption}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                <tr>
                  {categoryTable.headers.map((h, idx) => (
                    <th key={`${h}-${idx}`} className="px-4 py-2.5 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                {categoryTable.rows.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={`px-4 py-2.5 ${cIdx === 0 ? 'font-medium' : 'font-mono tabular-nums'}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Related Categories */}
      <section className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
        <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
          {category ? 'Related Categories' : `All ${sectionLabel} Categories`}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {relatedCategories.map((rc) => {
            const CatIcon = getCategoryIcon(rc.id);
            return (
              <Link
                key={rc.id}
                href={rc.path}
                className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-[#003366] dark:hover:border-emerald-500 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-[#003366] dark:text-emerald-400 shrink-0">
                    <CatIcon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="font-display text-sm font-semibold text-slate-950 dark:text-white group-hover:text-[#23832b] dark:group-hover:text-emerald-400">
                    {rc.name}
                  </div>
                </div>
                <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{rc.shortDesc}</div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
