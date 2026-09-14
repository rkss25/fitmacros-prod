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

const requiredFiles = [
  'src/data/firebase/nativeFirebasePlan.ts',
  'src/data/firebase/firebaseDataService.native.ts',
  'src/data/firebase/nativeFirebasePending.ts',
  'src/lib/firebase/nativeHttp.native.ts',
  'src/platform/consent/consentService.native.ts',
  'src/lib/hooks/useConsentPreferences.native.ts',
];
for (const file of requiredFiles) {
  assert(exists(file), `Missing Phase 2L source owner: ${file}`);
}

const packageJson = JSON.parse(read('package.json'));
for (const activeNativeFirebaseDependency of [
  '@react-native-firebase/app',
  '@react-native-firebase/auth',
  '@react-native-firebase/firestore',
]) {
  assert(Boolean(packageJson.dependencies?.[activeNativeFirebaseDependency]), `Phase 2L native data path must keep ${activeNativeFirebaseDependency} installed.`);
}

const speculativeDependencies = [
  'expo-background-fetch',
  'expo-background-task',
  'expo-task-manager',
  'react-native-background-fetch',
  '@kingstinct/react-native-healthkit',
  'react-native-health',
  'react-native-health-connect',
  'react-native-android-health-connect',
  'react-native-healthkit',
  'react-native-live-activities',
  'react-native-watch-connectivity',
  'react-native-widget-extension',
];
for (const dependency of speculativeDependencies) {
  assert(!packageJson.dependencies?.[dependency] && !packageJson.devDependencies?.[dependency], `Phase 2L must not introduce speculative background/health/watch dependency ${dependency}.`);
}

const nativePlan = read('src/data/firebase/nativeFirebasePlan.ts');
for (const token of [
  'liveProviderInstalled: true',
  "firestoreOfflinePersistenceOwner: 'native-firestore-sdk'",
  'functionsTransportRequiresNetwork: true',
  'functionsDurableOfflineQueueEnabled: false',
]) {
  assert(nativePlan.includes(token), `Native Firebase runtime plan must document current Phase 2L policy: ${token}`);
}

const nativeData = read('src/data/firebase/firebaseDataService.native.ts');
assert(nativeData.includes("mode: 'active'"), 'Native Firebase data service must remain active for implemented RNFirebase/server-backed repositories.');
assert(nativeData.includes('createPendingNativeFirebaseRepositories()'), 'Secondary native repository gaps must remain explicit rather than silently falling through to web owners.');

const pendingSource = read('src/data/firebase/nativeFirebasePending.ts');
for (const pendingCapability of [
  'brainMemory:',
  'sessionWarmup:',
  'adminClaims:',
  'adminApi:',
]) {
  assert(pendingSource.includes(pendingCapability), `Consumer-audited secondary capability must remain explicitly pending until a verified native consumer requires it: ${pendingCapability}`);
}
for (const activatedCapability of ['profileImages:', 'usageQuota:', 'accountLifecycle:']) {
  assert(!pendingSource.includes(activatedCapability), `Verified first-release native parity capability must no longer use the pending repository seam: ${activatedCapability}`);
}

const nativeHttp = read('src/lib/firebase/nativeHttp.native.ts');
for (const token of [
  'NATIVE_FUNCTION_NETWORK_POLICY',
  'requiresNetwork: true',
  'durableOfflineQueueEnabled: false',
  "offlineErrorCode: 'native_function_network_required'",
  'An internet connection is required to complete this action.',
]) {
  assert(nativeHttp.includes(token), `Native authenticated Function transport must classify network-loss behavior explicitly: ${token}`);
}
assert(!nativeHttp.includes('AsyncStorage'), 'Server-owned native Function mutations must not invent a local durable mutation queue in Phase 2L.');

const consentService = read('src/platform/consent/consentService.native.ts');
assert(consentService.includes("provider: 'shared-consent-runtime-native-persistence'"), 'Native consent service must reflect the active Phase 2J consent runtime.');
assert(consentService.includes("mode: 'active'"), 'Native consent service must not remain stale/pending.');
assert(!consentService.includes('storageService'), 'Native consent service must not duplicate AsyncStorage/Firestore persistence ownership.');
const consentHook = read('src/lib/hooks/useConsentPreferences.native.ts');
for (const token of ['storageService', 'saveUserPreferences', 'CONSENT_STORAGE_KEY']) {
  assert(consentHook.includes(token), `Native consent persistence must stay owned by the existing Phase 2J hook (${token}).`);
}

const nativeRuntimeFiles = [];
function walk(directory) {
  if (!fs.existsSync(directory)) return;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      walk(absolute);
      continue;
    }
    if (/\.(native|ios|android)\.(?:js|jsx|ts|tsx)$/.test(entry.name)) nativeRuntimeFiles.push(absolute);
  }
}
walk(path.join(root, 'src'));

for (const absolute of nativeRuntimeFiles) {
  const relative = path.relative(root, absolute).replaceAll(path.sep, '/');
  const source = fs.readFileSync(absolute, 'utf8');
  for (const token of ['navigator.serviceWorker', 'registerServiceWorker', 'caches.open(', 'CacheStorage']) {
    assert(!source.includes(token), `${relative} must not import PWA service-worker/cache semantics into native offline behavior (${token}).`);
  }
}

if (failures.length) {
  console.error(`Phase 2L offline/background/future-integration source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 2L source validation passed.');
console.log(`Verified ${nativeRuntimeFiles.length} native platform files: RNFirebase owns native data/offline behavior, server-owned Function mutations fail explicitly when network is unavailable, native consent uses the existing Phase 2J runtime/persistence owners, and no speculative background/health/watch dependency is present.`);
console.log('Runtime network-loss/recovery behavior remains DEFERRED - Workflow 2.');
