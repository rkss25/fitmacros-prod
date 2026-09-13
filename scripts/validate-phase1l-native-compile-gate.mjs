#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const fail = (message) => failures.push(message);
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const readJson = (relativePath) => JSON.parse(read(relativePath));
const assert = (condition, message) => { if (!condition) fail(message); };

for (const required of [
  'package.json',
  'app.config.ts',
  'eas.json',
  '.easignore',
  '.gitignore',
  'scripts/validate-expo-native-prebuild.mjs',
  'scripts/compile-expo-native-development.mjs',
  'scripts/open-native-smoke-route.mjs',
  'src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx',
  'src/app/(protected)/(tabs)/today.tsx',
  'docs/migration/react-native/PHASE-1L-NATIVE-COMPILE-GATE.md',
  'docs/migration/react-native/evidence/phase1l/native-compile-gate.json',
]) {
  if (!exists(required)) fail(`Required Phase 1L owner is missing: ${required}`);
}

if (!failures.length) {
  const packageJson = readJson('package.json');
  const scripts = packageJson.scripts || {};
  const eas = readJson('eas.json');
  const appConfig = read('app.config.ts');
  const easIgnore = read('.easignore');
  const gitIgnore = read('.gitignore');
  const nativeSurface = read('src/features/dashboard/native/DashboardNativeScreen.tsx');
  const todayRoute = read('src/app/(protected)/(tabs)/today.tsx');
  const evidence = readJson('docs/migration/react-native/evidence/phase1l/native-compile-gate.json');

  assert(scripts['migration:phase1l:source:validate'] === 'node ./scripts/validate-phase1l-native-compile-gate.mjs --source-only', 'Phase 1L source validation must remain one direct, dependency-free source guard.');
  assert(scripts['migration:phase1l:validate'] === 'node ./scripts/validate-phase1l-native-compile-gate.mjs', 'Phase 1L normal validation must remain a lightweight direct source gate.');
  assert(scripts['native:doctor'] === 'npx expo-doctor && expo config --type public && expo install --check', 'native:doctor must keep the master-plan doctor/config/dependency checks.');
  assert(scripts['native:prebuild:clean'] === 'node ./scripts/validate-expo-native-prebuild.mjs', 'native:prebuild:clean must keep isolated CNG generation validation.');
  assert(scripts['native:compile:ios'] === 'node ./scripts/compile-expo-native-development.mjs ios', 'native:compile:ios must use the isolated development compile helper.');
  assert(scripts['native:compile:android'] === 'node ./scripts/compile-expo-native-development.mjs android', 'native:compile:android must use the isolated development compile helper.');
  assert(scripts['native:smoke:ios'] === 'node ./scripts/open-native-smoke-route.mjs ios', 'native:smoke:ios must use the native smoke-route helper.');
  assert(scripts['native:smoke:android'] === 'node ./scripts/open-native-smoke-route.mjs android', 'native:smoke:android must use the native smoke-route helper.');

  assert(appConfig.includes("applicationId: 'app.fitmacros.app.dev'"), 'Development native identity app.fitmacros.app.dev must remain configured.');
  assert(appConfig.includes("scheme: 'fitmacros-dev'"), 'Development deep-link scheme fitmacros-dev must remain configured.');
  const pluginBlockStart = appConfig.indexOf('plugins: [');
  const pluginBlock = pluginBlockStart >= 0 ? appConfig.slice(pluginBlockStart, appConfig.indexOf('],\n  extra:', pluginBlockStart) + 2) : '';
  const routerPluginIndex = pluginBlock.indexOf("'expo-router'");
  const devClientPluginIndex = pluginBlock.indexOf("'expo-dev-client'");
  const cameraPluginIndex = pluginBlock.indexOf("'expo-camera'");
  const nativeAuthPluginIndex = pluginBlock.indexOf('...nativeAuthPlugins');
  assert(
    routerPluginIndex >= 0
      && devClientPluginIndex > routerPluginIndex
      && cameraPluginIndex > devClientPluginIndex
      && nativeAuthPluginIndex > cameraPluginIndex,
    'Expo Router, expo-dev-client and the approved Expo Camera plugin must remain configured ahead of variant-scoped native auth plugins.',
  );

  const developmentProfile = eas.build?.development || {};
  assert(developmentProfile.developmentClient === true, 'EAS development profile must remain a development client.');
  assert(developmentProfile.distribution === 'internal', 'EAS development profile must remain internally distributed.');
  assert(developmentProfile.env?.FITMACROS_APP_VARIANT === 'development', 'EAS development profile must select the development application variant.');

  for (const ignoreText of [easIgnore, gitIgnore]) {
    assert(ignoreText.split(/\r?\n/).some((line) => line.trim() === '/ios' || line.trim() === 'ios/'), 'Generated ios/ must remain ignored under CNG ownership.');
    assert(ignoreText.split(/\r?\n/).some((line) => line.trim() === '/android' || line.trim() === 'android/'), 'Generated android/ must remain ignored under CNG ownership.');
  }

  assert(todayRoute.includes('DashboardNativeScreen') && todayRoute.includes('@/features/dashboard/native/DashboardNativeScreen'), 'Representative protected route /today must resolve through the native React Native feature owner.');
  assert(nativeSurface.includes("from 'react-native'"), 'Native Today feature surface must render with React Native primitives.');

  const forbiddenNativeTokens = [
    "from '@/lib/firebase/",
    "from '@/lib/ads/",
    'window.',
    'document.',
    '@capacitor/',
    'Paddle.',
    'adsbygoogle',
  ];
  for (const token of forbiddenNativeTokens) {
    assert(!nativeSurface.includes(token), `Native protected feature surface must remain browser/provider-free: ${token}`);
  }

  const requiredNativeAdapters = [
    'src/platform/auth/authService.native.ts',
    'src/platform/billing/billingService.native.ts',
    'src/platform/ads/adsService.native.ts',
    'src/platform/analytics/analyticsService.native.ts',
    'src/platform/bot-protection/botProtectionService.native.ts',
    'src/platform/observability/observabilityService.native.ts',
    'src/platform/storage/storageService.native.ts',
    'src/platform/camera/cameraService.native.ts',
    'src/platform/links/linksService.native.ts',
    'src/platform/notifications/notificationsService.native.ts',
    'src/data/firebase/firebaseDataService.native.ts',
  ];
  for (const adapter of requiredNativeAdapters) {
    assert(exists(adapter), `Required native platform/data adapter is missing: ${adapter}`);
  }

  const nativeFiles = [];
  const visitNativeFiles = (directory) => {
    if (!fs.existsSync(directory)) return;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const absolutePath = path.join(directory, entry.name);
      if (entry.isDirectory()) visitNativeFiles(absolutePath);
      else if (entry.isFile() && /\.native\.[cm]?[jt]sx?$/.test(entry.name)) nativeFiles.push(absolutePath);
    }
  };
  visitNativeFiles(path.join(root, 'src'));

  const forbiddenImportPatterns = [
    /from\s+['"]firebase\//,
    /from\s+['"][^'"]*lib\/ads\/(?:adsense|adRuntimeGuards|adsQaRuntime)/,
    /from\s+['"][^'"]*\.web(?:\.|['"])/,
    /from\s+['"]@capacitor\//,
  ];
  for (const absolutePath of nativeFiles) {
    const relativePath = path.relative(root, absolutePath).split(path.sep).join('/');
    const source = fs.readFileSync(absolutePath, 'utf8');
    for (const pattern of forbiddenImportPatterns) {
      assert(!pattern.test(source), `Native source must not import browser/legacy provider ownership: ${relativePath}`);
    }
    assert(!/\bwindow\s*[.[]/.test(source), `Native source must not dereference window: ${relativePath}`);
    assert(!/\bdocument\s*[.[]/.test(source), `Native source must not dereference document: ${relativePath}`);
  }

  const requiredEvidenceKeys = [
    'sourceAudit',
    'expoDoctor',
    'cngPrebuild',
    'iosDevelopmentCompile',
    'androidDevelopmentCompile',
    'iosProtectedRouteLaunch',
    'androidProtectedRouteLaunch',
  ];
  const allowedStatuses = new Set(['passed', 'pending', 'blocked']);
  assert(evidence.phase === '1L', 'Phase 1L evidence ledger must identify phase 1L.');
  for (const key of requiredEvidenceKeys) {
    assert(Boolean(evidence.evidence?.[key]), `Phase 1L evidence ledger is missing ${key}.`);
    assert(allowedStatuses.has(evidence.evidence?.[key]?.status), `Phase 1L evidence status for ${key} must be passed, pending, or blocked.`);
  }

  assert(evidence.evidence?.iosDevelopmentCompile?.status !== 'passed' || Boolean(evidence.evidence?.iosDevelopmentCompile?.recordedCommand), 'Passing iOS compile evidence must record the command used.');
  assert(evidence.evidence?.androidDevelopmentCompile?.status !== 'passed' || Boolean(evidence.evidence?.androidDevelopmentCompile?.recordedCommand), 'Passing Android compile evidence must record the command used.');
}

if (failures.length) {
  console.error(`Phase 1L native compile-gate source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 1L native compile-gate source validation passed.');
console.log('This lightweight gate validates architecture and evidence ownership only; doctor, native compilation, and simulator/device launch remain explicit milestone evidence actions.');
