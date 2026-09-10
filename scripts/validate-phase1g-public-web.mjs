#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

import {
  INDEXABLE_PUBLIC_ROUTES,
  NOINDEX_PUBLIC_ROUTES,
} from '../src/legacy-app/seo/routeManifest.js';
import { articleRegistry } from '../src/features/public/articles/articleRegistry.js';

const root = process.cwd();
const sourceOnly = process.argv.includes('--source-only');
const failures = [];
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

const publicRouteFiles = {
  '/': 'src/app/(public)/index.tsx',
  '/features': 'src/app/(public)/features.tsx',
  '/pricing': 'src/app/(public)/pricing.tsx',
  '/about': 'src/app/(public)/about.tsx',
  '/methodology': 'src/app/(public)/methodology.tsx',
  '/contact': 'src/app/(public)/contact.tsx',
  '/support': 'src/app/(public)/support.tsx',
  '/articles': 'src/app/(public)/articles/index.tsx',
  '/roadmap': 'src/app/(public)/roadmap.tsx',
  '/careers': 'src/app/(public)/careers.tsx',
  '/terms': 'src/app/(public)/terms.tsx',
  '/privacy': 'src/app/(public)/privacy.tsx',
  '/cookies': 'src/app/(public)/cookies.tsx',
  '/faq': 'src/app/(public)/faq.tsx',
  '/troubleshooting': 'src/app/(public)/troubleshooting.tsx',
  '/status': 'src/app/(public)/status.tsx',
  '/delete-account': 'src/app/(public)/delete-account.tsx',
};

const expectedStaticPublicPaths = [
  ...INDEXABLE_PUBLIC_ROUTES.filter((route) => !route.path.startsWith('/articles/')).map((route) => route.path),
  ...NOINDEX_PUBLIC_ROUTES.filter((route) => route.path !== '/login').map((route) => route.path),
].sort();
assert(
  JSON.stringify(Object.keys(publicRouteFiles).sort()) === JSON.stringify(expectedStaticPublicPaths),
  'Phase 1G static Expo public route files must exactly match the verified public-page contract excluding Phase 1H /login.',
);

for (const [routePath, file] of Object.entries(publicRouteFiles)) {
  assert(exists(file), `Missing Phase 1G public route file for ${routePath}: ${file}`);
  if (!exists(file)) continue;
  const source = read(file);
  assert(source.includes('PublicRouteScreen'), `${file} must render through the universal Phase 1G public-page boundary.`);
  assert(source.includes(`path="${routePath}"`), `${file} must preserve canonical path ${routePath}.`);
  assert(!source.includes('RoutePlaceholder'), `${file} must no longer render the Phase 1F public placeholder.`);
}

for (const file of [
  'src/features/public/universal/PublicRouteScreen.web.tsx',
  'src/features/public/universal/PublicRouteScreen.native.tsx',
  'src/features/public/universal/PublicRouteScreen.tsx',
  'src/features/public/universal/PublicSiteChrome.web.tsx',
  'src/features/public/universal/publicWeb.css',
  'src/features/public/universal/publicTheme.web.css',
  'src/features/public/publicPageSupplementalContent.js',
  'src/app/(public)/_layout.web.tsx',
  'src/app/(public)/_layout.native.tsx',
  'src/web/seo/RouteSeo.web.tsx',
  'src/web/seo/articleStaticParams.ts',
  'src/web/pwa/WebPlatformBootstrap.web.tsx',
  'public/sw.js',
  'public/manifest.webmanifest',
  'public/offline.html',
  'public/robots.txt',
  'public/sitemap.xml',
  'public/ads.txt',
  'vercel.expo-preview.json',
]) {
  assert(exists(file), `Missing Phase 1G public web/PWA file: ${file}`);
}

const publicWebLayout = read('src/app/(public)/_layout.web.tsx');
assert(publicWebLayout.includes('PublicSiteChrome'), 'Phase 1G web public group must render through the public-site chrome boundary.');
assert(publicWebLayout.includes("@/styles/globals.css"), 'Phase 1G web public group must reuse the approved current public CSS/tokens rather than redesigning them.');
const publicNativeLayout = read('src/app/(public)/_layout.native.tsx');
assert(publicNativeLayout.includes('RouteGroupShell'), 'Native public routes must retain the universal/native shell boundary.');
assert(!publicNativeLayout.includes('PublicSiteChrome.web'), 'Native public layout must not import the browser public chrome.');

const webRenderer = read('src/features/public/universal/PublicRouteScreen.web.tsx');
for (const required of [
  'growthPageContent',
  'articleRegistry',
  'methodologyContent',
  'publicContentStandards',
  'TermsScreen',
  'PrivacyScreen',
  'RouteSeo',
]) {
  assert(webRenderer.includes(required), `Phase 1G web renderer must preserve current public content ownership through ${required}.`);
}
for (const forbidden of [
  'trackEvent',
  'analyticsEvents',
  'useAuthStore',
  'PublicBotProtection',
  'submitContactInquiry',
  'paddle',
  'adsbygoogle',
  'firebase/',
  '@react-native-firebase',
]) {
  assert(!webRenderer.includes(forbidden), `Phase 1G public renderer must not pull later provider/auth integration into the public content layer (${forbidden}).`);
}
if (webRenderer.includes('ContactForm')) {
  assert(!webRenderer.includes('submitContactInquiry'), 'After Phase 1J, the public route renderer must consume ContactForm rather than importing submission-provider mechanics directly.');
} else {
  assert(webRenderer.includes('Phase 1J'), 'Before Phase 1J, Contact static migration must truthfully record that provider-backed submission wiring remains Phase 1J.');
}

const webChrome = read('src/features/public/universal/PublicSiteChrome.web.tsx');
assert(webChrome.includes('fm-public-header'), 'Phase 1G public chrome must reuse the approved current public header class system.');
assert(webChrome.includes('fm-public-footer'), 'Phase 1G public chrome must reuse the approved current public footer class system.');
assert(webChrome.includes('mobileNavLinks') && webChrome.includes('topNavLinks'), 'Phase 1G public chrome must reuse the verified shared public navigation configuration.');
assert(!webChrome.includes('useAuthStore'), 'Expo public chrome must consume the shared Phase 1H session boundary rather than importing the legacy auth store directly.');
assert(webChrome.includes('useAuthSession'), 'After Phase 1H, Expo public chrome must consume the shared auth/session model.');
assert(webChrome.includes('Sign In') && webChrome.includes('Open app'), 'Expo public chrome must preserve the current guest/authenticated CTA labels.');
assert(webChrome.includes("currentPath !== '/login'"), 'Expo public chrome must preserve the current /login header/footer visibility behavior.');
assert(webChrome.includes('data-public-theme=\"default\"'), 'Expo public web chrome must own the independent public theme boundary.');
assert(!webChrome.includes('data-theme=\"dark\"'), 'Public web theme ownership must not reuse the authenticated data-theme contract.');
assert(webChrome.includes("import './publicTheme.web.css';"), 'Public web chrome must load its own public theme definition.');
const publicTheme = read('src/features/public/universal/publicTheme.web.css');
assert(publicTheme.includes(".fm-public-chrome[data-public-theme='default']"), 'Public theme CSS must be scoped to the public theme boundary.');
assert(publicTheme.includes('--system-background: #151515;') && publicTheme.includes('--main-background: #1d1d1f;'), 'The initial public theme must preserve the currently approved dark visual baseline without consuming authenticated theme state.');
assert(publicTheme.includes('--color-brand-accent: #00e676;') && publicTheme.includes('--type-color-button: var(--text-primary);') && publicTheme.includes('--form-type-control-color: var(--text-primary);'), 'Public theme must own its current accent and semantic button/form colors independently from authenticated document theme/accent values.');
assert(!publicTheme.includes("[data-theme='dark']") && !publicTheme.includes("[data-theme='light']"), 'Public theme CSS must not depend on authenticated light/dark selectors.');
const globalStyles = read('src/styles/globals.css');
assert(globalStyles.includes('.fm-public-chrome'), 'Shared global styles must retain the public chrome layout shell.');
const brandSource = read('src/components/brand/FitmacrosBrand.jsx');
assert(brandSource.includes('useId') && brandSource.includes('gradientId'), 'Shared fitmacros brand mark must use an SSR-safe unique SVG gradient id so the mark remains visible across Expo static/hydrated routes.');

const nativeRenderer = read('src/features/public/universal/PublicRouteScreen.native.tsx');
assert(nativeRenderer.includes("from 'react-native'"), 'Native public fallback must use native React Native primitives.');
assert(nativeRenderer.includes('https://fitmacros.app'), 'Native public fallback must preserve canonical web destination intent.');
assert(!nativeRenderer.includes('<div') && !nativeRenderer.includes('document.') && !nativeRenderer.includes('window.'), 'Native public fallback must stay browser-free.');

const articleRoute = read('src/app/(public)/articles/[slug].tsx');
assert(articleRoute.includes('generateStaticParams'), 'Phase 1G article route must preserve generateStaticParams.');
assert(articleRoute.includes('getArticleStaticParams'), 'Phase 1G article route must derive static slugs from the verified article registry.');
assert(articleRoute.includes('PublicRouteScreen'), 'Phase 1G article route must render the migrated public article surface.');
assert(articleRegistry.length === 16, `Phase 1G expected the verified 16-article baseline; found ${articleRegistry.length}.`);
assert(new Set(articleRegistry.map((article) => article.slug)).size === articleRegistry.length, 'Phase 1G article registry contains duplicate slugs.');

const swSource = read('public/sw.js');
for (const expected of [
  "url.pathname.startsWith('/_expo/static/')",
  "url.pathname.startsWith('/assets/')",
  'MAX_RUNTIME_CACHE_ENTRIES',
  'trimRuntimeCache',
  'hasExpectedAssetContentType',
  'networkFirstNavigation',
  'cacheFirstAsset',
  "'/__/auth'",
  'firestore.googleapis.com',
  'www.google-analytics.com',
  'api.paddle.com',
  'pagead2.googlesyndication.com',
  'caches.match(OFFLINE_URL)',
]) {
  assert(swSource.includes(expected), `Phase 1G service-worker contract is missing: ${expected}`);
}
assert(swSource.includes('__FITMACROS_BUILD_ID__'), 'Source service worker must retain the build-stamp placeholder before export post-processing.');

const registerSw = read('src/lib/pwa/registerServiceWorker.js');
assert(registerSw.includes('registerFitmacrosServiceWorker'), 'Expo web bootstrap must register the fitmacros service worker.');
assert(registerSw.includes('notifyPwaUpdateAvailable'), 'Service-worker registration must preserve update-available signaling.');
assert(!registerSw.includes('window.location.reload()'), 'Service-worker registration must not force reload loops during registration/update checks.');
const updateEvents = read('src/lib/pwa/pwaUpdateEvents.js');
assert(updateEvents.includes("waitingWorker.postMessage({ type: 'SKIP_WAITING' })"), 'PWA update application must preserve explicit waiting-worker activation support.');
assert(updateEvents.includes("'controllerchange'"), 'PWA update application must reload only after the worker controller changes.');

for (const asset of [
  'public/manifest.webmanifest',
  'public/sw.js',
  'public/offline.html',
  'public/robots.txt',
  'public/sitemap.xml',
  'public/ads.txt',
  'public/brand/fitmacros-favicon.svg',
  'public/icons/apple-touch-icon.png',
  'public/icons/fitmacros-icon-192.png',
  'public/icons/fitmacros-icon-512.png',
  'public/icons/fitmacros-maskable-512.png',
]) {
  assert(exists(asset), `Phase 1G required stable root asset is missing: ${asset}`);
}

const legacyVercel = JSON.parse(read('vercel.json'));
const previewVercel = JSON.parse(read('vercel.expo-preview.json'));
assert(previewVercel.buildCommand === 'npm run web:build', 'Expo preview must build through the Phase 1K linear Expo web build owner.');
assert(previewVercel.outputDirectory === 'dist', 'Expo preview must publish dist.');
assert(JSON.stringify(previewVercel.headers?.slice(0, legacyVercel.headers?.length)) === JSON.stringify(legacyVercel.headers), 'Expo preview must preserve the current Vercel X-Robots/security-header baseline.');
assert(previewVercel.rewrites?.some((rewrite) => rewrite.source === '/__/auth/(.*)' && rewrite.destination.includes('firebaseapp.com/__/auth/$1')), 'Expo preview must preserve the Firebase auth-helper rewrite for Phase 1H validation.');

const routeSeoWeb = read('src/web/seo/RouteSeo.web.tsx');
assert(routeSeoWeb.includes('resolveMetadataForPath'), 'Phase 1G route metadata must reuse the verified SEO contract.');
assert(routeSeoWeb.includes('rel="canonical"'), 'Phase 1G route metadata must preserve canonical URLs.');
assert(routeSeoWeb.includes('name="robots"'), 'Phase 1G route metadata must preserve route robots directives.');

function getHtmlPath(routePath) {
  if (routePath === '/') return 'dist/index.html';
  const relative = routePath.replace(/^\//, '');
  const candidates = [`dist/${relative}.html`, `dist/${relative}/index.html`];
  return candidates.find(exists) || candidates[0];
}

function escapeHtmlText(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#x27;');
}

function decodeBasicHtmlEntities(value) {
  return String(value)
    .replaceAll('&nbsp;', ' ')
    .replaceAll('&amp;', '&')
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&#39;', "'");
}

function normalizeVisibleHtmlText(html) {
  return decodeBasicHtmlEntities(
    String(html)
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function containsMeaningfulText(html, value) {
  const visibleText = normalizeVisibleHtmlText(html);
  const expectedText = decodeBasicHtmlEntities(escapeHtmlText(String(value)))
    .replace(/\s+/g, ' ')
    .trim();
  return visibleText.includes(expectedText);
}

function getMainHtml(html) {
  return String(html).match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
}

function hasMeaningfulStaticMainContent(html) {
  const mainHtml = getMainHtml(html);
  if (!mainHtml) return false;
  return normalizeVisibleHtmlText(mainHtml).length >= 60;
}

if (!sourceOnly) {
  assert(exists('dist'), 'Phase 1G export validation requires dist/. Run npm run web:build first.');

  for (const routePath of Object.keys(publicRouteFiles)) {
    const htmlPath = getHtmlPath(routePath);
    assert(exists(htmlPath), `Phase 1G static export is missing ${routePath} (${htmlPath}).`);
    if (!exists(htmlPath)) continue;
    const html = read(htmlPath);
    const mainHtml = getMainHtml(html);
    assert(!html.includes('Universal route foundation'), `${routePath}: exported HTML still contains the Phase 1F placeholder.`);
    assert(Boolean(mainHtml), `${routePath}: exported HTML must contain a static <main> region before hydration.`);
    assert(hasMeaningfulStaticMainContent(html), `${routePath}: exported <main> must contain meaningful visible content before hydration.`);
  }

  for (const article of articleRegistry) {
    const routePath = `/articles/${article.slug}`;
    const htmlPath = getHtmlPath(routePath);
    assert(exists(htmlPath), `Phase 1G static export is missing article HTML for ${article.slug}.`);
    if (!exists(htmlPath)) continue;
    const html = read(htmlPath);
    assert(containsMeaningfulText(html, article.title), `${routePath}: exported article HTML must contain the article title before hydration.`);
    assert(containsMeaningfulText(html, article.excerpt), `${routePath}: exported article HTML must contain the article excerpt before hydration.`);
  }

  for (const asset of ['ads.txt', 'robots.txt', 'sitemap.xml', 'manifest.webmanifest', 'sw.js', 'offline.html']) {
    assert(exists(`dist/${asset}`), `Phase 1G static export must preserve /${asset} at the output root.`);
  }

  if (exists('dist/sw.js')) {
    const builtSw = read('dist/sw.js');
    assert(!builtSw.includes('__FITMACROS_BUILD_ID__'), 'Exported service worker must be build-stamped.');
    assert(builtSw.includes("url.pathname.startsWith('/_expo/static/')"), 'Exported service worker must retain Expo static asset matching.');
  }
}

if (failures.length) {
  console.error(`Phase 1G public web/SEO/PWA validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log(sourceOnly
  ? `Phase 1G public web/SEO/PWA source validation passed (${Object.keys(publicRouteFiles).length} static public routes + ${articleRegistry.length} article slugs).`
  : `Phase 1G public web/SEO/PWA export validation passed (${Object.keys(publicRouteFiles).length} static public HTML pages + ${articleRegistry.length} article pages).`);
console.log('Verified: migrated public content ownership, SEO metadata boundary, stable root assets, Vercel preview headers/auth rewrite, Expo-aware PWA caching, and crawler-visible static content contract.');
