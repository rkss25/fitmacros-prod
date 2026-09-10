#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

import {
  INDEXABLE_PUBLIC_ROUTES,
  NOINDEX_PUBLIC_ROUTES,
  PROTECTED_ROUTES,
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

function getHtmlPath(routePath) {
  if (routePath === '/') return 'dist/index.html';
  const relative = routePath.replace(/^\//, '');
  const candidates = [`dist/${relative}.html`, `dist/${relative}/index.html`];
  return candidates.find(exists) || candidates[0];
}

function assertHtmlContains(routePath, html, expected, message) {
  assert(html.includes(expected), `${routePath}: ${message}`);
}

function escapeHtmlText(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function assertHtmlTitle(routePath, html, expectedTitle) {
  const match = html.match(/<title(?:\s[^>]*)?>([\s\S]*?)<\/title>/i);
  const expected = escapeHtmlText(expectedTitle);
  assert(match?.[1] === expected, `${routePath}: static HTML title must match the current SEO contract.`);
}

const appConfig = read('app.config.ts');
assert(appConfig.includes("bundler: 'metro'"), 'Expo web must continue using Metro.');
assert(appConfig.includes("output: 'static'"), 'Phase 1B.3 must configure Expo Router web output as static.');

for (const file of [
  'src/app/+html.tsx',
  'src/web/seo/RouteSeo.web.tsx',
  'src/web/seo/RouteSeo.native.tsx',
  'src/web/seo/RouteSeo.d.ts',
  'src/web/seo/articleStaticParams.ts',
  'src/web/pwa/WebPlatformBootstrap.web.tsx',
  'src/web/pwa/WebPlatformBootstrap.native.tsx',
  'src/web/pwa/WebPlatformBootstrap.d.ts',
  'vercel.expo-preview.json',
]) {
  assert(exists(file), `Missing Phase 1B.3 web foundation file: ${file}`);
}

const htmlRoot = read('src/app/+html.tsx');
assert(htmlRoot.includes("from 'expo-router/html'") && htmlRoot.includes('ScrollViewStyleReset'), '+html.tsx must include the Expo Router/React Native Web full-height root reset so Stack navigation cannot collapse to a blank viewport.');
assert(htmlRoot.includes('href="/manifest.webmanifest"'), '+html.tsx must link the existing PWA manifest.');
assert(htmlRoot.includes('href="/icons/apple-touch-icon.png"'), '+html.tsx must preserve the Apple touch icon.');
assert(htmlRoot.includes('href="/brand/fitmacros-favicon.svg"'), '+html.tsx must preserve the fitmacros favicon.');
assert(htmlRoot.includes('name="google-adsense-account"'), '+html.tsx must preserve static AdSense account verification without initializing the ad runtime.');
assert(!htmlRoot.includes('pagead/js/adsbygoogle.js'), '+html.tsx must not initialize the AdSense runtime during the foundation phase.');
assert(!htmlRoot.includes('rel="canonical"'), '+html.tsx must not hardcode a global canonical URL; route metadata owns canonicals.');

const routeSeoWeb = read('src/web/seo/RouteSeo.web.tsx');
assert(routeSeoWeb.includes("from 'expo-router/head'"), 'Web route SEO must use Expo Router Head for static metadata.');
assert(routeSeoWeb.includes('resolveMetadataForPath'), 'Web route SEO must bridge to the verified legacy SEO contract instead of duplicating metadata.');
assert(routeSeoWeb.includes('name="robots"'), 'Web route SEO must render robots metadata.');
assert(routeSeoWeb.includes('rel="canonical"'), 'Web route SEO must render canonicals only when the route contract provides one.');

const routeSeoNative = read('src/web/seo/RouteSeo.native.tsx');
assert(routeSeoNative.includes('return null'), 'Native route SEO implementation must remain a no-op.');
assert(!routeSeoNative.includes('expo-router/head'), 'Native route SEO must not import the web head implementation.');

const articleRoute = read('src/app/(public)/articles/[slug].tsx');
assert(articleRoute.includes('generateStaticParams'), 'Dynamic article route must export generateStaticParams for static web output.');
assert(articleRoute.includes('getArticleStaticParams'), 'Dynamic article route must source static article params from the shared helper.');
const articleParams = read('src/web/seo/articleStaticParams.ts');
assert(articleParams.includes('articleRegistry'), 'Article static params must derive from the current verified article registry.');

const rootLayout = read('src/app/_layout.tsx');
assert(rootLayout.includes('WebPlatformBootstrap'), 'Expo root layout must mount the platform web bootstrap boundary.');
const pwaWeb = read('src/web/pwa/WebPlatformBootstrap.web.tsx');
assert(pwaWeb.includes('registerFitmacrosServiceWorker'), 'Web platform bootstrap must register the existing fitmacros service-worker contract.');
assert(pwaWeb.includes('useTheme') && pwaWeb.includes('useAccent'), 'Expo web bootstrap must restore authenticated document theme/accent ownership outside the retired legacy App root.');
assert(pwaWeb.includes("root.setAttribute('data-theme'") && pwaWeb.includes("'data-accent'"), 'Expo web bootstrap must apply authenticated theme/accent attributes at the document boundary.');
const registerSw = read('src/lib/pwa/registerServiceWorker.js');
assert(registerSw.includes("document.readyState === 'complete'"), 'Service-worker registration must work when Expo hydration finishes after the window load event.');
assert(registerSw.includes('readClientEnvironment') && registerSw.includes('readClientEnvironment().PROD === true'), 'Service-worker registration must use the shared Vite/Expo production-detection boundary.');
const pwaNative = read('src/web/pwa/WebPlatformBootstrap.native.tsx');
assert(pwaNative.includes('return null'), 'Native platform bootstrap must not register a browser service worker.');

const swSource = read('public/sw.js');
assert(swSource.includes("url.pathname.startsWith('/_expo/static/')"), 'Service worker must recognize Expo/Metro static build assets.');
assert(swSource.includes("url.pathname.startsWith('/assets/')"), 'Service worker must preserve legacy Vite asset handling until cutover.');
assert(swSource.includes('/__/auth'), 'Service worker must preserve Firebase auth helper network-only handling.');
assert(swSource.includes('firestore.googleapis.com'), 'Service worker must preserve Firebase network-only handling.');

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
  assert(exists(asset), `Required Web/PWA root asset is missing: ${asset}`);
}

const legacyVercel = JSON.parse(read('vercel.json'));
const previewVercel = JSON.parse(read('vercel.expo-preview.json'));
assert(previewVercel.buildCommand === 'npm run web:build', 'Expo Vercel preview config must use the Phase 1K linear Expo web build command.');
assert(previewVercel.outputDirectory === 'dist', 'Expo Vercel preview config must publish dist.');
assert(previewVercel.installCommand === 'npm ci', 'Expo Vercel preview config must use the committed lockfile through npm ci.');
assert(previewVercel.cleanUrls === true, 'Expo Vercel preview config must serve static .html output through clean canonical URLs.');
assert(JSON.stringify(previewVercel.headers?.slice(0, legacyVercel.headers?.length)) === JSON.stringify(legacyVercel.headers), 'Expo Vercel preview config must preserve the current production header/CSP contract.');
assert(previewVercel.rewrites?.length === 1, 'Expo Vercel preview config must not inherit Vite HTML or SPA fallback rewrites.');
assert(previewVercel.rewrites?.[0]?.source === '/__/auth/(.*)', 'Expo Vercel preview config must preserve the Firebase auth helper rewrite.');
assert(previewVercel.rewrites?.[0]?.destination === 'https://fitmacros-219b1.firebaseapp.com/__/auth/$1', 'Expo Vercel preview config must preserve the Firebase auth helper destination.');
for (const routePath of ['/onboarding', '/feedback', '/install-app']) {
  const header = previewVercel.headers?.find((rule) => rule.source === routePath);
  assert(header?.headers?.some((item) => item.key === 'X-Robots-Tag' && item.value.includes('noindex')), `Expo Vercel preview config must noindex ${routePath}.`);
}

if (!sourceOnly) {
  assert(exists('dist'), 'Expo web validation requires dist/. Run npm run web:build first.');

  for (const asset of ['manifest.webmanifest', 'sw.js', 'offline.html', 'robots.txt', 'sitemap.xml', 'ads.txt']) {
    assert(exists(`dist/${asset}`), `Expo static export must copy public/${asset} to dist/${asset}.`);
  }

  const expoStaticDir = path.join(root, 'dist', '_expo', 'static');
  assert(fs.existsSync(expoStaticDir), 'Expo static export must contain the Metro /_expo/static asset tree.');

  if (exists('dist/sw.js')) {
    const builtSw = read('dist/sw.js');
    assert(!builtSw.includes('__FITMACROS_BUILD_ID__'), 'Exported service worker must be build-stamped before delivery validation.');
    assert(builtSw.includes("url.pathname.startsWith('/_expo/static/')"), 'Exported service worker must retain Expo static asset handling.');
  }

  const expectedIndexable = INDEXABLE_PUBLIC_ROUTES;
  for (const route of expectedIndexable) {
    const relativeHtmlPath = getHtmlPath(route.path);
    assert(exists(relativeHtmlPath), `Expo static export is missing indexable route HTML for ${route.path} (${relativeHtmlPath}).`);
    if (!exists(relativeHtmlPath)) continue;
    const html = read(relativeHtmlPath);
    assertHtmlTitle(route.path, html, route.title);
    assertHtmlContains(route.path, html, `content="${route.description.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"`, 'static HTML must contain the route description.');
    assertHtmlContains(route.path, html, `content="${route.robots}"`, 'static HTML must contain the route robots directive.');
    assertHtmlContains(route.path, html, `href="${route.canonicalUrl}"`, 'static HTML must contain the canonical URL.');
  }

  for (const route of NOINDEX_PUBLIC_ROUTES) {
    const relativeHtmlPath = getHtmlPath(route.path);
    assert(exists(relativeHtmlPath), `Expo static export is missing utility route HTML for ${route.path}.`);
    if (!exists(relativeHtmlPath)) continue;
    const html = read(relativeHtmlPath);
    assertHtmlContains(route.path, html, `content="${route.robots}"`, 'utility static HTML must contain its noindex directive.');
  }

  for (const route of PROTECTED_ROUTES) {
    const relativeHtmlPath = getHtmlPath(route.path);
    assert(exists(relativeHtmlPath), `Expo static export is missing protected route shell HTML for ${route.path}.`);
    if (!exists(relativeHtmlPath)) continue;
    const html = read(relativeHtmlPath);
    assertHtmlContains(route.path, html, 'content="noindex, nofollow, noarchive"', 'protected static HTML must remain noindex/nofollow/noarchive.');
    assert(!html.includes('rel="canonical"'), `${route.path}: protected static HTML must not emit a canonical URL.`);
  }

  for (const article of articleRegistry) {
    const routePath = `/articles/${article.slug}`;
    assert(exists(getHtmlPath(routePath)), `generateStaticParams must emit static HTML for article ${article.slug}.`);
  }
}

if (failures.length) {
  console.error(`Expo Phase 1B.3 web/PWA/SEO foundation validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log(sourceOnly
  ? 'Expo Phase 1B.3 web/PWA/SEO source validation passed.'
  : 'Expo Phase 1B.3 web/PWA/SEO export validation passed.');
