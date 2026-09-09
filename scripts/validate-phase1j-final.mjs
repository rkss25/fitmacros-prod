import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const vitestCli = resolve(repoRoot, 'node_modules/vitest/vitest.mjs');
const tscCli = resolve(repoRoot, 'node_modules/typescript/bin/tsc');
const expoCli = resolve(repoRoot, 'node_modules/expo/bin/cli');

for (const required of [vitestCli, tscCli, expoCli]) {
  if (!existsSync(required)) {
    console.error(`Validation dependency is missing: ${required}`);
    console.error('Run the normal repository install before validation.');
    process.exit(1);
  }
}

function run(label, executable, args) {
  console.log(`\n=== ${label} ===`);
  const result = spawnSync(executable, args, {
    cwd: repoRoot,
    env: process.env,
    stdio: 'inherit',
  });

  if (result.error) {
    console.error(`${label} could not start: ${result.error.message}`);
    process.exit(1);
  }

  if (result.status !== 0) {
    console.error(`${label} failed with exit code ${result.status ?? 'unknown'}.`);
    process.exit(result.status || 1);
  }
}

function runNode(label, args) {
  run(label, process.execPath, args);
}

function runVitest(label, files) {
  runNode(label, [
    vitestCli,
    'run',
    ...files,
    '--pool=forks',
    '--poolOptions.forks.singleFork=true',
  ]);
}

runNode('Public content validation', ['./scripts/validate-public-content.mjs']);
runNode('SEO asset generation', ['./scripts/generate-seo-assets.mjs']);
runNode('Phase 1C-J source audit', ['./scripts/validate-phase1c-j-source-linear.mjs']);

runVitest('Phase 1E focused tests', [
  'src/design/designTokens.test.js',
  'src/components/primitives/primitiveContracts.test.js',
]);

runVitest('Phase 1F focused tests', [
  'src/navigation/routes/routeContract.test.ts',
  'src/navigation/routes/deepLinkIntent.test.ts',
]);

runVitest('Phase 1G focused tests', [
  'src/features/public/PublicMarketingPages.test.jsx',
  'src/features/public/articles/articleRegistry.test.js',
  'src/features/public/articles/articleContentValidation.test.js',
  'src/features/public/publicContentRuntime.test.js',
  'src/legacy-app/seo/routeManifest.test.js',
  'src/lib/pwa/registerServiceWorker.test.js',
  'src/lib/pwa/serviceWorkerRuntime.test.js',
]);

runVitest('Phase 1H focused tests', [
  'src/runtime/auth/authSessionModel.test.ts',
  'src/features/auth/authLoginPresentation.test.ts',
  'src/lib/firebase/auth.test.js',
  'src/lib/firebase/authProviders.test.js',
  'src/lib/firebase/googleAuthFlow.test.js',
  'src/stores/authStore.test.js',
  'src/legacy-app/authLoaderMessages.test.js',
  'src/legacy-app/App.authTransitions.test.jsx',
  'src/platform/auth/authService.native.test.js',
]);

runVitest('Phase 1I protected-feature tests', [
  'src/features/protected/universal/protectedFeatureRegistry.test.ts',
  'src/features/protected/universal/protectedRouteNavigation.test.ts',
  'src/features/profile/ProfileScreen.test.jsx',
  'src/features/quick-log/QuickLogScreen.source.test.jsx',
  'src/features/templates/FoodLibraryScreen.test.jsx',
  'src/features/insights/InsightsScreen.test.jsx',
  'src/features/projection/ProjectionSimulatorScreen.test.jsx',
  'src/features/premium/PremiumPlansScreen.test.jsx',
  'src/features/more/MoreOverlay.test.jsx',
  'src/features/more/PwaInstallHelpScreen.test.jsx',
  'src/features/assisted-entry/BarcodeScannerComposer.test.jsx',
  'src/features/assisted-entry/MealScannerComposer.test.jsx',
  'src/features/admin/AdminScreen.test.jsx',
  'src/features/wiki/FitmacrosWikiScreen.test.jsx',
]);

// These suites touch the real Firebase client. Run each in a fresh Vitest
// process so test-only module reloading cannot initialize Firestore twice.
runVitest('Phase 1I dashboard test', [
  'src/features/dashboard/DashboardScreen.test.jsx',
]);
runVitest('Phase 1I onboarding test', [
  'src/features/profile/OnboardingFlowScreen.test.jsx',
]);
runVitest('Phase 1I history test', [
  'src/features/history/HistoryScreen.test.jsx',
]);

runVitest('Phase 1J focused tests', [
  'src/lib/firebase/paddleBilling.test.js',
  'src/lib/billing/billingRuntime.test.js',
  'src/components/ads/AdSlot.test.jsx',
  'src/lib/ads/adsense.test.js',
  'src/lib/ads/adRuntimeGuards.test.js',
  'src/lib/observability/analytics.test.js',
  'src/lib/observability/transport.test.js',
  'src/features/public/components/PublicBotProtection.test.jsx',
  'src/features/public/lib/publicSubmissionApi.test.js',
]);

runNode('TypeScript', [tscCli, '--noEmit']);
runNode('Native prebuild validation', ['./scripts/validate-expo-native-prebuild.mjs']);

// Source checks already ran above, so the final web gate performs the actual
// export once rather than recursively repeating source validation.
runNode('Expo web static export', [expoCli, 'export', '--platform', 'web']);
runNode('Service worker build stamp', ['./scripts/stamp-service-worker-build.mjs']);
runNode('Expo web export validation', ['./scripts/validate-expo-web-foundation.mjs']);
runNode('Phase 1G static public-content validation', ['./scripts/validate-phase1g-public-web.mjs']);
runNode('PWA asset validation', ['./scripts/validate-pwa-assets.mjs']);
runNode('PWA runtime validation', ['./scripts/validate-pwa-runtime.mjs']);
runNode('PWA install validation', ['./scripts/validate-pwa-install-productization.mjs']);

console.log('\nPhase 1J final linear validation passed.');
