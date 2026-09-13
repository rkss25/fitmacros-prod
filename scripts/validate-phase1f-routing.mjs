#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  INDEXABLE_PUBLIC_PATHS,
  NOINDEX_PUBLIC_ROUTES,
  PROTECTED_ROUTE_PATHS,
  getFallbackMetadata,
} from '../src/web/seo/routeManifest.js';
import { articleRegistry } from '../src/features/public/articles/articleRegistry.js';
import { AUTHENTICATED_MORE_PATH_BY_SCREEN } from '../src/navigation/protected/authenticatedMoreRoutes.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const failures = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

const vitestConfig = read('vitest.config.js');
assert(vitestConfig.includes('src/**/*.test.{js,jsx,ts,tsx}'), 'Vitest must discover JS/JSX/TS/TSX tests under src.');
assert(vitestConfig.includes('tests/**/*.test.{js,jsx,ts,tsx}'), 'Vitest must discover JS/JSX/TS/TSX tests under tests.');

const routeFiles = {
  public: {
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
  },
  auth: { '/login': 'src/app/(auth)/login.tsx' },
  onboarding: { '/onboarding': 'src/app/(onboarding)/onboarding.tsx' },
  protected: {
    '/today': 'src/app/(protected)/(tabs)/today.tsx',
    '/history': 'src/app/(protected)/(tabs)/history.tsx',
    '/quick-log': 'src/app/(protected)/(tabs)/quick-log.tsx',
    '/insights': 'src/app/(protected)/(tabs)/insights.tsx',
    '/profile': 'src/app/(protected)/profile.tsx',
    '/premium': 'src/app/(protected)/premium.tsx',
    '/notifications': 'src/app/(protected)/notifications.tsx',
    '/projection-simulator': 'src/app/(protected)/projection-simulator.tsx',
    '/meals': 'src/app/(protected)/(tabs)/meals.tsx',
    '/admin': 'src/app/(protected)/admin.tsx',
    '/wiki': 'src/app/(protected)/wiki.tsx',
    '/feedback': 'src/app/(protected)/feedback.tsx',
    '/install-app': 'src/app/(protected)/install-app.tsx',
  },
};

for (const file of [
  'src/app/_layout.tsx',
  'src/app/+html.tsx',
  'src/app/+not-found.tsx',
  'src/app/(public)/_layout.tsx',
  'src/app/(auth)/_layout.tsx',
  'src/app/(onboarding)/_layout.tsx',
  'src/app/(onboarding)/_layout.web.tsx',
  'src/app/(protected)/_layout.tsx',
  'src/app/(protected)/(tabs)/_layout.tsx',
  'src/app/(protected)/(tabs)/_layout.web.tsx',
  'src/app/(protected)/_layout.web.tsx',
  'src/app/(public)/articles/[slug].tsx',
  'src/navigation/routes/routeContract.ts',
  'src/navigation/routes/deepLinkIntent.ts',
  'src/navigation/routes/index.ts',
  'src/navigation/shells/RouteGroupShell.tsx',
  'src/navigation/shells/PlatformRouteShell.web.tsx',
  'src/navigation/shells/PlatformRouteShell.native.tsx',
  'src/features/protected/universal/AuthenticatedSessionRuntime.web.tsx',
  'src/features/protected/universal/AuthenticatedWebShell.web.tsx',
  'src/navigation/protected/ExpoProtectedNavigationProvider.web.tsx',
  'src/web/seo/RouteSeo.web.tsx',
  'src/web/seo/RouteSeo.native.tsx',
  'src/web/seo/articleStaticParams.ts',
]) {
  assert(exists(file), `Missing route-architecture file: ${file}`);
}

for (const [shell, routes] of Object.entries(routeFiles)) {
  for (const [routePath, file] of Object.entries(routes)) {
    assert(exists(file), `Missing ${shell} route ${routePath}: ${file}`);
    if (!exists(file)) continue;
    const source = read(file);
    if (shell === 'public') {
      assert(source.includes('PublicRouteScreen'), `${file} must render through the universal public route boundary.`);
      assert(source.includes(`path="${routePath}"`), `${file} must preserve canonical path ${routePath}.`);
    } else if (shell === 'auth') {
      assert(source.includes('@/features/auth/universal/AuthLoginScreen'), `${file} must render the universal auth surface.`);
    } else {
      assert(source.includes('@/features/protected/universal/AuthenticatedFeatureRouteScreen'), `${file} must keep a native/browser-free Expo route implementation.`);
      assert(source.includes(`path="${routePath}"`), `${file} must preserve canonical path ${routePath}.`);
      const webFile = file.replace(/\.tsx$/, '.web.tsx');
      assert(exists(webFile), `${routePath} must have an Expo web route owner: ${webFile}`);
      if (exists(webFile)) {
        const webSource = read(webFile);
        assert(!webSource.includes('@/legacy-app/'), `${webFile} must not depend on retired legacy application ownership.`);
      }
    }
  }
}

assert(!exists('src/app/(protected)/more.tsx') && !exists('src/app/(protected)/more.web.tsx'), '/more is not a canonical route and must not be invented.');

const routeContract = read('src/navigation/routes/routeContract.ts');
const routeDefinitionPattern = /\{ key: '([^']+)', path: '([^']+)', shell: '([^']+)', indexPolicy: '([^']+)', role: '([^']+)' \}/g;
const routeDefinitions = [...routeContract.matchAll(routeDefinitionPattern)].map((match) => ({
  key: match[1], path: match[2], shell: match[3], indexPolicy: match[4], role: match[5],
}));
assert(routeDefinitions.length === 32, `Route contract must define 32 static runtime paths; found ${routeDefinitions.length}.`);
assert(new Set(routeDefinitions.map((route) => route.path)).size === routeDefinitions.length, 'Route contract contains duplicate static paths.');
assert(routeContract.includes("export const ARTICLE_ROUTE_PATTERN = '/articles/[slug]'"), 'Route contract must preserve the dynamic article path shape.');
assert(routeDefinitions.every((route) => !route.path.includes('(') && !route.path.includes(')')), 'Expo route-group names must never leak into public/native paths.');

const sorted = (items) => [...items].sort();
const contractIndexable = routeDefinitions.filter((route) => route.indexPolicy === 'indexable').map((route) => route.path);
const manifestStaticIndexable = INDEXABLE_PUBLIC_PATHS.filter((routePath) => !routePath.startsWith('/articles/'));
assert(JSON.stringify(sorted(contractIndexable)) === JSON.stringify(sorted(manifestStaticIndexable)), 'Indexable static paths must match the canonical SEO manifest.');

const contractPublicNoindex = routeDefinitions.filter((route) => route.role === 'public-utility' || route.role === 'auth').map((route) => route.path);
const manifestPublicNoindex = NOINDEX_PUBLIC_ROUTES.map((route) => route.path);
assert(JSON.stringify(sorted(contractPublicNoindex)) === JSON.stringify(sorted(manifestPublicNoindex)), 'Public/auth noindex paths must match the canonical SEO manifest.');

const contractProtectedCanonical = routeDefinitions.filter((route) => route.role === 'protected-canonical').map((route) => route.path);
assert(JSON.stringify(sorted(contractProtectedCanonical)) === JSON.stringify(sorted(PROTECTED_ROUTE_PATHS)), 'Protected canonical paths must match the canonical SEO manifest.');

const contextualProtected = Object.values(AUTHENTICATED_MORE_PATH_BY_SCREEN)
  .filter((routePath) => !contractIndexable.includes(routePath) && !manifestPublicNoindex.includes(routePath) && !PROTECTED_ROUTE_PATHS.includes(routePath));
const contractProtectedContext = routeDefinitions.filter((route) => route.role === 'protected-context').map((route) => route.path);
assert(JSON.stringify(sorted(contractProtectedContext)) === JSON.stringify(sorted(contextualProtected)), 'Protected context routes must match the authenticated More route contract.');
assert(JSON.stringify(routeDefinitions.filter((route) => route.role === 'onboarding').map((route) => route.path)) === JSON.stringify(['/onboarding']), 'Onboarding route must remain /onboarding.');
assert(routeDefinitions.filter((route) => route.shell === 'protected').every((route) => route.indexPolicy === 'noindex'), 'All protected routes must remain noindex.');

const deepLinkIntent = read('src/navigation/routes/deepLinkIntent.ts');
for (const required of ['resolveRouteIntentFromPathname', 'getStaticRouteDefinition', 'isArticleRoutePath']) {
  assert(deepLinkIntent.includes(required), `Deep-link intent is missing ${required}.`);
}
for (const forbidden of ['window.', 'document.', 'Platform.OS']) {
  assert(!deepLinkIntent.includes(forbidden), `Deep-link intent must remain platform-neutral (${forbidden}).`);
}

const articleRoute = read('src/app/(public)/articles/[slug].tsx');
assert(articleRoute.includes('generateStaticParams') && articleRoute.includes('getArticleStaticParams'), 'Article route must statically generate known slugs.');
assert(articleRegistry.length > 0 && new Set(articleRegistry.map((article) => article.slug)).size === articleRegistry.length, 'Article registry must contain unique static slugs.');

const htmlRoot = read('src/app/+html.tsx');
for (const required of ['<html lang="en">', 'name="viewport"', 'href="/manifest.webmanifest"', 'ScrollViewStyleReset']) {
  assert(htmlRoot.includes(required), `+html.tsx is missing required web-root contract: ${required}`);
}
assert(!htmlRoot.includes('rel="canonical"'), 'Global +html.tsx must not emit one canonical for all routes.');

const protectedWebLayout = read('src/app/(protected)/_layout.web.tsx');
assert(protectedWebLayout.includes('<RouteSeo path={pathname} />'), 'Protected web layout must own route SEO outside the auth gate.');
assert(protectedWebLayout.includes('<AuthenticatedSessionRuntime>') && protectedWebLayout.includes('<AuthenticatedWebShell>'), 'Protected web layout must use Expo-owned authenticated runtime/shell.');
assert(!protectedWebLayout.includes('AuthenticatedFeatureRuntime.web'), 'Protected web layout must not use the retired compatibility runtime.');

const onboardingWebLayout = read('src/app/(onboarding)/_layout.web.tsx');
assert(onboardingWebLayout.includes('AuthenticatedSessionRuntime'), 'Onboarding web layout must use the Expo authenticated session runtime.');
assert(!onboardingWebLayout.includes('AuthenticatedFeatureRuntime.web'), 'Onboarding web layout must not use the retired compatibility runtime.');

const routeSeoWeb = read('src/web/seo/RouteSeo.web.tsx');
const routeSeoNative = read('src/web/seo/RouteSeo.native.tsx');
assert(routeSeoWeb.includes("from 'expo-router/head'"), 'Web route metadata must use Expo Router Head.');
assert(routeSeoWeb.includes('name="robots"') && routeSeoWeb.includes('rel="canonical"'), 'Web route metadata must preserve robots/canonical behavior.');
assert(routeSeoNative.includes('return null') && !routeSeoNative.includes('expo-router/head'), 'Native route SEO must remain a no-op.');
assert(getFallbackMetadata().robots.includes('noindex'), 'Unknown route metadata fallback must remain noindex.');

const previewVercel = JSON.parse(read('vercel.expo-preview.json'));
for (const route of routeDefinitions.filter((definition) => definition.indexPolicy === 'noindex')) {
  const rule = previewVercel.headers?.find((header) => header.source === route.path);
  assert(rule?.headers?.some((header) => header.key === 'X-Robots-Tag' && header.value.includes('noindex')), `Expo preview must preserve HTTP noindex for ${route.path}.`);
}

const webShell = read('src/navigation/shells/PlatformRouteShell.web.tsx');
const nativeShell = read('src/navigation/shells/PlatformRouteShell.native.tsx');
assert(!webShell.includes('SafeAreaView'), 'Web route shell must not use native SafeAreaView.');
assert(nativeShell.includes('SafeAreaView'), 'Native route shell must preserve safe-area ownership.');

const appLayout = read('src/app/_layout.tsx');
assert(appLayout.includes("from 'expo-router'") && appLayout.includes('WebPlatformBootstrap'), 'Root layout must remain Expo Router-owned with platform bootstrap.');

if (failures.length) {
  console.error(`Phase 1F Expo Router/web route architecture validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log(`Phase 1F Expo Router/web route architecture source validation passed (${routeDefinitions.length} static paths + ${articleRegistry.length} static article slugs).`);
console.log('Verified: canonical paths, Expo-owned route groups, direct protected web routes, static SEO/noindex boundaries, and platform shell separation.');
