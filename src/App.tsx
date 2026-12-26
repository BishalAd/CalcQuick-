import { Suspense, lazy } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { ARTICLE_SLUG_SET, TOOL_PATH_SET } from './data/liteCatalog';
import { CATEGORY_BY_ID } from './data/categories';

const CategoryDirectoryPage = lazy(() =>
  import('./pages/CategoryPage').then((m) => ({ default: m.CategoryDirectoryPage }))
);
const ToolRoutePage = lazy(() =>
  import('./pages/ToolPage').then((m) => ({ default: m.ToolRoutePage }))
);
const ArticleRoutePage = lazy(() =>
  import('./pages/BlogAndGuidesPages').then((m) => ({ default: m.ArticleRoutePage }))
);
const BlogIndexPage = lazy(() =>
  import('./pages/BlogAndGuidesPages').then((m) => ({ default: m.BlogIndexPage }))
);
const ContactPage = lazy(() =>
  import('./pages/TrustAndStaticPages').then((m) => ({ default: m.ContactPage }))
);
const HtmlSitemapPage = lazy(() =>
  import('./pages/TrustAndStaticPages').then((m) => ({ default: m.HtmlSitemapPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/TrustAndStaticPages').then((m) => ({ default: m.NotFoundPage }))
);
const StaticTrustPage = lazy(() =>
  import('./pages/TrustAndStaticPages').then((m) => ({ default: m.StaticTrustPage }))
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 text-center text-sm text-slate-600 dark:text-slate-300"
    >
      Loading tool…
    </div>
  );
}

const TRUST_PATHS = new Set([
  '/about',
  '/methodology',
  '/how-we-build-our-tools',
  '/editorial-policy',
  '/corrections-policy',
  '/privacy-policy',
  '/terms-of-use',
  '/disclaimer',
]);

function RouteView() {
  const { path } = useRouter();

  if (path === '/') return <HomePage />;
  if (path === '/calculators') return <CategoryDirectoryPage section="calculators" />;
  if (path === '/tools') return <CategoryDirectoryPage section="tools" />;

  // Tool direct pages (check before category pages so /tools/audio-tools or /tools/video-tools resolve to live tool or category cleanly)
  if (path === '/tools/audio-tools' || path === '/tools/video-tools') {
    return <ToolRoutePage path={path} />;
  }

  if (TOOL_PATH_SET.has(path)) {
    return <ToolRoutePage path={path} />;
  }

  if (path.startsWith('/calculators/')) {
    const slug = path.replace('/calculators/', '');
    if (CATEGORY_BY_ID[slug] && CATEGORY_BY_ID[slug].section === 'calculators') {
      return <CategoryDirectoryPage section="calculators" categoryId={slug} />;
    }
  }

  if (path.startsWith('/tools/')) {
    const slug = path.replace('/tools/', '');
    if (CATEGORY_BY_ID[slug] && CATEGORY_BY_ID[slug].section === 'tools') {
      return <CategoryDirectoryPage section="tools" categoryId={slug} />;
    }
  }

  if (path === '/blog') return <BlogIndexPage />;
  if (path === '/guides') return <BlogIndexPage isGuides />;
  if (path.startsWith('/blog/')) {
    const slug = path.replace('/blog/', '');
    if (ARTICLE_SLUG_SET.has(slug)) {
      return <ArticleRoutePage slug={slug} />;
    }
  }

  if (TRUST_PATHS.has(path)) return <StaticTrustPage routePath={path} />;
  if (path === '/contact') return <ContactPage />;
  if (path === '/sitemap') return <HtmlSitemapPage />;

  return <NotFoundPage />;
}

export default function App() {
  return (
    <ThemeProvider>
      <RouterProvider>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#090D16] dark:text-slate-100">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-white focus:text-[#003366] focus:shadow-lg focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
          >
            Skip to main content
          </a>
          <Header />
          <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
            <Suspense fallback={<RouteLoadingFallback />}>
              <RouteView />
            </Suspense>
          </main>
          <Footer />
        </div>
      </RouterProvider>
    </ThemeProvider>
  );
}
