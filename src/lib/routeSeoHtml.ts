import { TOOLS_REGISTRY, TOOL_BY_ID, TOOL_BY_PATH, ToolDef } from '../data/toolsRegistry';
import { CATEGORIES, CATEGORY_BY_ID } from '../data/categories';
import { ARTICLES, ARTICLE_BY_SLUG, ArticleDef } from '../data/articles';
import { getDeepReferenceForTool, getOfficialSourcesForTool, LAST_VERIFIED_ISO } from '../data/toolReferenceContent';

export const SITE_ORIGIN = 'https://calcquick.online';

export interface RouteMetaPayload {
  routePath: string;
  title: string;
  description: string;
  keywords: string[];
  ogType: 'website' | 'article';
  ogImage: string;
  noindex?: boolean;
  jsonLdGraph: Record<string, unknown>[];
  fallbackHtml: string;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeAttr(str: string): string {
  return escapeHtml(str);
}

const HOME_FAQS_TEXT = [
  {
    q: 'Are CalcQuick calculators and file utilities completely free to use?',
    a: 'Yes. Every calculator, converter, and browser-based image, PDF, audio, video, and developer utility on CalcQuick is free with no account sign-up required.',
  },
  {
    q: 'Do image, PDF, or audio files get uploaded to a server?',
    a: 'No. Image compression, PDF merging/splitting, audio trimming, video frame extraction, and JSON/Base64 formatting run locally inside your browser tab.',
  },
  {
    q: 'How does CalcQuick verify calculation accuracy?',
    a: 'Core formulas—including fixed-rate mortgage and auto amortization, Mifflin-St Jeor BMR, U.S. Navy body fat, WHO BMI, continued fractions, and trigonometric evaluations—are decoupled into tested TypeScript modules and documented transparently on every tool page.',
  },
  {
    q: 'Can health or financial calculators replace professional advice?',
    a: 'No. Health and financial calculators provide educational estimates based on standard formulas. Always verify major medical or financial decisions with a qualified professional.',
  },
];

export function buildToolPayload(tool: ToolDef): RouteMetaPayload {
  const category = CATEGORY_BY_ID[tool.categoryId];
  const sectionLabel = tool.section === 'calculators' ? 'Calculators' : 'Tools';
  const sectionPath = tool.section === 'calculators' ? '/calculators' : '/tools';

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: sectionLabel, path: sectionPath },
    ...(category && category.path !== tool.path ? [{ name: category.name, path: category.path }] : []),
    { name: tool.name, path: tool.path },
  ];

  const jsonLdGraph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': `${SITE_ORIGIN}${tool.path}#webpage`,
      url: `${SITE_ORIGIN}${tool.path}`,
      name: tool.seoTitle,
      description: tool.seoDescription,
      inLanguage: 'en',
      dateModified: LAST_VERIFIED_ISO,
      author: { '@type': 'Person', name: 'Bishal Adhikari', url: `${SITE_ORIGIN}/about` },
      isPartOf: { '@type': 'WebSite', name: 'CalcQuick', url: SITE_ORIGIN },
      primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE_ORIGIN}/og-card.jpg` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: `${SITE_ORIGIN}${b.path}`,
      })),
    },
    {
      '@type': 'SoftwareApplication',
      name: tool.name,
      applicationCategory: tool.section === 'calculators' ? 'UtilitiesApplication' : 'WebApplication',
      operatingSystem: 'All',
      browserRequirements: 'Requires JavaScript. Modern browser (Chrome, Firefox, Safari, Edge, Brave).',
      isAccessibleForFree: true,
      url: `${SITE_ORIGIN}${tool.path}`,
      description: tool.seoDescription,
      keywords: tool.keywords.join(', '),
      dateModified: LAST_VERIFIED_ISO,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ];

  if (tool.editorial.howToUse.length > 0) {
    jsonLdGraph.push({
      '@type': 'HowTo',
      name: `How to Use ${tool.name}`,
      description: tool.shortDesc,
      step: tool.editorial.howToUse.map((text, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        text,
      })),
    });
  }

  if (tool.editorial.faqs.length > 0) {
    jsonLdGraph.push({
      '@type': 'FAQPage',
      mainEntity: tool.editorial.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  const relatedLinks = tool.relatedIds
    .map((id) => TOOL_BY_ID[id])
    .filter(Boolean)
    .map((rt) => `<li><a href="${escapeAttr(rt.path)}">${escapeHtml(rt.name)}</a></li>`)
    .join('');

  const relatedGuideLinks = ARTICLES.filter((a) => a.relatedToolIds.includes(tool.id))
    .slice(0, 3)
    .map((a) => `<li><a href="${escapeAttr(a.path)}">${escapeHtml(a.title)}</a></li>`)
    .join('');

  const deepRef = getDeepReferenceForTool(tool.id, tool.categoryId);
  const sources = getOfficialSourcesForTool(tool.id, tool.categoryId);
  const formulaHtml = deepRef?.equation
    ? `<section><h2>Standard Formula</h2><p><code>${escapeHtml(deepRef.equation)}</code></p></section>`
    : '';
  const sourcesHtml =
    sources.length > 0
      ? `<section><h2>Official Sources &amp; References</h2><ul>${sources
          .map((s) => `<li><a href="${escapeAttr(s.url)}">${escapeHtml(s.label)}</a></li>`)
          .join('')}</ul></section>`
      : '';
  const reportHref = `/contact?topic=${encodeURIComponent('Bug or Calculation Correction')}&tool=${encodeURIComponent(tool.name)}`;

  const fallbackHtml = `<main>
  <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="${escapeAttr(sectionPath)}">${escapeHtml(sectionLabel)}</a>${
    category && category.path !== tool.path
      ? ` / <a href="${escapeAttr(category.path)}">${escapeHtml(category.name)}</a>`
      : ''
  } / <span>${escapeHtml(tool.name)}</span></nav>
  <h1>${escapeHtml(tool.name)}</h1>
  <p>${escapeHtml(tool.shortDesc)}</p>
  <p>By <a href="/about">Bishal Adhikari</a> · Last verified: ${LAST_VERIFIED_ISO} · <a href="/methodology">Methodology</a> · <a href="${escapeAttr(reportHref)}">Report an error</a></p>
  ${formulaHtml}
  ${sourcesHtml}
  <section><h2>What This Tool Does</h2><p>${escapeHtml(tool.editorial.whatItDoes)}</p></section>
  <section><h2>Who Needs It</h2><p>${escapeHtml(tool.editorial.whoNeedsIt)}</p></section>
  <section><h2>How to Use ${escapeHtml(tool.name)}</h2><ol>${tool.editorial.howToUse
    .map((s) => `<li>${escapeHtml(s)}</li>`)
    .join('')}</ol></section>
  <section><h2>Formula &amp; Methodology</h2><p>${escapeHtml(tool.editorial.methodology)}</p></section>
  <section><h2>Worked Example</h2><p>${escapeHtml(tool.editorial.workedExample)}</p></section>
  <section><h2>Common Mistakes to Avoid</h2><p>${escapeHtml(tool.editorial.commonMistakes)}</p></section>
  <section><h2>Known Limitations</h2><p>${escapeHtml(tool.editorial.limitations)}</p></section>
  ${
    tool.editorial.faqs.length > 0
      ? `<section><h2>Frequently Asked Questions</h2>${tool.editorial.faqs
          .map((f) => `<h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p>`)
          .join('')}</section>`
      : ''
  }
  ${relatedGuideLinks ? `<section><h2>Related Guides &amp; Tutorials</h2><ul>${relatedGuideLinks}</ul></section>` : ''}
  ${relatedLinks ? `<aside><h2>Related Tools</h2><ul>${relatedLinks}</ul></aside>` : ''}
</main>`;

  return {
    routePath: tool.path,
    title: tool.seoTitle,
    description: tool.seoDescription,
    keywords: tool.keywords,
    ogType: 'website',
    ogImage: '/og-card.jpg',
    jsonLdGraph,
    fallbackHtml,
  };
}

export function buildArticlePayload(article: ArticleDef): RouteMetaPayload {
  const relatedLinks = article.relatedToolIds
    .map((id) => TOOL_BY_ID[id])
    .filter(Boolean)
    .map((rt) => `<li><a href="${escapeAttr(rt.path)}">${escapeHtml(rt.name)}</a></li>`)
    .join('');

  const takeawaysHtml =
    article.keyTakeaways && article.keyTakeaways.length > 0
      ? `<section><h2>Key Takeaways</h2><ul>${article.keyTakeaways.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul></section>`
      : '';

  const faqHtml =
    article.faqs && article.faqs.length > 0
      ? `<section><h2>Frequently Asked Questions</h2>${article.faqs
          .map((f) => `<h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p>`)
          .join('')}</section>`
      : '';

  const fallbackHtml = `<main><article>
  <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blog">Blog</a> / <span>${escapeHtml(article.title)}</span></nav>
  <h1>${escapeHtml(article.title)}</h1>
  <p>${escapeHtml(article.summary)}</p>
  <p>By ${escapeHtml(article.author)} · Updated ${escapeHtml(article.updatedDate)}</p>
  ${takeawaysHtml}
  ${article.sections
    .map(
      (sec) =>
        `<section><h2>${escapeHtml(sec.heading)}</h2>${sec.paragraphs
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join('')}</section>`
    )
    .join('')}
  ${faqHtml}
  ${relatedLinks ? `<aside><h2>Try Related Tools</h2><ul>${relatedLinks}</ul></aside>` : ''}
  ${(() => {
    const moreGuides = ARTICLES.filter(
      (a) => a.slug !== article.slug && (a.category === article.category || a.relatedToolIds.some((id) => article.relatedToolIds.includes(id)))
    )
      .slice(0, 3)
      .map((a) => `<li><a href="${escapeAttr(a.path)}">${escapeHtml(a.title)}</a></li>`)
      .join('');
    return moreGuides ? `<aside><h2>Related Guides</h2><ul>${moreGuides}</ul></aside>` : '';
  })()}
</article></main>`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_ORIGIN}/blog` },
        { '@type': 'ListItem', position: 3, name: article.title, item: `${SITE_ORIGIN}${article.path}` },
      ],
    },
    {
      '@type': 'BlogPosting',
      headline: article.title,
      description: article.seoDescription || article.summary,
      datePublished: article.publishedDate,
      dateModified: article.updatedDate,
      image: `${SITE_ORIGIN}${article.image || '/og-card.jpg'}`,
      author: { '@type': 'Person', name: article.author, url: `${SITE_ORIGIN}/about` },
    },
  ];

  if (article.faqs && article.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: article.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  return {
    routePath: article.path,
    title: article.seoTitle || `${article.title} | CalcQuick`,
    description: article.seoDescription || article.summary,
    keywords: article.keywords || [
      article.category.toLowerCase(),
      'calcquick guide',
      ...article.relatedToolIds.map((id) => id.replace(/-/g, ' ')),
    ],
    ogType: 'article',
    ogImage: article.image || '/og-card.jpg',
    jsonLdGraph: graph,
    fallbackHtml,
  };
}

function getStaticDirectoryConfigs(): Record<string, RouteMetaPayload> {
  const toolLinksHtml = TOOLS_REGISTRY.map(
    (t) => `<li><a href="${escapeAttr(t.path)}">${escapeHtml(t.name)}</a></li>`
  ).join('');
  const guideLinksHtml = ARTICLES.map(
    (a) => `<li><a href="${escapeAttr(a.path)}">${escapeHtml(a.title)}</a></li>`
  ).join('');

  const map: Record<string, RouteMetaPayload> = {};

  map['/'] = {
    routePath: '/',
    title: 'CalcQuick — Free Online Calculators & Browser Utilities',
    description:
      'Free online scientific, mortgage, auto loan, retirement, BMI, body fat, and fraction calculators, plus local browser PDF, image, and developer tools.',
    keywords: [
      'scientific calculator',
      'online calculators',
      'mortgage calculator',
      'bmi calculator',
      'image size reducer',
      'pdf merger',
      'wav to mp3',
      'unit converter',
    ],
    ogType: 'website',
    ogImage: '/og-card.jpg',
    jsonLdGraph: [
      {
        '@type': 'WebSite',
        name: 'CalcQuick',
        url: SITE_ORIGIN,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_ORIGIN}/calculators?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: HOME_FAQS_TEXT.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
    fallbackHtml: `<main>
  <h1>CalcQuick — Instant Answers. Everyday Tools.</h1>
  <p>Fast calculators for math, finance, and health plus private browser tools for PDFs, images, audio, and code—with zero sign-up.</p>
  <section><h2>Every Calculator &amp; Tool (${TOOLS_REGISTRY.length})</h2><ul>${toolLinksHtml}</ul></section>
  <section><h2>Formula Guides &amp; Documentation (${ARTICLES.length})</h2><ul>${guideLinksHtml}</ul></section>
  <section><h2>Frequently Asked Questions</h2>${HOME_FAQS_TEXT.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}</section>
</main>`,
  };

  const staticDefs: Array<{ path: string; title: string; desc: string; h1: string; body: string }> = [
    {
      path: '/calculators',
      title: 'Online Calculators — Math, Finance & Health | CalcQuick',
      desc: 'Explore free online calculators for scientific math, loans, mortgages, retirement, compound interest, BMI, body fat, BMR, and daily nutrition.',
      h1: 'Calculators',
      body: `<p>Fast, accurate calculators across mathematics, personal finance, and evidence-based health.</p><ul>${TOOLS_REGISTRY.filter(
        (t) => t.section === 'calculators'
      )
        .map((t) => `<li><a href="${escapeAttr(t.path)}">${escapeHtml(t.name)}</a></li>`)
        .join('')}</ul>`,
    },
    {
      path: '/tools',
      title: 'Free Online Tools — Image, PDF, Audio, Video & Dev | CalcQuick',
      desc: 'Explore browser-local image, PDF, audio, video, text, developer, productivity, generator, and unit conversion tools.',
      h1: 'Digital Utilities & Tools',
      body: `<p>Client-side utilities for images, PDFs, audio, video, code formatting, generators, and unit conversions.</p><ul>${TOOLS_REGISTRY.filter(
        (t) => t.section === 'tools'
      )
        .map((t) => `<li><a href="${escapeAttr(t.path)}">${escapeHtml(t.name)}</a></li>`)
        .join('')}</ul>`,
    },
    {
      path: '/blog',
      title: 'CalcQuick Blog — Formulas, Performance & Digital Privacy',
      desc: 'Original, fact-checked guides on mathematics, mortgage amortization, nutrition formulas, image compression, and browser-local PDF security.',
      h1: 'CalcQuick Editorial Blog',
      body: `<p>Fact-checked explanations of mathematical formulas, financial mechanics, and browser-first file workflows.</p><ul>${guideLinksHtml}</ul>`,
    },
    {
      path: '/guides',
      title: 'Practical Guides & Tool Tutorials | CalcQuick',
      desc: 'Original, fact-checked guides on mathematics, mortgage amortization, nutrition formulas, image compression, and browser-local PDF security.',
      h1: 'Practical Guides',
      body: `<p>Fact-checked explanations of mathematical formulas, financial mechanics, and browser-first file workflows.</p><ul>${guideLinksHtml}</ul>`,
    },
    {
      path: '/sitemap',
      title: 'HTML Sitemap — All Tools, Categories & Guides | CalcQuick',
      desc: 'Complete crawlable directory of every calculator, utility category, editorial guide, and policy page on CalcQuick.',
      h1: 'CalcQuick Directory & HTML Sitemap',
      body: `<ul>${toolLinksHtml}${guideLinksHtml}</ul>`,
    },
    {
      path: '/about',
      title: 'About CalcQuick — Mission, Architecture & Privacy',
      desc: 'Learn why CalcQuick builds fast, privacy-respecting online calculators and browser-based file utilities.',
      h1: 'About CalcQuick',
      body: '<p>CalcQuick (calcquick.online) is founded and developed by Bishal Adhikari to provide transparent online calculators and browser-local digital utilities with zero sign-up walls.</p>',
    },
    {
      path: '/methodology',
      title: 'Methodology — Formulas, Sources & Verification | CalcQuick',
      desc: 'How CalcQuick selects standard formulas, cites official public agencies, bounds edge cases, and verifies accuracy across automated tests.',
      h1: 'Calculation Methodology & Formula Verification',
      body: '<p>CalcQuick implements published financial, clinical, and mathematical equations (CFPB, WHO, CDC, NIH, U.S. DOL, Mifflin-St Jeor, U.S. Navy), verified by automated TypeScript unit tests.</p>',
    },
    {
      path: '/how-we-build-our-tools',
      title: 'How We Build & Verify CalcQuick Tools | CalcQuick',
      desc: 'Our engineering process for designing, testing, and documenting online calculators and client-side file processors.',
      h1: 'How We Build Our Tools',
      body: '<p>Every calculator runs decoupled, unit-tested TypeScript equations and browser-local Canvas/PDF/Web Audio processing.</p>',
    },
    {
      path: '/editorial-policy',
      title: 'Editorial Policy — Standards & Fact-Checking | CalcQuick',
      desc: 'CalcQuick’s standards for original, fact-checked guides, formula citations, and transparent health and financial disclosures.',
      h1: 'Editorial Policy',
      body: '<p>Every guide and tool explanation is original, transparent, and backed by published mathematical or clinical formulas.</p>',
    },
    {
      path: '/corrections-policy',
      title: 'Corrections Policy | CalcQuick',
      desc: 'How CalcQuick handles error reports, formula updates, and transparent editorial corrections.',
      h1: 'Corrections Policy',
      body: '<p>Reported calculation edge cases or editorial errors are reproduced in unit tests and corrected promptly.</p>',
    },
    {
      path: '/privacy-policy',
      title: 'Privacy Policy — Cookies, Analytics & AdSense | CalcQuick',
      desc: 'How CalcQuick handles browser-local file processing, cookies, Google Tag Manager analytics, and Google AdSense advertising disclosures.',
      h1: 'Privacy Policy',
      body: '<p>Calculator inputs and uploaded images, PDFs, audio, and video files stay locally inside your browser tab. CalcQuick uses Google Tag Manager (GTM-NL6TN762 and GTM-KW8H52CT), Google Analytics measurement cookies, and Google AdSense (ca-pub-1772111131063937) advertising cookies; visitors may manage or opt out via Google Ads Settings.</p>',
    },
    {
      path: '/terms-of-use',
      title: 'Terms of Use | CalcQuick',
      desc: 'Terms governing use of CalcQuick online calculators, file utilities, and educational guides.',
      h1: 'Terms of Use',
      body: '<p>Use CalcQuick utilities lawfully and only process media files you own or are authorized to modify.</p>',
    },
    {
      path: '/disclaimer',
      title: 'Medical, Financial & Accuracy Disclaimer | CalcQuick',
      desc: 'Important disclaimers regarding estimates produced by CalcQuick health, financial, and scientific calculators.',
      h1: 'Disclaimer',
      body: '<p>Health and financial calculators provide educational estimates only and do not substitute for licensed professional advice.</p>',
    },
    {
      path: '/contact',
      title: 'Contact CalcQuick — Feedback & Corrections',
      desc: 'Reach the CalcQuick team to report a calculation edge case, request a utility, or ask an editorial question.',
      h1: 'Contact CalcQuick',
      body: '<p>Contact us at contact@calcquick.online to report calculation edge cases or suggest tools.</p>',
    },
  ];

  for (const s of staticDefs) {
    map[s.path] = {
      routePath: s.path,
      title: s.title,
      description: s.desc,
      keywords: ['calcquick', s.h1.toLowerCase()],
      ogType: 'website',
      ogImage: '/og-card.jpg',
      jsonLdGraph: [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: s.h1, item: `${SITE_ORIGIN}${s.path}` },
          ],
        },
      ],
      fallbackHtml: `<main><h1>${escapeHtml(s.h1)}</h1>${s.body}</main>`,
    };
  }

  return map;
}

export function getAllRoutePayloads(): RouteMetaPayload[] {
  const payloads: RouteMetaPayload[] = [];
  const staticMap = getStaticDirectoryConfigs();
  payloads.push(staticMap['/']);

  for (const tool of TOOLS_REGISTRY) {
    payloads.push(buildToolPayload(tool));
  }

  for (const cat of CATEGORIES) {
    if (TOOL_BY_PATH[cat.path]) continue;
    const sectionLabel = cat.section === 'calculators' ? 'Calculators' : 'Digital Utilities & Tools';
    const sectionPath = cat.section === 'calculators' ? '/calculators' : '/tools';
    const catTools = TOOLS_REGISTRY.filter((t) => t.categoryId === cat.id);

    payloads.push({
      routePath: cat.path,
      title: cat.seoTitle,
      description: cat.seoDescription,
      keywords: [cat.name.toLowerCase(), ...catTools.slice(0, 8).map((t) => t.name.toLowerCase())],
      ogType: 'website',
      ogImage: '/og-card.jpg',
      jsonLdGraph: [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
            { '@type': 'ListItem', position: 2, name: sectionLabel, item: `${SITE_ORIGIN}${sectionPath}` },
            { '@type': 'ListItem', position: 3, name: cat.name, item: `${SITE_ORIGIN}${cat.path}` },
          ],
        },
        {
          '@type': 'CollectionPage',
          name: cat.name,
          description: cat.seoDescription,
          url: `${SITE_ORIGIN}${cat.path}`,
        },
      ],
      fallbackHtml: `<main>
  <h1>${escapeHtml(cat.name)}</h1>
  <p>${escapeHtml(cat.intro)}</p>
  <p>${escapeHtml(cat.explanation)}</p>
  <ul>${catTools.map((t) => `<li><a href="${escapeAttr(t.path)}">${escapeHtml(t.name)}</a> — ${escapeHtml(t.shortDesc)}</li>`).join('')}</ul>
</main>`,
    });
  }

  for (const [key, val] of Object.entries(staticMap)) {
    if (key !== '/') payloads.push(val);
  }

  for (const art of ARTICLES) {
    payloads.push(buildArticlePayload(art));
  }

  return payloads;
}

const ROUTE_PAYLOAD_BY_PATH: Record<string, RouteMetaPayload> = Object.fromEntries(
  getAllRoutePayloads().map((p) => [p.routePath, p])
);

export function resolveRoutePayload(routePath: string): RouteMetaPayload | null {
  const norm = routePath === '/' ? '/' : routePath.replace(/\/+$/, '');
  if (ROUTE_PAYLOAD_BY_PATH[norm]) return ROUTE_PAYLOAD_BY_PATH[norm];

  // Dynamic fallback check for tools or articles just in case
  if (TOOL_BY_PATH[norm]) return buildToolPayload(TOOL_BY_PATH[norm]);
  if (norm.startsWith('/blog/')) {
    const slug = norm.slice('/blog/'.length);
    if (ARTICLE_BY_SLUG[slug]) return buildArticlePayload(ARTICLE_BY_SLUG[slug]);
  }
  return null;
}

export function buildNotFoundPayload(requestedPath: string): RouteMetaPayload {
  return {
    routePath: requestedPath || '/404',
    title: 'Page Not Found (404) | CalcQuick',
    description: 'The requested page could not be found on CalcQuick.',
    keywords: ['calcquick', '404'],
    ogType: 'website',
    ogImage: '/og-card.jpg',
    noindex: true,
    jsonLdGraph: [],
    fallbackHtml: `<main>
  <h1>404 — Page Not Found</h1>
  <p>The URL <code>${escapeHtml(requestedPath)}</code> does not exist on CalcQuick.</p>
  <p><a href="/">Return to CalcQuick Homepage</a> or <a href="/sitemap">Browse HTML Sitemap</a>.</p>
</main>`,
  };
}

export function buildRouteHtml(template: string, payload: RouteMetaPayload): string {
  const normalizedPath = payload.routePath === '/' ? '/' : payload.routePath.replace(/\/+$/, '');
  const canonicalUrl = normalizedPath === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${normalizedPath}`;
  const ogImageUrl = payload.ogImage.startsWith('http')
    ? payload.ogImage
    : `${SITE_ORIGIN}${payload.ogImage}`;

  let html = template;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(payload.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/?>/i,
    `<meta name="description" content="${escapeAttr(payload.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="keywords"[\s\S]*?\/?>/i,
    `<meta name="keywords" content="${escapeAttr(payload.keywords.join(', '))}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"[\s\S]*?\/?>/i,
    `<meta name="robots" content="${
      payload.noindex
        ? 'noindex, follow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    }" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/?>/i,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:type"[\s\S]*?\/?>/i,
    `<meta property="og:type" content="${payload.ogType}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/?>/i,
    `<meta property="og:title" content="${escapeAttr(payload.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/?>/i,
    `<meta property="og:description" content="${escapeAttr(payload.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/?>/i,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/?>/i,
    `<meta property="og:image" content="${escapeAttr(ogImageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image:alt"[\s\S]*?\/?>/i,
    `<meta property="og:image:alt" content="${escapeAttr(payload.title)}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/?>/i,
    `<meta name="twitter:title" content="${escapeAttr(payload.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/?>/i,
    `<meta name="twitter:description" content="${escapeAttr(payload.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/?>/i,
    `<meta name="twitter:image" content="${escapeAttr(ogImageUrl)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image:alt"[\s\S]*?\/?>/i,
    `<meta name="twitter:image:alt" content="${escapeAttr(payload.title)}" />`
  );

  // Remove any previously injected route-level ld+json if transforming an already built template
  html = html.replace(/\s*<script type="application\/ld\+json" data-calcquick-ld="route">[\s\S]*?<\/script>/gi, '');

  if (payload.jsonLdGraph.length > 0) {
    const ldJson = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': payload.jsonLdGraph,
    }).replace(/<\/script>/gi, '<\\/script>');
    html = html.replace(
      '</head>',
      `  <script type="application/ld+json" data-calcquick-ld="route">${ldJson}</script>\n  </head>`
    );
  }

  html = html.replace(/<div id="root">[\s\S]*?<\/div>/i, `<div id="root">${payload.fallbackHtml}</div>`);

  return html;
}
