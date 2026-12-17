import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { CATEGORIES } from '../data/categories';
import { TOOLS_REGISTRY } from '../data/toolsRegistry';
import { ARTICLES } from '../data/articles';
import { Link } from '../context/RouterContext';
import { applyPageMeta } from '../lib/seo';
import { getCategoryIcon } from '../lib/categoryIcons';

interface StaticContentConfig {
  path: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  sections: Array<{ heading: string; body: string[] }>;
}

const STATIC_PAGES: Record<string, StaticContentConfig> = {
  '/about': {
    path: '/about',
    title: 'About CalcQuick',
    seoTitle: 'About CalcQuick — Mission, Architecture & Privacy',
    seoDescription: 'Learn why CalcQuick builds fast, privacy-respecting online calculators and browser-based file utilities.',
    sections: [
      {
        heading: 'Our Purpose',
        body: [
          'CalcQuick (calcquick.online) is an independent online platform providing fast, transparent calculators and everyday digital utilities.',
          'Many legacy calculator and file conversion sites bury simple inputs behind popups, multi-second server queues, or misleading download buttons. CalcQuick puts functional tools first and processes files locally in your browser whenever technically possible.',
        ],
      },
      {
        heading: 'Engineering Principles',
        body: [
          'Every calculator runs deterministic logic tested with automated unit assertions. Each tool page documents its underlying formula, worked examples, and real-world limitations so users know exactly how results are produced.',
        ],
      },
    ],
  },
  '/how-we-build-our-tools': {
    path: '/how-we-build-our-tools',
    title: 'How We Build Our Tools',
    seoTitle: 'How We Build & Verify CalcQuick Tools | CalcQuick',
    seoDescription: 'Our engineering process for designing, testing, and documenting online calculators and client-side file processors.',
    sections: [
      {
        heading: '1. Pure Logic Decoupled from Interface',
        body: [
          'All mathematical, financial, health, and conversion functions are written as pure TypeScript modules independent of UI components and verified against automated test suites.',
        ],
      },
      {
        heading: '2. Local Browser File Processing',
        body: [
          'Image compression, cropping, PDF merging/splitting, audio waveform trimming, and JSON formatting execute via native HTML5 Canvas, Web Audio API, and client-side libraries inside your browser tab without uploading user files.',
        ],
      },
    ],
  },
  '/editorial-policy': {
    path: '/editorial-policy',
    title: 'Editorial Policy',
    seoTitle: 'Editorial Policy — Standards & Fact-Checking | CalcQuick',
    seoDescription: 'CalcQuick’s standards for original, fact-checked guides, formula citations, and transparent health and financial disclosures.',
    sections: [
      {
        heading: 'Originality and Fact-Checking',
        body: [
          'Every guide and tool explanation on CalcQuick is written to solve real user questions clearly without filler content or fabricated statistics.',
          'Health and financial tools rely on established clinical or mathematical standards (such as Mifflin-St Jeor, WHO BMI classifications, and fixed-rate amortization equations) and explicitly state that outputs are estimates rather than professional advice.',
        ],
      },
    ],
  },
  '/corrections-policy': {
    path: '/corrections-policy',
    title: 'Corrections Policy',
    seoTitle: 'Corrections Policy | CalcQuick',
    seoDescription: 'How CalcQuick handles error reports, formula updates, and transparent editorial corrections.',
    sections: [
      {
        heading: 'Reporting and Resolving Errors',
        body: [
          'Accuracy is central to an engineering and calculator platform. When a calculation edge case, unit definition ambiguity, or editorial error is identified, we reproduce it in automated tests, update the logic or copy, and update the page modification date.',
        ],
      },
    ],
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy | CalcQuick',
    seoDescription: 'How CalcQuick handles browser-local file processing, local preferences, analytics, and future advertising disclosures.',
    sections: [
      {
        heading: 'Local Browser Processing',
        body: [
          'CalcQuick is designed to process calculator inputs and uploaded files (images, PDFs, audio, video, and developer text) locally inside your browser. These files are not uploaded to or stored on CalcQuick servers.',
        ],
      },
      {
        heading: 'Local Preferences & Third-Party Services',
        body: [
          'Your selected theme preference (Light, Dark, or System) and scientific calculator history tape may be stored in your browser’s localStorage for convenience.',
          'If analytics (such as Google Analytics 4) or advertising (such as Google AdSense) are enabled on calcquick.online, those third-party services may use cookies or pseudonymous identifiers in accordance with their respective privacy policies and applicable regional consent controls.',
        ],
      },
    ],
  },
  '/terms-of-use': {
    path: '/terms-of-use',
    title: 'Terms of Use',
    seoTitle: 'Terms of Use | CalcQuick',
    seoDescription: 'Terms governing use of CalcQuick online calculators, file utilities, and educational guides.',
    sections: [
      {
        heading: 'Permitted Lawful Use',
        body: [
          'You may use CalcQuick calculators and utilities for lawful personal, educational, and commercial workflows. When using image, PDF, audio, or video tools, only process files that you own or are authorized to modify.',
        ],
      },
      {
        heading: 'No Warranty',
        body: [
          'Tools are provided "as is" without warranty of any kind. Always double-check mission-critical engineering, medical, tax, or legal figures independently.',
        ],
      },
    ],
  },
  '/disclaimer': {
    path: '/disclaimer',
    title: 'Disclaimer',
    seoTitle: 'Medical, Financial & Accuracy Disclaimer | CalcQuick',
    seoDescription: 'Important disclaimers regarding estimates produced by CalcQuick health, financial, and scientific calculators.',
    sections: [
      {
        heading: 'Educational Estimates Only',
        body: [
          'CalcQuick health calculators (BMI, BMR, TDEE, Calorie, Water Intake, Due Date) do not provide medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider.',
          'CalcQuick financial calculators (Mortgage, Loan EMI, Compound Interest, Credit Card Payoff, Annuity, Overtime) provide mathematical estimates based on your inputs and do not constitute licensed financial, investment, or tax advice.',
        ],
      },
    ],
  },
};

export function StaticTrustPage({ routePath }: { routePath: string }) {
  const cfg = STATIC_PAGES[routePath];
  useEffect(() => {
    if (!cfg) return;
    applyPageMeta({
      title: cfg.seoTitle,
      description: cfg.seoDescription,
      canonicalPath: cfg.path,
      breadcrumbs: [{ name: 'Home', path: '/' }, { name: cfg.title, path: cfg.path }],
    });
  }, [cfg]);

  if (!cfg) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div>
        <Breadcrumbs items={[{ label: cfg.title }]} />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-950 dark:text-white">
          {cfg.title}
        </h1>
      </div>
      <div className="space-y-6">
        {cfg.sections.map((sec) => (
          <section key={sec.heading} className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              {sec.heading}
            </h2>
            {sec.body.map((p, i) => (
              <p key={i} className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Bug or Calculation Correction');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    applyPageMeta({
      title: 'Contact CalcQuick — Feedback & Corrections',
      description: 'Reach the CalcQuick team to report a calculation edge case, request a utility, or ask an editorial question.',
      canonicalPath: '/contact',
      breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }],
    });
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div>
        <Breadcrumbs items={[{ label: 'Contact' }]} />
        <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
          Contact CalcQuick
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Report a formula correction, suggest a new calculator, or contact us about editorial matters.
        </p>
      </div>

      {submitted ? (
        <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-emerald-900 dark:text-emerald-200">
            Message Prepared
          </h2>
          <p className="text-sm text-emerald-800 dark:text-emerald-300">
            Thank you, {name || 'visitor'}. Because CalcQuick operates as a privacy-first static platform without storing form submissions on a tracking database, you can also send direct inquiries to{' '}
            <a href={`mailto:contact@calcquick.online?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(message)}`} className="underline font-medium">
              contact@calcquick.online
            </a>.
          </p>
          <button type="button" onClick={() => setSubmitted(false)} className="text-xs font-medium underline cursor-pointer">
            Send another note
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim() || !email.trim() || !message.trim()) return;
            setSubmitted(true);
          }}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
        >
          <div>
            <label htmlFor="c-name" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Name</label>
            <input id="c-name" required value={name} onChange={(e) => setName(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm" />
          </div>
          <div>
            <label htmlFor="c-email" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Email</label>
            <input id="c-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm" />
          </div>
          <div>
            <label htmlFor="c-topic" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Topic</label>
            <select id="c-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm">
              <option>Bug or Calculation Correction</option>
              <option>Tool Feature Request</option>
              <option>Editorial &amp; Advertising Inquiry</option>
            </select>
          </div>
          <div>
            <label htmlFor="c-msg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Message</label>
            <textarea id="c-msg" rows={5} required value={message} onChange={(e) => setMessage(e.target.value)} className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm" />
          </div>
          <button type="submit" className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium cursor-pointer">
            Submit Inquiry
          </button>
        </form>
      )}
    </div>
  );
}

export function HtmlSitemapPage() {
  useEffect(() => {
    applyPageMeta({
      title: 'HTML Sitemap — All Tools, Categories & Guides | CalcQuick',
      description: 'Complete crawlable directory of every calculator, utility category, editorial guide, and policy page on CalcQuick.',
      canonicalPath: '/sitemap',
      breadcrumbs: [{ name: 'Home', path: '/' }, { name: 'HTML Sitemap', path: '/sitemap' }],
    });
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      <div>
        <Breadcrumbs items={[{ label: 'HTML Sitemap' }]} />
        <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
          CalcQuick Directory &amp; HTML Sitemap
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {CATEGORIES.map((cat) => {
          const catTools = TOOLS_REGISTRY.filter((t) => t.categoryId === cat.id);
          const CatIcon = getCategoryIcon(cat.id);
          return (
            <section key={cat.id} className="space-y-2.5">
              <h2 className="font-display text-base font-bold text-slate-950 dark:text-white flex items-center gap-2">
                <CatIcon className="w-4 h-4 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <Link href={cat.path} className="hover:text-[#23832b] dark:hover:text-emerald-400">
                  {cat.name}
                </Link>
              </h2>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                {catTools.map((t) => (
                  <li key={t.id}>
                    <Link href={t.path} className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">
                      {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        <section className="space-y-2.5">
          <h2 className="font-display text-base font-bold text-slate-950 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#23832b] dark:text-emerald-400 shrink-0" aria-hidden="true" />
            <span>Editorial &amp; Guides</span>
          </h2>
          <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
            <li><Link href="/blog" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Blog</Link></li>
            <li><Link href="/guides" className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">Guides</Link></li>
            {ARTICLES.map((a) => (
              <li key={a.slug}><Link href={a.path} className="hover:text-[#003366] dark:hover:text-emerald-400 hover:underline">{a.title}</Link></li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  useEffect(() => {
    applyPageMeta({
      title: 'Page Not Found (404) | CalcQuick',
      description: 'The requested page could not be found on CalcQuick.',
      canonicalPath: '/404',
      noindex: true,
    });
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center space-y-5">
      <div className="text-sm font-mono font-semibold text-blue-600 dark:text-blue-400">404</div>
      <h1 className="font-display text-3xl font-bold text-slate-950 dark:text-white">
        Page Not Found
      </h1>
      <p className="text-base text-slate-600 dark:text-slate-400">
        The calculator or guide URL you entered does not exist. Return to the homepage to use the scientific calculator or search all tools.
      </p>
      <div className="pt-2 flex flex-wrap justify-center gap-3">
        <Link href="/" className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium">
          Back to Homepage
        </Link>
        <Link href="/sitemap" className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium">
          Browse HTML Sitemap
        </Link>
      </div>
    </div>
  );
}
