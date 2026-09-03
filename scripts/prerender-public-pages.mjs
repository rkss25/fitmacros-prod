/**
 * Pre-render static HTML for every indexable public route.
 *
 * This runs after the Vite build and writes crawler-readable HTML for the
 * homepage, canonical marketing pages, the article hub, and each article.
 * React still owns the interactive application after startup; the static
 * content is the initial document and a complete no-JavaScript fallback.
 *
 * Run: node scripts/prerender-public-pages.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  INDEXABLE_PUBLIC_ROUTES,
  SITE_NAME,
} from '../src/legacy-app/seo/routeManifest.js';
import {
  articleRegistry,
  getArticleBySlug,
  getArticlePath,
} from '../src/features/public/articles/articleRegistry.js';
import { getArticleMethodology } from '../src/features/public/articles/articleMethodology.js';
import {
  ARTICLE_DECISION_GUIDE_SLUGS,
  ARTICLE_START_HERE_SLUGS,
  groupArticlesByPillar,
} from '../src/features/public/articles/articlePillars.js';
import { formatPublicContentDate } from '../src/features/public/contentTrust.js';
import { growthPageContent } from '../src/features/public/growthPageContent.js';
import { infoPages } from '../src/features/public/infoPages.js';
import { methodologyContent } from '../src/features/public/methodologyContent.js';
import { pageContent } from '../src/features/public/pageContent.js';
import { buildStructuredDataForRoute } from '../src/lib/seo/structuredData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const distDir = path.join(repoRoot, 'dist');
const TITLE_SUFFIX = ` - ${SITE_NAME}`;

const primaryPublicLinks = [
  { path: '/', label: 'Home' },
  { path: '/features', label: 'Features' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/articles', label: 'Articles' },
  { path: '/methodology', label: 'Methodology' },
  { path: '/about', label: 'About' },
  { path: '/support', label: 'Support' },
];

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getDisplayTitle(route) {
  return route.title.endsWith(TITLE_SUFFIX)
    ? route.title.slice(0, -TITLE_SUFFIX.length)
    : route.title;
}

function getPageContent(route) {
  const screen = route.publicScreen;

  if (route.path === '/' || screen === 'features' || screen === 'pricing') {
    const key = route.path === '/' ? 'home' : screen;
    return growthPageContent[key] || null;
  }

  if (screen === 'methodology') {
    return methodologyContent;
  }

  if (pageContent[screen]) {
    return pageContent[screen];
  }

  if (infoPages[screen]) {
    return infoPages[screen];
  }

  return null;
}

function buildJsonLd(route) {
  const structuredData = buildStructuredDataForRoute(route);
  return structuredData ? JSON.stringify(structuredData) : '';
}

function renderContentMeta({
  publisher,
  publishedAt,
  updatedAt,
  disclaimer,
  methodologyHref = '',
  methodologyLabel = '',
}) {
  if (!publisher && !publishedAt && !updatedAt && !disclaimer && !methodologyHref) {
    return '';
  }

  const parts = ['      <section aria-label="Content information">', '        <h2>Content information</h2>'];

  if (publisher) {
    parts.push(`        <p><strong>Published by</strong> ${escapeHtml(publisher)}</p>`);
  }
  if (publishedAt) {
    parts.push(`        <p><strong>Published</strong> ${escapeHtml(formatPublicContentDate(publishedAt) || publishedAt)}</p>`);
  }
  if (updatedAt) {
    parts.push(`        <p><strong>Last updated</strong> ${escapeHtml(formatPublicContentDate(updatedAt) || updatedAt)}</p>`);
  }
  if (disclaimer) {
    parts.push(`        <p>${escapeHtml(disclaimer)}</p>`);
  }
  if (methodologyHref) {
    parts.push(`        <p><a href="${escapeHtml(methodologyHref)}">${escapeHtml(methodologyLabel || 'Methodology')}</a></p>`);
  }

  parts.push('      </section>');
  return parts.join('\n');
}

function renderSourceReferences(references = [], note = '') {
  const safeReferences = Array.isArray(references) ? references : [];
  const parts = ['      <section aria-label="Sources and references">', '        <h2>Sources &amp; references</h2>'];

  if (note) {
    parts.push(`        <p>${escapeHtml(note)}</p>`);
  }

  if (safeReferences.length > 0) {
    parts.push('        <ol>');
    safeReferences.forEach((reference) => {
      parts.push(`          <li><a href="${escapeHtml(reference.url)}">${escapeHtml(reference.title)}</a> — ${escapeHtml(reference.publisher)} (${escapeHtml(reference.year)}). ${escapeHtml(reference.supports)}</li>`);
    });
    parts.push('        </ol>');
  } else {
    parts.push('        <p>No external references are listed for this edition.</p>');
  }

  parts.push('      </section>');
  return parts.join('\n');
}

function renderSections(content) {
  if (!content?.sections?.length) {
    return '';
  }

  return content.sections.map((section) => {
    const heading = section.title || section.heading;
    const paragraphs = Array.isArray(section.paragraphs)
      ? section.paragraphs
      : (section.body ? [section.body] : []);
    const parts = ['      <section>'];

    if (heading) {
      parts.push(`        <h2>${escapeHtml(heading)}</h2>`);
    }

    paragraphs.forEach((paragraph) => {
      parts.push(`        <p>${escapeHtml(paragraph)}</p>`);
    });

    if (section.bullets?.length) {
      parts.push('        <ul>');
      section.bullets.forEach((bullet) => {
        parts.push(`          <li>${escapeHtml(bullet)}</li>`);
      });
      parts.push('        </ul>');
    }

    if (section.links?.length) {
      parts.push('        <ul>');
      section.links.forEach((link) => {
        parts.push(`          <li><a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a></li>`);
      });
      parts.push('        </ul>');
    }

    if (section.note) {
      parts.push(`        <p><small>${escapeHtml(section.note)}</small></p>`);
    }

    parts.push('      </section>');
    return parts.join('\n');
  }).join('\n');
}

function renderHighlights(content) {
  if (!content?.highlights?.length) {
    return '';
  }

  return `      <section>
        <h2>Highlights</h2>
${content.highlights.map((highlight) => `        <div><strong>${escapeHtml(highlight.title)}</strong><p>${escapeHtml(highlight.body)}</p></div>`).join('\n')}
      </section>`;
}

function renderFeaturePreview(content) {
  if (!content?.featurePreview?.length) {
    return '';
  }

  return `      <section>
        <h2>Feature overview</h2>
        <ul>
${content.featurePreview.map((feature) => `          <li>${escapeHtml(feature)}</li>`).join('\n')}
        </ul>
      </section>`;
}

function renderLearningGuides(content) {
  const guides = Array.isArray(content?.learningGuides) ? content.learningGuides : [];
  if (!guides.length) {
    return '';
  }

  return `      <section>
        <h2>Learn the reasoning</h2>
        <ul>
${guides.map((guide) => `          <li><a href="${escapeHtml(getArticlePath(guide.slug))}">${escapeHtml(guide.label)}</a></li>`).join('\n')}
        </ul>
      </section>`;
}

function renderArticlePath(title, description, slugs) {
  const articles = slugs.map((slug) => getArticleBySlug(slug)).filter(Boolean);
  return `      <section>
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(description)}</p>
        <ol>
${articles.map((article) => `          <li><a href="${escapeHtml(getArticlePath(article.slug))}">${escapeHtml(article.title)}</a></li>`).join('\n')}
        </ol>
      </section>`;
}

function renderArticlesHub() {
  const pillarGroups = groupArticlesByPillar(articleRegistry);
  return `      <p>Learn the fundamentals first, then use decision guides and topic pillars to understand targets, execution, meals, and longer-term trends without overreacting to noisy data.</p>
      <p>Guides are published by fitmacros, carry real update dates and references, and separate evidence-backed nutrition concepts from fitmacros-specific product methodology.</p>
      <p><a href="/methodology">Read the fitmacros methodology</a> · <a href="/about">About the publisher and content standards</a></p>
${renderArticlePath('Start here', 'New to macro tracking? Read these in order to understand your starting targets, protein, repeatable meals, and the habits that make tracking sustainable.', ARTICLE_START_HERE_SLUGS)}
${renderArticlePath('Decision guides', 'Already tracking? Use these when you are deciding whether the plan is wrong, whether the data is noisy, or whether a target change is actually justified.', ARTICLE_DECISION_GUIDE_SLUGS)}
${pillarGroups.map((pillar) => `      <section>
        <h2>${escapeHtml(pillar.title)}</h2>
        <p>${escapeHtml(pillar.description)}</p>
        <ul>
${pillar.articles.map((article) => `          <li><a href="${escapeHtml(getArticlePath(article.slug))}">${escapeHtml(article.title)}</a> — ${escapeHtml(article.excerpt)}</li>`).join('\n')}
        </ul>
      </section>`).join('\n')}`;
}

function renderArticle(route) {
  const article = route.article;
  const methodology = getArticleMethodology(article.methodologyKey);
  const relatedArticles = (article.relatedSlugs || [])
    .map((slug) => getArticleBySlug(slug))
    .filter(Boolean);
  const defaultIntroduction = 'This guide is meant to read like a practical working note, not a placeholder. The goal is to help you make better day-to-day decisions inside fitmacros with clear reasoning, real tradeoffs, and a workflow you can actually maintain.';
  const introduction = Array.isArray(article.introduction) && article.introduction.length > 0
    ? article.introduction
    : [defaultIntroduction];

  return `      <p><strong>${escapeHtml(article.category)}</strong> · ${escapeHtml(article.readTime)}</p>
      <p>${escapeHtml(article.excerpt)}</p>
${introduction.map((paragraph) => `      <p>${escapeHtml(paragraph)}</p>`).join('\n')}
${renderContentMeta({
    publisher: SITE_NAME,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    disclaimer: methodology.disclaimer,
    methodologyHref: methodology.href,
    methodologyLabel: methodology.label,
  })}
${renderSections(article)}
${(article.conclusion || []).map((paragraph) => `      <p>${escapeHtml(paragraph)}</p>`).join('\n')}
${renderSourceReferences(article.sourceReferences, methodology.sourceNote)}
      <section>
        <h2>Related reading</h2>
        <ul>
          <li><a href="/articles">View all fitmacros articles</a></li>
${relatedArticles.map((related) => `          <li><a href="${escapeHtml(getArticlePath(related.slug))}">${escapeHtml(related.title)}</a></li>`).join('\n')}
        </ul>
      </section>`;
}

function renderNavigation(route) {
  const links = primaryPublicLinks
    .filter((link) => link.path !== route.path)
    .map((link) => `          <li><a href="${escapeHtml(link.path)}">${escapeHtml(link.label)}</a></li>`)
    .join('\n');

  return `      <nav aria-label="Public site navigation">
        <h2>Explore fitmacros</h2>
        <ul>
${links}
        </ul>
      </nav>`;
}

function buildSemanticContent(route, content) {
  if (route.article) {
    return renderArticle(route);
  }

  if (route.path === '/articles') {
    return renderArticlesHub();
  }

  if (!content) {
    return `      <p>${escapeHtml(route.description)}</p>`;
  }

  const parts = [];

  if (content.eyebrow || content.heroTag) {
    parts.push(`      <p>${escapeHtml(content.eyebrow || content.heroTag)}</p>`);
  }

  if (route.path === '/methodology' && content.title) {
    parts.push(`      <h2>${escapeHtml(content.title)}</h2>`);
  }

  if (content.description || content.heroSub || content.subhead) {
    parts.push(`      <p>${escapeHtml(content.description || content.heroSub || content.subhead)}</p>`);
  }

  if (Array.isArray(content.introduction)) {
    content.introduction.forEach((paragraph) => {
      parts.push(`      <p>${escapeHtml(paragraph)}</p>`);
    });
  }

  if (content.publisher || content.publishedAt || content.updatedAt || content.disclaimer) {
    parts.push(renderContentMeta(content));
  }

  parts.push(renderHighlights(content));
  parts.push(renderSections(content));
  parts.push(renderFeaturePreview(content));
  parts.push(renderLearningGuides(content));

  if (content.sourceReferences) {
    parts.push(renderSourceReferences(content.sourceReferences));
  }

  if (route.path === '/methodology') {
    const relatedArticles = (content.relatedArticleSlugs || [])
      .map((slug) => getArticleBySlug(slug))
      .filter(Boolean);
    if (relatedArticles.length > 0) {
      parts.push(`      <section>
        <h2>See the methodology applied</h2>
        <ul>
${relatedArticles.map((article) => `          <li><a href="${escapeHtml(getArticlePath(article.slug))}">${escapeHtml(article.title)}</a></li>`).join('\n')}
        </ul>
      </section>`);
    }
    parts.push('      <p><a href="/articles">Browse public guides</a> · <a href="/about">Read content standards</a></p>');
  }

  if (content.workflow?.steps?.length) {
    parts.push(`      <section>
        <h2>${escapeHtml(content.workflow.title || 'How it works')}</h2>
        <p>${escapeHtml(content.workflow.body || '')}</p>
        <ul>
${content.workflow.steps.map((step) => `          <li><strong>${escapeHtml(step.title)}</strong> — ${escapeHtml(step.body)}</li>`).join('\n')}
        </ul>
      </section>`);
  }

  if (content.featureCards?.length) {
    parts.push(`      <section>
        <h2>Core product areas</h2>
${content.featureCards.map((feature) => `        <div><strong>${escapeHtml(feature.title)}</strong><p>${escapeHtml(feature.body)}</p></div>`).join('\n')}
      </section>`);
  }

  return parts.filter(Boolean).join('\n');
}

function removeExistingStructuredData(html) {
  return html.replace(
    /\s*<script\s+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,
    ''
  );
}

async function buildPrerenderedHtml(route, shellHtml) {
  const content = getPageContent(route);
  const title = route.title;
  const description = route.description;
  const canonicalUrl = route.canonicalUrl;
  const jsonLd = buildJsonLd(route);
  const semanticBlock = `
    <div class="fm-prerender-shell" data-prerender-shell="true">
      <article id="prerendered-content" data-route="${escapeHtml(route.path)}">
        <h1>${escapeHtml(getDisplayTitle(route))}</h1>
${buildSemanticContent(route, content)}
${renderNavigation(route)}
      </article>
      <noscript class="fm-prerender-noscript">
        <p>The content above is the complete static version of this fitmacros page. JavaScript enables the interactive app experience.</p>
      </noscript>
    </div>`;

  let html = removeExistingStructuredData(shellHtml);

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${escapeHtml(description)}$2`);
  html = html.replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/, `$1${escapeHtml(canonicalUrl)}$2`);
  html = html.replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${escapeHtml(title)}$2`);
  html = html.replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${escapeHtml(description)}$2`);
  html = html.replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/, `$1${escapeHtml(canonicalUrl)}$2`);
  html = html.replace(/(<meta\s+property="og:type"\s+content=")[^"]*(")/, `$1${route.article ? 'article' : 'website'}$2`);
  html = html.replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/, `$1${escapeHtml(title)}$2`);
  html = html.replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, `$1${escapeHtml(description)}$2`);
  html = html.replace(/(<meta\s+name="robots"\s+content=")[^"]*(")/, `$1${escapeHtml(route.robots)}$2`);
  html = html.replace('</head>', `  <script type="application/ld+json">${jsonLd}</script>\n  </head>`);

  const emptyRoot = '<div id="root"></div>';
  if (!html.includes(emptyRoot)) {
    throw new Error(`Cannot prerender ${route.path}: Vite shell is missing the expected empty root.`);
  }

  return html.replace(emptyRoot, `<div id="root">${semanticBlock}\n  </div>`);
}

function getOutputPath(route) {
  if (route.path === '/') {
    return path.join(distDir, 'home.html');
  }

  const routePath = route.path.replace(/^\/+/, '');
  return path.join(distDir, `${routePath}.html`);
}

async function prerender() {
  const shellPath = path.join(distDir, 'index.html');
  const shellHtml = await fs.readFile(shellPath, 'utf8');
  let count = 0;

  for (const route of INDEXABLE_PUBLIC_ROUTES) {
    const outputPath = getOutputPath(route);
    await fs.mkdir(path.dirname(outputPath), { recursive: true });

    const html = await buildPrerenderedHtml(route, shellHtml);
    await fs.writeFile(outputPath, html, 'utf8');
    count += 1;

    console.log(`  pre-rendered: ${path.relative(distDir, outputPath)} (${route.path})`);
  }

  console.log(`\nPre-rendered ${count} public pages.`);
}

await prerender();
