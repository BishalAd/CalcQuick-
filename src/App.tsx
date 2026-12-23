import { ThemeProvider } from './context/ThemeContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { CategoryDirectoryPage } from './pages/CategoryPage';
import { ToolPage } from './pages/ToolPage';
import { ArticleDetailPage, BlogIndexPage } from './pages/BlogAndGuidesPages';
import {
  ContactPage,
  HtmlSitemapPage,
  NotFoundPage,
  StaticTrustPage,
} from './pages/TrustAndStaticPages';
import { TOOL_BY_PATH } from './data/toolsRegistry';
import { CATEGORY_BY_ID } from './data/categories';
import { ARTICLE_BY_SLUG } from './data/articles';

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
  if (path === '/tools/audio-tools') {
    return <ToolPage tool={TOOL_BY_PATH['/tools/audio-tools']} />;
  }
  if (path === '/tools/video-tools') {
    return <ToolPage tool={TOOL_BY_PATH['/tools/video-tools']} />;
  }

  if (TOOL_BY_PATH[path]) {
    return <ToolPage tool={TOOL_BY_PATH[path]} />;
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
    if (ARTICLE_BY_SLUG[slug]) {
      return <ArticleDetailPage article={ARTICLE_BY_SLUG[slug]} />;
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
            <RouteView />
          </main>
          <Footer />
        </div>
      </RouterProvider>
    </ThemeProvider>
  );
}
