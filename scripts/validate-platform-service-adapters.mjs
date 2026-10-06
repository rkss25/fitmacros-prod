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
  ['media-picker', 'src/platform/media/mediaPickerService'],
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

const sharedContractFiles = [
  'src/platform/serviceAdapter.ts',
  'src/platform/index.ts',
  'src/platform/auth/authService.contract.ts',
  'src/platform/billing/billingService.contract.ts',
  'src/platform/analytics/analyticsService.contract.ts',
  'src/platform/ads/adsService.contract.ts',
  'src/platform/camera/cameraService.contract.ts',
  'src/platform/camera/cameraCapture.contract.ts',
  'src/platform/media/mediaPickerService.contract.ts',
  'src/platform/keyboard/keyboardViewport.contract.ts',
  'src/platform/audio/voiceCapture.contract.ts',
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

for (const contract of sharedContractFiles) {
  assert(exists(contract), `Missing shared service contract: ${contract}`);
}

const platformCapabilityFiles = [
  'src/platform/camera/CameraCapturePreview.web.tsx',
  'src/platform/camera/CameraCapturePreview.native.tsx',
  'src/platform/keyboard/useKeyboardViewport.web.ts',
  'src/platform/keyboard/useKeyboardViewport.native.ts',
  'src/platform/audio/voiceCaptureProvider.ts',
  'src/platform/audio/useVoiceCapture.web.ts',
  'src/platform/audio/useVoiceCapture.native.ts',
];

for (const file of platformCapabilityFiles) {
  assert(exists(file), `Missing cross-platform capability implementation: ${file}`);
}

const forbiddenSharedRuntimeTokens = [
  "from 'firebase/",
  'from "firebase/',
  '@capacitor/',
  '@revenuecat/purchases-capacitor',
  '@zxing/browser',
  'expo-camera',
  'expo-audio',
  'expo-image-picker',
  'expo-haptics',
  'expo-notifications',
  'react-native-firebase',
  'react-native-purchases',
  'react-native-google-mobile-ads',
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
  '@/lib/observability/sentry',
  '@/features/public/lib/publicBotProtection',
  '@/features/assisted-entry/scannerCameraAccess',
  "from 'firebase/",
  'from "firebase/',
  'window.',
  'document.',
  'navigator.',
  'localStorage.',
];

for (const file of nativeFiles) {
  if (!exists(file)) continue;
  const source = read(file);
  for (const token of forbiddenNativeTokens) {
    assert(!source.includes(token), `${file} must not leak a web/Capacitor provider into Expo native (${token}).`);
  }
}

const webFiles = adapterPairs.map(([, base]) => `${base}.web.ts`);
const forbiddenWebTokens = [
  '@capacitor/',
  '@revenuecat/purchases-capacitor',
  '@react-native-firebase/',
  'react-native-purchases',
  'react-native-google-mobile-ads',
  'expo-camera',
  'expo-haptics',
  'expo-notifications',
  'expo-tracking-transparency',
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
assert(authWeb.includes("from '@/lib/firebase/auth'"), 'Web auth adapter must preserve Firebase JS Auth ownership.');
const authNative = read('src/platform/auth/authService.native.ts');
assert(authNative.includes("from '@react-native-firebase/auth'"), 'Native auth adapter must use React Native Firebase Auth.');
assert(authNative.includes("provider: 'react-native-firebase-auth'"), 'Native auth adapter must report React Native Firebase Auth as active provider.');
assert(authNative.includes("mode: 'active'"), 'Native auth adapter must report active provider mode.');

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
assert(dataNative.includes('NATIVE_FIREBASE_PROVIDER'), 'Native Firebase data boundary must use the shared native Firebase provider plan.');
assert(dataNative.includes("mode: 'active'"), 'Native Firebase data adapter must report current active mode.');
assert(dataNative.includes('available: true'), 'Native Firebase data adapter must report current availability.');
assert(dataNative.includes('createPendingNativeFirebaseRepositories()'), 'Native Firebase data adapter must retain explicit fallbacks only for secondary capabilities that remain unimplemented.');

const billingWeb = read('src/platform/billing/billingService.web.ts');
assert(billingWeb.includes("from '@/lib/firebase/paddleBilling'"), 'Web billing adapter must preserve Paddle ownership.');
const billingNative = read('src/platform/billing/billingService.native.ts');
assert(billingNative.includes("provider: 'revenuecat-react-native'"), 'Native billing adapter must use RevenueCat React Native.');

const adsWeb = read('src/platform/ads/adsService.web.ts');
assert(adsWeb.includes("from '@/lib/ads/adsense'"), 'Web ads adapter must preserve AdSense ownership.');
const adsNative = read('src/platform/ads/adsService.native.ts');
assert(adsNative.includes("provider: 'admob-native'"), 'Native ads adapter must report the active AdMob provider.');
assert(adsNative.includes("mode: 'active'"), 'Native ads adapter must report active mode.');

const consentNative = read('src/platform/consent/consentService.native.ts');
assert(consentNative.includes("provider: 'shared-consent-runtime-native-persistence'"), 'Native consent adapter must reflect the active shared runtime/native persistence architecture.');
assert(consentNative.includes("mode: 'active'"), 'Native consent adapter must not retain the stale pending Phase 1 status.');
assert(!consentNative.includes('storageService'), 'Native consent platform service must not duplicate persistence owned by useConsentPreferences.native.');

const hapticsNative = read('src/platform/haptics/hapticsService.native.ts');
assert(hapticsNative.includes("provider: 'expo-haptics'"), 'Native haptics adapter must preserve Expo Haptics ownership.');

const notificationsNative = read('src/platform/notifications/notificationsService.native.ts');
assert(notificationsNative.includes("provider: 'expo-notifications'"), 'Native notifications adapter must preserve Expo Notifications ownership.');

const analyticsNative = read('src/platform/analytics/analyticsService.native.ts');
assert(analyticsNative.includes("provider: 'firebase-analytics-native'"), 'Native analytics adapter must preserve RNFirebase Analytics ownership.');

const observabilityWeb = read('src/platform/observability/observabilityService.web.ts');
assert(observabilityWeb.includes("from '@/lib/observability/sentry'"), 'Web observability adapter must preserve the current Sentry owner.');
const observabilityNative = read('src/platform/observability/observabilityService.native.ts');
assert(observabilityNative.includes("provider: 'firebase-crashlytics-native'"), 'Native observability adapter must preserve RNFirebase Crashlytics ownership.');
assert(observabilityNative.includes("mode: 'active'"), 'Native observability adapter must report active mode.');

const botProtectionWeb = read('src/platform/bot-protection/botProtectionService.web.ts');
assert(botProtectionWeb.includes("provider: 'cloudflare-turnstile'"), 'Web bot-protection adapter must preserve Cloudflare Turnstile ownership.');
const botProtectionNative = read('src/platform/bot-protection/botProtectionService.native.ts');
assert(botProtectionNative.includes("provider: 'turnstile-web-only'"), 'Native bot-protection adapter must explicitly exclude Turnstile browser runtime.');

const cameraNative = read('src/platform/camera/cameraService.native.ts');
assert(cameraNative.includes("provider: 'expo-camera'"), 'Native camera adapter must preserve Expo Camera ownership.');

const cameraCaptureWeb = read('src/platform/camera/CameraCapturePreview.web.tsx');
for (const token of ["from 'expo-camera'", "createElement('video'", 'startScannerCameraStream', 'runCameraCaptureFlash', 'captureFoodScanImageFileFromVideo', 'applyScannerCameraZoom']) {
  assert(cameraCaptureWeb.includes(token), `Web camera capability must preserve current provider behavior: ${token}`);
}
const cameraCaptureNative = read('src/platform/camera/CameraCapturePreview.native.tsx');
for (const token of ["from 'expo-camera'", 'useCameraPermissions', '<CameraView', 'getAvailableLensesAsync', 'takePictureAsync']) {
  assert(cameraCaptureNative.includes(token), `Native camera capability must preserve current Expo Camera behavior: ${token}`);
}
const mediaPickerWeb = read('src/platform/media/mediaPickerService.web.ts');
const mediaPickerNative = read('src/platform/media/mediaPickerService.native.ts');
for (const source of [mediaPickerWeb, mediaPickerNative]) {
  assert(source.includes("from 'expo-image-picker'"), 'Media picker capability must own Expo Image Picker behind the platform service.');
  assert(source.includes('launchImageLibraryAsync'), 'Media picker capability must preserve image-library selection.');
}
const keyboardViewportWeb = read('src/platform/keyboard/useKeyboardViewport.web.ts');
for (const token of ['window.visualViewport', "visualViewport.addEventListener('resize'", "visualViewport.addEventListener('scroll'", 'viewportOffsetTop', 'keyboardInset']) {
  assert(keyboardViewportWeb.includes(token), `Web keyboard viewport capability is missing: ${token}`);
}
const keyboardViewportNative = read('src/platform/keyboard/useKeyboardViewport.native.ts');
for (const forbidden of ['window.', 'document.', 'navigator.']) {
  assert(!keyboardViewportNative.includes(forbidden), `Native keyboard viewport capability must stay browser-free: ${forbidden}`);
}
const voiceCaptureProvider = read('src/platform/audio/voiceCaptureProvider.ts');
for (const token of ["from 'expo-audio'", 'AudioModule.requestRecordingPermissionsAsync', 'useAudioRecorder', 'useAudioRecorderState', 'setAudioModeAsync']) {
  assert(voiceCaptureProvider.includes(token), `Voice capture provider boundary is missing: ${token}`);
}
const storageNative = read('src/platform/storage/storageService.native.ts');
assert(storageNative.includes("provider: 'async-storage'"), 'Native storage adapter must preserve AsyncStorage ownership.');

const linksNative = read('src/platform/links/linksService.native.ts');
assert(linksNative.includes("from 'expo-linking'"), 'Native link adapter must preserve Expo Linking ownership.');

const packageJson = JSON.parse(read('package.json'));
for (const activeDependency of [
  '@react-native-firebase/app',
  '@react-native-firebase/auth',
  '@react-native-firebase/firestore',
  '@react-native-firebase/analytics',
  '@react-native-firebase/crashlytics',
  '@react-native-async-storage/async-storage',
  'expo-camera',
  'expo-haptics',
  'expo-notifications',
  'expo-audio',
  'expo-image-picker',
  'react-native-purchases',
  'react-native-google-mobile-ads',
]) {
  assert(Boolean(packageJson.dependencies?.[activeDependency]), `Current native provider dependency must remain declared: ${activeDependency}.`);
}

if (failures.length) {
  console.error(`Expo platform service adapter validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Expo platform service adapter validation passed against the current cross-platform runtime.');
console.log('Verified: shared contracts remain provider-neutral, web/native providers stay isolated, camera/media/voice/keyboard capabilities own provider mechanics, and secondary Firebase fallbacks remain explicit.');
