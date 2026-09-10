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

const requiredFiles = [
  'src/features/protected/universal/protectedFeatureRegistry.ts',
  'src/features/protected/universal/protectedRouteNavigation.ts',
  'src/features/protected/universal/useLegacyProtectedRouteSync.web.ts',
  'src/navigation/protected/ProtectedNavigationContext.jsx',
  'src/features/protected/universal/AuthenticatedFeatureRuntime.web.tsx',
  'src/features/protected/universal/AuthenticatedFeatureRouteScreen.d.ts',
  'src/features/protected/universal/AuthenticatedFeatureRouteScreen.web.tsx',
  'src/features/protected/universal/AuthenticatedFeatureRouteScreen.native.tsx',
  'src/features/protected/universal/protectedFeatureRegistry.test.ts',
  'src/features/protected/universal/protectedRouteNavigation.test.ts',
  'src/app/(protected)/_layout.web.tsx',
  'src/app/(onboarding)/_layout.web.tsx',
];
for (const file of requiredFiles) {
  assert(exists(file), `Missing Phase 1I protected-feature file: ${file}`);
}

const routeFiles = new Map([
  ['/onboarding', 'src/app/(onboarding)/onboarding.tsx'],
  ['/today', 'src/app/(protected)/today.tsx'],
  ['/history', 'src/app/(protected)/history.tsx'],
  ['/quick-log', 'src/app/(protected)/quick-log.tsx'],
  ['/meals', 'src/app/(protected)/meals.tsx'],
  ['/insights', 'src/app/(protected)/insights.tsx'],
  ['/projection-simulator', 'src/app/(protected)/projection-simulator.tsx'],
  ['/profile', 'src/app/(protected)/profile.tsx'],
  ['/premium', 'src/app/(protected)/premium.tsx'],
  ['/notifications', 'src/app/(protected)/notifications.tsx'],
  ['/feedback', 'src/app/(protected)/feedback.tsx'],
  ['/install-app', 'src/app/(protected)/install-app.tsx'],
  ['/admin', 'src/app/(protected)/admin.tsx'],
  ['/wiki', 'src/app/(protected)/wiki.tsx'],
]);

for (const [routePath, file] of routeFiles) {
  assert(exists(file), `Missing Phase 1I route file ${routePath}: ${file}`);
  if (!exists(file)) continue;
  const source = read(file);
  assert(source.includes('@/features/protected/universal/AuthenticatedFeatureRouteScreen'), `${file} must enter protected feature UI through the Phase 1I universal boundary.`);
  assert(source.includes(`path="${routePath}"`), `${file} must preserve canonical path ${routePath}.`);
  assert(!source.includes('RoutePlaceholder'), `${file} must no longer use the Phase 1F placeholder after Phase 1I migration.`);
}

const registry = read('src/features/protected/universal/protectedFeatureRegistry.ts');
for (const routePath of routeFiles.keys()) {
  assert(registry.includes(`path: '${routePath}'`), `Phase 1I route registry is missing ${routePath}.`);
}
for (let requirement = 1; requirement <= 10; requirement += 1) {
  assert(registry.includes(`${requirement}: '`), `Phase 1I requirement label registry is missing item ${requirement}.`);
  assert(registry.includes(`requirement: ${requirement}`), `Phase 1I evidence registry is missing implementation ownership for item ${requirement}.`);
}
for (const owner of [
  'src/features/profile/OnboardingFlowScreen.jsx',
  'src/features/profile/ProfileScreen.jsx',
  'src/features/dashboard/DashboardScreen.jsx',
  'src/features/history/HistoryScreen.jsx',
  'src/features/quick-log/QuickLogScreen.jsx',
  'src/features/templates/FoodLibraryScreen.jsx',
  'src/features/insights/InsightsScreen.jsx',
  'src/features/projection/ProjectionSimulatorScreen.jsx',
  'src/features/premium/PremiumPlansScreen.jsx',
  'src/features/notifications/NotificationsScreen.jsx',
  'src/features/more/MoreOverlay.jsx',
  'src/features/account/DeleteAccountScreen.jsx',
  'src/features/assisted-entry/BarcodeScannerComposer.jsx',
  'src/features/assisted-entry/MealScannerComposer.jsx',
  'src/features/admin/AdminScreen.jsx',
  'src/features/wiki/FitmacrosWikiScreen.jsx',
]) {
  assert(exists(owner), `Verified legacy/reference feature owner is missing: ${owner}`);
}


const protectedWebLayout = read('src/app/(protected)/_layout.web.tsx');
const onboardingWebLayout = read('src/app/(onboarding)/_layout.web.tsx');
for (const [label, source, kind] of [
  ['protected', protectedWebLayout, 'protected'],
  ['onboarding', onboardingWebLayout, 'onboarding'],
]) {
  assert(source.includes('AuthenticatedFeatureRuntime.web'), `Phase 1I ${label} web layout must own the persistent authenticated runtime bridge.`);
  assert(source.includes(`kind="${kind}"`), `Phase 1I ${label} web layout must preserve its AuthRouteBoundary kind.`);
  assert(!source.includes('<Slot'), `Phase 1I ${label} web layout must keep the web authenticated runtime mounted across sibling route changes instead of remounting it through Slot.`);
}

assert(protectedWebLayout.includes('<RouteSeo path={pathname} />'), 'Phase 1I protected web layout must own route metadata outside the protected auth gate.');
assert(protectedWebLayout.indexOf('<RouteSeo path={pathname} />') < protectedWebLayout.indexOf('<AuthRouteBoundary kind="protected">'), 'Protected route SEO must render before auth restoration can suppress protected static HTML metadata.');
assert(onboardingWebLayout.includes('<RouteSeo path="/onboarding" />'), 'Phase 1I onboarding web layout must preserve fallback noindex metadata outside the onboarding auth gate.');
assert(onboardingWebLayout.indexOf('<RouteSeo path="/onboarding" />') < onboardingWebLayout.indexOf('<AuthRouteBoundary kind="onboarding">'), 'Onboarding route SEO must render before auth restoration can suppress fallback noindex metadata.');

const webRouteScreen = read('src/features/protected/universal/AuthenticatedFeatureRouteScreen.web.tsx');
assert(webRouteScreen.includes('@/styles/globals.css'), 'Phase 1I web feature routes must preserve the approved authenticated global CSS/tokens.');
assert(webRouteScreen.includes('AuthenticatedFeatureRuntime.web'), 'Phase 1I web routes must enter the transitional authenticated runtime bridge.');

const runtime = read('src/features/protected/universal/AuthenticatedFeatureRuntime.web.tsx');
for (const required of [
  "from '@/legacy-app/AuthenticatedShell'",
  'useAppBootstrap',
  'useSessionDataWarmup',
  'useAccountDeletionGuard',
  'GlobalFeedbackLayer',
  'NetworkStatusBanner',
  'RuntimeFallbackScreen',
  'useLegacyProtectedRouteSync',
]) {
  assert(runtime.includes(required), `Phase 1I web runtime bridge must preserve protected app behavior through ${required}.`);
}
assert(!runtime.includes('RouteSeo'), 'Phase 1I authenticated runtime must not own SEO behind AuthRouteBoundary; route-group layouts own static-safe metadata.');
assert(runtime.includes('completedProtectedBootstrapUsers = new WeakSet<object>()'), 'Phase 1 corrective runtime must remember a completed authenticated bootstrap for the current user object so sibling route changes do not re-show the full-screen startup loader.');
assert(runtime.includes('showInitialBootstrapLoader'), 'Phase 1 corrective runtime must distinguish the one real initial protected bootstrap loader from later navigation.');
assert(!runtime.includes('if (appBootstrapping) {'), 'Phase 1 corrective runtime must not gate every bootstrap refresh/remount behind a full-screen loader.');

const readinessBoundary = read('src/components/layout/InitialScreenReadinessBoundary.jsx');
assert(!readinessBoundary.includes('INITIAL_SCREEN_SETTLE_MS'), 'Authenticated screen readiness must not impose an artificial minimum skeleton delay after content is ready.');
assert(readinessBoundary.includes('shouldUseBoundary && !released && initialLoading'), 'Authenticated screen skeletons must render only while a first screen is genuinely unresolved.');

const readinessConfig = read('src/components/layout/initialScreenReadinessConfig.js');
assert(!readinessConfig.includes('INITIAL_SCREEN_SETTLE_MS'), 'Initial-screen readiness config must not retain the removed forced settle delay.');

const bottomNavCss = read('src/components/layout/BottomNav.module.css');
const contentFrameCss = read('src/components/layout/ContentFrame.module.css');
const tokenCss = read('src/styles/tokens.css');
assert(!bottomNavCss.includes('.shell::before'), 'Bottom navigation must not restore the removed fade/scrim pseudo-element.');
assert(!contentFrameCss.includes('bottom-nav-content-mask-image'), 'Authenticated content must not restore the removed bottom-nav fade mask.');
assert(!tokenCss.includes('--bottom-nav-fade-start-offset') && !tokenCss.includes('--bottom-nav-mask-background') && !tokenCss.includes('--bottom-nav-content-mask-image'), 'Shared tokens must not retain the removed bottom-nav fade system.');
assert(contentFrameCss.includes('bottom-nav-content-clearance'), 'Bottom-nav fade removal must preserve physical content clearance below authenticated screens.');

for (const forbidden of [
  '@react-native-firebase',
  '@capacitor/',
  'expo-camera',
  'react-native-purchases',
]) {
  assert(!runtime.includes(forbidden), `Phase 1I web runtime must not import deferred native provider/runtime code (${forbidden}).`);
}

const appShell = read('src/components/layout/AppShell.jsx');
for (const required of [
  'DashboardScreen',
  'HistoryScreen',
  'QuickLogScreen',
  'InsightsScreen',
  'FoodLibraryScreen',
  'ProfileScreen',
  'ProjectionSimulatorScreen',
  'MoreScreen',
  'NotificationsScreen',
  'PremiumPlansScreen',
  'AdminScreen',
  'FitmacrosWikiScreen',
  'MoreOverlay',
]) {
  assert(appShell.includes(required), `Existing web AppShell must retain Phase 1I feature owner: ${required}`);
}

const routeNavigation = read('src/features/protected/universal/protectedRouteNavigation.ts');
assert(routeNavigation.includes('AUTHENTICATED_MORE_PATH_BY_SCREEN'), 'Phase 1I route bridge must reuse the verified authenticated More path contract.');
assert(routeNavigation.includes('appRouteByTab') && routeNavigation.includes('getAppTabForPath'), 'Phase 1I route bridge must reuse canonical legacy tab/path ownership.');
const routeSyncHook = read('src/features/protected/universal/useLegacyProtectedRouteSync.web.ts');
assert(routeSyncHook.includes('Expo Router is the web URL/navigation authority'), 'Phase 1 corrective navigation must make Expo Router the explicit web navigation authority.');
assert(routeSyncHook.includes('navigateToTab') && routeSyncHook.includes('navigateToMoreScreen') && routeSyncHook.includes('router.push'), 'Phase 1 corrective navigation must expose router-owned tab and More-context navigation actions.');
assert(!routeSyncHook.includes('routeHydrated') && !routeSyncHook.includes('lastProcessedRouterPathRef'), 'Phase 1 corrective navigation must not retain the transitional bidirectional route-hydration loop.');
const protectedNavigationContext = read('src/navigation/protected/ProtectedNavigationContext.jsx');
assert(protectedNavigationContext.includes('ProtectedNavigationProvider') && protectedNavigationContext.includes('useProtectedNavigation'), 'Protected navigation must expose one shared bridge that preserves a legacy-store fallback outside Expo.');
for (const owner of [
  'src/components/layout/BottomNav.jsx',
  'src/components/layout/TopNav.jsx',
  'src/features/more/MoreOverlay.jsx',
  'src/components/premium/usePremiumPromptController.jsx',
]) {
  const source = read(owner);
  assert(source.includes('useProtectedNavigation'), `${owner} must navigate through the shared Expo-aware protected navigation bridge.`);
}
for (const forbidden of ['window.', 'document.', 'navigator.', 'Platform.OS']) {
  assert(!routeNavigation.includes(forbidden), `Shared protected route mapping must remain platform-neutral (${forbidden}).`);
}

const publicChrome = read('src/features/public/universal/PublicSiteChrome.web.tsx');
assert(publicChrome.includes('getAuthenticatedMoreScreenForPath'), 'Authenticated public/utility More-context paths must restore the current app-shell behavior in Phase 1I.');
assert(publicChrome.includes('AuthenticatedFeatureRuntime'), 'Authenticated More-context public paths must enter the protected web runtime rather than public marketing chrome.');
assert(publicChrome.includes("session.postAuthPath === '/onboarding'"), 'Incomplete authenticated users on public/More paths must preserve onboarding-first routing.');
assert(publicChrome.includes('<Redirect href="/today"'), 'Authenticated visits to public-only marketing paths must preserve the current redirect-to-app behavior.');

const authProvider = read('src/runtime/auth/AuthSessionProvider.web.tsx');
assert(authProvider.includes('useProfileRecord') && authProvider.includes('useProfileLoadStatus'), 'Phase 1I onboarding completion must feed the shared session gate from the migrated profile store state.');
assert(authProvider.includes('confirmedProfile'), 'Phase 1I session resolution must prefer the live profile snapshot over stale auth-bootstrap data after onboarding/profile saves.');

const profileAvatarOptions = read('src/components/ui/profileAvatarOptions.js');
assert(!profileAvatarOptions.includes('?url'), 'Profile avatar options must not use Vite-only ?url asset query imports inside Expo-reachable protected runtime.');
for (const avatar of [
  'fitmacros-runner-001.svg',
  'fitmacros-strength-002.svg',
  'fitmacros-cyclist-003.svg',
  'fitmacros-swimmer-004.svg',
  'fitmacros-yoga-005.svg',
  'fitmacros-walker-006.svg',
  'fitmacros-hiker-007.svg',
  'fitmacros-rower-008.svg',
  'fitmacros-boxing-009.svg',
  'fitmacros-jump-rope-010.svg',
  'fitmacros-mobility-011.svg',
  'fitmacros-balance-012.svg',
  'fitmacros-training-013.svg',
  'fitmacros-stretch-014.svg',
  'fitmacros-trail-rider-015.svg',
]) {
  assert(exists(`public/avatars/${avatar}`), `Expo/Vite shared public avatar asset is missing: public/avatars/${avatar}`);
}

const quickLog = read('src/features/quick-log/QuickLogScreen.jsx');
const meals = read('src/features/templates/FoodLibraryScreen.jsx');
for (const source of [quickLog, meals]) {
  assert(source.includes('BarcodeScannerComposer'), 'Phase 1I assisted-entry web behavior must preserve barcode scanner launch points.');
  assert(source.includes('MealScannerComposer'), 'Phase 1I assisted-entry web behavior must preserve meal scanner launch points.');
}

const moreOverlay = read('src/features/more/MoreOverlay.jsx');
for (const expected of [
  "handleNavigateToTab('profile')",
  "handleNavigateToTab('premium')",
  "handleNavigateToTab('admin')",
  "handleNavigateToTab('wiki')",
  "handleNavigateToMoreScreen('feedback')",
  "handleNavigateToMoreScreen('delete-account')",
  "handleNavigateToMoreScreen('install-app')",
]) {
  assert(moreOverlay.includes(expected), `Phase 1I More/settings surface is missing current navigation behavior: ${expected}`);
}


const templateStore = read('src/stores/templateStore.js');
assert(templateStore.includes('syncMyAutoLogNow'), 'Phase 1I meals/templates must preserve current auto-log reconciliation ownership.');
assert(meals.includes('featureKeys.autoLog') || templateStore.includes('featureKeys.autoLog'), 'Phase 1I meals/templates must preserve Premium auto-log gating.');

const premiumScreen = read('src/features/premium/PremiumPlansScreen.jsx');
assert(premiumScreen.includes('paddleBillingApi'), 'Phase 1I Premium web parity must preserve the existing Paddle web billing owner.');
assert(premiumScreen.includes('getBillingRuntimePolicy'), 'Phase 1I Premium web parity must preserve the current billing runtime policy boundary.');

const notificationsScreen = read('src/features/notifications/NotificationsScreen.jsx');
assert(notificationsScreen.length > 0, 'Phase 1I notifications surface must remain present.');
const deleteAccountScreen = read('src/features/account/DeleteAccountScreen.jsx');
assert(deleteAccountScreen.length > 0, 'Phase 1I account lifecycle surface must remain present.');

const nativeScreen = read('src/features/protected/universal/AuthenticatedFeatureRouteScreen.native.tsx');
assert(nativeScreen.includes("from 'react-native'"), 'Phase 1I native feature shell must use React Native primitives.');
assert(nativeScreen.includes("from 'expo-router'"), 'Phase 1I native feature shell must remain compatible with the Expo Router native tree.');
assert(nativeScreen.includes('Native compile surface'), 'Phase 1I native route must state its compile-only acceptance boundary rather than overclaiming native parity.');
for (const forbidden of [
  '<div',
  '<form',
  'window.',
  'document.',
  'navigator.',
  'localStorage.',
  '@/legacy-app/',
  '@/stores/',
  '@/lib/firebase/',
  'firebase/',
  '@react-native-firebase',
  '@capacitor/',
  '@/web/pwa/',
]) {
  assert(!nativeScreen.includes(forbidden), `Phase 1I native feature shell must remain browser/provider/legacy-runtime free (${forbidden}).`);
}

const phase1hValidator = read('scripts/validate-phase1h-auth-session.mjs');
assert(phase1hValidator.includes('AuthenticatedFeatureRouteScreen'), 'Phase 1H historical validator must allow the explicitly authorized later Phase 1I route boundary without weakening auth/session checks.');
const phase1fValidator = read('scripts/validate-phase1f-routing.mjs');
assert(phase1fValidator.includes('AuthenticatedFeatureRouteScreen'), 'Phase 1F historical route validator must allow the explicitly authorized later Phase 1I route boundary.');
const expoRoutingValidator = read('scripts/validate-expo-routing.mjs');
assert(expoRoutingValidator.includes('isPhase1IAuthenticatedFeatureRoute'), 'Expo routing validator must recognize the approved Phase 1I universal feature boundary without allowing arbitrary feature imports.');

if (failures.length) {
  console.error('Master-plan Phase 1I protected-feature source validation failed:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Master-plan Phase 1I protected-feature source validation passed.');
console.log('Verified: all 10 controlling feature groups, 14 authenticated feature routes, persistent web runtime ownership, Expo Router-owned protected navigation with legacy-store mirroring, authenticated More-context parity, auto-log/Paddle/scanner preservation, profile/session onboarding handoff, and browser-free native compile shells.');
