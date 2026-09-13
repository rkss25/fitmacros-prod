#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

const primaryRoutes = ['today', 'history', 'quick-log', 'insights', 'meals'];
const secondaryRoutes = [
  'profile',
  'premium',
  'notifications',
  'projection-simulator',
  'feedback',
  'install-app',
  'admin',
  'wiki',
];

for (const required of [
  'src/app/(protected)/_layout.tsx',
  'src/app/(protected)/_layout.web.tsx',
  'src/app/(protected)/(tabs)/_layout.tsx',
  'src/app/(protected)/(tabs)/_layout.web.tsx',
  'src/navigation/protected/NativeProtectedStack.tsx',
  'src/navigation/protected/NativeProtectedTabs.tsx',
  'src/navigation/protected/protectedNavigationConfig.js',
  'src/navigation/auth/AuthRouteBoundary.native.tsx',
  'src/navigation/auth/nativeAuthReturnIntent.ts',
  'src/navigation/routes/deepLinkIntent.ts',
]) {
  assert(exists(required), `Missing Phase 2C source owner: ${required}`);
}

for (const route of primaryRoutes) {
  assert(exists(`src/app/(protected)/(tabs)/${route}.tsx`), `Primary native tab route is missing: /${route}`);
  assert(exists(`src/app/(protected)/(tabs)/${route}.web.tsx`), `Primary web route counterpart is missing: /${route}`);
  assert(!exists(`src/app/(protected)/${route}.tsx`), `Primary route must not remain duplicated outside the (tabs) route group: /${route}`);
  assert(!exists(`src/app/(protected)/${route}.web.tsx`), `Primary web route must not remain duplicated outside the (tabs) route group: /${route}`);
}

for (const route of secondaryRoutes) {
  assert(exists(`src/app/(protected)/${route}.tsx`), `Secondary protected stack route is missing: /${route}`);
  assert(exists(`src/app/(protected)/${route}.web.tsx`), `Secondary protected web route is missing: /${route}`);
}

if (!failures.length) {
  const protectedLayout = read('src/app/(protected)/_layout.tsx');
  assert(protectedLayout.includes('AuthRouteBoundary') && protectedLayout.includes('kind="protected"'), 'Protected native layout must retain shared auth/session gating.');
  assert(protectedLayout.includes('NativeProtectedStack'), 'Protected native layout must delegate navigation ownership to NativeProtectedStack.');
  assert(protectedLayout.includes("initialRouteName: '(tabs)'"), 'Protected native stack must declare the primary tab group as its initial route for deep-link back-stack restoration.');
  assert(!protectedLayout.includes('<Slot'), 'Protected native layout must not remain a flat Slot-only shell after Phase 2C.');

  const protectedWebLayout = read('src/app/(protected)/_layout.web.tsx');
  assert(protectedWebLayout.includes('AuthenticatedWebShell'), 'Protected web layout must preserve the existing authenticated web shell.');
  assert(protectedWebLayout.includes('<Slot />'), 'Protected web layout must continue rendering Expo Router child routes.');
  assert(!protectedWebLayout.includes('NativeProtectedStack'), 'Web protected layout must not import the native protected stack.');

  const tabsWebLayout = read('src/app/(protected)/(tabs)/_layout.web.tsx');
  assert(tabsWebLayout.includes("from 'expo-router'") && tabsWebLayout.includes('<Slot />'), 'Web tab route group must remain a transparent Slot so canonical web shell/navigation ownership does not change.');
  assert(!tabsWebLayout.includes('<Tabs'), 'Web tab route group must not introduce a second browser tab bar.');

  const nativeStack = read('src/navigation/protected/NativeProtectedStack.tsx');
  for (const required of [
    "from 'expo-router'",
    '<Stack',
    'initialRouteName="(tabs)"',
    'gestureEnabled: true',
    'protectedNativeStackScreens',
    '<StatusBar',
  ]) {
    assert(nativeStack.includes(required), `Native protected stack is missing required Phase 2C contract: ${required}`);
  }
  assert(
    nativeStack.includes('useSafeAreaInsets')
      && nativeStack.includes('paddingBottom: insets.bottom')
      && nativeStack.includes('paddingLeft: insets.left')
      && nativeStack.includes('paddingRight: insets.right'),
    'Secondary protected stack screens must account for bottom and landscape side safe areas.',
  );
  for (const forbidden of ['Platform.OS', 'window.', 'document.', 'activeTab', 'setActiveTab', 'BackHandler']) {
    assert(!nativeStack.includes(forbidden), `Native protected stack must rely on Expo Router/native-stack semantics instead of custom platform/navigation state (${forbidden}).`);
  }

  const nativeTabs = read('src/navigation/protected/NativeProtectedTabs.tsx');
  for (const required of [
    '<Tabs',
    'backBehavior="history"',
    'initialRouteName="today"',
    'freezeOnBlur: true',
    'lazy: true',
    'popToTopOnBlur: false',
    'primaryProtectedTabs.map',
    'useSafeAreaInsets',
  ]) {
    assert(nativeTabs.includes(required), `Native protected tabs are missing required Phase 2C state/safe-area contract: ${required}`);
  }
  assert(
    nativeTabs.includes('paddingLeft: insets.left') && nativeTabs.includes('paddingRight: insets.right'),
    'Native primary tab scenes must account for landscape side safe areas.',
  );
  for (const forbidden of ['Platform.OS', 'window.', 'document.', 'activeTab', 'setActiveTab', 'useUiStore']) {
    assert(!nativeTabs.includes(forbidden), `Native protected tabs must not recreate the retired React-state/browser navigation bridge (${forbidden}).`);
  }

  const navigationConfig = read('src/navigation/protected/protectedNavigationConfig.js');
  for (const routeName of primaryRoutes) {
    assert(navigationConfig.includes(`routeName: '${routeName}'`), `Shared protected navigation config must expose native tab route name ${routeName}.`);
  }
  for (const routeName of secondaryRoutes) {
    assert(navigationConfig.includes(`routeName: '${routeName}'`), `Shared protected navigation config must expose native stack route name ${routeName}.`);
  }
  assert(navigationConfig.includes('protectedNativeStackScreens'), 'Shared protected navigation config must separate secondary stack screens from primary tabs.');

  const nativeBoundary = read('src/navigation/auth/AuthRouteBoundary.native.tsx');
  for (const required of [
    'usePathname',
    'useLocalSearchParams',
    'resolveNativeProtectedReturnPath',
    "pathname: '/login'",
    "pathname: '/onboarding'",
  ]) {
    assert(nativeBoundary.includes(required), `Native auth boundary must preserve protected route intent across auth/onboarding: ${required}`);
  }
  assert(!nativeBoundary.includes('linksService'), 'Native auth route restoration must not create a second deep-link subscription beside Expo Router/Phase 2B email-link handling.');

  const returnIntent = read('src/navigation/auth/nativeAuthReturnIntent.ts');
  assert(returnIntent.includes('resolveRouteIntentFromPathname'), 'Native auth return intent must reuse the canonical route-intent contract.');
  assert(returnIntent.includes("intent.shell !== 'protected'"), 'Native auth return intent must reject non-protected destinations.');

  const featureSurface = read('src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx');
  assert(featureSurface.includes("router.navigate('/today'"), 'Native placeholder navigation back to Today must navigate to the existing tab instead of blindly pushing duplicate tab roots.');

  const packageJson = JSON.parse(read('package.json'));
  assert(packageJson.scripts?.['migration:phase2c:source:validate'] === 'node ./scripts/validate-phase2c-native-shell.mjs', 'package.json must expose the Phase 2C dependency-free source audit.');
}

if (failures.length) {
  console.error(`Phase 2C native shell/navigation source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 2C native shell/navigation source validation passed.');
console.log('Verified: Expo Router Stack-over-Tabs topology, canonical path preservation, persistent primary-tab semantics, native safe-area/system-bar ownership, auth/deep-link return intent, and unchanged web shell ownership.');
console.log('Native compile, device back gestures, runtime scroll restoration, and resume/deep-link behavior remain deferred evidence by user instruction.');
