#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (relativePath) => {
  try { return fs.readFileSync(path.join(root, relativePath), 'utf8'); }
  catch { failures.push(`Missing file: ${relativePath}`); return ''; }
};
const readJson = (relativePath) => {
  const text = read(relativePath);
  if (!text) return {};
  try { return JSON.parse(text); }
  catch (error) { failures.push(`Invalid JSON in ${relativePath}: ${error.message}`); return {}; }
};
const assert = (condition, message) => { if (!condition) failures.push(message); };
const includes = (relativePath, fragment, message) => assert(read(relativePath).includes(fragment), message);

const packageJson = readJson('package.json');
const functionsPackage = readJson('functions/package.json');
const previewVercel = readJson('vercel.expo-preview.json');
const scripts = packageJson.scripts || {};
const gitignore = read('.gitignore');
const easIgnore = read('.easignore');

assert(scripts['release:validate'] === 'node ./scripts/validate-phase1m-cutover-readiness.mjs && tsc --noEmit', 'release:validate must use the direct lightweight Phase 1M readiness gate.');
assert(scripts['release:validate:extended'], 'An explicit extended release diagnostic must remain available.');
assert(scripts['web:build'] === 'node ./scripts/build-expo-web.mjs', 'web:build must use the repo-owned linear Expo static export pipeline.');
includes('scripts/build-expo-web.mjs', "'export', '--platform', 'web'", 'Expo web build must perform static export.');
assert(scripts['web:preview'] === 'node ./scripts/serve-static-web.mjs', 'web:preview must serve exported dist through the repo-owned preview server.');
assert(scripts['deployment:validate'] === 'node ./scripts/validate-deployment-workflows.mjs', 'deployment:validate must remain available.');
assert(scripts['firebase:verify:backend'] === 'bash ./scripts/verify-firebase-backend.sh', 'firebase:verify:backend must remain available.');

assert(previewVercel.buildCommand === 'npm run web:build', 'Expo Vercel preview must build with npm run web:build.');
assert(previewVercel.outputDirectory === 'dist', 'Expo Vercel preview output must be dist.');
assert(previewVercel.cleanUrls === true, 'Expo Vercel preview must use clean URLs.');

for (const ignoreRule of ['/ios', '/android']) {
  assert(gitignore.split(/\r?\n/).includes(ignoreRule), `.gitignore must ignore generated ${ignoreRule.slice(1)}/.`);
  assert(easIgnore.split(/\r?\n/).includes(ignoreRule), `.easignore must exclude generated ${ignoreRule.slice(1)}/.`);
}

assert(functionsPackage.dependencies?.['firebase-admin'], 'functions/package.json must declare firebase-admin.');
assert(functionsPackage.dependencies?.['firebase-functions'], 'functions/package.json must declare firebase-functions.');
assert(functionsPackage.overrides?.protobufjs === '7.6.5', 'functions/package.json must retain the reviewed protobufjs override.');

includes('app.config.ts', "bundleIdentifier: variant.applicationId", 'Expo config must own iOS bundle identifiers.');
includes('app.config.ts', 'package: variant.applicationId', 'Expo config must own Android application ids.');
includes('app.config.ts', "plugins: ['expo-router', 'expo-dev-client']", 'Expo config must retain the approved plugins.');
includes('scripts/validate-expo-native-prebuild.mjs', 'prebuild', 'Native CNG validation must remain available.');
includes('functions/index.js', 'exports.revenueCatWebhook', 'RevenueCat webhook must remain exported.');
includes('functions/index.js', 'REVENUECAT_WEBHOOK_AUTHORIZATION', 'RevenueCat webhook must remain authorization-protected.');
includes('scripts/deploy-firebase-backend.sh', 'scripts/verify-firebase-backend.sh', 'Backend Firebase deploy must retain post-deploy verification.');
includes('scripts/deploy-firebase-full.sh', 'scripts/verify-firebase-backend.sh', 'Full Firebase deploy must retain post-deploy verification.');
includes('scripts/validate-ads-release-config.mjs', 'Live AdSense may only be enabled', 'AdSense production gating must remain available.');
includes('scripts/validate-observability-release.mjs', 'Production must configure', 'Observability production gating must remain available.');

for (const envPath of ['.env', '.env.development']) {
  const env = read(envPath);
  if (/^VITE_APP_ENV=production$/m.test(env)) {
    assert(!/^VITE_FIREBASE_USE_EMULATORS=true$/m.test(env), `${envPath} must not enable Firebase emulators in production.`);
    assert(!/^VITE_PADDLE_ENV=sandbox$/m.test(env), `${envPath} must not use Paddle sandbox in production.`);
    assert(!/^VITE_REVENUECAT_USE_TEST_STORE=true$/m.test(env), `${envPath} must not use the RevenueCat Test Store in production.`);
  }
}

if (failures.length) {
  console.error('Release config validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Release config validation passed.');
