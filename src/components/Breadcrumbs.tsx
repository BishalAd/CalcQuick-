import { ChevronRight } from 'lucide-react';
import { Link } from '../context/RouterContext';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
      <Link href="/" className="hover:text-slate-900 dark:hover:text-white transition-colors">
        Home
      </Link>
      {items.map((item, index) => (
        <span key={item.label + index} className="inline-flex items-center gap-1.5">
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          {item.href ? (
            <Link href={item.href} className="hover:text-slate-900 dark:hover:text-white transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-slate-800 dark:text-slate-200" aria-current="page">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
