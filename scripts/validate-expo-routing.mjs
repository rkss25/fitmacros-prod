#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  INDEXABLE_PUBLIC_PATHS,
  NOINDEX_PUBLIC_ROUTES,
  PROTECTED_ROUTE_PATHS,
} from '../src/legacy-app/seo/routeManifest.js';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const failures = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const assert = (condition, message) => {
  if (!condition) failures.push(message);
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
  'src/app/+not-found.tsx',
  'src/app/(public)/_layout.tsx',
  'src/app/(auth)/_layout.tsx',
  'src/app/(onboarding)/_layout.tsx',
  'src/app/(protected)/_layout.tsx',
  'src/app/(public)/articles/[slug].tsx',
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
    assert(source.includes('RoutePlaceholder'), `${file} must remain a routing-only placeholder during Phase 1B.2.`);
    assert(source.includes(`shell="${shell}"`), `${file} must declare the ${shell} shell contract.`);
    assert(source.includes(`path="${routePath}"`), `${file} must preserve canonical path ${routePath}.`);
  }
}

const articleRoute = read('src/app/(public)/articles/[slug].tsx');
assert(articleRoute.includes('useLocalSearchParams'), 'Dynamic article routing must preserve a real /articles/:slug path shape.');
assert(articleRoute.includes('shell="public"'), 'Dynamic article route must remain in the public shell.');

const legacyStaticPublicPaths = [
  ...INDEXABLE_PUBLIC_PATHS.filter((routePath) => !routePath.startsWith('/articles/')),
  ...NOINDEX_PUBLIC_ROUTES.map((route) => route.path),
].sort();
const expoStaticPublicPaths = [
  ...Object.keys(routeFiles.public),
  ...Object.keys(routeFiles.auth),
].sort();
assert(
  JSON.stringify(legacyStaticPublicPaths) === JSON.stringify(expoStaticPublicPaths),
  `Expo static public/auth route set must match the legacy public route manifest. Legacy=${JSON.stringify(legacyStaticPublicPaths)} Expo=${JSON.stringify(expoStaticPublicPaths)}`,
);

const legacyProtected = [...PROTECTED_ROUTE_PATHS].sort();
const expoProtectedCanonical = Object.keys(routeFiles.protected)
  .filter((routePath) => routePath !== '/feedback' && routePath !== '/install-app')
  .sort();
assert(
  JSON.stringify(legacyProtected) === JSON.stringify(expoProtectedCanonical),
  `Expo protected route set must match the legacy protected manifest. Legacy=${JSON.stringify(legacyProtected)} Expo=${JSON.stringify(expoProtectedCanonical)}`,
);

assert(!Object.values(routeFiles).some((routes) => Object.prototype.hasOwnProperty.call(routes, '/more')), '/more is not a verified canonical runtime route and must not be invented by Phase 1B.2.');

const appConfig = read('app.config.ts');
assert(!appConfig.includes('root:'), 'Expo Router must use the standard src/app route root after Phase 1B.2.');

const forbiddenImports = [
  '@/features/',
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
    assert(!source.includes(forbiddenImport), `${relative} must not import migrated product/business/runtime code during Phase 1B.2 (${forbiddenImport}).`);
  }
}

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
