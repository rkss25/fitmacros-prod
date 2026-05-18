/**
 * Pre-render static HTML for indexable public routes.
 *
 * This runs AFTER vite build and generates standalone HTML files for
 * indexable non-root public routes in dist/. Each file contains full meta
 * tags, semantic HTML content, and JSON-LD from the route manifest + content
 * data, so crawlers can read public-page content without executing JavaScript.
 *
 * The root SPA shell is intentionally left untouched. The production Vercel
 * rewrite serves /index.html for app routes, so injecting visible pre-rendered
 * content into the root shell can flash plain static text during cold startup
 * before React mounts.
 *
 * Run: node scripts/prerender-public-pages.mjs
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  INDEXABLE_PUBLIC_ROUTES,
  SITE_NAME,
  SITE_ORIGIN,
} from '../src/app/seo/routeManifest.js';

import { growthPageContent } from '../src/features/public/growthPageContent.js';
import { pageContent } from '../src/features/public/pageContent.js';
import { infoPages } from '../src/features/public/infoPages.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const distDir = path.join(repoRoot, 'dist');

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getPageContent(route) {
  const screen = route.publicScreen;

  if (route.path === '/' || screen === 'features' || screen === 'pricing') {
    const key = route.path === '/' ? 'home' : screen;
    return growthPageContent[key] || null;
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
  if (route.path === '/') {
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: SITE_NAME,
      applicationCategory: 'HealthApplication',
      operatingSystem: 'Web',
      url: `${SITE_ORIGIN}/`,
      description: route.description,
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: `${SITE_ORIGIN}/`,
      },
    });
  }

  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: route.title.replace(` - ${SITE_NAME}`, ''), item: route.canonicalUrl },
    ],
  });
}

function renderSections(content) {
  if (!content?.sections?.length) {
    return '';
  }

  return content.sections.map((section) => {
    const parts = [];
    parts.push(`      <section>`);
    if (section.title) {
      parts.push(`        <h2>${escapeHtml(section.title)}</h2>`);
    }
    if (section.body) {
      parts.push(`        <p>${escapeHtml(section.body)}</p>`);
    }
    if (section.bullets?.length) {
      parts.push(`        <ul>`);
      section.bullets.forEach((b) => {
        parts.push(`          <li>${escapeHtml(b)}</li>`);
      });
      parts.push(`        </ul>`);
    }
    if (section.note) {
      parts.push(`        <p><small>${escapeHtml(section.note)}</small></p>`);
    }
    parts.push(`      </section>`);
    return parts.join('\n');
  }).join('\n');
}

function renderHighlights(content) {
  if (!content?.highlights?.length) {
    return '';
  }

  return `      <section>
        <h2>Highlights</h2>
${content.highlights.map((h) => `        <div><strong>${escapeHtml(h.title)}</strong><p>${escapeHtml(h.body)}</p></div>`).join('\n')}
      </section>`;
}

function renderFeaturePreview(content) {
  if (!content?.featurePreview?.length) {
    return '';
  }

  return `      <section>
        <h2>Feature overview</h2>
        <ul>
${content.featurePreview.map((f) => `          <li>${escapeHtml(f)}</li>`).join('\n')}
        </ul>
      </section>`;
}

function buildSemanticContent(route, content) {
  if (!content) {
    return `      <p>${escapeHtml(route.description)}</p>`;
  }

  const parts = [];

  if (content.eyebrow) {
    parts.push(`      <p>${escapeHtml(content.eyebrow)}</p>`);
  }

  if (content.description) {
    parts.push(`      <p>${escapeHtml(content.description)}</p>`);
  }

  parts.push(renderHighlights(content));
  parts.push(renderSections(content));
  parts.push(renderFeaturePreview(content));

  return parts.filter(Boolean).join('\n');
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
        <h1>${escapeHtml(title.replace(` - ${SITE_NAME}`, ''))}</h1>
${buildSemanticContent(route, content)}
      </article>
      <noscript class="fm-prerender-noscript">
        <p>fitmacros requires JavaScript to run the full application. The content above is a static preview.</p>
      </noscript>
    </div>`;

  let html = shellHtml;

  // Replace title
  html = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(title)}</title>`
  );

  // Replace meta description
  html = html.replace(
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    `$1${escapeHtml(description)}$2`
  );

  // Replace canonical URL
  html = html.replace(
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/,
    `$1${escapeHtml(canonicalUrl)}$2`
  );

  // Replace OG tags
  html = html.replace(
    /(<meta\s+property="og:title"\s+content=")[^"]*(")/,
    `$1${escapeHtml(title)}$2`
  );
  html = html.replace(
    /(<meta\s+property="og:description"\s+content=")[^"]*(")/,
    `$1${escapeHtml(description)}$2`
  );
  html = html.replace(
    /(<meta\s+property="og:url"\s+content=")[^"]*(")/,
    `$1${escapeHtml(canonicalUrl)}$2`
  );

  // Replace Twitter tags
  html = html.replace(
    /(<meta\s+name="twitter:title"\s+content=")[^"]*(")/,
    `$1${escapeHtml(title)}$2`
  );
  html = html.replace(
    /(<meta\s+name="twitter:description"\s+content=")[^"]*(")/,
    `$1${escapeHtml(description)}$2`
  );

  // Replace robots tag for this route
  html = html.replace(
    /(<meta\s+name="robots"\s+content=")[^"]*(")/,
    `$1${escapeHtml(route.robots)}$2`
  );

  // Inject JSON-LD before closing </head>
  html = html.replace(
    '</head>',
    `  <script type="application/ld+json">${jsonLd}</script>\n  </head>`
  );

  // Inject semantic content inside <div id="root">
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${semanticBlock}\n  </div>`
  );

  return html;
}

async function prerender() {
  const shellPath = path.join(distDir, 'index.html');
  const shellHtml = await fs.readFile(shellPath, 'utf8');

  let count = 0;
  const routesToPrerender = INDEXABLE_PUBLIC_ROUTES.filter((route) => route.path !== '/');

  for (const route of routesToPrerender) {
    const routePath = route.path.replace(/^\/+/, '');
    const outputPath = path.join(distDir, `${routePath}.html`);
    const outputDir = path.dirname(outputPath);

    await fs.mkdir(outputDir, { recursive: true });

    const html = await buildPrerenderedHtml(route, shellHtml);
    await fs.writeFile(outputPath, html, 'utf8');
    count++;

    const relPath = path.relative(distDir, outputPath);
    console.log(`  pre-rendered: ${relPath} (${route.path})`);
  }

  console.log('  kept: index.html (root SPA shell)');
  console.log(`\nPre-rendered ${count} public pages.`);
}

await prerender();
