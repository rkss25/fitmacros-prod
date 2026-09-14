#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));
const assert = (condition, message) => { if (!condition) failures.push(message); };

for (const file of [
  'docs/migration/react-native/PHASE-2-NATIVE-RELEASE-PARITY-INCREMENT-2.md',
  'docs/migration/react-native/PHASE-2M-SOURCE-PREPARATION.md',
  'docs/migration/react-native/evidence/phase2m/source-preparation.json',
  'docs/migration/react-native/evidence/phase2m/release-gate.json',
  'docs/migration/react-native/PHASE-2M-RELEASE-GATE.md',
  'docs/migration/react-native/PHASE-2-FINAL-SOURCE-COMPLETION.md',
  '.maestro/phase2m/auth-entry.yaml',
  '.maestro/phase2m/authenticated/core-navigation.yaml',
  '.maestro/phase2m/authenticated/profile-account.yaml',
  '.maestro/phase2m/authenticated/integrations.yaml',
  '.maestro/phase2m/authenticated/camera-permission.yaml',
  '.maestro/phase2m/authenticated/offline-shell.yaml',
  'scripts/validate-phase2m-e2e-source.mjs',
  'scripts/validate-phase2m-release-gate.mjs',
  'src/lib/firebase/profilePhotoRepo.native.ts',
  'src/lib/firebase/usageQuotaApi.native.ts',
  'src/features/account/lib/accountDeletionApi.native.ts',
  'src/navigation/protected/NativeMoreMenu.tsx',
]) {
  assert(exists(file), `Missing Phase 2M source-preparation owner/evidence: ${file}`);
}

const publicNative = read('src/features/public/universal/PublicRouteScreen.native.tsx');
assert(!/Phase\s+1[A-Z]?|migration|store-ready native navigation/i.test(publicNative), 'Native public route must not expose migration-phase copy to users.');
assert(publicNative.includes('View the full public page on fitmacros.app.'), 'Native public route must use durable product copy for web-focused public content.');

const notFound = read('src/navigation/RoutePlaceholder.tsx');
for (const forbidden of ['Universal route foundation', 'Phase 1F preserves', 'legacy/reference implementation']) {
  assert(!notFound.includes(forbidden), `Not-found route must not expose migration placeholder copy: ${forbidden}`);
}
for (const required of ['Page not found', "The page you're looking for isn't available.", 'Go home']) {
  assert(notFound.includes(required), `Not-found route must expose durable product UX: ${required}`);
}

const packageJson = JSON.parse(read('package.json'));
assert(packageJson.dependencies?.['expo-image-picker'] === '~57.0.17', 'Accepted native avatar dependency must remain pinned to Expo SDK 57-compatible expo-image-picker ~57.0.17.');
assert(packageJson.dependencies?.['react-native-google-mobile-ads'] === '16.3.4', 'Approved exact AdMob compatibility pin must remain 16.3.4.');

const lock = JSON.parse(read('package-lock.json'));
assert(lock.packages?.['']?.dependencies?.['expo-image-picker'] === '~57.0.17', 'Root lock must include accepted expo-image-picker declaration.');
assert(lock.packages?.['node_modules/expo-image-picker']?.version === '57.0.17', 'Root lock must resolve expo-image-picker 57.0.17.');

const revenueCat = read('src/platform/billing/revenueCatBilling.native.ts');
assert(revenueCat.includes("const allowTestStore = appVariant !== 'production';"), 'Production RevenueCat configuration must continue to block Test Store fallback.');
assert(revenueCat.includes('A production build requires the platform-specific RevenueCat public SDK key.'), 'Production native billing must fail closed when platform public SDK key is missing.');

const adsConfig = read('src/lib/config/adsConfig.js');
assert(adsConfig.includes('liveAdsEnabled: readBooleanEnvValue(ADMOB_LIVE_ENABLED_ENV_KEY, false)'), 'AdMob live mode must remain explicit opt-in/fail-closed.');
assert(adsConfig.includes('return Boolean(adsConfig.admob.liveAdsEnabled && appId && unitId);'), 'Live AdMob placement must require live enablement plus app ID and unit ID.');

const pending = read('src/data/firebase/nativeFirebasePending.ts');
for (const capability of ['brainMemory', 'sessionWarmup', 'adminClaims', 'adminApi']) {
  assert(pending.includes(`'${capability}'`), `Audited deferred native Firebase seam must remain explicit: ${capability}`);
}
for (const activated of ['profileImages', 'usageQuota', 'accountLifecycle']) {
  assert(!pending.includes(`'${activated}'`), `Activated first-release parity capability must not regress into pending state: ${activated}`);
}

const nativeData = read('src/data/firebase/firebaseDataService.native.ts');
for (const token of ['profileImages: profileImagesModule', 'usageQuota: usageQuotaModule', 'accountLifecycle: accountLifecycleModule']) {
  assert(nativeData.includes(token), `Phase 2M source readiness requires accepted Increment 2 native repository activation: ${token}`);
}

const moreMenu = read('src/navigation/protected/NativeMoreMenu.tsx');
assert(moreMenu.includes('createsMoreRoute: false'), 'Native More must remain a navigation affordance rather than a /more route.');
assert(moreMenu.includes('includesInstallPrompt: false'), 'Native More must continue excluding the PWA install prompt.');

const releaseGate = JSON.parse(read('docs/migration/react-native/evidence/phase2m/release-gate.json'));
assert(String(releaseGate.status).toUpperCase() === 'OPEN', 'Phase 2M release-gate ledger must remain OPEN until every required evidence row passes.');
for (const key of ['sourceValidation', 'dependencyValidation', 'unitIntegrationSuites', 'functionsAndRulesSuites', 'currentCngAndNativeBuilds', 'simulatorInstallLaunch', 'maestroE2E', 'realDeviceQa', 'accessibilityQa', 'authAndLinks', 'revenueCatStores', 'notificationsObservability', 'adMobPrivacy', 'firebaseDeployment', 'easBuildsSigning', 'internalDistribution', 'storePrivacyMetadata', 'productionSubmissionApproval']) {
  assert(Boolean(releaseGate.evidence?.[key]), `Phase 2M release-gate ledger must own evidence row ${key}.`);
}

const e2eReadme = read('.maestro/phase2m/README.md');
assert(e2eReadme.includes('does **not** contain a production auth bypass'), 'Phase 2M Maestro contract must explicitly reject a production auth bypass.');

const releaseChecklist = read('docs/migration/react-native/NATIVE-RELEASE-CHECKLIST.md');
for (const openGate of ['Phase 2M remains open', 'clean CNG', 'VoiceOver', 'TalkBack', 'TestFlight', 'Play internal']) {
  assert(releaseChecklist.toLowerCase().includes(openGate.toLowerCase()), `Release checklist must keep external/native gate visible: ${openGate}`);
}

const status = read('docs/migration/react-native/STATUS.md');
assert(/Phase 2M source preparation/i.test(status), 'Migration status must record Phase 2M source preparation.');
assert(/Phase 2M remains .*OPEN/i.test(status), 'Migration status must not mark Phase 2M passed.');

if (failures.length) {
  console.error(`Phase 2M source-preparation validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 2M source-preparation validation passed.');
console.log('Verified durable user-facing copy, accepted native parity owners, production billing/AdMob fail-closed source policy, preserved deferred seams, release checklist/evidence ownership, and an OPEN Phase 2M runtime gate.');
console.log('Phase 2 source implementation now includes repository-owned Phase 2M E2E flows and an executable release-evidence gate.');
console.log('Phase 2M itself remains OPEN until native build/device/accessibility/provider/store/backend/distribution evidence actually passes.');
