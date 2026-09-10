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

const requirements = [1, 2, 3, 4, 5, 6];
const phaseDoc = 'docs/migration/react-native/PHASE-1J-WEB-INTEGRATIONS.md';
assert(exists(phaseDoc), `Missing Phase 1J evidence ledger: ${phaseDoc}`);
if (exists(phaseDoc)) {
  const source = read(phaseDoc);
  for (const requirement of requirements) {
    assert(source.includes(`| ${requirement} |`), `Phase 1J evidence ledger is missing controlling item ${requirement}.`);
  }
}

// 1. Paddle stays web-only behind BillingService.web while backend entitlement ownership remains untouched.
for (const file of [
  'src/platform/billing/billingService.contract.ts',
  'src/platform/billing/billingService.web.ts',
  'src/platform/billing/billingService.native.ts',
]) {
  assert(exists(file), `Missing Phase 1J billing boundary: ${file}`);
}
const billingWeb = read('src/platform/billing/billingService.web.ts');
const billingNative = read('src/platform/billing/billingService.native.ts');
assert(billingWeb.includes("from '@/lib/firebase/paddleBilling'"), 'BillingService.web must delegate to the current Paddle web owner.');
assert(billingWeb.includes("provider: 'paddle'"), 'BillingService.web must identify Paddle as the active web provider.');
assert(billingNative.includes("provider: 'revenuecat-react-native'"), 'BillingService.native must reserve RevenueCat React Native rather than Paddle.');
assert(!billingNative.includes('paddleBilling') && !billingNative.includes('paddle.com'), 'BillingService.native must not contain Paddle browser provider code.');
for (const file of [
  'src/features/premium/PremiumPlansScreen.jsx',
  'src/features/profile/components/ProfileSubscriptionSection.jsx',
]) {
  const source = read(file);
  assert(source.includes('billingService.web'), `${file} must route Paddle provider calls through BillingService.web.`);
  assert(!source.includes('lib/firebase/paddleBilling'), `${file} must not bypass BillingService.web with a direct Paddle provider import.`);
}

// 2. AdSense stays web-only behind AdsService.web + a platform renderer; product gates remain in current policy owners.
for (const file of [
  'src/platform/ads/adsService.web.ts',
  'src/platform/ads/adsService.native.ts',
  'src/components/ads/AdPlacement.web.tsx',
  'src/components/ads/AdPlacement.native.tsx',
]) {
  assert(exists(file), `Missing Phase 1J ads boundary: ${file}`);
}
const adSlot = read('src/components/ads/AdSlot.jsx');
assert(adSlot.includes('adsService.web'), 'AdSlot must access the AdSense provider through AdsService.web.');
assert(!adSlot.includes('lib/ads/adsense') && !adSlot.includes('lib/ads/adRuntimeGuards'), 'AdSlot must not bypass AdsService.web for provider/runtime-guard functions.');
const adPlacementNative = read('src/components/ads/AdPlacement.native.tsx');
for (const forbidden of ['AdSlot', 'adsense', 'adsbygoogle', '<ins', 'window.', 'document.']) {
  assert(!adPlacementNative.includes(forbidden), `Native AdPlacement must not contain web AdSense runtime (${forbidden}).`);
}
for (const file of [
  'src/features/dashboard/DashboardScreen.jsx',
  'src/features/history/HistoryScreen.jsx',
  'src/features/quick-log/QuickLogScreen.jsx',
  'src/features/templates/FoodLibraryScreen.jsx',
  'src/features/insights/InsightsScreen.jsx',
]) {
  const source = read(file);
  assert(source.includes('AdPlacement.web'), `${file} must use the explicit web ad renderer in the transitional web runtime.`);
}

// 3. Cloudflare Turnstile/public submission stays web-specific and the Expo Contact route restores the live form.
for (const file of [
  'src/platform/bot-protection/botProtectionService.contract.ts',
  'src/platform/bot-protection/botProtectionService.web.ts',
  'src/platform/bot-protection/botProtectionService.native.ts',
]) {
  assert(exists(file), `Missing Phase 1J bot-protection boundary: ${file}`);
}
const botWeb = read('src/platform/bot-protection/botProtectionService.web.ts');
const botNative = read('src/platform/bot-protection/botProtectionService.native.ts');
assert(botWeb.includes("provider: 'cloudflare-turnstile'"), 'Web bot-protection adapter must preserve Cloudflare Turnstile.');
assert(botNative.includes("provider: 'turnstile-web-only'"), 'Native bot-protection adapter must explicitly no-op the web-only Turnstile provider.');
assert(!botNative.includes('challenges.cloudflare.com') && !botNative.includes('window.') && !botNative.includes('document.'), 'Native bot-protection boundary must not contain Turnstile browser runtime.');
for (const file of [
  'src/features/public/components/PublicBotProtection.jsx',
  'src/features/public/components/ContactForm.jsx',
  'src/features/public/components/FeedbackForm.jsx',
]) {
  assert(read(file).includes('botProtectionService.web'), `${file} must use the web bot-protection adapter.`);
}
const publicRoute = read('src/features/public/universal/PublicRouteScreen.web.tsx');
assert(publicRoute.includes("import ContactForm from '@/features/public/components/ContactForm'"), 'Expo public web route must restore the current Contact form in Phase 1J.');
assert(publicRoute.includes("return <ContactForm />"), 'Expo /contact must render the provider-backed current Contact form.');
assert(!publicRoute.includes('Until Phase 1J restores'), 'Phase 1G Contact provider deferral copy must be removed after Phase 1J implementation.');

// 4. GA4 remains consent-gated behind the web analytics adapter and shared event definitions.
const analytics = read('src/lib/observability/analytics.js');
const analyticsWeb = read('src/platform/analytics/analyticsService.web.ts');
assert(analytics.includes('export function initAnalyticsRuntime()'), 'Analytics owner must expose an explicit consent/runtime initializer for the web adapter.');
assert(analytics.includes('canTrackAnalytics()'), 'Analytics dispatch must preserve consent gating.');
assert(analytics.includes('getAnalyticsEventDefinition') && analytics.includes('shouldPublishEventToGa'), 'Analytics dispatch must remain driven by the shared event catalog.');
assert(analyticsWeb.includes('initAnalyticsRuntime'), 'AnalyticsService.web must expose the current GA4 runtime initializer.');
const webBootstrap = read('src/web/pwa/WebPlatformBootstrap.web.tsx');
assert(webBootstrap.includes('initializeWebPlatformIntegrations'), 'Expo web bootstrap must initialize web-only integrations through the Phase 1J runtime owner.');
const htmlRoot = read('src/app/+html.tsx');
for (const forbidden of ['googletagmanager.com/gtag/js', 'pagead2.googlesyndication.com/pagead/js/adsbygoogle']) {
  assert(!htmlRoot.includes(forbidden), `+html.tsx must not unconditionally bootstrap consent-gated provider script: ${forbidden}`);
}

// 5. Sentry/web observability is isolated behind a web adapter and shares env/version release identity.
for (const file of [
  'src/platform/observability/observabilityService.contract.ts',
  'src/platform/observability/observabilityService.web.ts',
  'src/platform/observability/observabilityService.native.ts',
  'src/platform/observability/observabilitySink.ts',
]) {
  assert(exists(file), `Missing Phase 1J observability boundary: ${file}`);
}
const transport = read('src/lib/observability/transport.js');
assert(transport.includes('captureConfiguredObservabilityRecord'), 'Shared observability transport must publish through the provider-neutral configured sink.');
assert(!transport.includes("from './sentry'"), 'Shared observability transport must not directly import the browser Sentry provider.');
const sentry = read('src/lib/observability/sentry.js');
assert(sentry.includes('environment: runtimeConfig.app.env'), 'Sentry web provider must preserve the shared environment identity.');
assert(sentry.includes('release: runtimeConfig.app.version'), 'Sentry web provider must preserve the shared release/version identity.');
const observabilityContext = read('src/lib/observability/context.js');
assert(observabilityContext.includes('appEnv: runtimeConfig.app.env'), 'Observability context must use the same app environment identity as Sentry.');
assert(observabilityContext.includes('appVersion: runtimeConfig.app.version'), 'Observability context must use the same app version identity as Sentry.');

// 6. One web-only integration owner may import browser providers; universal/native paths must not.
const webRuntimePath = 'src/platform/web-integrations/webIntegrationRuntime.web.ts';
assert(exists(webRuntimePath), `Missing Phase 1J web integration owner: ${webRuntimePath}`);
const webRuntime = read(webRuntimePath);
for (const required of [
  'billingService.web',
  'adsService.web',
  'analyticsService.web',
  'botProtectionService.web',
  'observabilityService.web',
  'configureObservabilitySink',
]) {
  assert(webRuntime.includes(required), `Phase 1J web integration owner is missing ${required}.`);
}
assert(webRuntime.includes('analyticsService.implementation?.initAnalyticsRuntime()'), 'Phase 1J web integration runtime must start analytics through the AnalyticsService.web initializer contract.');
for (const forbidden of ['@react-native-firebase', 'react-native-purchases', '@revenuecat/purchases-capacitor', 'expo-camera', 'expo-notifications']) {
  assert(!webRuntime.includes(forbidden), `Phase 1J web integration owner must not import native provider/runtime code (${forbidden}).`);
}

const nativeAndUniversalFiles = [
  'src/app/_layout.tsx',
  'src/web/pwa/WebPlatformBootstrap.native.tsx',
  'src/platform/billing/billingService.native.ts',
  'src/platform/ads/adsService.native.ts',
  'src/platform/analytics/analyticsService.native.ts',
  'src/platform/bot-protection/botProtectionService.native.ts',
  'src/platform/observability/observabilityService.native.ts',
  'src/platform/observability/observabilitySink.ts',
  'src/components/ads/AdPlacement.native.tsx',
  'src/features/protected/universal/AuthenticatedFeatureRouteScreen.native.tsx',
];
for (const file of nativeAndUniversalFiles) {
  const source = read(file);
  for (const forbidden of [
    'paddle.com',
    'paddleBilling',
    'adsbygoogle',
    'googlesyndication',
    'googletagmanager',
    'challenges.cloudflare.com',
    '@/lib/observability/sentry',
    'window.',
    'document.',
  ]) {
    assert(!source.includes(forbidden), `${file} must not leak web-only provider/runtime token: ${forbidden}`);
  }
}

const expoWebBootstrap = read('src/web/pwa/WebPlatformBootstrap.web.tsx');
assert(expoWebBootstrap.includes('webIntegrationRuntime.web'), 'Expo web bootstrap must use the Phase 1J web integration owner.');
assert(!expoWebBootstrap.includes('@/lib/observability/sentry'), 'Expo web bootstrap must not bypass the Phase 1J observability adapter.');

const pkg = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));
const rootLock = lock.packages?.[''];
const reanimatedLock = lock.packages?.['node_modules/react-native-reanimated'];
const workletsLock = lock.packages?.['node_modules/react-native-worklets'];
const uuidLock = lock.packages?.['node_modules/uuid'];
assert(pkg.dependencies?.['react-native-reanimated'] === '4.5.1', `Expo SDK 57 must pin react-native-reanimated 4.5.1; found ${pkg.dependencies?.['react-native-reanimated'] || 'missing'}.`);
assert(pkg.dependencies?.['react-native-worklets'] === '0.10.1', `Expo SDK 57 must pin react-native-worklets 0.10.1; found ${pkg.dependencies?.['react-native-worklets'] || 'missing'}.`);
assert(rootLock?.dependencies?.['react-native-reanimated'] === '4.5.1', 'package-lock root must preserve the direct react-native-reanimated 4.5.1 pin.');
assert(rootLock?.dependencies?.['react-native-worklets'] === '0.10.1', 'package-lock root must preserve the direct react-native-worklets 0.10.1 pin.');
assert(reanimatedLock?.version === '4.5.1', `package-lock.json must resolve react-native-reanimated to 4.5.1; found ${reanimatedLock?.version || 'missing'}.`);
assert(workletsLock?.version === '0.10.1', `package-lock.json must resolve react-native-worklets to 0.10.1; found ${workletsLock?.version || 'missing'}.`);
assert(reanimatedLock?.peerDependencies?.['react-native-worklets'] === '0.10.x', 'Pinned Reanimated must retain the Expo-compatible 0.10.x Worklets peer contract.');
assert(!reanimatedLock?.peer && !workletsLock?.peer, 'Reanimated and Worklets must be explicit root dependencies, not incidental peer-only lock entries.');
assert(pkg.overrides?.xcode?.uuid === '11.1.1', 'Root package.json must pin xcode -> uuid 11.1.1 so Expo SDK 57 does not install deprecated uuid 7 transitively.');
assert(uuidLock?.version === '11.1.1', `package-lock.json must resolve the xcode uuid override to 11.1.1; found ${uuidLock?.version || 'missing'}.`);
assert(!uuidLock?.deprecated, 'Patched uuid lock entry must not retain the old deprecation marker.');
for (const script of [
  'migration:phase1j:source:validate',
  'migration:phase1j:test',
  'migration:phase1j:validate',
]) {
  assert(Boolean(pkg.scripts?.[script]), `package.json is missing Phase 1J script ${script}.`);
}

if (failures.length) {
  console.error('Master-plan Phase 1J web-integration source validation failed:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Master-plan Phase 1J web-integration source validation passed.');
console.log('Verified: Paddle/AdSense/Turnstile/GA4/Sentry web ownership, live Expo Contact submission surface, consent/event-catalog boundaries, provider-neutral observability sink, and browser-provider isolation from native/universal paths.');
