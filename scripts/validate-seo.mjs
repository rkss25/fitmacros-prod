import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  INDEXABLE_PUBLIC_ROUTES,
  SITE_ORIGIN,
  NOINDEX_HEADER_ROUTES,
  NOINDEX_PUBLIC_ROUTES,
  PROTECTED_ROUTES,
  PUBLIC_ROUTE_SCREEN_MAP,
  getFallbackMetadata,
  seoRouteManifest,
} from '../src/legacy-app/seo/routeManifest.js';
import { appRouteByTab } from '../src/legacy-app/routes.config.js';
import { articleRegistry, getArticleBySlug, getArticlePath } from '../src/features/public/articles/articleRegistry.js';
import {
  ARTICLE_DECISION_GUIDE_SLUGS,
  ARTICLE_START_HERE_SLUGS,
  articlePillars,
  getArticlePillar,
  groupArticlesByPillar,
} from '../src/features/public/articles/articlePillars.js';
import { WAVE_A_ARTICLE_SLUGS } from '../src/features/public/articles/waveAArticles.js';
import { WAVE_B_ARTICLE_SLUGS } from '../src/features/public/articles/waveBArticles.js';
import { getArticleMethodology } from '../src/features/public/articles/articleMethodology.js';
import { methodologyContent } from '../src/features/public/methodologyContent.js';
import {
  extractCanonicalHrefs,
  extractInternalLinks,
  extractJsonLdDocuments,
  getStructuredDataNodes,
  stripHtmlToText,
  validateHeadingOutline,
} from './lib/public-content-html.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const publicDir = path.join(repoRoot, 'public');
const distDir = path.join(repoRoot, 'dist');
const ADSENSE_ACCOUNT = 'ca-pub-1133564146278621';

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}


function getMetaContent(html, attribute, name) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`<meta[^>]+${attribute}=["']${escapedName}["'][^>]+content=["']([^"']+)["'][^>]*>`, 'i');
  const reversePattern = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+${attribute}=["']${escapedName}["'][^>]*>`, 'i');
  return html.match(pattern)?.[1] || html.match(reversePattern)?.[1] || '';
}

function getPublicAssetPathFromSiteUrl(url = '') {
  if (!url.startsWith(`${SITE_ORIGIN}/`)) {
    return '';
  }

  return url.replace(`${SITE_ORIGIN}/`, '');
}

function getDuplicates(values = []) {
  const seen = new Set();
  const duplicates = new Set();

  for (const value of values) {
    if (seen.has(value)) {
      duplicates.add(value);
      continue;
    }
    seen.add(value);
  }

  return [...duplicates];
}

const publicManifestScreenPaths = Object.keys(PUBLIC_ROUTE_SCREEN_MAP).sort();
const protectedManifestAppPaths = PROTECTED_ROUTES.filter((route) => route.appTab)
  .map((route) => route.path)
  .sort();
const configuredAppPaths = Object.values(appRouteByTab).sort();

assert(
  JSON.stringify(configuredAppPaths) === JSON.stringify(protectedManifestAppPaths),
  'App route config must stay aligned with protected SEO manifest routes.'
);

const publicScreenRoutes = seoRouteManifest
  .filter((route) => route.kind === 'public' && route.publicScreen)
  .map((route) => route.path)
  .sort();

assert(
  JSON.stringify(publicManifestScreenPaths) === JSON.stringify(publicScreenRoutes),
  'Public route screen map must stay aligned with public SEO manifest routes.'
);

const publicTitles = INDEXABLE_PUBLIC_ROUTES.map((route) => route.title);
const publicDescriptions = INDEXABLE_PUBLIC_ROUTES.map((route) => route.description);
const manifestPaths = seoRouteManifest.map((route) => route.path);

assert(getDuplicates(manifestPaths).length === 0, 'SEO manifest contains duplicate paths.');
assert(getDuplicates(publicTitles).length === 0, 'Indexable public routes must have unique titles.');
assert(
  getDuplicates(publicDescriptions).length === 0,
  'Indexable public routes must have unique descriptions.'
);

for (const route of INDEXABLE_PUBLIC_ROUTES) {
  assert(route.canonicalUrl, `Indexable route ${route.path} is missing canonical URL.`);
  assert(route.includeInSitemap, `Indexable route ${route.path} must be included in sitemap.`);
}

for (const route of [...NOINDEX_PUBLIC_ROUTES, ...PROTECTED_ROUTES]) {
  assert(!route.includeInSitemap, `Noindex route ${route.path} must not be included in sitemap.`);
}

for (const route of NOINDEX_PUBLIC_ROUTES) {
  assert(route.social === null, `Noindex public route ${route.path} must not emit social metadata.`);
  assert(route.canonicalUrl, `Noindex public route ${route.path} must keep a canonical URL.`);
}

for (const route of PROTECTED_ROUTES) {
  assert(route.social === null, `Protected route ${route.path} must not emit social metadata.`);
  assert(!route.canonicalUrl, `Protected route ${route.path} must not emit a canonical URL.`);
}

const fallbackMetadata = getFallbackMetadata();
assert(!fallbackMetadata.canonicalUrl, 'Fallback metadata must not emit a canonical URL.');
assert(fallbackMetadata.social === null, 'Fallback metadata must not emit social metadata.');
assert(
  fallbackMetadata.robots === 'noindex, nofollow',
  'Fallback metadata must remain noindex, nofollow.'
);

const indexHtml = await fs.readFile(path.join(repoRoot, 'index.html'), 'utf8');
const homeRoute = INDEXABLE_PUBLIC_ROUTES.find((route) => route.path === '/');

assert(homeRoute, 'Homepage route metadata is missing from the SEO manifest.');
assert(
  indexHtml.includes(`<title>${homeRoute.title}</title>`),
  'index.html title must match homepage SEO metadata.'
);
assert(
  indexHtml.includes('name="description"') && indexHtml.includes(homeRoute.description),
  'index.html description must match homepage SEO metadata.'
);
assert(
  indexHtml.includes('property="og:title"') && indexHtml.includes(homeRoute.title),
  'index.html Open Graph title must match homepage SEO metadata.'
);
assert(
  indexHtml.includes('name="twitter:title"') && indexHtml.includes(homeRoute.title),
  'index.html Twitter title must match homepage SEO metadata.'
);
assert(
  indexHtml.includes(`property="og:url" content="${homeRoute.canonicalUrl}"`),
  'index.html Open Graph URL must match homepage canonical URL.'
);

const openGraphImageUrl = getMetaContent(indexHtml, 'property', 'og:image');
const twitterImageUrl = getMetaContent(indexHtml, 'name', 'twitter:image');
const openGraphImageAssetPath = getPublicAssetPathFromSiteUrl(openGraphImageUrl);
const twitterImageAssetPath = getPublicAssetPathFromSiteUrl(twitterImageUrl);

assert(openGraphImageUrl, 'index.html must define an Open Graph image.');
assert(twitterImageUrl, 'index.html must define a Twitter image.');
assert(
  openGraphImageUrl === twitterImageUrl,
  'index.html Open Graph and Twitter image URLs must stay aligned.'
);
assert(
  openGraphImageAssetPath && fsSync.existsSync(path.join(publicDir, openGraphImageAssetPath)),
  `Open Graph image asset is missing from public/: ${openGraphImageUrl}`
);
assert(
  twitterImageAssetPath && fsSync.existsSync(path.join(publicDir, twitterImageAssetPath)),
  `Twitter image asset is missing from public/: ${twitterImageUrl}`
);
assert(
  indexHtml.includes(`<link rel="canonical" href="${homeRoute.canonicalUrl}" />`),
  'index.html canonical link must match homepage canonical URL.'
);

assert(
  indexHtml.includes(`<meta name="google-adsense-account" content="${ADSENSE_ACCOUNT}" />`),
  'index.html must expose the static AdSense account verification meta tag.'
);
assert(
  !indexHtml.includes('pagead/js/adsbygoogle.js'),
  'The site-review verification path must not add a global AdSense runtime script.'
);

const robotsTxt = await fs.readFile(path.join(publicDir, 'robots.txt'), 'utf8');
const sitemapXml = await fs.readFile(path.join(publicDir, 'sitemap.xml'), 'utf8');
const activeVercelJson = JSON.parse(await fs.readFile(path.join(repoRoot, 'vercel.json'), 'utf8'));
const activeIsExpo = activeVercelJson.buildCommand === 'npm run web:build' && activeVercelJson.outputDirectory === 'dist';
const vercelJson = activeIsExpo
  ? JSON.parse(await fs.readFile(path.join(repoRoot, 'vercel.legacy.json'), 'utf8'))
  : activeVercelJson;

for (const route of PROTECTED_ROUTES) {
  assert(
    robotsTxt.includes(`Disallow: ${route.path}`),
    `robots.txt must disallow protected route ${route.path}.`
  );
  assert(
    !sitemapXml.includes(`<loc>${route.path}</loc>`),
    `sitemap.xml must not list protected route ${route.path}.`
  );
}

for (const route of NOINDEX_PUBLIC_ROUTES) {
  assert(
    robotsTxt.includes(`Disallow: ${route.path}`),
    `robots.txt must disallow noindex public route ${route.path}.`
  );
}

for (const route of INDEXABLE_PUBLIC_ROUTES) {
  assert(
    sitemapXml.includes(`<loc>${route.canonicalUrl}</loc>`),
    `sitemap.xml must include ${route.canonicalUrl}.`
  );
}

const headerMap = new Map(
  (vercelJson.headers || []).map((entry) => [entry.source, entry.headers || []])
);

for (const route of NOINDEX_HEADER_ROUTES) {
  const headers = headerMap.get(route.path) || [];
  const robotsHeader = headers.find((header) => header.key === 'X-Robots-Tag');
  assert(robotsHeader, `Missing X-Robots-Tag header for ${route.path}.`);
  assert(
    robotsHeader.value === route.xRobotsTag,
    `Incorrect X-Robots-Tag header for ${route.path}.`
  );
}


const adsTxt = await fs.readFile(path.join(publicDir, 'ads.txt'), 'utf8');
assert(
  adsTxt.includes('google.com, pub-1133564146278621, DIRECT, f08c47fec0942fa0'),
  'public/ads.txt must stay aligned with the AdSense verification account.'
);

assert(INDEXABLE_PUBLIC_ROUTES.length === 29, 'LVC-4 must expose 29 indexable public routes after adding the four Wave B guides.');

const articlePaths = articleRegistry.map((article) => getArticlePath(article.slug));
const articleSlugs = articleRegistry.map((article) => article.slug);
const articleTitles = articleRegistry.map((article) => article.title);
const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;

assert(getDuplicates(articleSlugs).length === 0, 'Public article registry must not contain duplicate slugs.');
assert(getDuplicates(articleTitles).length === 0, 'Public article registry must not contain duplicate titles.');
assert(articleRegistry.length === 16, 'LVC-4 must expose sixteen public guides: six cornerstone, six Wave A, and four Wave B guides.');
assert(WAVE_A_ARTICLE_SLUGS.length === 6, 'LVC-3 Wave A must contain exactly six reviewed guide slugs.');
for (const slug of WAVE_A_ARTICLE_SLUGS) {
  assert(articleSlugs.includes(slug), `LVC-3 Wave A article is missing from the public registry: ${slug}`);
}

assert(WAVE_B_ARTICLE_SLUGS.length === 4, 'LVC-4 Wave B must contain exactly four reviewed guide slugs.');
for (const slug of WAVE_B_ARTICLE_SLUGS) {
  assert(articleSlugs.includes(slug), `LVC-4 Wave B article is missing from the public registry: ${slug}`);
}

const pillarGroups = groupArticlesByPillar(articleRegistry);
assert(articlePillars.length === 4, 'LVC-4 must keep exactly four approved article pillars.');
assert(pillarGroups.every((group) => group.articles.length > 0), 'Every approved LVC-4 pillar must contain at least one guide.');
assert(
  pillarGroups.flatMap((group) => group.articles).length === articleRegistry.length,
  'Every public guide must belong to exactly one approved LVC-4 pillar.'
);
for (const slug of [...ARTICLE_START_HERE_SLUGS, ...ARTICLE_DECISION_GUIDE_SLUGS]) {
  assert(articleSlugs.includes(slug), `LVC-4 reading path references an unknown article: ${slug}`);
}
assert(getDuplicates(ARTICLE_START_HERE_SLUGS).length === 0, 'LVC-4 Start here path must not contain duplicate guides.');
assert(getDuplicates(ARTICLE_DECISION_GUIDE_SLUGS).length === 0, 'LVC-4 Decision guides path must not contain duplicate guides.');

for (const article of articleRegistry) {
  const articlePath = getArticlePath(article.slug);
  const articleRoute = seoRouteManifest.find((route) => route.path === articlePath);
  const methodology = getArticleMethodology(article.methodologyKey);

  assert(articleRoute?.article, `Article route ${articlePath} is missing from the SEO manifest.`);
  assert(articleRoute.indexable, `Article route ${articlePath} must remain indexable.`);
  assert(articleRoute.lastModified === article.updatedAt, `Article route ${articlePath} must use article.updatedAt for lastModified.`);
  assert(isoDatePattern.test(article.publishedAt || ''), `Article ${article.slug} is missing a valid publishedAt date.`);
  assert(isoDatePattern.test(article.updatedAt || ''), `Article ${article.slug} is missing a valid updatedAt date.`);
  assert(article.updatedAt >= article.publishedAt, `Article ${article.slug} updatedAt cannot predate publishedAt.`);
  assert(methodology?.href === '/methodology', `Article ${article.slug} must resolve to the shared public methodology.`);
  assert(getArticlePillar(article.pillarKey), `Article ${article.slug} must belong to an approved LVC-4 pillar.`);
  assert(Array.isArray(article.sourceReferences), `Article ${article.slug} must declare a sourceReferences array.`);
  assert(article.sourceReferences.length > 0, `Article ${article.slug} must expose at least one relevant source reference.`);
  assert(Array.isArray(article.relatedSlugs), `Article ${article.slug} must declare a relatedSlugs array.`);
  assert(Array.isArray(article.introduction) && article.introduction.length > 0, `Article ${article.slug} must include a direct-answer introduction.`);
  assert(Array.isArray(article.conclusion) && article.conclusion.length > 0, `Article ${article.slug} must include a practical conclusion.`);

  const sectionHeadings = article.sections.map((section) => section.heading || '').join('\n');
  assert(/worked .*example|decision framework/i.test(sectionHeadings), `Article ${article.slug} must include a worked example or decision framework.`);
  assert(/common .*mistake/i.test(sectionHeadings), `Article ${article.slug} must include common mistakes or failure modes.`);
  assert(/when not to|when not to act/i.test(sectionHeadings), `Article ${article.slug} must include an uncertainty or when-not-to-act section.`);
  assert(/fitmacros/i.test(sectionHeadings), `Article ${article.slug} must explain the fitmacros-specific interpretation.`);
  if (WAVE_A_ARTICLE_SLUGS.includes(article.slug) || WAVE_B_ARTICLE_SLUGS.includes(article.slug)) {
    assert(/what would change the conclusion/i.test(sectionHeadings), `Expansion article ${article.slug} must explain what would change the conclusion.`);
  }
  assert(article.relatedSlugs.length >= 2, `Article ${article.slug} must expose at least two meaningful internal article links.`);
  assert(
    getDuplicates(article.relatedSlugs).length === 0,
    `Article ${article.slug} must not contain duplicate relatedSlugs.`
  );
  assert(!article.relatedSlugs.includes(article.slug), `Article ${article.slug} cannot relate to itself.`);

  const referenceIds = article.sourceReferences.map((reference) => reference?.id || '');
  assert(getDuplicates(referenceIds).length === 0, `Article ${article.slug} must not repeat a source reference.`);

  for (const reference of article.sourceReferences) {
    assert(reference?.id, `Article ${article.slug} contains a source without an id.`);
    assert(reference?.title, `Article ${article.slug} contains a source without a title.`);
    assert(reference?.publisher, `Article ${article.slug} contains a source without a publisher.`);
    assert(reference?.year, `Article ${article.slug} contains a source without a year.`);
    assert(reference?.supports, `Article ${article.slug} contains a source without a support note.`);

    let parsedUrl = null;
    try {
      parsedUrl = new URL(reference?.url || '');
    } catch {
      parsedUrl = null;
    }
    assert(parsedUrl?.protocol === 'https:', `Article ${article.slug} contains an invalid source URL: ${reference?.url || '(missing)'}`);
  }

  for (const relatedSlug of article.relatedSlugs) {
    assert(getArticleBySlug(relatedSlug), `Article ${article.slug} has a broken related article reference: ${relatedSlug}`);
  }

  assert(
    sitemapXml.includes(`<loc>${articleRoute.canonicalUrl}</loc>`),
    `sitemap.xml must include article route ${articleRoute.canonicalUrl}.`
  );
  assert(
    sitemapXml.includes(`<loc>${articleRoute.canonicalUrl}</loc>\n    <lastmod>${article.updatedAt}</lastmod>`),
    `sitemap.xml must use updatedAt as lastmod for article route ${articleRoute.canonicalUrl}.`
  );
}

const methodologyRoute = seoRouteManifest.find((route) => route.path === '/methodology');
assert(methodologyRoute?.indexable, 'Methodology must be a canonical indexable public route.');
assert(methodologyRoute.includeInSitemap, 'Methodology must be included in the sitemap.');
assert(methodologyRoute.publicScreen === 'methodology', 'Methodology must resolve through the public router.');
assert(methodologyRoute.lastModified === methodologyContent.updatedAt, 'Methodology lastModified must match its visible updated date.');
assert(
  sitemapXml.includes(`<loc>${methodologyRoute.canonicalUrl}</loc>\n    <lastmod>${methodologyContent.updatedAt}</lastmod>`),
  'Methodology sitemap entry must use its visible updated date.'
);

const rewrites = vercelJson.rewrites || [];
const catchAllIndex = rewrites.findIndex(
  (rewrite) => rewrite.source === '/(.*)' && rewrite.destination === '/index.html'
);
assert(catchAllIndex >= 0, 'vercel.json must keep the SPA fallback rewrite.');

const homeRewriteIndex = rewrites.findIndex(
  (rewrite) => rewrite.source === '/' && rewrite.destination === '/home.html'
);
assert(homeRewriteIndex >= 0, 'vercel.json must serve / from /home.html.');
assert(homeRewriteIndex < catchAllIndex, 'The homepage static rewrite must run before the SPA fallback.');

for (const route of INDEXABLE_PUBLIC_ROUTES.filter((candidate) => candidate.path !== '/')) {
  const expectedDestination = `${route.path}.html`;
  const rewriteIndex = rewrites.findIndex(
    (rewrite) => rewrite.source === route.path && rewrite.destination === expectedDestination
  );

  assert(
    rewriteIndex >= 0,
    `vercel.json must serve ${route.path} from ${expectedDestination}.`
  );
  assert(
    rewriteIndex < catchAllIndex,
    `Static public rewrite for ${route.path} must run before the SPA fallback.`
  );
}

function getPrerenderPath(route) {
  if (route.path === '/') {
    return path.join(distDir, 'home.html');
  }

  return path.join(distDir, `${route.path.replace(/^\/+/, '')}.html`);
}

const spaShellHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
assert(
  spaShellHtml.includes('<div id="root"></div>'),
  'dist/index.html must remain the empty React SPA shell for protected/fallback routes.'
);
assert(
  !spaShellHtml.includes('data-prerender-shell="true"'),
  'dist/index.html must not contain public prerender content.'
);

for (const route of INDEXABLE_PUBLIC_ROUTES) {
  const prerenderPath = getPrerenderPath(route);
  assert(fsSync.existsSync(prerenderPath), `Missing prerendered file for ${route.path}.`);

  const prerenderedHtml = await fs.readFile(prerenderPath, 'utf8');
  const canonicalHrefs = extractCanonicalHrefs(prerenderedHtml);
  const jsonLdDocuments = extractJsonLdDocuments(prerenderedHtml);
  const headingFailures = validateHeadingOutline(prerenderedHtml);
  const internalLinks = extractInternalLinks(prerenderedHtml);

  assert(
    prerenderedHtml.includes('data-prerender-shell="true"'),
    `Prerendered route ${route.path} must include crawler-readable semantic content.`
  );
  assert(
    prerenderedHtml.includes(`data-route="${route.path}"`),
    `Prerendered route ${route.path} has the wrong route marker.`
  );
  assert(
    prerenderedHtml.includes(`<title>${route.title}</title>`),
    `Prerendered route ${route.path} has the wrong title.`
  );
  assert(
    canonicalHrefs.length === 1 && canonicalHrefs[0] === route.canonicalUrl,
    `Prerendered route ${route.path} must expose exactly one canonical URL matching ${route.canonicalUrl}.`
  );
  assert(
    prerenderedHtml.includes(`<meta name="google-adsense-account" content="${ADSENSE_ACCOUNT}" />`),
    `Prerendered route ${route.path} must retain the AdSense verification meta tag.`
  );
  assert(jsonLdDocuments.length === 1, `Prerendered route ${route.path} must emit exactly one JSON-LD document.`);
  assert(!jsonLdDocuments[0]?.error, `Prerendered route ${route.path} must emit valid JSON-LD.`);
  assert(headingFailures.length === 0, `Prerendered route ${route.path} has invalid heading structure: ${headingFailures.join(' ')}`);
  for (const link of internalLinks) {
    assert(link.text, `Prerendered route ${route.path} contains an internal link without an accessible text label: ${link.href}.`);
    assert(link.tabIndex !== '-1', `Prerendered route ${route.path} contains an internal link removed from keyboard focus: ${link.href}.`);
    assert(String(link.ariaHidden || '').toLowerCase() !== 'true', `Prerendered route ${route.path} contains an aria-hidden internal link: ${link.href}.`);
  }
  assert(
    !prerenderedHtml.includes('<div id="root"></div>'),
    `Prerendered route ${route.path} must not ship an empty root.`
  );
}

for (const article of articleRegistry) {
  const articleRoute = seoRouteManifest.find((route) => route.path === getArticlePath(article.slug));
  const articleHtml = await fs.readFile(getPrerenderPath(articleRoute), 'utf8');
  const articleText = stripHtmlToText(articleHtml);
  const firstHeading = article.sections[0]?.heading || '';
  const firstParagraph = article.sections[0]?.paragraphs?.[0] || article.sections[0]?.body || '';
  const jsonLdDocuments = extractJsonLdDocuments(articleHtml);
  const articleSchemas = jsonLdDocuments
    .filter((document) => !document.error)
    .flatMap((document) => getStructuredDataNodes(document.data))
    .filter((node) => node?.['@type'] === 'Article');

  assert(
    articleText.includes(article.title)
      && articleText.includes(article.excerpt)
      && articleText.includes(article.introduction[0])
      && articleText.includes(firstHeading)
      && firstParagraph
      && articleText.includes(firstParagraph),
    `Prerendered article ${article.slug} must include its title and meaningful initial body content.`
  );
  assert(
    articleSchemas.length === 1,
    `Prerendered article ${article.slug} must include exactly one Article structured-data node.`
  );
  assert(
    articleSchemas[0]?.headline === article.title
      && articleSchemas[0]?.url === articleRoute.canonicalUrl
      && articleSchemas[0]?.datePublished === article.publishedAt
      && articleSchemas[0]?.dateModified === article.updatedAt,
    `Prerendered article ${article.slug} Article structured data must match visible article metadata.`
  );
  assert(
    articleHtml.includes(`"datePublished":"${article.publishedAt}"`) && articleHtml.includes(`"dateModified":"${article.updatedAt}"`),
    `Prerendered article ${article.slug} must keep visible dates aligned with Article structured data.`
  );
  assert(
    articleHtml.includes('<strong>Published by</strong> fitmacros') && articleHtml.includes('<strong>Last updated</strong>'),
    `Prerendered article ${article.slug} must expose publisher and update metadata.`
  );
  assert(
    articleHtml.includes('href="/methodology"'),
    `Prerendered article ${article.slug} must link to the shared Methodology page.`
  );
  assert(
    article.conclusion?.[0] && articleHtml.includes(escapeForValidation(article.conclusion[0])),
    `Prerendered article ${article.slug} must include its practical conclusion.`
  );
  if (article.sourceReferences[0]) {
    assert(
      articleHtml.includes(escapeForValidation(article.sourceReferences[0].title)),
      `Prerendered article ${article.slug} must expose its source references.`
    );
  }
  for (const relatedSlug of article.relatedSlugs) {
    assert(
      articleHtml.includes(`href="${getArticlePath(relatedSlug)}"`),
      `Prerendered article ${article.slug} must expose curated related reading for ${relatedSlug}.`
    );
  }
}

const articlesHubRoute = seoRouteManifest.find((route) => route.path === '/articles');
const articlesHubHtml = await fs.readFile(getPrerenderPath(articlesHubRoute), 'utf8');
assert(
  articlesHubHtml.includes('<h2>Start here</h2>') && articlesHubHtml.includes('<h2>Decision guides</h2>'),
  'Prerendered Articles hub must expose both curated LVC-4 reading paths.'
);
for (const pillar of articlePillars) {
  assert(
    articlesHubHtml.includes(`<h2>${escapeForValidation(pillar.title)}</h2>`),
    `Prerendered Articles hub must expose the ${pillar.title} pillar.`
  );
}
for (const article of articleRegistry) {
  assert(
    articlesHubHtml.includes(`href="${getArticlePath(article.slug)}"`),
    `Prerendered Articles hub must link every guide so ${article.slug} is not orphaned.`
  );
}
for (const slug of [...ARTICLE_START_HERE_SLUGS, ...ARTICLE_DECISION_GUIDE_SLUGS]) {
  assert(
    articlesHubHtml.includes(`href="${getArticlePath(slug)}"`),
    `Prerendered Articles hub must expose curated reading-path link for ${slug}.`
  );
}

const featuresRoute = seoRouteManifest.find((route) => route.path === '/features');
const featuresHtml = await fs.readFile(getPrerenderPath(featuresRoute), 'utf8');
for (const slug of WAVE_A_ARTICLE_SLUGS.slice(0, 3)) {
  assert(
    featuresHtml.includes(`href="${getArticlePath(slug)}"`),
    `Prerendered Features must expose the approved Wave A learning link for ${slug}.`
  );
}

const methodologyHtml = await fs.readFile(getPrerenderPath(methodologyRoute), 'utf8');
assert(
  methodologyHtml.includes(escapeForValidation(methodologyContent.title))
    && methodologyHtml.includes(escapeForValidation(methodologyContent.sections[5].heading)),
  'Prerendered Methodology must include substantial methodology content.'
);
assert(
  methodologyHtml.includes('<strong>Published by</strong> fitmacros')
    && methodologyHtml.includes(escapeForValidation(methodologyContent.sourceReferences[0].title)),
  'Prerendered Methodology must expose publisher metadata and references.'
);
assert(
  methodologyHtml.includes('href="/articles"') && methodologyHtml.includes('href="/about"'),
  'Prerendered Methodology must link to Articles and About.'
);
for (const slug of methodologyContent.relatedArticleSlugs || []) {
  assert(
    methodologyHtml.includes(`href="${getArticlePath(slug)}"`),
    `Prerendered Methodology must link to its curated applied guide ${slug}.`
  );
}

const aboutRoute = seoRouteManifest.find((route) => route.path === '/about');
const aboutHtml = await fs.readFile(getPrerenderPath(aboutRoute), 'utf8');
assert(
  aboutHtml.includes('How fitmacros publishes public guidance')
    && aboutHtml.includes('href="/methodology"')
    && aboutHtml.includes('href="/articles"'),
  'Prerendered About must expose content standards and trust links.'
);

function escapeForValidation(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

console.log(`SEO validation passed for ${INDEXABLE_PUBLIC_ROUTES.length} crawler-readable public routes.`);
