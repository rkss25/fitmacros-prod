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
const scripts = packageJson.scripts || {};

assert(
  scripts['native:phase5a:validate'] === 'npm run native:phase4:validate && node ./scripts/validate-native-phase-05a.mjs',
  'package.json must expose native:phase5a:validate after Phase 4 validation.'
);
assert(
  scripts['native:phase5:validate'] === 'npm run native:phase5b:validate',
  'package.json must expose native:phase5:validate as the current Phase 5 aggregate validator.'
);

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
  assert(existsSync(resolve(root, requiredPath)), `Missing Phase 5 billing separation file: ${requiredPath}`);
}

includes('src/lib/billing/billingRuntime.js', "web: 'paddle'", 'Billing runtime policy must preserve Paddle as the web/PWA billing provider.');
includes('src/lib/billing/billingRuntime.js', "native: 'revenuecat'", 'Billing runtime policy must document RevenueCat as the native billing provider.');
includes('src/lib/billing/billingRuntime.js', "entitlement: 'firebase_firestore'", 'Billing runtime policy must keep Firebase/Firestore as the shared entitlement provider.');
includes('src/lib/billing/billingRuntime.js', 'canUsePaddleCheckout: !isNative', 'Billing runtime policy must block Paddle checkout in native runtime.');
includes('src/lib/billing/billingRuntime.js', 'canUsePaddlePortal: !isNative', 'Billing runtime policy must block Paddle portal in native runtime.');
includes('src/lib/billing/billingRuntime.js', 'canStartNativePurchase: isNative && revenueCatStatus.configured', 'Phase 5B must activate native purchase capability only in configured native runtime.');
includes('src/lib/billing/billingRuntime.js', 'Native checkout is not ready yet. Use web checkout while native billing is being configured.', 'Native billing feedback must avoid granting entitlement or calling Paddle.');

for (const envKey of [
  'VITE_REVENUECAT_TEST_STORE_API_KEY',
  'VITE_REVENUECAT_IOS_PUBLIC_API_KEY',
  'VITE_REVENUECAT_ANDROID_PUBLIC_API_KEY',
  'VITE_REVENUECAT_OFFERING_ID',
  'VITE_REVENUECAT_PREMIUM_ENTITLEMENT_ID',
  'VITE_REVENUECAT_MONTHLY_PACKAGE_ID',
  'VITE_REVENUECAT_ANNUAL_PACKAGE_ID',
]) {
  includes('src/lib/billing/revenueCatConfig.js', envKey, `RevenueCat config must define ${envKey}.`);
}
includes('src/lib/billing/revenueCatConfig.js', 'configured: missingKeys.length === 0', 'RevenueCat config must report readiness from explicit missing values.');

includes('src/features/premium/PremiumPlansScreen.jsx', 'getBillingRuntimePolicy', 'Premium screen must use the shared billing runtime policy.');
includes('src/features/premium/PremiumPlansScreen.jsx', 'if (billingPolicy.isNativeBillingRuntime)', 'Premium checkout handler must branch through native billing before Paddle.');
includes('src/features/premium/PremiumPlansScreen.jsx', 'if (!billingPolicy.canUsePaddleCheckout)', 'Premium checkout handler must still block non-web Paddle checkout before calling Paddle.');
includes('src/features/premium/PremiumPlansScreen.jsx', 'if (!billingPolicy.canUsePaddlePortal)', 'Premium manage handler must still block non-web Paddle portal before calling Paddle.');
includes('src/features/premium/PremiumPlansScreen.test.jsx', 'blocks Paddle checkout in Capacitor native runtime', 'Premium tests must prove native checkout does not call Paddle.');
includes('src/features/premium/PremiumPlansScreen.test.jsx', 'blocks Paddle portal for premium users in Capacitor native runtime', 'Premium tests must prove native portal guard behavior.');
notIncludes('src/features/premium/PremiumPlansScreen.jsx', '<TitleTag className={styles.sectionTitle}>{title}</TitleTag>\n        <TitleTag className={styles.sectionTitle}>{title}</TitleTag>', 'Premium SectionIntro must not duplicate headings in the touched billing scope.');

includes('src/features/profile/components/ProfileSubscriptionSection.jsx', 'getBillingRuntimePolicy', 'Profile subscription section must use the shared billing runtime policy.');
includes('src/features/profile/components/ProfileSubscriptionSection.jsx', 'if (!billingPolicy.canUsePaddlePortal)', 'Profile subscription section must block native Paddle portal before opening windows.');
includes('src/features/profile/components/ProfileSubscriptionSection.jsx', 'Synced account access', 'Profile subscription section must avoid Paddle-specific billing-cycle copy in native runtime.');
includes('src/features/profile/components/ProfileSubscriptionSection.test.jsx', 'blocks the Paddle portal action inside Capacitor native runtime', 'Profile subscription tests must prove native portal guard behavior.');

notIncludes('src/lib/firebase/paddleBilling.js', 'revenuecat', 'Paddle frontend boundary must not import or call RevenueCat.');
includes('functions/index.js', 'exports.revenueCatWebhook', 'Functions must expose the backend RevenueCat webhook for durable entitlement sync.');
includes('functions/index.js', 'REVENUECAT_WEBHOOK_AUTHORIZATION', 'RevenueCat webhook must be protected by a Firebase Function secret.');
includes('functions/index.js', 'buildRevenueCatSubscriptionSyncPayload', 'RevenueCat entitlement writes must flow through the shared server normalizer.');
notIncludes('functions/.env', 'REVENUECAT_WEBHOOK_AUTHORIZATION=', 'Functions env must not commit the RevenueCat webhook authorization secret value.');
assert(!/^PADDLE_ALLOWED_ORIGINS=.*capacitor:\/\/localhost/m.test(read('functions/.env')), 'Paddle allowed origins must stay web-only and must not include capacitor://localhost.');

const phaseDoc = read('docs/updates/mobile/native-phase-5-billing-separation.md');
for (const phrase of [
  'Paddle remains the web/PWA billing provider',
  'RevenueCat is the native billing provider',
  'users/{uid}/entitlements/premium',
  'Client UI still does not write premium entitlement documents directly',
]) {
  assert(phaseDoc.includes(phrase), `Phase 5 doc must record: ${phrase}`);
}

includes('CHANGELOG.md', 'Native Phase 5B RevenueCat Test Store integration', 'CHANGELOG.md must record the Phase 5B RevenueCat update.');

if (failures.length) {
  console.error('Native Phase 5 billing separation validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Native Phase 5 billing separation validation passed.');
