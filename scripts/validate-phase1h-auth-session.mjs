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
  'src/runtime/auth/authSessionModel.ts',
  'src/runtime/auth/AuthSessionContext.tsx',
  'src/runtime/auth/AuthSessionProvider.web.tsx',
  'src/runtime/auth/AuthSessionProvider.native.tsx',
  'src/navigation/auth/AuthRouteBoundary.tsx',
  'src/navigation/auth/AuthRouteBoundary.native.tsx',
  'src/navigation/shells/AuthRouteShell.web.tsx',
  'src/navigation/shells/AuthRouteShell.native.tsx',
  'src/features/auth/authLoginPresentation.ts',
  'src/features/auth/universal/AuthLoginScreen.web.tsx',
  'src/features/auth/universal/AuthLoginScreen.native.tsx',
  'src/runtime/auth/authSessionModel.test.ts',
  'src/features/auth/authLoginPresentation.test.ts',
];
for (const file of requiredFiles) {
  assert(exists(file), `Missing Phase 1H auth/session file: ${file}`);
}

const rootLayout = read('src/app/_layout.tsx');
assert(rootLayout.includes('FitmacrosThemeProvider'), 'Root Expo layout must provide the shared fitmacros theme before auth/session UI renders.');
assert(rootLayout.includes('@/runtime/auth/AuthSessionProvider'), 'Root Expo layout must provide the shared Phase 1H auth/session model.');
assert(rootLayout.includes('<WebPlatformBootstrap />'), 'Root Expo layout must preserve the approved web/PWA bootstrap boundary.');
assert(rootLayout.indexOf('<AuthSessionProvider>') < rootLayout.indexOf('<Stack'), 'AuthSessionProvider must own the Expo route tree rather than being mounted inside a feature route.');

const authLayout = read('src/app/(auth)/_layout.tsx');
assert(authLayout.includes('AuthRouteShell'), 'Auth route group must use the platform-correct Phase 1H auth shell.');
assert(authLayout.includes('AuthRouteBoundary') && authLayout.includes('kind="auth"'), 'Auth route group must use the shared auth route gate.');
const onboardingLayout = read('src/app/(onboarding)/_layout.tsx');
assert(onboardingLayout.includes('AuthRouteBoundary') && onboardingLayout.includes('kind="onboarding"'), 'Onboarding route group must use the shared onboarding/session gate.');
const protectedLayout = read('src/app/(protected)/_layout.tsx');
assert(protectedLayout.includes('AuthRouteBoundary') && protectedLayout.includes('kind="protected"'), 'Protected route group must use the shared protected/session gate.');

const loginRoute = read('src/app/(auth)/login.tsx');
assert(loginRoute.includes('@/features/auth/universal/AuthLoginScreen'), 'Expo /login must render the universal Phase 1H auth surface.');
assert(!loginRoute.includes('RoutePlaceholder'), 'Expo /login must no longer be a routing placeholder after Phase 1H migration.');
const onboardingRoute = read('src/app/(onboarding)/onboarding.tsx');
assert(
  onboardingRoute.includes('RoutePlaceholder') || onboardingRoute.includes('AuthenticatedFeatureRouteScreen'),
  'Onboarding must remain on the approved route placeholder or Phase 1I universal feature boundary.',
);
const primaryTabRoutes = new Set(['today', 'history', 'quick-log', 'insights', 'meals']);
for (const route of ['today', 'history', 'quick-log', 'insights', 'profile', 'premium', 'notifications', 'projection-simulator', 'meals', 'admin', 'wiki', 'feedback', 'install-app']) {
  const routeFile = primaryTabRoutes.has(route)
    ? `src/app/(protected)/(tabs)/${route}.tsx`
    : `src/app/(protected)/${route}.tsx`;
  const source = read(routeFile);
  assert(
    source.includes('RoutePlaceholder') || source.includes('AuthenticatedFeatureRouteScreen'),
    `Protected feature route must remain on the approved placeholder or Phase 1I universal feature boundary: /${route}`,
  );
}

const sharedModel = read('src/runtime/auth/authSessionModel.ts');
for (const required of [
  'AUTH_LOADER_MESSAGES',
  "preparing: ''",
  "signingIn: ''",
  "preparingOnboarding: ''",
  "openingApp: ''",
  'getConfirmedOnboardingStatus',
  'getResolvedOnboardingStatus',
  'resolveAuthSessionStatus',
  'resolveAuthRouteGate',
  "bootstrapStatus === 'failed'",
  "href: '/login'",
  "href: '/onboarding'",
  "href: '/today'",
]) {
  assert(sharedModel.includes(required), `Shared auth/session model is missing required current behavior: ${required}`);
}
for (const forbidden of ['window.', 'document.', 'navigator.', 'localStorage.', 'Platform.OS', 'firebase/', '@react-native-firebase', '@capacitor/']) {
  assert(!sharedModel.includes(forbidden), `Shared auth/session model must remain provider/platform neutral (${forbidden}).`);
}

const authSessionModelSource = read('src/runtime/auth/authSessionModel.ts');
assert(authSessionModelSource.includes('AUTH_LOADER_MESSAGES'), 'Shared auth session model must own loader copy/state semantics.');
assert(authSessionModelSource.includes('getAuthLoadingMessage'), 'Shared auth session model must own loader-message resolution.');
assert(!fs.existsSync(path.join(root, 'src/legacy-app')), 'Retired src/legacy-app auth ownership must stay absent from the forward repository.');

const authStore = read('src/stores/authStore.js');
assert(authStore.includes("from '../platform/auth/authService.web'"), 'Current web auth/session orchestration must consume the Phase 1H AuthService adapter boundary.');
assert(!authStore.includes("from '../lib/firebase/auth'"), 'Auth store must not bypass the Phase 1H AuthService adapter boundary.');
assert(authStore.includes('ensureUserProfileBootstrap'), 'Web auth orchestration must preserve existing profile/bootstrap semantics.');

const webService = read('src/platform/auth/authService.web.ts');
assert(webService.includes("from '@/lib/firebase/auth'"), 'Web AuthService must preserve the current Firebase JS Auth implementation owner.');
for (const operation of [
  'sendEmailSignInLink',
  'completeEmailLinkSignIn',
  'completePendingEmailLinkSignIn',
  'signInWithGoogle',
  'signInWithFacebook',
  'resolveGoogleRedirectSignInResult',
  'observeAuthState',
  'signOutUser',
]) {
  assert(webService.includes(operation), `Web AuthService must preserve current operation: ${operation}`);
}

const webProvider = read('src/runtime/auth/AuthSessionProvider.web.tsx');
assert(webProvider.includes("from '@/platform/auth/authService.web'"), 'Web session provider must consume AuthService.web.');
assert(webProvider.includes("from '@/stores/authStore'"), 'Web session provider must bridge the existing tested web auth store rather than replacing its behavior.');
assert(webProvider.includes('useAuthBootstrapProfile') && webProvider.includes('useAuthBootstrapWasCreated'), 'Web session provider must preserve onboarding/bootstrap resolution from current auth state.');
assert(webProvider.includes('useClearAuthLoginHandoffAction') && webProvider.includes('clearAuthLoginHandoff();'), 'Web session provider must clear the completed popup handoff after auth/profile bootstrap so /login cannot remain stuck behind the startup loader.');
for (const forbidden of ["from '@/lib/firebase/", 'firebase/', '@react-native-firebase', '@capacitor/']) {
  assert(!webProvider.includes(forbidden), `Web session provider must not bypass the auth adapter/store boundary (${forbidden}).`);
}

const nativeService = read('src/platform/auth/authService.native.ts');
assert(nativeService.includes("provider: 'react-native-firebase-auth'"), 'Native AuthService must preserve React Native Firebase as the native provider contract.');
assert(nativeService.includes("mode: 'active'"), 'Phase 2B must activate the native AuthService behind the existing Phase 1H service seam.');
assert(nativeService.includes("from '@react-native-firebase/auth'"), 'Phase 2B native AuthService must own RNFirebase Auth provider mechanics.');
assert(nativeService.includes("from '@react-native-google-signin/google-signin'"), 'Phase 2B native AuthService must own native Google provider mechanics.');
assert(nativeService.includes('GoogleAuthProvider.credential'), 'Phase 2B native Google sign-in must exchange the Google ID token for a Firebase credential.');
assert(nativeService.includes('AppleAuthProvider.credential'), 'Phase 2B native Sign in with Apple must exchange the Apple identity token for a Firebase credential.');
assert(nativeService.includes('getProviderAvailability'), 'Native AuthService must expose provider-specific capabilities rather than a single global availability bit.');

const nativeProvider = read('src/runtime/auth/AuthSessionProvider.native.tsx');
assert(nativeProvider.includes("from '@/platform/auth/authService.native'"), 'Native session provider must consume AuthService.native.');
assert(nativeProvider.includes('observeAuthState'), 'Native session provider must expose the same app-level auth-state contract.');
for (const forbidden of ['window.', 'document.', 'navigator.', 'localStorage.', "from 'firebase/", 'from "firebase/', '@react-native-firebase', '@capacitor/']) {
  assert(!nativeProvider.includes(forbidden), `Native session provider must remain browser/provider-SDK free behind the AuthService/data seams (${forbidden}).`);
}

const webLogin = read('src/features/auth/universal/AuthLoginScreen.web.tsx');
assert(webLogin.includes("from '@/features/auth/LoginScreen'"), 'Web /login must reuse the current verified login UI/behavior owner.');
assert(webLogin.includes('loginWithGoogle') && webLogin.includes('loginWithFacebook') && webLogin.includes('loginWithEmailLink'), 'Web /login must preserve Google, Facebook, and email-link actions.');
assert(authLayout.includes('<RouteSeo path="/login" />'), 'Web /login route layout must preserve route-scoped noindex/metadata behavior outside the auth gate.');
assert(authLayout.indexOf('<RouteSeo path="/login" />') < authLayout.indexOf('<AuthRouteBoundary kind="auth">'), 'Web /login SEO must render before auth restoration can return the loading boundary.');
assert(!webLogin.includes('RouteSeo'), 'Web login feature UI must not own route metadata behind AuthRouteBoundary.');
for (const forbidden of ['firebase/', '@react-native-firebase', '@capacitor/']) {
  assert(!webLogin.includes(forbidden), `Universal web auth UI must not import provider SDK mechanics directly (${forbidden}).`);
}

const loginPresentation = read('src/features/auth/authLoginPresentation.ts');
const webLoginOwner = read('src/features/auth/LoginScreen.jsx');
assert(webLoginOwner.includes("from './authLoginPresentation'"), 'Web LoginScreen must share Phase 1H email-link presentation semantics.');
assert(!webLoginOwner.includes('function getEmailButtonLabel('), 'LoginScreen must not retain a duplicate email-link button-label implementation.');
assert(loginPresentation.includes('EMAIL_LINK_RESEND_COOLDOWN_SECONDS = 120'), 'Email-link resend cooldown must preserve the current 120-second behavior.');

const nativeLogin = read('src/features/auth/universal/AuthLoginScreen.native.tsx');
for (const required of ['Button', 'Card', 'Feedback', 'Input', 'Continue with Google', 'Continue with Facebook', 'Continue with email']) {
  assert(nativeLogin.includes(required) || (required === 'Continue with email' && nativeLogin.includes('getEmailButtonLabel')), `Native auth UI is missing platform-neutral presentation requirement: ${required}`);
}
for (const forbidden of ['<div', '<form', 'window.', 'document.', 'navigator.', 'firebase/', '@react-native-firebase', '@capacitor/', '@/web/']) {
  assert(!nativeLogin.includes(forbidden), `Native auth UI must remain native/provider neutral (${forbidden}).`);
}

const routeBoundary = read('src/navigation/auth/AuthRouteBoundary.tsx');
assert(routeBoundary.includes('resolveAuthRouteGate'), 'Auth route boundary must delegate decisions to the shared deterministic session model.');
assert(routeBoundary.includes('label=""') && routeBoundary.includes('accessibilityLabel="Loading fitmacros"'), 'Auth route boundary must preserve a text-free guarded-route loader with an accessibility label for protected/onboarding restoration.');
assert(!routeBoundary.includes('authLoginHandoffActive'), 'Auth route boundary must not own a provider-handoff loader exception; restoring auth-route presentation belongs to the shared deterministic session model.');
assert(authSessionModelSource.includes("return kind === 'auth'") && authSessionModelSource.includes("Object.freeze({ action: 'render' })"), 'Restoring /login must render the safe auth surface immediately instead of inserting a full-screen loader.');
const loadingIndicator = read('src/components/primitives/LoadingIndicator.tsx');
assert(loadingIndicator.includes('accessibilityLabel?: string'), 'Shared loading primitive must support non-visible accessibility copy.');
assert(loadingIndicator.includes("accessibilityLabel || label || 'Loading'"), 'Shared loading primitive must remain accessible when visible loader copy is intentionally empty.');

const publicChrome = read('src/features/public/universal/PublicSiteChrome.web.tsx');
assert(publicChrome.includes('useAuthSession'), 'Expo public chrome must consume the shared Phase 1H session context.');
assert(!publicChrome.includes('useAuthStore'), 'Expo public chrome must not bypass the shared session context.');
assert(publicChrome.includes("label: 'Open app'") && publicChrome.includes("href: '/today'"), 'Authenticated public chrome CTA must preserve Open app → /today.');
assert(publicChrome.includes("label: 'Sign In'") && publicChrome.includes("href: '/login'"), 'Guest public chrome CTA must preserve Sign In → /login.');
assert(publicChrome.includes("const showHeaderCta = isAuthenticated || currentPath !== '/login'"), 'Public chrome must hide the guest CTA on /login exactly as the current implementation does.');
assert(publicChrome.includes("const showFooter = currentPath !== '/login'"), 'Public chrome must hide the footer on /login exactly as the current implementation does.');

const authShellWeb = read('src/navigation/shells/AuthRouteShell.web.tsx');
assert(authShellWeb.includes('PublicSiteChrome.web'), 'Web auth routes must retain the current public-auth chrome behavior.');
const authShellNative = read('src/navigation/shells/AuthRouteShell.native.tsx');
assert(authShellNative.includes('RouteGroupShell') && authShellNative.includes('kind="auth"'), 'Native auth routes must use the universal native route shell rather than DOM chrome.');

const packageJson = JSON.parse(read('package.json'));
for (const dependency of ['@react-native-firebase/app', '@react-native-firebase/auth', '@react-native-firebase/firestore']) {
  assert(packageJson.dependencies?.[dependency] === '26.4.0', `Phase 2B must pin ${dependency} at 26.4.0 while preserving the Phase 1H service/session architecture.`);
}

const previewVercel = JSON.parse(read('vercel.expo-preview.json'));
assert(previewVercel.rewrites?.some((rewrite) => rewrite.source === '/__/auth/(.*)' && rewrite.destination.includes('firebaseapp.com/__/auth/$1')), 'Expo web preview must preserve the Firebase Auth helper rewrite.');
assert(!exists('ios') && !exists('android'), 'CNG-owned ios/android roots must remain uncommitted after Phase 2B provider activation.');

if (failures.length) {
  console.error(`Phase 1H authentication/session source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 1H authentication/session source validation passed.');
console.log('Verified: Phase 1H web/session behavior remains preserved while Phase 2B activates native RNFirebase providers behind the existing AuthService/data seams; shared routing, loader behavior, SDK isolation, and CNG ownership remain intact.');
