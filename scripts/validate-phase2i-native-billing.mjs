#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const passes = [];
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const check = (condition, message) => (condition ? passes.push(message) : failures.push(message));

function includesAll(relativePath, tokens, label = relativePath) {
  check(exists(relativePath), `${relativePath} exists`);
  if (!exists(relativePath)) return;
  const source = read(relativePath);
  for (const token of tokens) check(source.includes(token), `${label} includes ${token}`);
}

function excludesAll(relativePath, tokens, label = relativePath) {
  if (!exists(relativePath)) return;
  const source = read(relativePath);
  for (const token of tokens) check(!source.includes(token), `${label} excludes ${token}`);
}

console.log('Phase 2I native RevenueCat billing source audit');

const packageJson = JSON.parse(read('package.json'));
check(packageJson.dependencies?.['react-native-purchases'] === '10.9.1', 'RevenueCat React Native SDK is declared at accepted version 10.9.1');
check(!packageJson.dependencies?.['@revenuecat/purchases-capacitor'], 'retired Capacitor RevenueCat SDK is absent');
check(Boolean(packageJson.scripts?.['migration:phase2i:source:validate']), 'Phase 2I source validation script is registered');
check(Boolean(packageJson.scripts?.['migration:phase2i:test']), 'Phase 2I focused test script is registered');
check(Boolean(packageJson.scripts?.['migration:phase2i:validate']), 'Phase 2I dependency-backed validation script is registered');
check(Boolean(packageJson.scripts?.['migration:phase2a2i:source:validate']), 'Phase 2A-2I source composite is registered');

includesAll('src/lib/billing/revenueCatConfig.js', [
  "offeringId: 'default'",
  "entitlementId: 'premium'",
  "monthlyPackageId: '$rc_monthly'",
  "annualPackageId: '$rc_annual'",
  "monthlyProductId: 'fitmacros_premium_monthly'",
  "annualProductId: 'fitmacros_premium_annual'",
  'allowTestStore',
  'testStoreBlocked',
], 'RevenueCat public config contract');

includesAll('src/platform/billing/revenueCatBilling.native.ts', [
  "from 'react-native-purchases'",
  'Purchases.configure({',
  'appUserID: uid',
  'Purchases.logIn(uid)',
  'Purchases.logOut()',
  'Purchases.getOfferings()',
  'Purchases.purchasePackage(selectedPackage)',
  'Purchases.restorePurchases()',
  'PURCHASE_CANCELLED_ERROR',
  'selectRevenueCatOffering',
  'isRevenueCatEntitlementActive',
  "appVariant !== 'production'",
], 'native RevenueCat provider');
excludesAll('src/platform/billing/revenueCatBilling.native.ts', [
  '@revenuecat/purchases-capacitor',
  'Paddle',
  'window.',
  'document.',
  'localStorage',
  '@capacitor/',
], 'native RevenueCat provider');

includesAll('src/platform/billing/billingService.native.ts', [
  "provider: 'revenuecat-react-native'",
  'configureRevenueCatForUser',
  'getRevenueCatNativePlans',
  'purchaseRevenueCatNativePackage',
  'restoreRevenueCatNativePurchases',
  'buildNativeBillingRuntimePolicy',
], 'native billing platform service');

includesAll('src/platform/billing/billingService.contract.ts', [
  "from '@/lib/billing/revenueCatNativeModel'",
  'NativeBillingProviderImplementation',
  'RevenueCatNativeOperationResult',
], 'shared billing service contract');
excludesAll('src/platform/billing/billingService.contract.ts', [
  './revenueCatBilling.native',
  'react-native-purchases',
], 'shared billing service contract');
excludesAll('src/platform/billing/billingService.web.ts', [
  'react-native-purchases',
  'revenueCatBilling.native',
], 'web billing provider isolation');

includesAll('src/lib/billing/billingRuntime.js', [
  "web: 'paddle'",
  "native: 'revenuecat'",
  "entitlement: 'firebase_firestore'",
  'buildNativeBillingRuntimePolicy',
  'canUsePaddleCheckout: false',
  'canUsePaddlePortal: false',
], 'shared billing runtime policy');

includesAll('src/runtime/native/NativeProductRuntime.tsx', [
  "billingService from '@/platform/billing/billingService.native'",
  'provider.configureForUser(uid)',
  'provider.resetUser()',
], 'Firebase UID to RevenueCat identity lifecycle');

includesAll('src/runtime/native/NativeProductRuntime.web.tsx', [
  'PropsWithChildren',
  'return children',
], 'web-safe native runtime counterpart');
excludesAll('src/runtime/native/NativeProductRuntime.web.tsx', [
  'billingService.native',
  'react-native-purchases',
  '@react-native-firebase/',
  'analyticsService.native',
  'observabilityService.native',
], 'web-safe native runtime counterpart');

includesAll('src/features/native/screens/PremiumNativeScreen.tsx', [
  "billingService from '@/platform/billing/billingService.native'",
  'nativeBillingProvider.getPlans(uid)',
  'nativeBillingProvider.purchasePackage({ interval, appUserId: uid })',
  'nativeBillingProvider.restorePurchases({ appUserId: uid })',
  'refreshBillingSnapshot(uid)',
  'backendPremium',
  'RevenueCat Test Store',
  'does not grant durable Premium access directly',
  'What Premium unlocks',
  'getFeatureDefinition',
], 'real native Premium purchase/restore screen');
excludesAll('src/features/native/screens/PremiumNativeScreen.tsx', [
  'openPremiumCheckout',
  'createPremiumPortalSession',
  'Paddle',
  'window.open',
], 'native Premium screen');

includesAll('src/lib/billing/revenueCatNativeModel.ts', [
  'selectRevenueCatOffering',
  'mismatchedProductIds',
  'isRevenueCatEntitlementActive',
  'getRevenueCatUserMessage',
], 'RevenueCat offering/customer model');

includesAll('plugins/withRevenueCatAndroidLaunchMode.cjs', [
  'withAndroidManifest',
  "android:launchMode'] = 'singleTop'",
  'MainActivity',
  'android.intent.action.VIEW',
  'android.intent.category.DEFAULT',
  'android.intent.category.BROWSABLE',
  "'android:scheme': scheme",
  'getConfiguredSchemes',
  'ensureSchemeIntentFilter',
], 'RevenueCat Android launch-mode/deep-link compatibility CNG plugin');
includesAll('app.config.ts', [
  "'./plugins/withRevenueCatAndroidLaunchMode.cjs'",
], 'Expo CNG RevenueCat configuration');

includesAll('src/runtime/config/clientEnvironment.ts', [
  "VITE_REVENUECAT_MONTHLY_PRODUCT_ID: 'EXPO_PUBLIC_REVENUECAT_MONTHLY_PRODUCT_ID'",
  "VITE_REVENUECAT_ANNUAL_PRODUCT_ID: 'EXPO_PUBLIC_REVENUECAT_ANNUAL_PRODUCT_ID'",
], 'RevenueCat Expo public env bridge');

const functionsSource = read('functions/index.js');
check(functionsSource.includes('exports.revenueCatWebhook = onRequest'), 'backend RevenueCat webhook remains implemented');
check(functionsSource.includes('buildRevenueCatSubscriptionSyncPayload'), 'RevenueCat webhook still uses shared normalization helper');
check(functionsSource.includes('revenueCatWebhookAuthorizationSecret'), 'RevenueCat webhook authorization secret remains required');
includesAll('functions/revenueCatBillingHelpers.js', [
  "REVENUECAT_PROVIDER = 'revenuecat'",
  "DEFAULT_REVENUECAT_ENTITLEMENT_ID = 'premium'",
  'buildRevenueCatSubscriptionSyncPayload',
  "source: 'backend'",
  "accessDecisionSource: 'revenuecat_webhook'",
], 'backend RevenueCat entitlement normalization');

const nativeBillingFiles = [
  'src/platform/billing/revenueCatBilling.native.ts',
  'src/platform/billing/billingService.native.ts',
  'src/features/native/screens/PremiumNativeScreen.tsx',
];
for (const file of nativeBillingFiles) {
  excludesAll(file, ['@revenuecat/purchases-capacitor', '@capacitor/', 'window.', 'document.'], `${file} native-only boundary`);
}

check(!exists('ios'), 'generated root ios/ is absent');
check(!exists('android'), 'generated root android/ is absent');

for (const message of passes) console.log(`PASS ${message}`);
if (failures.length) {
  console.error(`\nPhase 2I native RevenueCat billing source audit failed (${failures.length}):`);
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}

console.log('\nPhase 2I native RevenueCat billing source audit passed.');
console.log('Verified: RevenueCat React Native SDK ownership, Firebase UID identity, configured offering/package/product contracts, real native purchase/restore UI, Firestore entitlement authority, webhook preservation, production Test Store fail-closed behavior, and CNG-owned Android purchase launch mode.');
console.log('Dependency/lock reconciliation, strict TypeScript/focused tests, clean CNG/native builds, real App Store/Google Play product setup, sandbox/test-track purchases/restores, production webhook configuration/deployment, and store-device QA remain deferred evidence.');
