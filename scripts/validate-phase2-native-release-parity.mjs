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
  'src/lib/firebase/profilePhotoRepo.native.ts',
  'src/lib/firebase/usageQuotaApi.native.ts',
  'src/features/profile/native/nativeProfilePhoto.ts',
  'src/features/profile/native/ProfileAvatarEditor.tsx',
  'src/features/account/lib/accountDeletionApi.native.ts',
  'src/lib/hooks/useAccountDeletionGuard.native.ts',
  'src/features/account/AccountDeletionRestoreNativeScreen.tsx',
  'src/features/account/DeleteAccountNativeScreen.tsx',
  'src/navigation/protected/NativeMoreMenu.tsx',
  'src/runtime/native/NativeProductRuntime.tsx',
  'src/app/(public)/delete-account.tsx',
  'src/features/public/universal/PublicRouteScreen.native.tsx',
];
for (const file of requiredFiles) {
  assert(exists(file), `Missing Increment 2 native parity source owner: ${file}`);
}

const packageJson = JSON.parse(read('package.json'));
assert(packageJson.dependencies?.['expo-image-picker'] === '~57.0.17', 'Native avatar parity must pin Expo SDK 57-compatible expo-image-picker ~57.0.17.');
assert(packageJson.dependencies?.['react-native-google-mobile-ads'] === '16.3.4', 'Increment 2 must preserve the approved exact react-native-google-mobile-ads@16.3.4 compatibility pin.');

const appConfig = read('app.config.ts');
for (const token of ["'expo-image-picker'", 'photosPermission:', 'cameraPermission:', 'microphonePermission: false']) {
  assert(appConfig.includes(token), `Expo image-picker CNG configuration must remain explicit: ${token}`);
}

const pending = read('src/data/firebase/nativeFirebasePending.ts');
for (const capability of ['brainMemory', 'sessionWarmup', 'adminClaims', 'adminApi']) {
  assert(pending.includes(`'${capability}'`), `Verified intentionally pending native Firebase capability must remain explicit: ${capability}`);
}
for (const activated of ['profileImages', 'usageQuota', 'accountLifecycle']) {
  assert(!pending.includes(`'${activated}'`), `Verified first-release parity capability must no longer remain pending: ${activated}`);
}

const nativeData = read('src/data/firebase/firebaseDataService.native.ts');
for (const token of [
  "profileImages: profileImagesModule",
  "usageQuota: usageQuotaModule",
  "accountLifecycle: accountLifecycleModule",
]) {
  assert(nativeData.includes(token), `Native Firebase data service must activate ${token}.`);
}

const profilePhotoRepo = read('src/lib/firebase/profilePhotoRepo.native.ts');
for (const token of ['MAX_EMBEDDED_PROFILE_PHOTO_BYTES = 560 * 1024', "CANONICAL_APP_ORIGIN = 'https://fitmacros.app'", 'data:image/', '/avatars/']) {
  assert(profilePhotoRepo.includes(token), `Native profile-photo repository must preserve the existing web document/reference contract: ${token}`);
}
assert(!profilePhotoRepo.includes('@react-native-firebase/storage'), 'Increment 2 must not invent Firebase Storage ownership when the existing profile-photo contract stores bounded embedded data/self-hosted avatar references.');

const profileEditor = read('src/features/profile/native/ProfileAvatarEditor.tsx');
for (const token of [
  "from 'expo-image-picker'",
  'PROFILE_AVATAR_OPTIONS',
  'reserveUsageQuota',
  'usageQuotaTypes.profilePhotoChange',
  'prepareNativeProfilePhoto',
  'uploadProfilePhoto',
]) {
  assert(profileEditor.includes(token), `Native Profile avatar parity must use the shared/current contract: ${token}`);
}

const profileScreen = read('src/features/profile/native/ProfileNativeScreen.tsx');
assert(profileScreen.includes('ProfileAvatarEditor'), 'Native Profile must expose the real avatar/photo workflow.');
assert(profileScreen.includes('saveProfilePhoto'), 'Native Profile photo updates must persist through the shared profile store/domain path.');

const quota = read('src/lib/firebase/usageQuotaApi.native.ts');
for (const token of ["postQuota('checkUsageQuota'", "postQuota('reserveUsageQuota'", 'localBlockedCache: false']) {
  assert(quota.includes(token), `Native usage quota must retain backend authority without browser cache copying: ${token}`);
}
assert(!quota.includes('localStorage') && !quota.includes('AsyncStorage'), 'Native usage quota must not recreate browser localStorage quota caching.');

const accountApi = read('src/features/account/lib/accountDeletionApi.native.ts');
for (const token of ["'getAccountDeletionStatus'", "'requestAccountDeletion'", "'restoreAccountDeletion'", "modes: Object.freeze(['grace', 'immediate'])"]) {
  assert(accountApi.includes(token), `Native account lifecycle must use the existing server-owned contract: ${token}`);
}

const accountGuard = read('src/lib/hooks/useAccountDeletionGuard.native.ts');
for (const token of ['accountDeletionPending', 'accountDeleted', 'canBootstrapUserState', 'restorePendingDeletion']) {
  assert(accountGuard.includes(token), `Native account deletion guard must expose ${token}.`);
}

const runtime = read('src/runtime/native/NativeProductRuntime.tsx');
for (const token of ['useAccountDeletionGuard', 'AccountDeletionRestoreNativeScreen', '!uid || !canBootstrapUserState', 'if (accountDeleted)']) {
  assert(runtime.includes(token), `Native protected runtime must enforce account lifecycle before normal store bootstrap: ${token}`);
}

const deleteRoute = read('src/app/(public)/delete-account.tsx');
const publicNativeBoundary = read('src/features/public/universal/PublicRouteScreen.native.tsx');
assert(deleteRoute.includes('PublicRouteScreen') && deleteRoute.includes('path="/delete-account"'), 'Canonical /delete-account must preserve the verified universal public route owner for web/source validation.');
assert(publicNativeBoundary.includes("path === '/delete-account'") && publicNativeBoundary.includes('DeleteAccountNativeScreen'), 'The universal public native boundary must select the real native account workflow for canonical /delete-account.');

const moreMenu = read('src/navigation/protected/NativeMoreMenu.tsx');
for (const token of ['AUTHENTICATED_MORE_PATH_BY_SCREEN', 'Delete Account', 'Sign out', 'includesInstallPrompt: false', 'createsMoreRoute: false']) {
  assert(moreMenu.includes(token), `Native More/settings discoverability contract must include ${token}.`);
}
assert(!moreMenu.includes("path: '/more'"), 'Native More must remain a navigation affordance, not invent a /more route.');
assert(!moreMenu.includes('Install App'), 'Native More must not expose the PWA install surface.');

const protectedStack = read('src/navigation/protected/NativeProtectedStack.tsx');
assert(protectedStack.includes('headerRight: () => <NativeMoreMenu />'), 'Native More/settings must be discoverable from the protected navigation shell.');

const functionsSource = read('functions/index.js');
for (const exportName of [
  'checkUsageQuota',
  'reserveUsageQuota',
  'getAccountDeletionStatus',
  'requestAccountDeletion',
  'restoreAccountDeletion',
]) {
  const marker = `exports.${exportName} = onRequest`;
  const start = functionsSource.indexOf(marker);
  assert(start >= 0, `Functions source must retain ${exportName}.`);
  if (start >= 0) {
    const window = functionsSource.slice(start, start + 1800);
    assert(window.includes('allowMissingOrigin: isNativeAppRequest(req)'), `${exportName} must allow the authenticated native no-Origin request shape without weakening browser Origin checks.`);
  }
}

const nativeHttp = read('src/lib/firebase/nativeHttp.native.ts');
assert(nativeHttp.includes('platform: Platform.OS'), 'Native authenticated Function calls must identify the native request shape used by server origin hardening.');

for (const nativeConsumer of [
  'src/runtime/native/NativeProductRuntime.tsx',
  'src/features/dashboard/native/DashboardNativeScreen.tsx',
  'src/features/insights/native/InsightsNativeScreen.tsx',
]) {
  const source = read(nativeConsumer);
  assert(!/brainMemory|loadPersistedBrainMemory|useLoadBrainMemory/i.test(source), `${nativeConsumer} does not currently consume persisted Brain memory; do not activate dead infrastructure without a verified consumer.`);
}

for (const nativeConsumer of [
  'src/runtime/native/NativeProductRuntime.tsx',
  'src/runtime/auth/AuthSessionProvider.native.tsx',
]) {
  const source = read(nativeConsumer);
  assert(!/warmAuthenticatedFirebaseSession|recoverAuthenticatedFirebaseSession|sessionWarmup/i.test(source), `${nativeConsumer} must not copy browser session-warmup lifecycle behavior into native without a verified requirement.`);
}

for (const route of ['src/app/(protected)/admin.tsx', 'src/app/(protected)/wiki.tsx']) {
  assert(read(route).includes('WebFocusedUtilityNativeScreen'), `${route} must remain intentionally web-focused instead of triggering a native admin-console buildout.`);
}

if (failures.length) {
  console.error(`Phase 2 native release-parity source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 2 native release-parity source validation passed.');
console.log('Verified profile/avatar + Function-backed quota parity, account deletion/status/restore parity, navigation-owned More/settings discoverability, and consumer-level deferral of Brain memory/session warmup/admin native repositories.');
console.log('Native image-picker/CNG, current Functions tests/deployment, and real-device runtime proof remain DEFERRED to Workflow 2 / explicit deployment authorization.');
