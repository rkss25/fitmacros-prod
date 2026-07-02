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
const devDependencies = packageJson.devDependencies || {};
const scripts = packageJson.scripts || {};

assert(
  scripts['native:phase5a:validate'] === 'npm run native:phase4:validate && node ./scripts/validate-native-phase-05a.mjs',
  'package.json must expose native:phase5a:validate after Phase 4 validation.'
);
assert(
  scripts['native:phase5:validate'] === 'npm run native:phase5a:validate',
  'package.json must expose native:phase5:validate as the current Phase 5 aggregate validator.'
);
assert(!dependencies['react-native-purchases'], 'Phase 5A must not install react-native-purchases before native purchase activation is approved.');
assert(!dependencies['cordova-plugin-purchases'], 'Phase 5A must not install a RevenueCat native plugin before Phase 5B is approved.');
assert(!devDependencies['react-native-purchases'], 'Phase 5A must not install RevenueCat as a dev dependency.');

for (const requiredPath of [
  'src/lib/billing/billingRuntime.js',
  'src/lib/billing/revenueCatConfig.js',
  'src/lib/billing/billingRuntime.test.js',
  'src/features/premium/PremiumPlansScreen.jsx',
  'src/features/premium/PremiumPlansScreen.test.jsx',
  'src/features/profile/components/ProfileSubscriptionSection.jsx',
  'src/features/profile/components/ProfileSubscriptionSection.test.jsx',
  'docs/updates/mobile/native-phase-5-billing-separation.md',
]) {
  assert(existsSync(resolve(root, requiredPath)), `Missing Phase 5A billing separation file: ${requiredPath}`);
}

includes('src/lib/billing/billingRuntime.js', "web: 'paddle'", 'Billing runtime policy must preserve Paddle as the web/PWA billing provider.');
includes('src/lib/billing/billingRuntime.js', "native: 'revenuecat'", 'Billing runtime policy must document RevenueCat as the planned native billing provider.');
includes('src/lib/billing/billingRuntime.js', "entitlement: 'firebase_firestore'", 'Billing runtime policy must keep Firebase/Firestore as the shared entitlement provider.');
includes('src/lib/billing/billingRuntime.js', 'canUsePaddleCheckout: !isNative', 'Billing runtime policy must block Paddle checkout in native runtime.');
includes('src/lib/billing/billingRuntime.js', 'canUsePaddlePortal: !isNative', 'Billing runtime policy must block Paddle portal in native runtime.');
includes('src/lib/billing/billingRuntime.js', 'canStartNativePurchase: false', 'Phase 5A must not activate native purchases.');
includes('src/lib/billing/billingRuntime.js', 'Use the web app to start or manage Premium while native billing is being prepared.', 'Native billing feedback must avoid claiming purchases work.');

for (const envKey of [
  'VITE_REVENUECAT_IOS_PUBLIC_API_KEY',
  'VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY',
  'VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID',
  'VITE_REVENUECAT_IOS_PREMIUM_MONTHLY_PRODUCT_ID',
  'VITE_REVENUECAT_IOS_PREMIUM_ANNUAL_PRODUCT_ID',
  'VITE_REVENUECAT_ANDROID_PREMIUM_MONTHLY_PRODUCT_ID',
  'VITE_REVENUECAT_ANDROID_PREMIUM_ANNUAL_PRODUCT_ID',
]) {
  includes('src/lib/billing/revenueCatConfig.js', envKey, `RevenueCat config scaffold must define ${envKey}.`);
}
includes('src/lib/billing/revenueCatConfig.js', 'configured: missingKeys.length === 0', 'RevenueCat config must report readiness from explicit missing values.');

includes('src/features/premium/PremiumPlansScreen.jsx', 'getBillingRuntimePolicy', 'Premium screen must use the shared billing runtime policy.');
includes('src/features/premium/PremiumPlansScreen.jsx', 'if (!billingPolicy.canUsePaddleCheckout)', 'Premium checkout handler must block native Paddle checkout before calling Paddle.');
includes('src/features/premium/PremiumPlansScreen.jsx', 'if (!billingPolicy.canUsePaddlePortal)', 'Premium manage handler must block native Paddle portal before calling Paddle.');
includes('src/features/premium/PremiumPlansScreen.jsx', 'NATIVE_BILLING_COPY.description', 'Premium screen must show native billing placeholder copy.');
includes('src/features/premium/PremiumPlansScreen.test.jsx', 'blocks Paddle checkout in Capacitor native runtime', 'Premium tests must prove native checkout does not call Paddle.');
includes('src/features/premium/PremiumPlansScreen.test.jsx', 'blocks Paddle portal for premium users in Capacitor native runtime', 'Premium tests must prove native portal does not call Paddle.');
notIncludes('src/features/premium/PremiumPlansScreen.jsx', '<TitleTag className={styles.sectionTitle}>{title}</TitleTag>\n        <TitleTag className={styles.sectionTitle}>{title}</TitleTag>', 'Premium SectionIntro must not duplicate headings in the touched billing scope.');

includes('src/features/profile/components/ProfileSubscriptionSection.jsx', 'getBillingRuntimePolicy', 'Profile subscription section must use the shared billing runtime policy.');
includes('src/features/profile/components/ProfileSubscriptionSection.jsx', 'if (!billingPolicy.canUsePaddlePortal)', 'Profile subscription section must block native Paddle portal before opening windows.');
includes('src/features/profile/components/ProfileSubscriptionSection.jsx', 'Synced account access', 'Profile subscription section must avoid Paddle-specific billing-cycle copy in native runtime.');
includes('src/features/profile/components/ProfileSubscriptionSection.test.jsx', 'blocks the Paddle portal action inside Capacitor native runtime', 'Profile subscription tests must prove native portal guard behavior.');

notIncludes('src/lib/firebase/paddleBilling.js', 'revenuecat', 'Paddle frontend boundary must not import or call RevenueCat in Phase 5A.');
notIncludes('functions/index.js', 'revenuecat', 'Functions must not add RevenueCat entitlement writes in Phase 5A.');
notIncludes('functions/.env', 'REVENUECAT', 'Functions env must not receive RevenueCat server config in Phase 5A.');
assert(!/^PADDLE_ALLOWED_ORIGINS=.*capacitor:\/\/localhost/m.test(read('functions/.env')), 'Paddle allowed origins must stay web-only and must not include capacitor://localhost.');

const phaseDoc = read('docs/updates/mobile/native-phase-5-billing-separation.md');
for (const phrase of [
  'Phase 5A native billing separation guardrails are implemented',
  'Paddle remains the web/PWA billing provider',
  'RevenueCat is documented as the planned native billing provider',
  'Native purchases are not active in Phase 5A',
  'users/{uid}/entitlements/premium',
  'Manual PWA/iOS/Android testing deferred',
]) {
  assert(phaseDoc.includes(phrase), `Phase 5A doc must record: ${phrase}`);
}

includes('CHANGELOG.md', 'Native Phase 5A billing separation guardrails', 'CHANGELOG.md must record the Phase 5A billing separation update.');

if (failures.length) {
  console.error('Native Phase 5A billing separation validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Native Phase 5A billing separation validation passed.');
