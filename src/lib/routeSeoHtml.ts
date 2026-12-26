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

const SSR_NAV_LINKS = [
  { label: 'Calculators', href: '/calculators' },
  { label: 'Image & PDF', href: '/tools/image-tools' },
  { label: 'Dev & Text', href: '/tools/developer-tools' },
  { label: 'Converters', href: '/tools/converters' },
  { label: 'Guides', href: '/guides' },
];

function isSsrNavActive(routePath: string, href: string): boolean {
  if (href === '/calculators') return routePath === '/calculators' || routePath.startsWith('/calculators/');
  if (href === '/guides') return routePath === '/guides' || routePath === '/blog' || routePath.startsWith('/blog/');
  if (href === '/tools/image-tools') {
    return routePath === '/tools' || routePath.startsWith('/tools/image-') || routePath.startsWith('/tools/pdf-') || routePath.startsWith('/tools/audio-') || routePath.startsWith('/tools/video-');
  }
  if (href === '/tools/developer-tools') {
    return routePath.startsWith('/tools/developer-') || routePath.startsWith('/tools/text-');
  }
  if (href === '/tools/converters') {
    return routePath.startsWith('/tools/converters') || routePath.startsWith('/tools/generators') || routePath.startsWith('/tools/productivity-');
  }
  return routePath === href;
}

function wrapSsrShell(routePath: string, mainInnerHtml: string, heroHtml?: string): string {
  const navHtml = SSR_NAV_LINKS.map((item) => {
    const active = isSsrNavActive(routePath, item.href);
    return `<a href="${escapeAttr(item.href)}"${active ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
  }).join('');

  return `<div class="cq-ssr">
  <header class="cq-ssr-header"><div class="cq-ssr-header-in"><a href="/" class="cq-ssr-brand"><span class="cq-ssr-badge" aria-hidden="true">∑</span><span>CalcQuick</span></a><nav aria-label="Primary" class="cq-ssr-nav">${navHtml}</nav><span class="cq-ssr-spacer" aria-hidden="true"></span></div></header>
  <main class="cq-ssr-home-wrap" style="flex:1;width:100%">${heroHtml ? heroHtml : ''}<div class="cq-ssr-main">${mainInnerHtml}</div></main>
  <footer class="cq-ssr-footer"><nav aria-label="Footer"><a href="/about">About</a><a href="/methodology">Methodology</a><a href="/editorial-policy">Editorial Policy</a><a href="/privacy-policy">Privacy</a><a href="/terms-of-use">Terms</a><a href="/contact">Contact</a><a href="/sitemap">Sitemap</a></nav><div>CalcQuick — Free online calculators &amp; browser-local digital utilities.</div></footer>
</div>`;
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
      author: { '@type': 'Person', '@id': `${SITE_ORIGIN}/about#author`, name: 'Bishal Adhikari', url: `${SITE_ORIGIN}/about` },
      publisher: { '@type': 'Organization', '@id': `${SITE_ORIGIN}/#organization`, name: 'CalcQuick', url: SITE_ORIGIN },
      isPartOf: { '@type': 'WebSite', name: 'CalcQuick', url: SITE_ORIGIN },
      primaryImageOfPage: { '@type': 'ImageObject', url: `${SITE_ORIGIN}${category?.ogImage || '/og-card.jpg'}` },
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
    ? `<section><h2>Standard Formula</h2><p><code>${escapeHtml(deepRef.equation)}</code></p>${
        deepRef.equationNote ? `<p>${escapeHtml(deepRef.equationNote)}</p>` : ''
      }</section>`
    : '';
  const refTableHtml = deepRef?.table
    ? `<section><h2>${escapeHtml(deepRef.table.caption)}</h2><div class="cq-ssr-table-wrap"><table><thead><tr>${deepRef.table.headers
        .map((h) => `<th>${escapeHtml(h)}</th>`)
        .join('')}</tr></thead><tbody>${deepRef.table.rows
        .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>${deepRef.inDepthParagraphs
        .map((p) => `<p>${escapeHtml(p)}</p>`)
        .join('')}</section>`
    : '';
  const sourcesHtml =
    sources.length > 0
      ? `<section><h2>Official Sources &amp; References</h2><ul>${sources
          .map((s) => `<li><a href="${escapeAttr(s.url)}">${escapeHtml(s.label)}</a></li>`)
          .join('')}</ul></section>`
      : '';
  const reportHref = `/contact?topic=${encodeURIComponent('Bug or Calculation Correction')}&tool=${encodeURIComponent(tool.name)}`;

  const fallbackHtml = wrapSsrShell(
    tool.path,
    `<nav aria-label="Breadcrumb" class="cq-ssr-crumb"><a href="/">Home</a> / <a href="${escapeAttr(sectionPath)}">${escapeHtml(sectionLabel)}</a>${
      category && category.path !== tool.path
        ? ` / <a href="${escapeAttr(category.path)}">${escapeHtml(category.name)}</a>`
        : ''
    } / <span>${escapeHtml(tool.name)}</span></nav>
  <h1>${escapeHtml(tool.name)}</h1>
  <p class="cq-ssr-lead">${escapeHtml(tool.shortDesc)}</p>
  <p class="cq-ssr-meta">By <a href="/about">Bishal Adhikari</a> · Last verified: ${LAST_VERIFIED_ISO} · <a href="/methodology">Methodology</a> · <a href="${escapeAttr(reportHref)}">Report an error</a></p>
  ${formulaHtml}
  ${refTableHtml}
  <section><h2>What This Tool Does</h2><p>${escapeHtml(tool.editorial.whatItDoes)}</p></section>
  <section><h2>Who Needs It</h2><p>${escapeHtml(tool.editorial.whoNeedsIt)}</p></section>
  <section><h2>How to Use ${escapeHtml(tool.name)}</h2><ol>${tool.editorial.howToUse
    .map((s) => `<li>${escapeHtml(s)}</li>`)
    .join('')}</ol></section>
  <section><h2>Formula &amp; Methodology</h2><p>${escapeHtml(tool.editorial.methodology)}</p></section>
  <section><h2>Worked Example</h2><p>${escapeHtml(tool.editorial.workedExample)}</p></section>
  <section><h2>Common Mistakes to Avoid</h2><p>${escapeHtml(tool.editorial.commonMistakes)}</p></section>
  <section><h2>Known Limitations</h2><p>${escapeHtml(tool.editorial.limitations)}</p></section>
  ${sourcesHtml}
  ${
    tool.editorial.faqs.length > 0
      ? `<section><h2>Frequently Asked Questions</h2>${tool.editorial.faqs
          .map((f) => `<h3>${escapeHtml(f.question)}</h3><p>${escapeHtml(f.answer)}</p>`)
          .join('')}</section>`
      : ''
  }
  ${relatedGuideLinks ? `<section><h2>Related Guides &amp; Tutorials</h2><ul>${relatedGuideLinks}</ul></section>` : ''}
  ${relatedLinks ? `<aside><h2>Related Tools</h2><ul class="cq-ssr-grid">${relatedLinks}</ul></aside>` : ''}`
  );

  return {
    routePath: tool.path,
    title: tool.seoTitle,
    description: tool.seoDescription,
    keywords: tool.keywords,
    ogType: 'website',
    ogImage: category?.ogImage || '/og-card.jpg',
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

  const tablesHtml =
    article.tables && article.tables.length > 0
      ? article.tables
          .map(
            (tbl) =>
              `<section><h2>${escapeHtml(tbl.caption)}</h2><table><thead><tr>${tbl.headers
                .map((h) => `<th>${escapeHtml(h)}</th>`)
                .join('')}</tr></thead><tbody>${tbl.rows
                .map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
                .join('')}</tbody></table></section>`
          )
          .join('')
      : '';

  const sourcesHtml =
    article.sources && article.sources.length > 0
      ? `<section><h2>Sources &amp; Primary References</h2><ol>${article.sources
          .map((s) => `<li><a href="${escapeAttr(s.url)}">${escapeHtml(s.label)}</a> — ${escapeHtml(s.citation)}</li>`)
          .join('')}</ol></section>`
      : '';

  const fallbackCategoryImage = article.relatedToolIds
    .map((id) => TOOL_BY_ID[id])
    .filter(Boolean)
    .map((t) => CATEGORY_BY_ID[t.categoryId]?.ogImage)
    .find(Boolean);
  const resolvedArticleImage = article.image || fallbackCategoryImage || '/og-card.jpg';

  const authorBoxHtml = `<aside><h2>About the Author</h2><p><strong><a href="/about">Bishal Adhikari</a></strong> — Founder &amp; Maintainer of CalcQuick. Builds free, privacy-first online calculators and browser-local utilities for users in the United States, Canada, India, and worldwide. Formulas are verified against published standards and automated tests. <a href="/methodology">Methodology</a> · <a href="/editorial-policy">Editorial Policy</a> · <a href="/contact?topic=Bug%20or%20Calculation%20Correction">Report a correction</a></p></aside>`;

  const fallbackHtml = wrapSsrShell(
    article.path,
    `<article>
  <nav aria-label="Breadcrumb" class="cq-ssr-crumb"><a href="/">Home</a> / <a href="/blog">Blog</a> / <span>${escapeHtml(article.title)}</span></nav>
  <h1>${escapeHtml(article.title)}</h1>
  <p class="cq-ssr-lead">${escapeHtml(article.summary)}</p>
  <p class="cq-ssr-meta">By <a href="/about">${escapeHtml(article.author)}</a> · Published ${escapeHtml(article.publishedDate)} · Updated ${escapeHtml(article.updatedDate)} · ${escapeHtml(article.readTime)}</p>
  ${takeawaysHtml}
  ${article.sections
    .map(
      (sec) =>
        `<section><h2>${escapeHtml(sec.heading)}</h2>${sec.paragraphs
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join('')}</section>`
    )
    .join('')}
  ${tablesHtml}
  ${sourcesHtml}
  ${faqHtml}
  ${authorBoxHtml}
  ${relatedLinks ? `<aside><h2>Try Related Tools</h2><ul class="cq-ssr-grid">${relatedLinks}</ul></aside>` : ''}
  ${(() => {
    const moreGuides = ARTICLES.filter(
      (a) => a.slug !== article.slug && (a.category === article.category || a.relatedToolIds.some((id) => article.relatedToolIds.includes(id)))
    )
      .slice(0, 3)
      .map((a) => `<li><a href="${escapeAttr(a.path)}">${escapeHtml(a.title)}</a></li>`)
      .join('');
    return moreGuides ? `<aside><h2>Related Guides</h2><ul>${moreGuides}</ul></aside>` : '';
  })()}
</article>`
  );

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
      inLanguage: 'en',
      mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_ORIGIN}${article.path}` },
      image: `${SITE_ORIGIN}${resolvedArticleImage}`,
      author: { '@type': 'Person', '@id': `${SITE_ORIGIN}/about#author`, name: article.author, url: `${SITE_ORIGIN}/about` },
      publisher: { '@type': 'Organization', '@id': `${SITE_ORIGIN}/#organization`, name: 'CalcQuick', url: SITE_ORIGIN },
      ...(article.keywords ? { keywords: article.keywords.join(', ') } : {}),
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
    ogImage: resolvedArticleImage,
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
    fallbackHtml: wrapSsrShell(
      '/',
      `<section><h2>Every Calculator &amp; Tool (${TOOLS_REGISTRY.length})</h2><ul class="cq-ssr-grid">${toolLinksHtml}</ul></section>
  <section><h2>Formula Guides &amp; Documentation (${ARTICLES.length})</h2><ul>${guideLinksHtml}</ul></section>
  <section><h2>Frequently Asked Questions</h2>${HOME_FAQS_TEXT.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}</section>`,
      `<section class="cq-ssr-home-hero" aria-label="Scientific All-In-One Calculator">
    <div class="cq-ssr-home-hero-in">
      <div class="cq-ssr-calc" aria-hidden="true">
        <div class="cq-ssr-calc-tabs"><span class="is-active">Scientific</span><span>Equation Solver</span><span>Calculus &amp; Stats</span><span>Base-N &amp; Bitwise</span></div>
        <div class="cq-ssr-calc-screen"><span style="font-size:.75rem;color:#64748b">MODE: DEG · Ready</span><span class="cq-val">0</span></div>
        <div class="cq-ssr-calc-keys"><span>sin</span><span>cos</span><span>tan</span><span>ln</span><span>AC</span><span>7</span><span>8</span><span>9</span><span>÷</span><span>×</span><span>4</span><span>5</span><span>6</span><span>−</span><span>+</span><span>1</span><span>2</span><span>3</span><span>0</span><span class="cq-eq">=</span></div>
      </div>
      <div>
        <h1>CalcQuick — Instant Answers. Everyday Tools.</h1>
        <p>Fast calculators for math, finance, and health plus private browser tools for PDFs, images, audio, and code—with zero sign-up.</p>
      </div>
    </div>
  </section>`
    ),
  };

  const staticDefs: Array<{ path: string; title: string; desc: string; h1: string; body: string }> = [
    {
      path: '/calculators',
      title: 'Online Calculators — Math, Finance & Health | CalcQuick',
      desc: 'Explore free online calculators for scientific math, loans, mortgages, retirement, compound interest, BMI, body fat, BMR, and daily nutrition.',
      h1: 'Calculators',
      body: `<p class="cq-ssr-lead">Fast, accurate calculators across mathematics, personal finance, and evidence-based health—every formula documented and computed locally in your browser.</p><section><h2>All CalcQuick Calculators</h2><ul class="cq-ssr-grid">${TOOLS_REGISTRY.filter(
        (t) => t.section === 'calculators'
      )
        .map((t) => `<li><a href="${escapeAttr(t.path)}">${escapeHtml(t.name)}</a></li>`)
        .join('')}</ul></section>`,
    },
    {
      path: '/tools',
      title: 'Free Online Tools — PDF, Image, Audio & Dev | CalcQuick',
      desc: 'Explore browser-local image, PDF, audio, video, text, developer, productivity, generator, and unit conversion tools.',
      h1: 'Digital Utilities & Tools',
      body: `<p class="cq-ssr-lead">Client-side utilities for images, PDFs, audio, video, code formatting, generators, and unit conversions. Uploaded files stay inside your browser tab.</p><section><h2>All Digital Utilities</h2><ul class="cq-ssr-grid">${TOOLS_REGISTRY.filter(
        (t) => t.section === 'tools'
      )
        .map((t) => `<li><a href="${escapeAttr(t.path)}">${escapeHtml(t.name)}</a></li>`)
        .join('')}</ul></section>`,
    },
    {
      path: '/blog',
      title: 'CalcQuick Blog — Formulas, Performance & Digital Privacy',
      desc: 'Original, fact-checked guides on mathematics, mortgage amortization, nutrition formulas, image compression, and browser-local PDF security.',
      h1: 'CalcQuick Editorial Blog',
      body: `<p class="cq-ssr-lead">Fact-checked explanations of mathematical formulas, financial mechanics, and browser-first file workflows.</p><section><h2>All Articles &amp; Guides</h2><ul>${guideLinksHtml}</ul></section>`,
    },
    {
      path: '/guides',
      title: 'Practical Guides & Tool Tutorials | CalcQuick',
      desc: 'Step-by-step tutorials and formula walkthroughs for CalcQuick financial, health, math, image, PDF, audio, and developer utilities.',
      h1: 'Practical Guides',
      body: `<p class="cq-ssr-lead">Step-by-step tutorials covering mathematical formulas, financial calculations, and browser-local file workflows.</p><section><h2>Browse Formula Guides</h2><ul>${guideLinksHtml}</ul></section>`,
    },
    {
      path: '/sitemap',
      title: 'HTML Sitemap — All Tools, Categories & Guides | CalcQuick',
      desc: 'Browse the complete crawlable directory of every calculator, utility category, editorial guide, and policy page available on CalcQuick.',
      h1: 'CalcQuick Directory & HTML Sitemap',
      body: `<section><h2>All Tools &amp; Calculators</h2><ul class="cq-ssr-grid">${toolLinksHtml}</ul></section><section><h2>All Guides &amp; Articles</h2><ul>${guideLinksHtml}</ul></section>`,
    },
    {
      path: '/about',
      title: 'About CalcQuick — Mission, Architecture & Privacy',
      desc: 'Learn how CalcQuick builds free, privacy-first online calculators and browser-local PDF, image, audio, and developer utilities with zero uploads.',
      h1: 'About CalcQuick',
      body: `<section><h2>What CalcQuick Is</h2><p>CalcQuick (calcquick.online) is an independent web platform providing ${TOOLS_REGISTRY.length} free calculators and browser-local digital utilities alongside ${ARTICLES.length} reference guides across ${CATEGORIES.length} categories, with no account sign-up required.</p></section><section><h2>Browser-Local Privacy Architecture</h2><p>Uploaded images, PDFs, audio, video, and developer text are processed inside your browser tab using standard web APIs and client-side libraries—never uploaded to CalcQuick servers.</p></section><section><h2>Methodology &amp; Verification</h2><p>Core calculation modules are decoupled into unit-tested TypeScript functions. Read our <a href="/methodology">Methodology</a>, <a href="/editorial-policy">Editorial Policy</a>, and <a href="/corrections-policy">Corrections Policy</a> to review how formulas and updates are handled.</p></section><section><h2>Founder &amp; Maintainer</h2><p>CalcQuick is founded, developed, and maintained by Bishal Adhikari for readers across the United States, Canada, India, and worldwide. Every calculator, browser-local utility, and editorial formula guide is authored and maintained with transparent equations and automated accuracy checks.</p></section><section><h2>Contact &amp; Error Reporting</h2><p>Spot a calculation edge case or broken page? Reach out through our <a href="/contact">Contact page</a> or email contact@calcquick.online.</p></section>`,
    },
    {
      path: '/methodology',
      title: 'Methodology — Formulas, Sources & Verification | CalcQuick',
      desc: 'How CalcQuick selects standard formulas, cites official public agencies, bounds edge cases, and verifies accuracy across automated tests.',
      h1: 'Calculation Methodology & Formula Verification',
      body: `<section><h2>Primary Formula &amp; Agency Standards</h2><p>Every financial, mathematical, conversion, and health calculator on CalcQuick implements transparent, published equations rather than opaque heuristics.</p><p>Mortgage, auto loan, and credit card equations use fixed-rate compounding and monthly reducing-balance amortization aligned with Consumer Financial Protection Bureau (CFPB) definitions. Overtime and salary conversions reflect U.S. Department of Labor Wage and Hour Division conventions.</p><p>Health and nutrition estimators implement World Health Organization (WHO) and CDC adult BMI cutoffs, Mifflin-St Jeor (1990) and revised Harris-Benedict resting metabolic rate equations, Hodgdon &amp; Beckett U.S. Navy body fat circumference equations, and ACOG pregnancy gestational dating conventions.</p></section><section><h2>Automated Verification &amp; Edge-Case Handling</h2><p>Core math and utility functions live in decoupled TypeScript modules verified by automated node:test unit assertions. Each worked example published on a tool page is checked directly against our live calculation code.</p><p>All calculators validate empty, zero, negative, non-finite, and extreme out-of-range inputs so division by zero, negative square roots, or runaway loops display helpful feedback instead of stale or NaN outputs.</p></section><section><h2>Rounding, Limitations &amp; Error Reporting</h2><p>Monetary results display rounded to two decimal places while amortization schedules track unrounded floating-point balances month-by-month until payoff. Health and financial outputs are educational estimates only—please consult qualified medical, legal, or financial professionals for personal decisions.</p><p>If you spot a discrepancy or edge case, use the Report an error link on any calculator page or review our <a href="/corrections-policy">Corrections Policy</a>.</p></section>`,
    },
    {
      path: '/how-we-build-our-tools',
      title: 'How We Build & Verify CalcQuick Tools | CalcQuick',
      desc: 'Our engineering process for designing, testing, and documenting online calculators and client-side file processors.',
      h1: 'How We Build Our Tools',
      body: `<section><h2>1. Pure Logic Decoupled from Interface</h2><p>All mathematical, financial, health, and conversion functions are written as pure TypeScript modules independent of UI components and verified against automated test suites.</p></section><section><h2>2. Local Browser File Processing</h2><p>Image compression, cropping, PDF merging/splitting, audio waveform trimming, and JSON formatting execute via native HTML5 Canvas, Web Audio API, and client-side libraries inside your browser tab without uploading user files.</p></section>`,
    },
    {
      path: '/editorial-policy',
      title: 'Editorial Policy — Standards & Fact-Checking | CalcQuick',
      desc: 'CalcQuick’s standards for original, fact-checked guides, formula citations, and transparent health and financial disclosures.',
      h1: 'Editorial Policy',
      body: `<section><h2>Originality and Fact-Checking</h2><p>Every guide and tool explanation on CalcQuick is written to solve real user questions clearly without filler content or fabricated statistics.</p><p>Health and financial tools rely on established clinical or mathematical standards (such as Mifflin-St Jeor, WHO BMI classifications, and fixed-rate amortization equations) and explicitly state that outputs are estimates rather than professional advice.</p></section>`,
    },
    {
      path: '/corrections-policy',
      title: 'Corrections Policy | CalcQuick',
      desc: 'Read how CalcQuick receives error reports, reproduces calculation edge cases in unit tests, updates formulas, and publishes transparent corrections.',
      h1: 'Corrections Policy',
      body: `<section><h2>Reporting and Resolving Errors</h2><p>Accuracy is central to an engineering and calculator platform. When a calculation edge case, unit definition ambiguity, or editorial error is identified, we reproduce it in automated tests, update the logic or copy, and update the page modification date.</p><p>To submit a reproduction case, visit our <a href="/contact">Contact page</a> or email contact@calcquick.online.</p></section>`,
    },
    {
      path: '/privacy-policy',
      title: 'Privacy Policy — Cookies, Analytics & AdSense | CalcQuick',
      desc: 'How CalcQuick handles browser-local file processing, cookies, Google Tag Manager analytics, and Google AdSense advertising disclosures.',
      h1: 'Privacy Policy',
      body: `<section><h2>Local Browser Processing</h2><p>CalcQuick is designed to process calculator inputs and uploaded files (images, PDFs, audio, video, and developer text) locally inside your browser tab. These files are not uploaded to or stored on CalcQuick servers.</p></section><section><h2>Local Storage &amp; Essential Preferences</h2><p>Your selected theme preference (Light, Dark, or System) and scientific calculator history tape may be stored in your browser’s localStorage so settings persist across visits. Clearing browser site data removes these entries immediately.</p></section><section><h2>Cookies &amp; Google Analytics / Tag Manager</h2><p>CalcQuick uses Google Tag Manager (GTM-KW8H52CT) and Google Analytics measurement tags to understand aggregate page traffic, popular calculators, and site performance across global regions.</p></section><section><h2>Google AdSense &amp; Third-Party Advertising Cookies</h2><p>CalcQuick uses Google AdSense (Publisher ID: ca-pub-1772111131063937) to display advertising and keep tools free for all visitors. Visitors may opt out of personalized advertising via Google Ads Settings or aboutads.info.</p></section>`,
    },
    {
      path: '/terms-of-use',
      title: 'Terms of Use — CalcQuick Free Online Tools & Guides',
      desc: 'Read the terms of use governing access to CalcQuick free online calculators, browser-local file utilities, and educational formula guides.',
      h1: 'Terms of Use',
      body: `<section><h2>Permitted Lawful Use</h2><p>You may use CalcQuick calculators and utilities for lawful personal, educational, and commercial workflows. When using image, PDF, audio, or video tools, only process files that you own or are authorized to modify.</p></section><section><h2>No Warranty</h2><p>Tools are provided “as is” without warranty of any kind. Always double-check mission-critical engineering, medical, tax, or legal figures independently.</p></section>`,
    },
    {
      path: '/disclaimer',
      title: 'Medical, Financial & Accuracy Disclaimer | CalcQuick',
      desc: 'Important disclaimers explaining that CalcQuick health, financial, and scientific calculators provide educational estimates, not licensed advice.',
      h1: 'Disclaimer',
      body: `<section><h2>Educational Estimates Only</h2><p>CalcQuick health calculators (BMI, BMR, TDEE, Calorie, Water Intake, Due Date) do not provide medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider.</p><p>CalcQuick financial calculators (Mortgage, Loan EMI, Compound Interest, Credit Card Payoff, Annuity, Overtime) provide mathematical estimates based on your inputs and do not constitute licensed financial, investment, or tax advice.</p></section>`,
    },
    {
      path: '/contact',
      title: 'Contact CalcQuick — Feedback & Corrections',
      desc: 'Reach CalcQuick to report a calculation edge case, suggest a new online utility, request a correction, or ask an editorial question.',
      h1: 'Contact CalcQuick',
      body: `<section><h2>Report a Correction or Suggest a Tool</h2><p>Contact us at <a href="mailto:contact@calcquick.online">contact@calcquick.online</a> to report calculation edge cases, broken links, or suggest new calculators and browser utilities.</p><p>When reporting a formula discrepancy, please include the tool URL, the inputs you entered, the result shown, and the expected reference value.</p></section>`,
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
      fallbackHtml: wrapSsrShell(
        s.path,
        `<nav aria-label="Breadcrumb" class="cq-ssr-crumb"><a href="/">Home</a> / <span>${escapeHtml(s.h1)}</span></nav><h1>${escapeHtml(s.h1)}</h1>${s.body}`
      ),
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
      ogImage: cat.ogImage || '/og-card.jpg',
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
      fallbackHtml: wrapSsrShell(
        cat.path,
        `<nav aria-label="Breadcrumb" class="cq-ssr-crumb"><a href="/">Home</a> / <a href="${escapeAttr(sectionPath)}">${escapeHtml(sectionLabel)}</a> / <span>${escapeHtml(cat.name)}</span></nav>
  <h1>${escapeHtml(cat.name)}</h1>
  <p class="cq-ssr-lead">${escapeHtml(cat.intro)}</p>
  <section><h2>About ${escapeHtml(cat.name)}</h2><p>${escapeHtml(cat.explanation)}</p></section>
  <section><h2>Included Tools (${catTools.length})</h2><ul>${catTools.map((t) => `<li><a href="${escapeAttr(t.path)}">${escapeHtml(t.name)}</a> — ${escapeHtml(t.shortDesc)}</li>`).join('')}</ul></section>`
      ),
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
    fallbackHtml: wrapSsrShell(
      '/404',
      `<h1>404 — Page Not Found</h1>
  <p class="cq-ssr-lead">The URL <code>${escapeHtml(requestedPath)}</code> does not exist on CalcQuick.</p>
  <section><p><a href="/">Return to CalcQuick Homepage</a> or <a href="/sitemap">Browse HTML Sitemap</a>.</p></section>`
    ),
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
    /<link\s+rel="alternate"\s+hreflang="en"[\s\S]*?\/?>/i,
    `<link rel="alternate" hreflang="en" href="${escapeAttr(canonicalUrl)}" />`
  );
  html = html.replace(
    /<link\s+rel="alternate"\s+hreflang="x-default"[\s\S]*?\/?>/i,
    `<link rel="alternate" hreflang="x-default" href="${escapeAttr(canonicalUrl)}" />`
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

  const rootMarkerRe = /<div id="root">[\s\S]*?<\/div><!--cq-root-end-->/i;
  if (rootMarkerRe.test(html)) {
    html = html.replace(rootMarkerRe, `<div id="root">${payload.fallbackHtml}</div><!--cq-root-end-->`);
  } else {
    html = html.replace(/<div id="root">[\s\S]*?<\/div>/i, `<div id="root">${payload.fallbackHtml}</div>`);
  }

  return html;
}
