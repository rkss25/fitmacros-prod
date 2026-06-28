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
} from '../src/app/seo/routeManifest.js';
import { appRouteByTab } from '../src/app/routes.config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');
const publicDir = path.join(repoRoot, 'public');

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

const robotsTxt = await fs.readFile(path.join(publicDir, 'robots.txt'), 'utf8');
const sitemapXml = await fs.readFile(path.join(publicDir, 'sitemap.xml'), 'utf8');
const vercelJson = JSON.parse(await fs.readFile(path.join(repoRoot, 'vercel.json'), 'utf8'));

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

console.log('SEO validation passed.');
