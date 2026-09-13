#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  INDEXABLE_PUBLIC_PATHS,
  NOINDEX_PUBLIC_ROUTES,
  PROTECTED_ROUTE_PATHS,
} from '../src/web/seo/routeManifest.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const failures = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};


const nativeFeatureOwners = {
  '/onboarding': 'OnboardingNativeScreen',
  '/today': 'DashboardNativeScreen',
  '/history': 'HistoryNativeScreen',
  '/quick-log': 'QuickLogNativeScreen',
  '/insights': 'InsightsNativeScreen',
  '/meals': 'FoodLibraryNativeScreen',
  '/profile': 'ProfileNativeScreen',
  '/premium': 'PremiumNativeScreen',
  '/notifications': 'NotificationsNativeScreen',
  '/projection-simulator': 'ProjectionSimulatorNativeScreen',
  '/feedback': 'FeedbackNativeScreen',
  '/install-app': 'InstallAppNativeScreen',
  '/admin': 'WebFocusedUtilityNativeScreen',
  '/wiki': 'WebFocusedUtilityNativeScreen',
};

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
  'src/app/+not-found.tsx',
  'src/app/(public)/_layout.tsx',
  'src/app/(auth)/_layout.tsx',
  'src/app/(onboarding)/_layout.tsx',
  'src/app/(protected)/_layout.tsx',
  'src/app/(protected)/(tabs)/_layout.tsx',
  'src/app/(protected)/(tabs)/_layout.web.tsx',
  'src/app/(public)/articles/[slug].tsx',
  'src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx',
  'src/navigation/RoutePlaceholder.tsx',
  'src/navigation/shells/RouteGroupShell.tsx',
  'src/navigation/shells/routeShellTypes.ts',
  'src/navigation/shells/PlatformRouteShell.tsx',
  'src/navigation/shells/PlatformRouteShell.web.tsx',
  'src/navigation/shells/PlatformRouteShell.native.tsx',
]) {
  assert(exists(file), `Missing Phase 1B.2 routing/shell file: ${file}`);
}

for (const [shell, routes] of Object.entries(routeFiles)) {
  for (const [routePath, file] of Object.entries(routes)) {
    assert(exists(file), `Missing ${shell} route ${routePath}: ${file}`);
    if (!exists(file)) continue;
    const source = read(file);

    if (shell === 'public') {
      const isPlaceholder = source.includes('RoutePlaceholder');
      const isMigratedPublicRoute = source.includes('PublicRouteScreen');
      assert(isPlaceholder || isMigratedPublicRoute, `${file} must remain a public route owned by the verified canonical path contract.`);
      if (isPlaceholder) assert(source.includes('shell="public"'), `${file} placeholder must declare the public shell contract.`);
      assert(source.includes(`path="${routePath}"`), `${file} must preserve canonical path ${routePath}.`);
      continue;
    }

    if (shell === 'auth' && source.includes('AuthLoginScreen')) {
      assert(source.includes('@/features/auth/universal/AuthLoginScreen'), `${file} must enter migrated auth UI only through the Phase 1H universal auth boundary.`);
      continue;
    }

    if (shell === 'onboarding' || shell === 'protected') {
      const nativeOwner = nativeFeatureOwners[routePath];
      if (nativeOwner && source.includes(nativeOwner)) {
        assert(source.includes('@/features/'), `${file} must enter native feature UI through a feature boundary.`);
        continue;
      }

      if (source.includes('AuthenticatedFeatureRouteScreen')) {
        assert(source.includes('@/features/protected/universal/AuthenticatedFeatureRouteScreen'), `${file} must enter fallback protected UI only through the universal feature boundary.`);
        assert(source.includes(`path="${routePath}"`), `${file} must preserve canonical path ${routePath}.`);
        continue;
      }
    }

    assert(source.includes('RoutePlaceholder'), `${file} must be either a verified feature boundary or a routing-only placeholder.`);
    assert(source.includes(`shell="${shell}"`), `${file} placeholder must declare the ${shell} shell contract.`);
    assert(source.includes(`path="${routePath}"`), `${file} placeholder must preserve canonical path ${routePath}.`);
  }
}

const articleRoute = read('src/app/(public)/articles/[slug].tsx');
assert(articleRoute.includes('useLocalSearchParams'), 'Dynamic article routing must preserve a real /articles/:slug path shape.');
assert(articleRoute.includes('generateStaticParams'), 'Dynamic article routing must preserve static params for public web export.');
assert(articleRoute.includes('PublicRouteScreen') || articleRoute.includes('shell="public"'), 'Dynamic article route must remain in the public route group.');

const manifestStaticPublicPaths = [
  ...INDEXABLE_PUBLIC_PATHS.filter((routePath) => !routePath.startsWith('/articles/')),
  ...NOINDEX_PUBLIC_ROUTES.map((route) => route.path),
].sort();
const expoStaticPublicPaths = [
  ...Object.keys(routeFiles.public),
  ...Object.keys(routeFiles.auth),
].sort();
assert(
  JSON.stringify(manifestStaticPublicPaths) === JSON.stringify(expoStaticPublicPaths),
  `Expo static public/auth route set must match the canonical SEO route manifest. Manifest=${JSON.stringify(manifestStaticPublicPaths)} Expo=${JSON.stringify(expoStaticPublicPaths)}`,
);

const manifestProtected = [...PROTECTED_ROUTE_PATHS].sort();
const expoProtectedCanonical = Object.keys(routeFiles.protected)
  .filter((routePath) => routePath !== '/feedback' && routePath !== '/install-app')
  .sort();
assert(
  JSON.stringify(manifestProtected) === JSON.stringify(expoProtectedCanonical),
  `Expo protected route set must match the canonical protected manifest. Manifest=${JSON.stringify(manifestProtected)} Expo=${JSON.stringify(expoProtectedCanonical)}`,
);

assert(!Object.values(routeFiles).some((routes) => Object.prototype.hasOwnProperty.call(routes, '/more')), '/more is not a verified canonical runtime route and must not be invented by Phase 1B.2.');

const appConfig = read('app.config.ts');
assert(!appConfig.includes('root:'), 'Expo Router must use the standard src/app route root after Phase 1B.2.');

const forbiddenImports = [
  '@/core/',
  '@/domain/',
  '@/stores/',
  '@/lib/firebase/',
  '@/legacy-app/',
  '../legacy-app/',
  '../../legacy-app/',
];

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(absolute) : [absolute];
  });
}

for (const absolute of walk(path.join(root, 'src/app'))) {
  if (!/\.(ts|tsx)$/.test(absolute)) continue;
  const relative = path.relative(root, absolute).replaceAll(path.sep, '/');
  const source = fs.readFileSync(absolute, 'utf8');
  for (const forbiddenImport of forbiddenImports) {
    assert(!source.includes(forbiddenImport), `${relative} must not import product/business/runtime code directly from Expo route files (${forbiddenImport}).`);
  }
  if (relative.startsWith('src/app/(public)/') && source.includes('@/features/') && !source.includes('@/features/public/universal/')) {
    assert(false, `${relative} may only enter public UI through the universal public boundary.`);
  }
  if (relative === 'src/app/(auth)/login.tsx' && source.includes('@/features/') && !source.includes('@/features/auth/universal/AuthLoginScreen')) {
    assert(false, `${relative} must enter authentication UI through the universal auth boundary.`);
  }
  if ((relative.startsWith('src/app/(protected)/') || relative.startsWith('src/app/(onboarding)/')) && source.includes('@/legacy-app/')) {
    assert(false, `${relative} must not reference retired legacy application ownership.`);
  }
}

const universalProtectedRouteScreen = 'src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx';
assert(exists(universalProtectedRouteScreen), 'Protected/onboarding base route imports must resolve to a universal React Native feature boundary on every Metro platform.');
assert(!exists('src/features/protected/universal/AuthenticatedFeatureRouteScreen.d.ts'), 'A declaration-only fallback must not mask a missing runtime module for the universal protected feature boundary.');

const nativeShell = read('src/navigation/shells/PlatformRouteShell.native.tsx');
assert(nativeShell.includes('SafeAreaView'), 'Native route shell must establish the native safe-area boundary.');
const webShell = read('src/navigation/shells/PlatformRouteShell.web.tsx');
assert(!webShell.includes('SafeAreaView'), 'Web route shell must remain independent from native safe-area rendering.');

if (failures.length) {
  console.error('Expo Phase 1B.2 routing validation failed:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Expo Phase 1B.2 routing validation passed.');
