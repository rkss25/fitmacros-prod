#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const assert = (condition, message) => { if (!condition) failures.push(message); };

const requiredFiles = [
  'config/firebase/development/GoogleService-Info.plist',
  'config/firebase/development/google-services.json',
  'src/platform/auth/authService.native.ts',
  'src/data/firebase/nativeProfileBootstrap.ts',
  'src/runtime/auth/AuthSessionProvider.native.tsx',
  'src/features/auth/universal/AuthLoginScreen.native.tsx',
  'src/platform/links/linksService.native.ts',
  'src/navigation/routes/deepLinkIntent.ts',
  'functions/magicLinkEmailHelpers.js',
  'functions/magicLinkEmailHelpers.test.js',
  'scripts/generate-native-link-associations.mjs',
];
requiredFiles.forEach((file) => assert(exists(file), `Missing Phase 2B source file: ${file}`));

const packageJson = JSON.parse(read('package.json'));
const expectedDeps = {
  '@react-native-async-storage/async-storage': '2.2.0',
  '@react-native-firebase/app': '26.4.0',
  '@react-native-firebase/auth': '26.4.0',
  '@react-native-firebase/firestore': '26.4.0',
  '@react-native-google-signin/google-signin': '16.1.5',
  'expo-apple-authentication': '~57.0.1',
  'expo-build-properties': '~57.0.17',
  'expo-crypto': '~57.0.2',
};
for (const [dependency, version] of Object.entries(expectedDeps)) {
  assert(packageJson.dependencies?.[dependency] === version, `Phase 2B dependency mismatch: ${dependency} must be ${version}.`);
}
assert(packageJson.scripts?.['migration:phase2b:validate'], 'Missing migration:phase2b:validate script.');
assert(packageJson.scripts?.['native:links:generate'], 'Missing native:links:generate script.');

const appConfig = read('app.config.ts');
for (const required of [
  "development: {\n    name: 'fitmacros dev'",
  "applicationId: 'app.fitmacros.app.dev'",
  "applicationId: 'app.fitmacros.app.preview'",
  "applicationId: 'app.fitmacros.app'",
  "development: {\n    ios: './config/firebase/development/GoogleService-Info.plist'",
  "['@react-native-firebase/app', { ios: { disableSPM: true } }]",
  "'@react-native-firebase/auth'",
  "'@react-native-google-signin/google-signin'",
  "'expo-apple-authentication'",
  "'expo-build-properties'",
  "useFrameworks: 'static'",
  'associatedDomains:',
  'intentFilters: [appLinkIntentFilter]',
  'usesAppleSignIn: Boolean(nativeFirebaseConfig)',
  'androidGoogleOAuthReady',
]) assert(appConfig.includes(required), `app.config.ts is missing Phase 2B native auth/link config: ${required}`);
assert(!appConfig.includes("preview: {\n    ios: './config/firebase/development"), 'Preview must not borrow development Firebase native config.');
assert(!appConfig.includes("production: {\n    ios: './config/firebase/development"), 'Production must not borrow development Firebase native config.');

const nativeAuth = read('src/platform/auth/authService.native.ts');
for (const required of [
  "from '@react-native-firebase/auth'",
  "from '@react-native-google-signin/google-signin'",
  "from '@react-native-async-storage/async-storage'",
  'GoogleAuthProvider.credential',
  'AppleAuthProvider.credential',
  'signInWithCredential',
  'isSignInWithEmailLink',
  'signInWithEmailLink',
  'onAuthStateChanged',
  'getProviderAvailability',
  "mode: 'active'",
]) assert(nativeAuth.includes(required), `Native AuthService is missing Phase 2B behavior: ${required}`);
for (const forbidden of ['window.', 'document.', 'localStorage.', '@capacitor/']) {
  assert(!nativeAuth.includes(forbidden), `Native AuthService contains retired/browser runtime coupling: ${forbidden}`);
}

const nativeProvider = read('src/runtime/auth/AuthSessionProvider.native.tsx');
assert(nativeProvider.includes("from '@/platform/auth/authService.native'"), 'Native session provider must consume AuthService.native.');
assert(nativeProvider.includes("from '@/platform/links/linksService.native'"), 'Native session provider must consume LinksService.native.');
assert(nativeProvider.includes('ensureNativeUserProfileBootstrap'), 'Native session provider must bootstrap profile through the narrow data seam.');
for (const forbidden of ['@react-native-firebase', '@react-native-google-signin', 'expo-apple-authentication']) {
  assert(!nativeProvider.includes(forbidden), `Native session provider must not import provider SDK mechanics directly: ${forbidden}`);
}

const profileBootstrap = read('src/data/firebase/nativeProfileBootstrap.ts');
assert(profileBootstrap.includes("from '@react-native-firebase/firestore'"), 'Native profile bootstrap must use RNFirebase Firestore.');
assert(profileBootstrap.includes('buildUserBootstrapDocument'), 'Native profile bootstrap must reuse the existing shared bootstrap document contract.');
assert(profileBootstrap.includes('normalizeUserDocumentForRead'), 'Native profile bootstrap must preserve schema compatibility normalization.');

const nativeLogin = read('src/features/auth/universal/AuthLoginScreen.native.tsx');
assert(nativeLogin.includes('AppleAuthentication.AppleAuthenticationButton'), 'Native iOS login must expose the official Sign in with Apple button when available.');
assert(nativeLogin.includes('session.loginWithGoogle'), 'Native login must delegate Google sign-in to the provider-neutral session boundary.');
assert(nativeLogin.includes('session.loginWithEmailLink'), 'Native login must delegate email-link flow to the session boundary.');
assert(!nativeLogin.includes('@react-native-firebase'), 'Native login UI must not import RNFirebase directly.');

const deepLinks = read('src/navigation/routes/deepLinkIntent.ts');
assert(deepLinks.includes('resolveRouteIntentFromUrl'), 'Canonical universal/app-link URL intent resolver is missing.');
assert(deepLinks.includes("'fitmacros:'") && deepLinks.includes("'fitmacros-dev:'") && deepLinks.includes("'fitmacros-preview:'"), 'Approved app schemes must map into the existing route contract.');

const magicLink = read('functions/magicLinkEmailHelpers.js');
assert(magicLink.includes('NATIVE_APP_IDENTITIES'), 'Magic-link Function helper must understand native app identities.');
assert(magicLink.includes('settings.iOS') && magicLink.includes('settings.android'), 'Magic-link action settings must carry native return-app metadata.');
const functionsIndex = read('functions/index.js');
assert(functionsIndex.includes("allowMissingOrigin: ['ios', 'android'].includes"), 'Native magic-link requests must explicitly allow the absence of a browser Origin while preserving endpoint guards.');
assert(functionsIndex.includes('platform: validated.value.platform') && functionsIndex.includes('appVariant: validated.value.appVariant'), 'Magic-link Function must pass validated platform/variant into Firebase action settings.');

const associationGenerator = read('scripts/generate-native-link-associations.mjs');
for (const required of ['FITMACROS_APPLE_TEAM_ID', 'SHA256_CERT_FINGERPRINTS', 'apple-app-site-association', 'assetlinks.json']) {
  assert(associationGenerator.includes(required), `Association generator is missing required signing-derived input/output: ${required}`);
}
assert(associationGenerator.includes('placeholders are intentionally rejected'), 'Association generation must reject placeholder signing identities.');

for (const incidentFile of [
  'src/features/public/articles/articleRegistry.js',
  'src/features/public/components/PublicBotProtection.module.css',
  'src/navigation/auth/AuthRouteBoundary.tsx',
]) assert(exists(incidentFile), `Baseline file from prior StackBlitz incident is missing: ${incidentFile}`);
assert(!exists('src/legacy-app'), 'Retired src/legacy-app must remain absent.');
assert(!exists('ios') && !exists('android'), 'CNG-generated ios/android roots must not be committed.');
for (const retired of ['vite.config.js', 'vite.config.ts', 'capacitor.config.json', 'capacitor.config.ts']) {
  assert(!exists(retired), `Retired forward runtime file must remain absent: ${retired}`);
}

if (failures.length) {
  console.error(`Phase 2B native auth/link source validation failed (${failures.length}):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

const devAndroid = JSON.parse(read('config/firebase/development/google-services.json'));
const devClient = (devAndroid.client || []).find((client) => client.client_info?.android_client_info?.package_name === 'app.fitmacros.app.dev');
const androidGoogleReady = Boolean(devClient?.oauth_client?.some((client) => client.client_type === 1 && client.android_info?.certificate_hash));
console.log('Phase 2B native auth/link source validation passed.');
console.log(`Development Android native Google OAuth fingerprint registration: ${androidGoogleReady ? 'present' : 'pending external signing SHA-1 registration (correctly fail-closed)'}.`);
