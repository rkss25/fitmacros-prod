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

const adapterPairs = [
  ['auth', 'src/platform/auth/authService'],
  ['billing', 'src/platform/billing/billingService'],
  ['analytics', 'src/platform/analytics/analyticsService'],
  ['ads', 'src/platform/ads/adsService'],
  ['camera', 'src/platform/camera/cameraService'],
  ['consent', 'src/platform/consent/consentService'],
  ['haptics', 'src/platform/haptics/hapticsService'],
  ['notifications', 'src/platform/notifications/notificationsService'],
  ['storage', 'src/platform/storage/storageService'],
  ['links', 'src/platform/links/linksService'],
  ['bot-protection', 'src/platform/bot-protection/botProtectionService'],
  ['observability', 'src/platform/observability/observabilityService'],
  ['firebase-data', 'src/data/firebase/firebaseDataService'],
];

for (const [service, base] of adapterPairs) {
  const webFile = `${base}.web.ts`;
  const nativeFile = `${base}.native.ts`;
  assert(exists(webFile), `Missing ${service} web adapter: ${webFile}`);
  assert(exists(nativeFile), `Missing ${service} native adapter: ${nativeFile}`);
}

for (const contract of [
  'src/platform/serviceAdapter.ts',
  'src/platform/index.ts',
  'src/platform/auth/authService.contract.ts',
  'src/platform/billing/billingService.contract.ts',
  'src/platform/analytics/analyticsService.contract.ts',
  'src/platform/ads/adsService.contract.ts',
  'src/platform/camera/cameraService.contract.ts',
  'src/platform/consent/consentService.contract.ts',
  'src/platform/haptics/hapticsService.contract.ts',
  'src/platform/notifications/notificationsService.contract.ts',
  'src/platform/storage/storageService.contract.ts',
  'src/platform/links/linksService.contract.ts',
  'src/platform/bot-protection/botProtectionService.contract.ts',
  'src/platform/observability/observabilityService.contract.ts',
  'src/platform/observability/observabilitySink.ts',
  'src/data/contracts/firebaseDataService.ts',
]) {
  assert(exists(contract), `Missing shared service contract: ${contract}`);
}

const sharedContractFiles = [
  'src/platform/serviceAdapter.ts',
  'src/platform/index.ts',
  'src/platform/auth/authService.contract.ts',
  'src/platform/billing/billingService.contract.ts',
  'src/platform/analytics/analyticsService.contract.ts',
  'src/platform/ads/adsService.contract.ts',
  'src/platform/camera/cameraService.contract.ts',
  'src/platform/consent/consentService.contract.ts',
  'src/platform/haptics/hapticsService.contract.ts',
  'src/platform/notifications/notificationsService.contract.ts',
  'src/platform/storage/storageService.contract.ts',
  'src/platform/links/linksService.contract.ts',
  'src/platform/bot-protection/botProtectionService.contract.ts',
  'src/platform/observability/observabilityService.contract.ts',
  'src/platform/observability/observabilitySink.ts',
  'src/data/contracts/firebaseDataService.ts',
];

const forbiddenSharedRuntimeTokens = [
  "from 'firebase/",
  'from "firebase/',
  '@capacitor/',
  '@revenuecat/purchases-capacitor',
  '@zxing/browser',
  'expo-camera',
  'expo-haptics',
  'expo-notifications',
  'react-native-firebase',
  'Platform.OS',
  'window.',
  'document.',
  'navigator.',
  'localStorage.',
];

for (const file of sharedContractFiles) {
  if (!exists(file)) continue;
  const source = read(file);
  for (const token of forbiddenSharedRuntimeTokens) {
    assert(!source.includes(token), `${file} must remain platform-neutral and cannot contain runtime/provider token: ${token}`);
  }
}

const nativeFiles = adapterPairs.map(([, base]) => `${base}.native.ts`);
const forbiddenNativeTokens = [
  '@capacitor/',
  '@revenuecat/purchases-capacitor',
  '@zxing/browser',
  '@/lib/firebase/auth',
  '@/lib/firebase/paddleBilling',
  '@/lib/ads/adsense',
  '@/lib/observability/analytics',
  '@/lib/observability/sentry',
  '@/features/public/lib/publicBotProtection',
  '@/features/assisted-entry/scannerCameraAccess',
  "from 'firebase/",
  'from "firebase/',
  'window.',
  'document.',
  'navigator.',
  'localStorage.',
  'Platform.OS',
];

for (const file of nativeFiles) {
  if (!exists(file)) continue;
  const source = read(file);
  for (const token of forbiddenNativeTokens) {
    assert(!source.includes(token), `${file} must not leak the current browser/Capacitor provider into Expo native (${token}).`);
  }
}

const webFiles = adapterPairs.map(([, base]) => `${base}.web.ts`);
const forbiddenWebTokens = [
  '@capacitor/',
  '@revenuecat/purchases-capacitor',
  'react-native-firebase',
  'expo-camera',
  'expo-haptics',
  'expo-notifications',
  'Platform.OS',
];

for (const file of webFiles) {
  if (!exists(file)) continue;
  const source = read(file);
  for (const token of forbiddenWebTokens) {
    assert(!source.includes(token), `${file} must not initialize/import native-only providers in the web bundle (${token}).`);
  }
}

const authWeb = read('src/platform/auth/authService.web.ts');
assert(authWeb.includes("from '@/lib/firebase/auth'"), 'Web auth adapter must delegate to the current verified Firebase JS Auth owner.');
const authNative = read('src/platform/auth/authService.native.ts');
assert(authNative.includes("provider: 'react-native-firebase-auth'"), 'Native auth adapter must reserve React Native Firebase Auth as the target provider.');
assert(authNative.includes('implementation,'), 'Native auth adapter must expose the Phase 1D compile-safe implementation shell.');

const dataWeb = read('src/data/firebase/firebaseDataService.web.ts');
for (const owner of [
  'profileRepo',
  'onboardingRepo',
  'dailyLogRepo',
  'targetRepo',
  'templateRepo',
  'billingRepo',
  'brainMemoryRepo',
  'weightLogRepo',
  'profilePhotoRepo',
  'foodImageRepo',
]) {
  assert(dataWeb.includes(`/firebase/${owner}'`), `Web Firebase data adapter must delegate to existing owner ${owner}.`);
}
const dataNative = read('src/data/firebase/firebaseDataService.native.ts');
assert(dataNative.includes('NATIVE_FIREBASE_PROVIDER'), 'Native Firebase data boundary must reserve the Phase 1D React Native Firebase provider plan.');
assert(dataNative.includes('createPendingNativeFirebaseRepositories()'), 'Native Firebase data adapter must expose the Phase 1D compile-safe repository shell.');

const billingWeb = read('src/platform/billing/billingService.web.ts');
assert(billingWeb.includes("from '@/lib/firebase/paddleBilling'"), 'Web billing adapter must preserve Paddle ownership.');
const billingNative = read('src/platform/billing/billingService.native.ts');
assert(billingNative.includes("provider: 'revenuecat-react-native'"), 'Native billing adapter must reserve RevenueCat React Native as the target provider.');
assert(!billingNative.includes('revenueCatNativeBilling'), 'Expo native billing adapter must not reuse the current Capacitor RevenueCat implementation.');

const adsWeb = read('src/platform/ads/adsService.web.ts');
assert(adsWeb.includes("from '@/lib/ads/adsense'"), 'Web ads adapter must preserve AdSense ownership.');
const adsNative = read('src/platform/ads/adsService.native.ts');
assert(adsNative.includes("provider: 'admob'"), 'Native ads adapter must reserve AdMob as the future provider.');

const botProtectionWeb = read('src/platform/bot-protection/botProtectionService.web.ts');
assert(botProtectionWeb.includes("provider: 'cloudflare-turnstile'"), 'Web bot-protection adapter must preserve Cloudflare Turnstile ownership.');
const botProtectionNative = read('src/platform/bot-protection/botProtectionService.native.ts');
assert(botProtectionNative.includes("provider: 'turnstile-web-only'"), 'Native bot-protection adapter must explicitly exclude Turnstile browser runtime.');

const observabilityWeb = read('src/platform/observability/observabilityService.web.ts');
assert(observabilityWeb.includes("from '@/lib/observability/sentry'"), 'Web observability adapter must preserve the current Sentry owner.');
const observabilityNative = read('src/platform/observability/observabilityService.native.ts');
assert(observabilityNative.includes("provider: 'native-observability-pending'"), 'Native observability adapter must remain provider-pending until the native observability phase.');
const observabilitySink = read('src/platform/observability/observabilitySink.ts');
assert(!observabilitySink.includes('window.') && !observabilitySink.includes('document.'), 'Shared observability sink must remain browser-neutral.');

const cameraWeb = read('src/platform/camera/cameraService.web.ts');
assert(cameraWeb.includes('scannerCameraAccess'), 'Web camera adapter must delegate to the current browser camera owner.');
const cameraNative = read('src/platform/camera/cameraService.native.ts');
assert(cameraNative.includes("provider: 'expo-camera'"), 'Native camera adapter must reserve expo-camera as the target provider.');

const linksNative = read('src/platform/links/linksService.native.ts');
assert(linksNative.includes("from 'expo-linking'"), 'Native link adapter should use the already-installed Expo Linking provider.');

for (const legacyArea of ['src/app', 'src/features', 'src/stores', 'src/core', 'src/domain']) {
  if (!exists(legacyArea)) continue;
  const stack = [path.join(root, legacyArea)];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(absolute);
      } else if (/\.(js|jsx|ts|tsx)$/.test(entry.name)) {
        const relative = path.relative(root, absolute).replaceAll(path.sep, '/');
        const source = fs.readFileSync(absolute, 'utf8');
        assert(!source.includes('@/platform/'), `${relative} must not start consuming Phase 1B.4 platform services before feature/runtime migration is authorized.`);
        assert(!source.includes('@/data/firebase/'), `${relative} must not start consuming Phase 1B.4 Firebase adapters before feature/runtime migration is authorized.`);
      }
    }
  }
}

const packageJson = JSON.parse(read('package.json'));
for (const deferredDependency of [
  '@react-native-firebase/app',
  '@react-native-firebase/auth',
  '@react-native-firebase/firestore',
  '@react-native-async-storage/async-storage',
  'expo-secure-store',
  'expo-camera',
  'expo-haptics',
  'expo-notifications',
  'react-native-purchases',
]) {
  assert(!packageJson.dependencies?.[deferredDependency], `Phase 1B.4 must not install deferred native provider package ${deferredDependency}.`);
}

if (failures.length) {
  console.error(`Expo Phase 1B.4 platform service adapter validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Expo Phase 1B.4 platform service adapter validation passed.');
