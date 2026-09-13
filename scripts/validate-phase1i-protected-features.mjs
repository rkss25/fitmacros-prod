#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

const routeOwners = Object.freeze({
  '/onboarding': ['src/app/(onboarding)/onboarding.web.tsx', '@/features/profile/OnboardingFlowScreen'],
  '/profile': ['src/app/(protected)/profile.web.tsx', '@/features/profile/ProfileScreen'],
  '/today': ['src/app/(protected)/(tabs)/today.web.tsx', '@/features/dashboard/DashboardScreen'],
  '/history': ['src/app/(protected)/(tabs)/history.web.tsx', '@/features/history/HistoryScreen'],
  '/quick-log': ['src/app/(protected)/(tabs)/quick-log.web.tsx', '@/features/quick-log/QuickLogScreen'],
  '/meals': ['src/app/(protected)/(tabs)/meals.web.tsx', '@/features/templates/FoodLibraryScreen'],
  '/insights': ['src/app/(protected)/(tabs)/insights.web.tsx', '@/features/insights/InsightsScreen'],
  '/projection-simulator': ['src/app/(protected)/projection-simulator.web.tsx', '@/features/projection/ProjectionSimulatorScreen'],
  '/premium': ['src/app/(protected)/premium.web.tsx', '@/features/premium/PremiumPlansScreen'],
  '/notifications': ['src/app/(protected)/notifications.web.tsx', '@/features/notifications/NotificationsScreen'],
  '/install-app': ['src/app/(protected)/install-app.web.tsx', '@/features/more/PwaInstallHelpScreen'],
  '/admin': ['src/app/(protected)/admin.web.tsx', '@/features/admin/AdminScreen'],
  '/wiki': ['src/app/(protected)/wiki.web.tsx', '@/features/wiki/FitmacrosWikiScreen'],
});

for (const [routePath, [file, ownerImport]] of Object.entries(routeOwners)) {
  assert(exists(file), `Missing Expo web route owner for ${routePath}: ${file}`);
  if (!exists(file)) continue;
  const source = read(file);
  assert(source.includes(ownerImport), `${file} must render the verified feature owner ${ownerImport}.`);
  assert(!source.includes('AuthenticatedFeatureRuntime.web'), `${file} must not use the retired protected compatibility runtime.`);
  assert(!source.includes('@/legacy-app/'), `${file} must not depend on retired legacy application ownership.`);
}

for (const file of [
  'src/app/(protected)/_layout.web.tsx',
  'src/app/(onboarding)/_layout.web.tsx',
  'src/features/protected/universal/AuthenticatedSessionRuntime.web.tsx',
  'src/features/protected/universal/AuthenticatedWebShell.web.tsx',
  'src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx',
  'src/navigation/protected/ExpoProtectedNavigationProvider.web.tsx',
  'src/navigation/protected/ProtectedNavigationContext.jsx',
  'src/navigation/protected/protectedNavigationConfig.js',
  'src/navigation/protected/NativeProtectedTabs.tsx',
  'src/navigation/protected/NativeProtectedStack.tsx',
  'src/navigation/protected/authenticatedMoreRoutes.js',
  'src/components/layout/TopNav.jsx',
  'src/components/layout/BottomNav.jsx',
  'src/components/layout/ContentFrame.jsx',
  'src/features/more/MoreOverlay.jsx',
  'src/lib/ui/authenticatedWebGeometry.js',
]) {
  assert(exists(file), `Missing protected Expo ownership file: ${file}`);
}

for (const retired of [
  'src/legacy-app',
  'src/components/layout/AppShell.jsx',
  'src/components/layout/AppShell.module.css',
  'src/features/protected/universal/AuthenticatedFeatureRuntime.web.tsx',
  'src/features/protected/universal/useLegacyProtectedRouteSync.web.ts',
]) {
  assert(!exists(retired), `Retired protected compatibility owner must stay absent: ${retired}`);
}

const protectedLayout = read('src/app/(protected)/_layout.web.tsx');
assert(protectedLayout.includes('<AuthenticatedSessionRuntime>'), 'Protected web layout must own authenticated session bootstrap through AuthenticatedSessionRuntime.');
assert(protectedLayout.includes('<AuthenticatedWebShell>'), 'Protected web layout must own top/content/bottom chrome through AuthenticatedWebShell.');
assert(protectedLayout.includes('<Slot />'), 'Protected web layout must render the Expo Router child route slot.');
assert(!protectedLayout.includes('AuthenticatedFeatureRuntime.web'), 'Protected web layout must not bridge into the retired legacy shell.');

const onboardingLayout = read('src/app/(onboarding)/_layout.web.tsx');
assert(onboardingLayout.includes('AuthenticatedSessionRuntime'), 'Onboarding web layout must use the shared authenticated session runtime.');
assert(onboardingLayout.includes('<Slot />'), 'Onboarding web layout must render the Expo route slot.');

const webShell = read('src/features/protected/universal/AuthenticatedWebShell.web.tsx');
for (const required of ['ExpoProtectedNavigationProvider', '<ContentFrame', '<TopNav />', '<MoreOverlay />', '<BottomNav />', '{children}']) {
  assert(webShell.includes(required), `Authenticated Expo web shell is missing ${required}.`);
}
assert(webShell.includes('data-authenticated-runtime="expo-router"'), 'Authenticated web shell must expose Expo Router runtime ownership for diagnostics/tests.');
assert(!webShell.includes('activeTab') && !webShell.includes('setActiveTab'), 'Authenticated Expo web shell must not own legacy tab routing state.');

const navigationProvider = read('src/navigation/protected/ExpoProtectedNavigationProvider.web.tsx');
assert(navigationProvider.includes('usePathname') && navigationProvider.includes('useRouter'), 'Protected navigation provider must derive state from Expo Router.');
assert(navigationProvider.includes('router.push'), 'Protected navigation provider must navigate through Expo Router.');
assert(navigationProvider.includes('prefetch'), 'Protected navigation provider must prefetch primary protected routes after startup.');
for (const forbidden of ['setActiveTab', 'useUiStore', 'moreContextScreen', 'useLegacyProtectedRouteSync']) {
  assert(!navigationProvider.includes(forbidden), `Expo protected navigation provider must not use retired compatibility state (${forbidden}).`);
}

const protectedContext = read('src/navigation/protected/ProtectedNavigationContext.jsx');
assert(protectedContext.includes('ProtectedNavigationProvider'), 'Protected navigation context must expose an injected Expo navigation contract.');

const contentFrame = read('src/components/layout/ContentFrame.jsx');
assert(contentFrame.includes('data-authenticated-content-frame="true"'), 'ContentFrame must expose the authenticated content geometry marker.');

const geometry = read('src/lib/ui/authenticatedWebGeometry.js');
assert(geometry.includes('AUTHENTICATED_CONTENT_FRAME_SELECTOR'), 'Shared authenticated web geometry must own content bounds.');
assert(geometry.includes('AUTHENTICATED_BOTTOM_NAV_SELECTOR'), 'Shared authenticated web geometry must own bottom-navigation collision bounds.');
assert(geometry.includes('nav[aria-label="Main navigation"]'), 'Shared geometry must use the actual BottomNav aria label.');

for (const overlayOwner of [
  'src/features/more/MoreOverlay.jsx',
  'src/components/ui/ActionMenu.jsx',
  'src/components/ui/CustomRangeModal.jsx',
  'src/components/ui/ValueInfoPopover.jsx',
]) {
  const source = read(overlayOwner);
  assert(source.includes('authenticatedWebGeometry'), `${overlayOwner} must use the shared authenticated web geometry contract.`);
}

const moreOverlay = read('src/features/more/MoreOverlay.jsx');
assert(moreOverlay.includes('contentBounds.left'), 'MoreOverlay desktop alignment must derive from the authenticated content frame.');
assert(!moreOverlay.includes("triggerRect.left + 'px'"), 'MoreOverlay must not own horizontal alignment from the hamburger X coordinate.');

const actionMenu = read('src/components/ui/ActionMenu.jsx');
assert(actionMenu.includes('getAuthenticatedContentBounds'), 'ActionMenu must clamp to authenticated content bounds.');
assert(actionMenu.includes('getAuthenticatedBottomBoundary'), 'ActionMenu must stay clear of fixed bottom navigation.');

const rangeModal = read('src/components/ui/CustomRangeModal.jsx');
assert(rangeModal.includes('getAuthenticatedContentBounds'), 'CustomRangeModal must clamp to authenticated content bounds.');

const valuePopover = read('src/components/ui/ValueInfoPopover.jsx');
assert(valuePopover.includes('getAuthenticatedBottomBoundary'), 'ValueInfoPopover must use the actual authenticated bottom boundary.');

const nativeScreen = read('src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx');
for (const required of ["from 'react-native'", "from 'expo-router'", 'Button', 'Card', 'Text']) {
  assert(nativeScreen.includes(required), `Native protected compile surface is missing ${required}.`);
}
for (const forbidden of ['<div', '<button', 'window.', 'document.', '@capacitor/', '@/legacy-app/']) {
  assert(!nativeScreen.includes(forbidden), `Native protected compile surface must remain browser/legacy free (${forbidden}).`);
}

const registry = read('src/features/protected/universal/protectedFeatureRegistry.ts');
for (const routePath of Object.keys(routeOwners)) {
  assert(registry.includes(`path: '${routePath}'`), `Protected feature registry must include ${routePath}.`);
}
for (const requiredOwner of [
  'src/features/more/MoreOverlay.jsx',
  'src/features/account/DeleteAccountScreen.jsx',
  'src/features/assisted-entry/BarcodeScannerComposer.jsx',
  'src/features/assisted-entry/MealScannerComposer.jsx',
]) {
  assert(registry.includes(requiredOwner), `Protected feature registry must retain non-route feature owner ${requiredOwner}.`);
}

const packageJson = JSON.parse(read('package.json'));
assert(packageJson.scripts?.['migration:phase1i:source:validate']?.includes('validate-phase1i-protected-features.mjs'), 'package.json must expose Phase 1I source validation.');

if (failures.length) {
  console.error(`Master-plan Phase 1I protected-feature source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Master-plan Phase 1I protected-feature source validation passed.');
console.log('Verified: Expo-owned protected routing/shell/navigation, direct web feature routes, shared overlay geometry, preserved feature owners, browser-free native route surfaces, and zero retired AuthenticatedShell/AppShell runtime ownership.');
