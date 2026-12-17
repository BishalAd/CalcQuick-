import { useMemo, useState } from 'react';
import { Search, ArrowRight, X } from 'lucide-react';
import { TOOLS_REGISTRY, ToolDef } from '../data/toolsRegistry';
import { CATEGORY_BY_ID } from '../data/categories';
import { Link, useRouter } from '../context/RouterContext';

const POPULAR_TERMS = ['Scientific', 'Mortgage', 'BMI', 'Image Compressor', 'PDF Merger', 'JSON', 'QR Code', 'Unit Converter'];

export function ToolSearchBar({
  placeholder = 'Search calculators & tools (mortgage, auto loan, BMI, PDF, sin)...',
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
  const { navigate } = useRouter();

  const matches = useMemo<ToolDef[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return TOOLS_REGISTRY.filter((t) => {
      const cat = CATEGORY_BY_ID[t.categoryId]?.name.toLowerCase() ?? '';
      return (
        t.name.toLowerCase().includes(q) ||
        t.shortDesc.toLowerCase().includes(q) ||
        cat.includes(q) ||
        t.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }).slice(0, 8);
  }, [query]);

  const showDropdown = focused && query.trim().length > 0;

  return (
    <div className="relative w-full">
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" aria-hidden="true" />
        <label htmlFor={inputId} className="sr-only">
          Search CalcQuick tools
        </label>
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 180)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && matches.length > 0) {
              navigate(matches[0].path);
              setQuery('');
              setFocused(false);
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
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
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
                setQuery(term);
                setFocused(true);
              }}
              className="text-slate-700 dark:text-slate-300 hover:text-[#23832b] dark:hover:text-emerald-400 underline decoration-slate-300 dark:decoration-slate-700 underline-offset-4 cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>
      )}

      {/* Instant Results Dropdown */}
      {showDropdown && (
        <div
          role="region"
          aria-label="Search results"
          className="absolute left-0 right-0 top-14 z-30 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg overflow-hidden"
        >
          {matches.length === 0 ? (
            <div className="p-5 text-sm text-slate-600 dark:text-slate-400">
              No tools matched <span className="font-medium text-slate-900 dark:text-white">“{query}”</span>. Try searching for mortgage, BMI, PDF, image, JSON, or unit converter.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
              {matches.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.path}
                    onClick={() => {
                      setQuery('');
                      setFocused(false);
                    }}
                    className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {tool.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {CATEGORY_BY_ID[tool.categoryId]?.name} · {tool.shortDesc}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
