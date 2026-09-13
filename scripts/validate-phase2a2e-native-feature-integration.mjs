#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
let failures = 0;

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

function exists(relativePath) {
  return fs.existsSync(path.join(root, relativePath));
}

function pass(message) {
  console.log(`PASS ${message}`);
}

function fail(message) {
  failures += 1;
  console.error(`FAIL ${message}`);
}

function requireFile(relativePath) {
  if (exists(relativePath)) pass(`${relativePath} exists`);
  else fail(`${relativePath} is missing`);
}

function requireIncludes(relativePath, needles, description = relativePath) {
  const source = read(relativePath);
  for (const needle of needles) {
    if (source.includes(needle)) pass(`${description} includes ${needle}`);
    else fail(`${description} is missing ${needle}`);
  }
}

function requireExcludes(relativePath, needles, description = relativePath) {
  const source = read(relativePath);
  for (const needle of needles) {
    if (!source.includes(needle)) pass(`${description} excludes ${needle}`);
    else fail(`${description} unexpectedly includes ${needle}`);
  }
}

const routeExpectations = [
  ['src/app/(onboarding)/onboarding.tsx', 'OnboardingNativeScreen'],
  ['src/app/(protected)/(tabs)/today.tsx', 'DashboardNativeScreen'],
  ['src/app/(protected)/(tabs)/history.tsx', 'HistoryNativeScreen'],
  ['src/app/(protected)/(tabs)/quick-log.tsx', 'QuickLogNativeScreen'],
  ['src/app/(protected)/(tabs)/meals.tsx', 'FoodLibraryNativeScreen'],
  ['src/app/(protected)/(tabs)/insights.tsx', 'InsightsNativeScreen'],
  ['src/app/(protected)/profile.tsx', 'ProfileNativeScreen'],
  ['src/app/(protected)/projection-simulator.tsx', 'ProjectionSimulatorNativeScreen'],
  ['src/app/(protected)/premium.tsx', 'PremiumNativeScreen'],
  ['src/app/(protected)/notifications.tsx', 'NotificationsNativeScreen'],
  ['src/app/(protected)/feedback.tsx', 'FeedbackNativeScreen'],
  ['src/app/(protected)/install-app.tsx', 'InstallAppNativeScreen'],
];

console.log('Phase 2A-2E native feature integration corrective source audit');

for (const [route, owner] of routeExpectations) {
  requireFile(route);
  requireIncludes(route, [owner], `${route} native owner`);
  requireExcludes(route, ['AuthenticatedFeatureRouteScreen'], `${route} placeholder regression guard`);
}

requireIncludes('src/app/(protected)/_layout.tsx', ['NativeProductRuntime', '<NativeProductRuntime>'], 'protected native runtime');

requireIncludes('src/features/dashboard/native/DashboardNativeScreen.tsx', [
  'VirtualizedLogList',
  'useDailyLogStore',
  'useTargetStore',
  'calculateDashboardScreenModel',
], 'native Today integration');

requireIncludes('src/features/history/native/HistoryNativeScreen.tsx', [
  'VirtualizedHistoryList',
  'ComposerShell',
  'loadHistoryDays',
  'loadHistoryEntries',
  'saveDayAdjustment',
], 'native History integration');

requireIncludes('src/features/quick-log/native/QuickLogNativeScreen.tsx', [
  'VirtualizedLogList',
  'ComposerShell',
  'logCustomEntry',
], 'native Quick Log integration');

requireIncludes('src/features/templates/native/FoodLibraryNativeScreen.tsx', [
  'VirtualizedScreenList',
  'ComposerShell',
  'DateTimeField',
  'addTemplate',
  'updateTemplate',
  'removeTemplate',
  'logFromTemplate',
], 'native Meals integration');

requireIncludes('src/features/profile/native/OnboardingNativeScreen.tsx', [
  'FormScrollView',
  'DateTimeField',
  'saveProfile',
  'saveTarget',
  'saveInitialOnboardingRecord',
  'completeOnboarding',
], 'native Onboarding integration');

requireIncludes('src/features/profile/native/ProfileNativeScreen.tsx', [
  'FormScrollView',
  'DateTimeField',
  'saveProfile',
  'saveTarget',
], 'native Profile integration');

requireIncludes('src/features/insights/native/InsightsNativeScreen.tsx', [
  'buildInsightsHighlightCards',
  'buildInsightsTrendCards',
  'useWeightLogStore',
  'useProgramPhaseStore',
], 'native Insights shared-model integration');

requireIncludes('src/features/projection/native/ProjectionSimulatorNativeScreen.tsx', [
  'useProjectionScenarioController',
  'useBillingStore',
  'FormScrollView',
], 'native Projection shared-engine integration');

requireIncludes('src/data/firebase/firebaseDataService.native.ts', [
  "mode: 'active'",
  'profile: profileModule',
  'onboarding: onboardingModule',
  'dailyLogs: dailyLogsModule',
  'targets: targetsModule',
  'templates: templatesModule',
  'billingEntitlements: billingModule',
  'weightLogs: weightLogsModule',
  'programPhase: programPhaseModule',
  'autoLog: autoLogModule',
  'publicSubmissions: publicSubmissionsModule',
  'welcomeEmail: welcomeEmailModule',
], 'native Firebase core repository activation');

const nativeFirebaseFiles = [
  'src/lib/firebase/profileRepo.native.ts',
  'src/lib/firebase/onboardingRepo.native.ts',
  'src/lib/firebase/dailyLogRepo.native.ts',
  'src/lib/firebase/targetRepo.native.ts',
  'src/lib/firebase/templateRepo.native.ts',
  'src/lib/firebase/billingRepo.native.ts',
  'src/lib/firebase/weightLogRepo.native.ts',
  'src/lib/firebase/programPhaseRepo.native.ts',
  'src/lib/firebase/nativeHttp.native.ts',
];

for (const file of nativeFirebaseFiles) {
  requireFile(file);
  requireExcludes(file, [
    "from 'firebase/app'",
    "from 'firebase/auth'",
    "from 'firebase/firestore'",
    'window.',
    'document.',
    'localStorage',
    '@capacitor/',
  ], `${file} native-only boundary`);
}

requireIncludes('src/lib/firebase/nativeHttp.native.ts', [
  "from '@react-native-firebase/auth'",
  "from 'react-native'",
  'Platform.OS',
  'Authorization:',
  'getIdToken()',
], 'authenticated native Functions transport');

requireIncludes('src/runtime/native/NativeProductRuntime.tsx', [
  'clearProfile()',
  'clearTarget()',
  'clearTemplates()',
  'clearDailyLog()',
  'clearWeightLogs()',
  'clearProgramPhases()',
  'loadProfile(uid',
  'loadActiveTarget(uid',
  'loadTemplates(uid',
  'loadDaySummary(uid',
  'loadDayEntries(uid',
  'startBillingListener(uid)',
], 'native user-scoped hydration/reset boundary');

requireIncludes('src/runtime/auth/AuthSessionContext.tsx', ['refreshProfile(): Promise<unknown>'], 'shared auth-session refresh contract');
requireIncludes('src/runtime/auth/AuthSessionProvider.native.tsx', ['const refreshProfile = useCallback', 'refreshProfile,'], 'native auth profile refresh');
requireIncludes('src/runtime/auth/AuthSessionProvider.web.tsx', ['const refreshProfile = useMemo', 'refreshProfile,'], 'web auth profile refresh compatibility');

requireIncludes('functions/index.js', [
  "assertProtectedRequestOrigin(req, res, quotaConfig, { allowMissingOrigin: true })",
  "assertProtectedRequestOrigin(req, res, submissionConfig, { allowMissingOrigin: true })",
  'function isNativeAppRequest(req)',
  'requireBotProtection: !nativeClientRequest',
  "verifyBearerToken(req)",
], 'native authenticated Functions transport guard');

requireExcludes('src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx', [
  'Phase 2',
  'migration placeholder',
], 'generic protected feature surface product copy');

const nativeSourceRoots = [
  'src/features/dashboard/native',
  'src/features/history/native',
  'src/features/insights/native',
  'src/features/native',
  'src/features/profile/native',
  'src/features/projection/native',
  'src/features/quick-log/native',
  'src/features/templates/native',
  'src/runtime/native',
];

const forbiddenNativeTokens = ['@capacitor/', 'visualViewport', 'document.querySelector', 'window.localStorage'];
for (const relativeRoot of nativeSourceRoots) {
  const absoluteRoot = path.join(root, relativeRoot);
  if (!fs.existsSync(absoluteRoot)) continue;
  for (const entry of fs.readdirSync(absoluteRoot, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const parentPath = entry.parentPath || entry.path || absoluteRoot;
    const absoluteFile = path.join(parentPath, entry.name);
    if (!/\.(?:ts|tsx|js|jsx)$/.test(absoluteFile)) continue;
    const relativeFile = path.relative(root, absoluteFile);
    requireExcludes(relativeFile, forbiddenNativeTokens, `${relativeFile} forward-native boundary`);
  }
}

if (fs.existsSync(path.join(root, 'ios'))) fail('generated root ios/ must not be repository source of truth');
else pass('generated root ios/ is absent');
if (fs.existsSync(path.join(root, 'android'))) fail('generated root android/ must not be repository source of truth');
else pass('generated root android/ is absent');

if (failures) {
  console.error(`\nPhase 2A-2E native feature integration corrective source audit failed with ${failures} issue(s).`);
  process.exit(1);
}

console.log('\nPhase 2A-2E native feature integration corrective source audit passed.');
