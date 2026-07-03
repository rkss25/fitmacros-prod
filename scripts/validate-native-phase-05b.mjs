#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const failures = [];

function read(relativePath) {
  const absolutePath = resolve(root, relativePath);
  if (!existsSync(absolutePath)) {
    failures.push(`Missing file: ${relativePath}`);
    return '';
  }

  return readFileSync(absolutePath, 'utf8');
}

function readJson(relativePath) {
  const text = read(relativePath);
  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch (error) {
    failures.push(`Invalid JSON in ${relativePath}: ${error.message}`);
    return {};
  }
}

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function includes(file, fragment, message = `${file} must include ${fragment}`) {
  assert(read(file).includes(fragment), message);
}

function notIncludes(file, fragment, message = `${file} must not include ${fragment}`) {
  assert(!read(file).includes(fragment), message);
}

const packageJson = readJson('package.json');
const dependencies = packageJson.dependencies || {};
const scripts = packageJson.scripts || {};

assert(dependencies['@revenuecat/purchases-capacitor'], 'package.json must install the official @revenuecat/purchases-capacitor SDK.');
assert(scripts['native:phase5b:validate'] === 'npm run native:phase5a:validate && node ./scripts/validate-native-phase-05b.mjs', 'package.json must expose native:phase5b:validate.');
assert(scripts['native:phase5:validate'] === 'npm run native:phase5b:validate', 'native:phase5:validate must aggregate through Phase 5B.');
assert(scripts['repo:zip-local'] === 'bash ./scripts/package-local-repo-zip.sh', 'package.json must expose repo:zip-local.');

for (const requiredPath of [
  'src/lib/billing/revenueCatNativeBilling.js',
  'src/lib/billing/revenueCatNativeBilling.test.js',
  'scripts/package-local-repo-zip.sh',
  'scripts/validate-native-phase-05b.mjs',
]) {
  assert(existsSync(resolve(root, requiredPath)), `Missing Phase 5B file: ${requiredPath}`);
}

for (const envPath of ['.env', '.env.development']) {
  includes(envPath, 'VITE_REVENUECAT_TEST_STORE_API_KEY=', `${envPath} must include the RevenueCat Test Store public SDK key.`);
  includes(envPath, 'VITE_REVENUECAT_OFFERING_ID=default', `${envPath} must point to the default RevenueCat offering.`);
  includes(envPath, 'VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID=premium', `${envPath} must point to the premium entitlement.`);
  includes(envPath, 'VITE_REVENUECAT_MONTHLY_PACKAGE_ID=$rc_monthly', `${envPath} must point to the monthly RevenueCat package.`);
  includes(envPath, 'VITE_REVENUECAT_ANNUAL_PACKAGE_ID=$rc_annual', `${envPath} must point to the annual RevenueCat package.`);
}

includes('src/lib/billing/revenueCatNativeBilling.js', "import('@revenuecat/purchases-capacitor')", 'RevenueCat SDK import must stay dynamic inside the native service boundary.');
includes('src/lib/billing/revenueCatNativeBilling.js', 'getIsCapacitorNativeContext', 'RevenueCat service must guard native runtime before SDK configuration.');
includes('src/lib/billing/revenueCatNativeBilling.js', 'Purchases.configure', 'RevenueCat service must configure the SDK inside the service layer.');
includes('src/lib/billing/revenueCatNativeBilling.js', 'Purchases.getOfferings', 'RevenueCat service must fetch offerings through the SDK.');
includes('src/lib/billing/revenueCatNativeBilling.js', 'purchasePackage', 'RevenueCat service must purchase selected packages through the SDK.');
includes('src/lib/billing/revenueCatNativeBilling.js', 'restorePurchases', 'RevenueCat service must expose user-triggered restore purchases.');
includes('src/lib/billing/revenueCatNativeBilling.js', 'summarizeCustomerInfo', 'RevenueCat service must summarize customer info without direct Firestore writes.');
notIncludes('src/lib/billing/revenueCatNativeBilling.js', 'setDoc(', 'RevenueCat client service must not write Firestore entitlements.');
notIncludes('src/lib/billing/revenueCatNativeBilling.js', 'updateDoc(', 'RevenueCat client service must not update Firestore entitlements.');
notIncludes('src/lib/billing/revenueCatNativeBilling.js', 'collection(', 'RevenueCat client service must not write Firestore entitlement collections.');

includes('src/features/premium/PremiumPlansScreen.jsx', 'fetchRevenueCatNativeOfferings', 'Premium screen must consume native offerings through the billing service.');
includes('src/features/premium/PremiumPlansScreen.jsx', 'purchaseRevenueCatNativePackage', 'Premium screen must start native purchases through the billing service.');
includes('src/features/premium/PremiumPlansScreen.jsx', 'restoreRevenueCatNativePurchases', 'Premium screen must expose native restore purchases.');
includes('src/features/premium/PremiumPlansScreen.jsx', "const MONTHLY_PRICE = '$4.99'", 'Premium screen fallback monthly price must match dashboard pricing.');
includes('src/features/premium/PremiumPlansScreen.jsx', "const ANNUAL_PRICE = '$39.99'", 'Premium screen fallback annual price must match dashboard pricing.');
includes('src/features/public/growthPageContent.js', "price: '$4.99'", 'Public pricing monthly copy must match dashboard pricing.');
includes('src/features/public/growthPageContent.js', "annualPrice: '$39.99'", 'Public pricing annual copy must match dashboard pricing.');
notIncludes('src/features/premium/PremiumPlansScreen.jsx', 'VITE_REVENUECAT', 'Premium UI must not read RevenueCat env keys directly.');

includes('docs/dev-rule/development-session-rules.md', 'npm run repo:zip-local', 'Development rules must document local repo ZIP packaging.');
includes('docs/README.md', 'updates/mobile/native-phase-5-billing-separation.md', 'Docs map must include the Phase 5 billing doc.');
includes('README.md', 'npm run repo:zip-local', 'README must list the local repo ZIP command.');
includes('CHANGELOG.md', 'Native Phase 5B RevenueCat Test Store integration', 'CHANGELOG must record Phase 5B.');

if (failures.length) {
  console.error('Native Phase 5B RevenueCat validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Native Phase 5B RevenueCat validation passed.');
