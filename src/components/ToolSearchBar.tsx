import { useMemo, useState } from 'react';
import { Search, ArrowRight, BookOpen, X } from 'lucide-react';
import type { LiteArticle, LiteTool } from '../data/liteCatalog';
import { Link, useRouter } from '../context/RouterContext';

const POPULAR_TERMS = ['Scientific', 'Percentage', 'Mortgage', 'BMI', 'Password', 'QR Code', 'PDF', 'Image'];

type SearchResultItem =
  | { kind: 'tool'; item: LiteTool }
  | { kind: 'guide'; item: LiteArticle };

interface SearchCatalog {
  tools: LiteTool[];
  articles: LiteArticle[];
  categoryNames: Record<string, string>;
}

let catalogPromise: Promise<SearchCatalog> | null = null;
let cachedCatalog: SearchCatalog | null = null;

function loadSearchCatalog(): Promise<SearchCatalog> {
  if (!catalogPromise) {
    catalogPromise = import('../data/liteCatalog').then((m) => {
      cachedCatalog = {
        tools: m.TOOLS_LITE,
        articles: m.ARTICLES_LITE,
        categoryNames: m.CATEGORY_NAME_BY_ID,
      };
      return cachedCatalog;
    });
  }
  return catalogPromise;
}

export function ToolSearchBar({
  placeholder = 'Search calculators, tools, or guides...',
  compact = false,
  centered = false,
  inputId = 'global-tool-search',
}: {
  placeholder?: string;
  compact?: boolean;
  centered?: boolean;
  inputId?: string;
}) {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [catalog, setCatalog] = useState<SearchCatalog | null>(cachedCatalog);
  const { navigate } = useRouter();

  const ensureCatalog = () => {
    if (!catalog) {
      void loadSearchCatalog().then((loaded) => setCatalog(loaded));
    }
  };

  const results = useMemo<SearchResultItem[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q || !catalog) return [];
    const matchedTools: SearchResultItem[] = catalog.tools
      .filter((t) => {
        const cat = catalog.categoryNames[t.categoryId]?.toLowerCase() ?? '';
        return (
          t.name.toLowerCase().includes(q) ||
          t.shortDesc.toLowerCase().includes(q) ||
          cat.includes(q) ||
          t.keywords.some((k) => k.toLowerCase().includes(q))
        );
      })
      .slice(0, 6)
      .map((item) => ({ kind: 'tool', item }));

    const matchedGuides: SearchResultItem[] = compact
      ? []
      : catalog.articles
          .filter((a) => {
            return (
              a.title.toLowerCase().includes(q) ||
              a.summary.toLowerCase().includes(q) ||
              a.category.toLowerCase().includes(q) ||
              (a.keywords?.some((k) => k.toLowerCase().includes(q)) ?? false)
            );
          })
          .slice(0, 3)
          .map((item) => ({ kind: 'guide', item }));

    return [...matchedTools, ...matchedGuides];
  }, [query, compact, catalog]);

  const showDropdown = focused && query.trim().length > 0;
  const listboxId = `${inputId}-results`;

  const resetSearch = () => {
    setQuery('');
    setFocused(false);
    setActiveIndex(-1);
  };

  return (
    <div className="w-full">
      <div className="relative">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" aria-hidden="true" />
          <label htmlFor={inputId} className="sr-only">
            Search CalcQuick tools and guides
          </label>
          <input
            id={inputId}
            type="search"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls={listboxId}
            value={query}
            onChange={(e) => {
              ensureCatalog();
              setQuery(e.target.value);
              setActiveIndex(-1);
            }}
            onFocus={() => {
              ensureCatalog();
              setFocused(true);
            }}
            onBlur={() => setTimeout(() => setFocused(false), 180)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setFocused(false);
                setActiveIndex(-1);
                return;
              }
              if (e.key === 'ArrowDown' && results.length > 0) {
                e.preventDefault();
                setFocused(true);
                setActiveIndex((prev) => (prev + 1) % results.length);
                return;
              }
              if (e.key === 'ArrowUp' && results.length > 0) {
                e.preventDefault();
                setFocused(true);
                setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
                return;
              }
              if (e.key === 'Enter' && results.length > 0) {
                const chosen = activeIndex >= 0 ? results[activeIndex] : results[0];
                navigate(chosen.item.path);
                resetSearch();
              }
            }}
            placeholder={placeholder}
            className={`w-full ${
              compact ? 'h-10 pl-9 pr-9 text-sm rounded-lg' : 'h-11 pl-10 pr-10 text-sm rounded-xl'
            } border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#003366] dark:focus:ring-emerald-500 focus:border-[#003366]`}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveIndex(-1);
              }}
              aria-label="Clear search"
              className="absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Instant Results Dropdown anchored tightly below input */}
        {showDropdown && (
          <div
            id={listboxId}
            role="listbox"
            aria-label="Search results"
            className="absolute left-0 right-0 top-[calc(100%+0.375rem)] z-30 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg overflow-hidden"
          >
            {!catalog ? (
              <div className="p-5 text-sm text-slate-600 dark:text-slate-400">
                Loading search index…
              </div>
            ) : results.length === 0 ? (
              <div className="p-5 text-sm text-slate-600 dark:text-slate-400">
                No tools or guides matched{' '}
                <span className="font-medium text-slate-900 dark:text-white">“{query}”</span>. Try searching for percentage, mortgage, BMI, password, PDF, or JSON.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
                {results.map((entry, idx) => {
                  const isActive = idx === activeIndex;
                  if (entry.kind === 'tool') {
                    const tool = entry.item;
                    return (
                      <li key={`tool-${tool.id}`} role="option" aria-selected={isActive}>
                        <Link
                          href={tool.path}
                          onClick={resetSearch}
                          className={`flex items-center justify-between gap-4 px-4 py-3 transition-colors ${
                            isActive
                              ? 'bg-[#E7EFF6] dark:bg-slate-800'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {tool.name}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {catalog.categoryNames[tool.categoryId]} · {tool.shortDesc}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                        </Link>
                      </li>
                    );
                  }
                  const guide = entry.item;
                  return (
                    <li key={`guide-${guide.slug}`} role="option" aria-selected={isActive}>
                      <Link
                        href={guide.path}
                        onClick={resetSearch}
                        className={`flex items-center justify-between gap-4 px-4 py-3 transition-colors ${
                          isActive
                            ? 'bg-[#E7EFF6] dark:bg-slate-800'
                            : 'bg-slate-50/50 dark:bg-slate-900/60 hover:bg-slate-100/70 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <div className="min-w-0 flex items-start gap-2.5">
                          <BookOpen className="w-4 h-4 text-[#23832b] dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {guide.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              Guide · {guide.category} · {guide.readTime}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Popular quick search terms (hidden in compact sidebar mode) */}
      {!compact && (
        <div
          className={`mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600 dark:text-slate-400 ${
            centered ? 'justify-center' : ''
          }`}
        >
          <span>Quick lookup:</span>
          {POPULAR_TERMS.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => {
                ensureCatalog();
                setQuery(term);
                setFocused(true);
                setActiveIndex(-1);
              }}
              className="text-slate-700 dark:text-slate-300 hover:text-[#23832b] dark:hover:text-emerald-400 underline decoration-slate-300 dark:decoration-slate-700 underline-offset-4 cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
