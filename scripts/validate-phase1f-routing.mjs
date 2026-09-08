#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  INDEXABLE_PUBLIC_PATHS,
  NOINDEX_PUBLIC_ROUTES,
  PROTECTED_ROUTE_PATHS,
  PUBLIC_ROUTE_PATHS,
  getFallbackMetadata,
} from '../src/legacy-app/seo/routeManifest.js';
import { ONBOARDING_ROUTE } from '../src/legacy-app/routes.config.js';
import { AUTHENTICATED_MORE_PATH_BY_SCREEN } from '../src/legacy-app/authenticatedMoreScreenAccess.js';
import { articleRegistry } from '../src/features/public/articles/articleRegistry.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const failures = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

const vitestConfig = read('vite.config.js');
assert(vitestConfig.includes("src/**/*.test.{js,jsx,ts,tsx}"), 'Vitest must discover TypeScript/TSX tests under src so Phase 1F+ focused migration tests can execute.');
assert(vitestConfig.includes("tests/**/*.test.{js,jsx,ts,tsx}"), 'Vitest must discover TypeScript/TSX tests under tests so migration test coverage is not silently skipped.');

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
  auth: {
    '/login': 'src/app/(auth)/login.tsx',
  },
  onboarding: {
    '/onboarding': 'src/app/(onboarding)/onboarding.tsx',
  },
  protected: {
    '/today': 'src/app/(protected)/today.tsx',
    '/history': 'src/app/(protected)/history.tsx',
    '/quick-log': 'src/app/(protected)/quick-log.tsx',
    '/insights': 'src/app/(protected)/insights.tsx',
    '/profile': 'src/app/(protected)/profile.tsx',
    '/premium': 'src/app/(protected)/premium.tsx',
    '/notifications': 'src/app/(protected)/notifications.tsx',
    '/projection-simulator': 'src/app/(protected)/projection-simulator.tsx',
    '/meals': 'src/app/(protected)/meals.tsx',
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
  'src/app/(protected)/_layout.tsx',
  'src/app/(public)/articles/[slug].tsx',
  'src/navigation/routes/routeContract.ts',
  'src/navigation/routes/deepLinkIntent.ts',
  'src/navigation/routes/index.ts',
  'src/navigation/shells/RouteGroupShell.tsx',
  'src/navigation/shells/PlatformRouteShell.web.tsx',
  'src/navigation/shells/PlatformRouteShell.native.tsx',
  'src/web/seo/RouteSeo.web.tsx',
  'src/web/seo/RouteSeo.native.tsx',
  'src/web/seo/articleStaticParams.ts',
]) {
  assert(exists(file), `Missing Phase 1F route-architecture file: ${file}`);
}

for (const [shell, routes] of Object.entries(routeFiles)) {
  for (const [routePath, file] of Object.entries(routes)) {
    assert(exists(file), `Missing ${shell} route ${routePath}: ${file}`);
    if (!exists(file)) continue;
    const source = read(file);

    if (shell === 'public') {
      const isPlaceholder = source.includes('RoutePlaceholder');
      const isMigratedPublicRoute = source.includes('PublicRouteScreen');
      assert(isPlaceholder || isMigratedPublicRoute, `${file} must remain owned by the public route group through either the Phase 1F placeholder or the later public-route renderer.`);
      if (isPlaceholder) {
        assert(source.includes('shell="public"'), `${file} placeholder must preserve the public shell contract.`);
      }
      assert(source.includes(`path="${routePath}"`), `${file} must preserve canonical/runtime path ${routePath}.`);
      continue;
    }

    if (shell === 'auth' && source.includes('AuthLoginScreen')) {
      assert(source.includes('@/features/auth/universal/AuthLoginScreen'), `${file} must enter migrated auth UI only through the approved Phase 1H universal auth boundary.`);
      continue;
    }

    if ((shell === 'onboarding' || shell === 'protected') && source.includes('AuthenticatedFeatureRouteScreen')) {
      assert(source.includes('@/features/protected/universal/AuthenticatedFeatureRouteScreen'), `${file} must enter migrated protected UI only through the approved Phase 1I universal feature boundary.`);
      assert(source.includes(`path="${routePath}"`), `${file} must preserve canonical/runtime path ${routePath}.`);
      continue;
    }

    assert(source.includes('RoutePlaceholder'), `${file} must remain a routing-only placeholder until its feature migration phase.`);
    assert(source.includes(`shell="${shell}"`), `${file} must preserve the ${shell} shell contract.`);
    assert(source.includes(`path="${routePath}"`), `${file} must preserve canonical/runtime path ${routePath}.`);
  }
}

assert(!exists('src/app/(protected)/more.tsx'), 'Phase 1F must not invent /more as a canonical Expo route.');

const routeContract = read('src/navigation/routes/routeContract.ts');
const routeDefinitionPattern = /\{ key: '([^']+)', path: '([^']+)', shell: '([^']+)', indexPolicy: '([^']+)', role: '([^']+)' \}/g;
const routeDefinitions = [...routeContract.matchAll(routeDefinitionPattern)].map((match) => ({
  key: match[1],
  path: match[2],
  shell: match[3],
  indexPolicy: match[4],
  role: match[5],
}));

assert(routeDefinitions.length === 32, `Phase 1F route contract must define 32 static runtime paths; found ${routeDefinitions.length}.`);
assert(new Set(routeDefinitions.map((route) => route.path)).size === routeDefinitions.length, 'Phase 1F route contract contains duplicate static paths.');
assert(routeContract.includes("export const ARTICLE_ROUTE_PATTERN = '/articles/[slug]'"), 'Phase 1F route contract must preserve the dynamic article path shape.');
assert(routeDefinitions.every((route) => !route.path.includes('(') && !route.path.includes(')')), 'Expo route-group names must never leak into public/native path contracts.');

const sorted = (items) => [...items].sort();
const contractIndexable = routeDefinitions.filter((route) => route.indexPolicy === 'indexable').map((route) => route.path);
const legacyStaticIndexable = INDEXABLE_PUBLIC_PATHS.filter((routePath) => !routePath.startsWith('/articles/'));
assert(
  JSON.stringify(sorted(contractIndexable)) === JSON.stringify(sorted(legacyStaticIndexable)),
  `Phase 1F indexable static paths must match the legacy route contract. Legacy=${JSON.stringify(sorted(legacyStaticIndexable))} Universal=${JSON.stringify(sorted(contractIndexable))}`,
);

const contractPublicNoindex = routeDefinitions
  .filter((route) => route.role === 'public-utility' || route.role === 'auth')
  .map((route) => route.path);
const legacyPublicNoindex = NOINDEX_PUBLIC_ROUTES.map((route) => route.path);
assert(
  JSON.stringify(sorted(contractPublicNoindex)) === JSON.stringify(sorted(legacyPublicNoindex)),
  `Phase 1F public/auth noindex paths must match the legacy route contract. Legacy=${JSON.stringify(sorted(legacyPublicNoindex))} Universal=${JSON.stringify(sorted(contractPublicNoindex))}`,
);

const contractProtectedCanonical = routeDefinitions
  .filter((route) => route.role === 'protected-canonical')
  .map((route) => route.path);
assert(
  JSON.stringify(sorted(contractProtectedCanonical)) === JSON.stringify(sorted(PROTECTED_ROUTE_PATHS)),
  `Phase 1F protected canonical paths must match the legacy route contract. Legacy=${JSON.stringify(sorted(PROTECTED_ROUTE_PATHS))} Universal=${JSON.stringify(sorted(contractProtectedCanonical))}`,
);

const contextualProtected = Object.values(AUTHENTICATED_MORE_PATH_BY_SCREEN)
  .filter((routePath) => !PUBLIC_ROUTE_PATHS.includes(routePath) && !PROTECTED_ROUTE_PATHS.includes(routePath));
const contractProtectedContext = routeDefinitions
  .filter((route) => route.role === 'protected-context')
  .map((route) => route.path);
assert(
  JSON.stringify(sorted(contractProtectedContext)) === JSON.stringify(sorted(contextualProtected)),
  `Phase 1F protected context paths must preserve verified runtime-only More paths. Legacy=${JSON.stringify(sorted(contextualProtected))} Universal=${JSON.stringify(sorted(contractProtectedContext))}`,
);

const contractOnboarding = routeDefinitions.filter((route) => route.role === 'onboarding').map((route) => route.path);
assert(JSON.stringify(contractOnboarding) === JSON.stringify([ONBOARDING_ROUTE]), 'Phase 1F must preserve the verified onboarding route exactly.');
assert(routeDefinitions.filter((route) => route.indexPolicy === 'noindex').every((route) => route.role !== 'public-canonical'), 'Canonical public routes must not be mislabeled noindex in the universal route contract.');
assert(routeDefinitions.filter((route) => route.shell === 'protected').every((route) => route.indexPolicy === 'noindex'), 'Every protected shell route must remain noindex.');
assert(!routeDefinitions.some((route) => route.path === '/more'), 'The historical /more Vercel header must not be promoted into an unverified app route.');

const deepLinkIntent = read('src/navigation/routes/deepLinkIntent.ts');
assert(deepLinkIntent.includes('resolveRouteIntentFromPathname'), 'Phase 1F must expose platform-neutral route intent for later app/universal-link binding.');
assert(deepLinkIntent.includes('getStaticRouteDefinition'), 'Deep-link intent must resolve through the universal route contract.');
assert(deepLinkIntent.includes('isArticleRoutePath'), 'Deep-link intent must preserve the dynamic article path shape.');
for (const forbidden of ['expo-linking', 'window.', 'document.', 'Platform.OS', 'Linking.']) {
  assert(!deepLinkIntent.includes(forbidden), `Phase 1F deep-link intent must remain provider/platform neutral (${forbidden}).`);
}

const articleRoute = read('src/app/(public)/articles/[slug].tsx');
assert(articleRoute.includes('generateStaticParams'), 'Phase 1F article route must export generateStaticParams.');
assert(articleRoute.includes('getArticleStaticParams'), 'Phase 1F article route must derive params from the shared static-param helper.');
const articleParams = read('src/web/seo/articleStaticParams.ts');
assert(articleParams.includes('articleRegistry'), 'Phase 1F article static params must derive from the verified article registry.');
assert(articleRegistry.length > 0, 'Verified article registry must contain static article slugs.');
assert(new Set(articleRegistry.map((article) => article.slug)).size === articleRegistry.length, 'Verified article registry contains duplicate slugs.');

const htmlRoot = read('src/app/+html.tsx');
assert(htmlRoot.includes('<html lang="en">'), 'Phase 1F +html.tsx must own the web language root.');
assert(htmlRoot.includes('name="viewport"'), 'Phase 1F +html.tsx must preserve the viewport baseline.');
assert(htmlRoot.includes('href="/manifest.webmanifest"'), 'Phase 1F +html.tsx must preserve the PWA manifest link.');
assert(htmlRoot.includes('name="google-adsense-account"'), 'Phase 1F +html.tsx must preserve static AdSense account verification.');
assert(!htmlRoot.includes('pagead/js/adsbygoogle.js'), 'Phase 1F must not unconditionally initialize AdSense before the Phase 1J consent/provider integration checkpoint.');
assert(!htmlRoot.includes('googletagmanager.com/gtag/js'), 'Phase 1F must not unconditionally initialize analytics before the Phase 1J consent/provider integration checkpoint.');
assert(!htmlRoot.includes('rel="canonical"'), 'Global +html.tsx must not emit one canonical URL for every route.');

const authLayout = read('src/app/(auth)/_layout.tsx');
assert(authLayout.includes('RouteSeo path="/login"'), 'Auth route layout must emit /login SEO metadata outside the auth runtime gate so static export preserves noindex.');
assert(authLayout.indexOf('RouteSeo path="/login"') < authLayout.indexOf('<AuthRouteBoundary kind="auth">'), 'Auth route SEO must render before AuthRouteBoundary so restoring auth state cannot suppress static noindex metadata.');

const protectedWebLayout = read('src/app/(protected)/_layout.web.tsx');
assert(protectedWebLayout.includes('usePathname'), 'Protected web layout must resolve the canonical route path for route-scoped metadata.');
assert(protectedWebLayout.includes('<RouteSeo path={pathname} />'), 'Protected web layout must own protected route SEO outside the auth runtime gate.');
assert(protectedWebLayout.indexOf('<RouteSeo path={pathname} />') < protectedWebLayout.indexOf('<AuthRouteBoundary kind="protected">'), 'Protected route SEO must render before AuthRouteBoundary so static export always emits noindex/nofollow/noarchive.');

const authLoginScreen = read('src/features/auth/universal/AuthLoginScreen.web.tsx');
assert(!authLoginScreen.includes('RouteSeo'), 'Auth login feature UI must not own route metadata behind AuthRouteBoundary; the route layout owns static-safe SEO.');
const authenticatedFeatureRuntime = read('src/features/protected/universal/AuthenticatedFeatureRuntime.web.tsx');
assert(!authenticatedFeatureRuntime.includes('RouteSeo'), 'Authenticated protected runtime must not own route metadata behind AuthRouteBoundary; the protected web layout owns static-safe SEO.');

const routeSeoWeb = read('src/web/seo/RouteSeo.web.tsx');
const routeSeoNative = read('src/web/seo/RouteSeo.native.tsx');
assert(routeSeoWeb.includes("from 'expo-router/head'"), 'Route-scoped web metadata must remain under Expo Router Head.');
assert(routeSeoWeb.includes('name="robots"'), 'Route-scoped web metadata must emit robots directives.');
assert(routeSeoWeb.includes('rel="canonical"'), 'Route-scoped web metadata must preserve canonical URLs where the verified contract provides one.');
assert(routeSeoNative.includes('return null'), 'Native route SEO must remain a no-op.');
assert(!routeSeoNative.includes('expo-router/head'), 'Native route SEO must not import browser head behavior.');

const fallback = getFallbackMetadata();
assert(fallback.robots.includes('noindex'), 'Unknown/runtime-only route metadata fallback must remain noindex.');

const previewVercel = JSON.parse(read('vercel.expo-preview.json'));
for (const route of routeDefinitions.filter((definition) => definition.indexPolicy === 'noindex')) {
  const rule = previewVercel.headers?.find((header) => header.source === route.path);
  assert(
    rule?.headers?.some((header) => header.key === 'X-Robots-Tag' && header.value.includes('noindex')),
    `Expo preview must preserve an HTTP noindex header for ${route.path}.`,
  );
}

const webShell = read('src/navigation/shells/PlatformRouteShell.web.tsx');
const nativeShell = read('src/navigation/shells/PlatformRouteShell.native.tsx');
assert(!webShell.includes('SafeAreaView'), 'Web route shell must remain independent from native safe-area rendering.');
assert(nativeShell.includes('SafeAreaView'), 'Native route shell must preserve its safe-area boundary.');
assert(!webShell.includes('Platform.OS') && !nativeShell.includes('Platform.OS'), 'Platform route shells must use file resolution instead of scattered Platform.OS checks.');

const appLayout = read('src/app/_layout.tsx');
assert(appLayout.includes("from 'expo-router'"), 'Root layout must remain Expo Router-owned.');
assert(appLayout.includes('WebPlatformBootstrap'), 'Root layout must preserve the platform bootstrap boundary.');
const webBootstrapNative = read('src/web/pwa/WebPlatformBootstrap.native.tsx');
assert(webBootstrapNative.includes('return null'), 'Native route layout must not activate the web/PWA bootstrap.');

if (failures.length) {
  console.error(`Phase 1F Expo Router/web route architecture validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log(`Phase 1F Expo Router/web route architecture source validation passed (${routeDefinitions.length} static paths + ${articleRegistry.length} static article slugs).`);
console.log('Verified: canonical route mapping, noindex boundaries, route groups, article static params, global web head safety, platform shell separation, and path-level deep-link intent.');
