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
  'src/data/contracts/firebaseDataService.ts',
  'src/data/contracts/firebaseSchema.ts',
  'src/data/contracts/functionsContract.ts',
  'src/data/firebase/firebaseDataService.web.ts',
  'src/data/firebase/firebaseDataService.native.ts',
  'src/data/firebase/nativeFirebasePlan.ts',
  'src/data/firebase/nativeFirebasePending.ts',
  'src/platform/auth/authService.contract.ts',
  'src/platform/auth/authService.web.ts',
  'src/platform/auth/authService.native.ts',
  'src/runtime/config/clientEnvironment.ts',
  'src/runtime/config/clientEnvironment.test.js',
  'src/data/firebase/firebaseDataService.web.test.js',
  'src/data/firebase/firebaseDataService.native.test.js',
  'src/platform/auth/authService.native.test.js',
  'functions/index.js',
  'functions/.env',
  '.env',
  '.env.development',
];

for (const file of requiredFiles) {
  assert(exists(file), `Missing Phase 1D owner/evidence file: ${file}`);
}

const dataContract = read('src/data/contracts/firebaseDataService.ts');
for (const token of [
  '@/lib/firebase/',
  "from 'firebase/",
  'react-native-firebase',
  '@capacitor/',
  'window.',
  'document.',
  'localStorage.',
  'Platform.OS',
]) {
  assert(!dataContract.includes(token), `Firebase data contract must remain provider-neutral (${token}).`);
}
for (const repository of [
  'profile',
  'onboarding',
  'dailyLogs',
  'history',
  'targets',
  'templates',
  'billingEntitlements',
  'brainMemory',
  'weightLogs',
  'profileImages',
  'foodImages',
  'programPhase',
  'sessionWarmup',
  'usageQuota',
  'autoLog',
  'adminClaims',
  'welcomeEmail',
  'publicSubmissions',
  'scanner',
  'accountLifecycle',
  'adminApi',
]) {
  assert(dataContract.includes(`${repository}:`), `Missing platform-neutral data contract group: ${repository}`);
}

const schemaContract = read('src/data/contracts/firebaseSchema.ts');
for (const pathTemplate of [
  'users/{uid}',
  'users/{uid}/private/{documentId}',
  'users/{uid}/brain_memory/{memoryId}',
  'users/{uid}/onboarding_records/{recordId}',
  'users/{uid}/targets/{targetId}',
  'users/{uid}/program_phases/{phaseId}',
  'users/{uid}/weight_logs/{dayId}',
  'users/{uid}/templates/{templateId}',
  'users/{uid}/daily_logs/{dayId}',
  'users/{uid}/daily_logs/{dayId}/entries/{entryId}',
  'users/{uid}/auto_log_slots/{slotKey}',
  'users/{uid}/entitlements/premium',
]) {
  assert(schemaContract.includes(pathTemplate), `Missing shared Firestore path contract: ${pathTemplate}`);
}

const webData = read('src/data/firebase/firebaseDataService.web.ts');
for (const owner of [
  '@/lib/firebase/profileRepo',
  '@/lib/firebase/onboardingRepo',
  '@/lib/firebase/dailyLogRepo',
  '@/lib/firebase/targetRepo',
  '@/lib/firebase/templateRepo',
  '@/lib/firebase/billingRepo',
  '@/lib/firebase/brainMemoryRepo',
  '@/lib/firebase/weightLogRepo',
  '@/lib/firebase/profilePhotoRepo',
  '@/lib/firebase/foodImageRepo',
  '@/lib/firebase/programPhaseRepo',
  '@/lib/firebase/sessionWarmupRepo',
  '@/lib/firebase/usageQuotaApi',
  '@/lib/firebase/autoLogServerSync',
  '@/features/public/lib/publicSubmissionApi',
  '@/features/assisted-entry/scannerApi',
  '@/features/account/lib/accountDeletionApi',
  '@/features/admin/adminApi',
]) {
  assert(webData.includes(owner), `Web data adapter must delegate to current/reference owner ${owner}.`);
}
for (const forbidden of ['@react-native-firebase/', 'react-native-firebase', 'Platform.OS']) {
  assert(!webData.includes(forbidden), `Web data adapter must not initialize native provider token: ${forbidden}`);
}

const nativeData = read('src/data/firebase/firebaseDataService.native.ts');
assert(nativeData.includes('createPendingNativeFirebaseRepositories()'), 'Native data adapter must keep explicit pending fallbacks for secondary capabilities that are not yet native-activated.');
assert(nativeData.includes("mode: 'active'"), 'Native data adapter must report the current active RNFirebase/server-contract provider state.');
assert(nativeData.includes('available: true'), 'Native data adapter must report current provider availability.');
for (const activeOwner of [
  '@/lib/firebase/profileRepo.native',
  '@/lib/firebase/onboardingRepo.native',
  '@/lib/firebase/dailyLogRepo.native',
  '@/lib/firebase/targetRepo.native',
  '@/lib/firebase/templateRepo.native',
  '@/lib/firebase/billingRepo.native',
]) {
  assert(nativeData.includes(activeOwner), `Native data adapter must preserve current active repository owner ${activeOwner}.`);
}
for (const forbidden of ["from 'firebase/", 'window.', 'document.', 'navigator.', 'localStorage.', '@capacitor/']) {
  assert(!nativeData.includes(forbidden), `Native data adapter must remain browser/Capacitor-free (${forbidden}).`);
}

const nativePlan = read('src/data/firebase/nativeFirebasePlan.ts');
for (const moduleName of [
  '@react-native-firebase/app',
  '@react-native-firebase/auth',
  '@react-native-firebase/firestore',
  '@react-native-firebase/functions',
  '@react-native-firebase/storage',
]) {
  assert(nativePlan.includes(moduleName), `Native Firebase plan must name provider module ${moduleName}.`);
}
assert(nativePlan.includes('liveProviderInstalled: true'), 'Native Firebase plan must describe the current installed RNFirebase runtime rather than the historical Phase 1 compile shell.');
assert(nativePlan.includes('phase2ProviderFlowsActive: true'), 'Native Firebase plan must record that Phase 2 provider flows are active.');
assert(nativePlan.includes('functionsTransportRequiresNetwork: true'), 'Native Firebase plan must explicitly classify server-owned Function transport as network-required.');
assert(nativePlan.includes('functionsDurableOfflineQueueEnabled: false'), 'Native Firebase plan must not claim an invented durable Function queue.');
assert(nativePlan.includes('compileContractAvailable: true'), 'Native Firebase compile contract must remain explicit.');

const authContract = read('src/platform/auth/authService.contract.ts');
assert(!authContract.includes("typeof import('@/lib/firebase/auth')"), 'Auth contract must not derive its public shape from the web Firebase implementation.');
assert(!authContract.includes('firebase/'), 'Auth contract must remain provider-neutral.');
const authWeb = read('src/platform/auth/authService.web.ts');
assert(authWeb.includes("from '@/lib/firebase/auth'"), 'Web auth adapter must preserve current Firebase JS Auth behavior.');
const authNative = read('src/platform/auth/authService.native.ts');
assert(authNative.includes("provider: 'react-native-firebase-auth'"), 'Native auth target provider must remain React Native Firebase Auth.');
assert(authNative.includes('implementation,'), 'Native auth adapter must provide a compile-safe implementation shell.');
for (const forbidden of ["from 'firebase/", 'window.', 'document.', 'localStorage.', '@capacitor/']) {
  assert(!authNative.includes(forbidden), `Native auth adapter must remain browser/Capacitor-free (${forbidden}).`);
}

const firebaseClient = read('src/lib/firebase/client.js');
for (const emulatorCall of ['connectAuthEmulator', 'connectFirestoreEmulator', 'connectFunctionsEmulator']) {
  assert(firebaseClient.includes(emulatorCall), `Web Firebase client must preserve emulator behavior: ${emulatorCall}`);
}
assert(firebaseClient.includes("from 'firebase/firestore/lite'"), 'Web Firebase client must preserve current Firebase JS SDK ownership.');

const environmentSource = read('src/runtime/config/clientEnvironment.ts');
assert(environmentSource.includes('export function readClientEnvironment()'), 'Client environment boundary must expose the runtime reader used by Vite and Expo consumers.');
assert(environmentSource.includes('import.meta as ImportMeta'), 'Vite import.meta access must remain isolated to the shared client environment boundary.');
assert(environmentSource.includes('process.env.EXPO_PUBLIC_APP_ENV'), 'Expo public environment reads must use statically analyzable process.env.EXPO_PUBLIC_* access.');
const requiredLegacyClientKeys = [
  'VITE_APP_ENV',
  'VITE_APP_VERSION',
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
  'VITE_FIREBASE_USE_EMULATORS',
  'VITE_FIREBASE_EMULATOR_HOST',
  'VITE_FIREBASE_AUTH_EMULATOR_PORT',
  'VITE_FIRESTORE_EMULATOR_PORT',
  'VITE_FIREBASE_FUNCTIONS_REGION',
  'VITE_FIREBASE_FUNCTIONS_EMULATOR_PORT',
  'VITE_FIREBASE_LOG_LEVEL',
  'VITE_FIREBASE_EMAIL_LINK_DOMAIN',
  'VITE_ENABLE_CLIENT_PREVIEW_BILLING',
  'VITE_ANALYTICS_DEBUG',
  'VITE_SENTRY_DSN',
  'VITE_OBSERVABILITY_INGEST_URL',
  'VITE_PADDLE_ENV',
  'VITE_PADDLE_CLIENT_TOKEN',
  'VITE_PADDLE_PREMIUM_MONTHLY_PRICE_ID',
  'VITE_PADDLE_PREMIUM_ANNUAL_PRICE_ID',
  'VITE_REVENUECAT_TEST_STORE_API_KEY',
  'VITE_REVENUECAT_IOS_PUBLIC_API_KEY',
  'VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY',
  'VITE_REVENUECAT_OFFERING_ID',
  'VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID',
  'VITE_REVENUECAT_MONTHLY_PACKAGE_ID',
  'VITE_REVENUECAT_ANNUAL_PACKAGE_ID',
  'VITE_TURNSTILE_SITE_KEY',
  'VITE_ADSENSE_LIVE_ENABLED',
  'VITE_ADSENSE_PUBLISHER_ID',
  'VITE_ADSENSE_SLOT_DASHBOARD_MAIN',
  'VITE_ADSENSE_SLOT_HISTORY_MAIN',
  'VITE_ADSENSE_SLOT_INSIGHTS_MAIN',
  'VITE_ADSENSE_SLOT_QUICK_LOG_AFTER_STICKY',
  'VITE_ADSENSE_SLOT_TEMPLATES_MAIN',
];
for (const key of requiredLegacyClientKeys) {
  assert(environmentSource.includes(`${key}: 'EXPO_PUBLIC_`), `Missing safe VITE → EXPO_PUBLIC mapping for ${key}.`);
}
for (const serverKey of [
  'RESEND_FROM_EMAIL',
  'RESEND_TO_EMAIL',
  'PADDLE_PREMIUM_MONTHLY_TRIAL_PRICE_ID',
  'PADDLE_PREMIUM_MONTHLY_NO_TRIAL_PRICE_ID',
  'PUBLIC_SUBMISSION_ALLOWED_ORIGINS',
  'OBSERVABILITY_ALLOWED_ORIGINS',
]) {
  const mappingPattern = `${serverKey}: 'EXPO_PUBLIC_`;
  assert(!environmentSource.includes(mappingPattern), `Server-only environment key must not be promoted to EXPO_PUBLIC: ${serverKey}`);
}

function parseEnvironmentFile(relativePath) {
  const values = new Map();
  for (const rawLine of read(relativePath).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || !line.includes('=')) continue;
    const separatorIndex = rawLine.indexOf('=');
    const key = rawLine.slice(0, separatorIndex).trim();
    const value = rawLine.slice(separatorIndex + 1);
    values.set(key, value);
  }
  return values;
}

const environmentMapMatches = [...environmentSource.matchAll(/\s+(VITE_[A-Z0-9_]+): '(EXPO_PUBLIC_[A-Z0-9_]+)'/g)];
const clientEnvironmentMap = new Map(environmentMapMatches.map((match) => [match[1], match[2]]));
for (const envFile of ['.env', '.env.development']) {
  const envValues = parseEnvironmentFile(envFile);
  for (const [legacyKey, expoKey] of clientEnvironmentMap) {
    if (!envValues.has(legacyKey)) continue;
    assert(envValues.has(expoKey), `${envFile} must define ${expoKey} alongside client-safe ${legacyKey} for Expo.`);
    if (envValues.has(expoKey)) {
      assert(envValues.get(expoKey) === envValues.get(legacyKey), `${envFile} must keep ${expoKey} synchronized with ${legacyKey}.`);
    }
  }
}

const directImportMetaEnvViolations = [];
function collectSourceFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolutePath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(absolutePath);
      continue;
    }
    if (!/\.(?:js|jsx|ts|tsx)$/.test(entry.name)) continue;
    if (/\.(?:test|spec)\.(?:js|jsx|ts|tsx)$/.test(entry.name)) continue;
    const relativePath = path.relative(root, absolutePath).split(path.sep).join('/');
    if (relativePath === 'src/runtime/config/clientEnvironment.ts') continue;
    const source = fs.readFileSync(absolutePath, 'utf8');
    if (source.includes('import.meta')) directImportMetaEnvViolations.push(relativePath);
  }
}
collectSourceFiles(path.join(root, 'src'));
assert(
  directImportMetaEnvViolations.length === 0,
  `Direct legacy import.meta access must stay behind src/runtime/config/clientEnvironment.ts: ${directImportMetaEnvViolations.join(', ')}`
);

for (const clientEnvironmentConsumer of [
  'src/lib/config/runtimeConfig.js',
  'src/lib/firebase/client.js',
  'src/lib/firebase/paddleBilling.js',
  'src/features/public/lib/publicBotProtection.js',
  'src/lib/config/adsConfig.js',
  'src/lib/ads/adsQaRuntime.js',
  'src/lib/network/resilientReads.js',
  'src/lib/pwa/registerServiceWorker.js',
  'src/lib/billing/revenueCatConfig.js',
  'src/features/admin/AdminScreen.jsx',
]) {
  assert(read(clientEnvironmentConsumer).includes('readClientEnvironment'), `${clientEnvironmentConsumer} must consume the shared Expo client environment boundary.`);
}

const functionsEnv = read('functions/.env');
assert(!functionsEnv.includes('EXPO_PUBLIC_'), 'Functions environment must remain server-owned and contain no EXPO_PUBLIC keys.');

const functionsContract = read('src/data/contracts/functionsContract.ts');
const functionsIndex = read('functions/index.js');
const endpointMatches = [...functionsContract.matchAll(/'([A-Za-z][A-Za-z0-9]+)'/g)].map((match) => match[1]);
const endpointSet = new Set(endpointMatches.filter((name) => !['observability', 'paddle', 'mealImagesAndScanner', 'dailyLogs', 'templates', 'quotas', 'autoLog', 'accountLifecycle', 'admin', 'authAndSubmissions'].includes(name)));
for (const endpoint of endpointSet) {
  assert(functionsIndex.includes(`exports.${endpoint}`), `Functions/server contract endpoint is no longer exported: ${endpoint}`);
}

for (const dataFile of [
  'src/data/contracts/firebaseDataService.ts',
  'src/data/contracts/firebaseSchema.ts',
  'src/data/contracts/functionsContract.ts',
  'src/data/firebase/firebaseDataService.web.ts',
  'src/data/firebase/firebaseDataService.native.ts',
  'src/data/firebase/nativeFirebasePending.ts',
  'src/runtime/config/clientEnvironment.ts',
]) {
  if (!exists(dataFile)) continue;
  const source = read(dataFile);
  for (const forbidden of ['firebase-admin', 'onRequest(', 'onCall(', 'paddleWebhook', 'revenueCatWebhook']) {
    if (dataFile.endsWith('functionsContract.ts')) continue;
    assert(!source.includes(forbidden), `${dataFile} must not take ownership of server-only implementation token ${forbidden}.`);
  }
}

const packageJson = JSON.parse(read('package.json'));
for (const moduleName of [
  '@react-native-firebase/app',
  '@react-native-firebase/auth',
  '@react-native-firebase/firestore',
]) {
  assert(Boolean(packageJson.dependencies?.[moduleName]), `Current native runtime must declare active provider dependency ${moduleName}.`);
}
for (const deferredModule of [
  '@react-native-firebase/functions',
  '@react-native-firebase/storage',
]) {
  assert(!packageJson.dependencies?.[deferredModule], `Do not install unused native Firebase module ${deferredModule} until a verified native consumer requires it.`);
}

if (failures.length) {
  console.error(`Phase 1D data/Firebase/environment validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 1D data/Firebase/environment source validation passed against the current Phase 2 runtime.');
console.log('Verified: provider-neutral contracts, Firebase JS web ownership, active RNFirebase native ownership, explicit secondary pending seams, stable server-owned Function contracts, Expo client env bridging, and server env separation.');
