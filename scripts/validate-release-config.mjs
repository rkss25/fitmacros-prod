#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];

function read(relativePath) {
  try {
    return fs.readFileSync(path.join(root, relativePath), 'utf8');
  } catch {
    failures.push(`Missing file: ${relativePath}`);
    return '';
  }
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

function includes(relativePath, fragment, message) {
  assert(read(relativePath).includes(fragment), message);
}

const packageJson = readJson('package.json');
const functionPackageJson = readJson('functions/package.json');
const scripts = packageJson.scripts || {};
const rootGitignore = read('.gitignore');

const expectedReleaseValidate = 'npm run repo:hygiene:validate && npm run deployment:validate && npm run release:workflow:validate && npm run production:readiness:validate && npm run content:validate && npm run lint && npm run lint:typography && npm run lint:typography:contrast && npm run test && npm run ads:validate && npm run ads:release:validate && npm run observability:validate && npm run pwa:validate && npm run native:release:validate && node ./scripts/validate-release-config.mjs && npm audit --omit=dev && npm --prefix functions audit --omit=dev && npm --prefix functions test && npm run build && npm run performance:validate';
assert(
  scripts['release:validate'] === expectedReleaseValidate,
  'package.json must expose the full release:validate gate.'
);
assert(scripts['content:validate'] === 'node ./scripts/validate-public-content.mjs', 'package.json must expose content:validate.');
assert(scripts['content:production:validate'] === 'node ./scripts/validate-public-content-production.mjs', 'package.json must expose content:production:validate.');
assert(scripts.build?.startsWith('npm run content:validate && '), 'package.json build must enforce public content validation before SEO generation.');
assert(scripts['deployment:validate'] === 'node ./scripts/validate-deployment-workflows.mjs', 'package.json must expose deployment:validate.');
assert(scripts['firebase:verify:backend'] === 'bash ./scripts/verify-firebase-backend.sh', 'package.json must expose firebase:verify:backend.');
assert(rootGitignore.includes('.env.local'), '.gitignore must ignore root .env.local overrides.');
assert(rootGitignore.includes('.env.*.local'), '.gitignore must ignore root .env.*.local overrides.');
assert(rootGitignore.includes('functions/.env.local'), '.gitignore must ignore functions/.env.local overrides.');
assert(rootGitignore.includes('functions/.env.*.local'), '.gitignore must ignore functions/.env.*.local overrides.');
assert(functionPackageJson.dependencies?.['firebase-admin'], 'functions/package.json must declare firebase-admin.');
assert(functionPackageJson.dependencies?.['firebase-functions'], 'functions/package.json must declare firebase-functions.');
assert(functionPackageJson.overrides?.protobufjs === '7.6.5', 'functions/package.json must pin protobufjs override used by the production audit hardening.');

includes('functions/index.js', 'exports.revenueCatWebhook', 'functions/index.js must export the RevenueCat webhook handler.');
includes('functions/index.js', 'REVENUECAT_WEBHOOK_AUTHORIZATION', 'RevenueCat webhook must be protected by the configured authorization secret.');
includes('functions/index.js', 'exports.scheduledAccountDeletionSweep', 'functions/index.js must export the scheduled account deletion grace-period sweeper.');
includes('functions/index.js', "deleteUserStoragePrefix(uid, 'profile_photos')", 'Account deletion must purge profile photo storage prefixes.');
includes('functions/index.js', "deleteUserStoragePrefix(uid, 'meal_images')", 'Account deletion must purge meal image storage prefixes.');
includes('functions/index.js', 'exports.createTemplate', 'functions/index.js must expose server-side template creation.');
includes('functions/index.js', 'exports.updateTemplate', 'functions/index.js must expose server-side template updates.');
includes('functions/index.js', 'exports.deleteTemplate', 'functions/index.js must expose server-side template deletion.');
includes('functions/index.js', 'exports.getDailyLogDaySummary', 'functions/index.js must expose server-side daily summary reads.');
includes('functions/index.js', 'exports.listDailyLogDayEntries', 'functions/index.js must expose server-side daily entry reads.');
includes('functions/index.js', 'exports.listDailyLogSummariesPage', 'functions/index.js must expose server-side history reads.');
includes('functions/index.js', 'exports.logDailyEntryFromTemplate', 'functions/index.js must expose server-side template food logging.');
includes('functions/index.js', 'exports.logCustomDailyEntry', 'functions/index.js must expose server-side custom food logging.');
includes('functions/index.js', 'exports.upsertDailyAdjustment', 'functions/index.js must expose server-side daily adjustments.');
includes('functions/index.js', 'exports.deleteDailyEntry', 'functions/index.js must expose server-side daily entry deletion.');
includes('firestore.rules', 'match /templates/{templateId} {\n        allow read: if isOwner(uid);\n        allow create: if false;', 'Firestore rules must block direct client template writes.');
includes('src/lib/firebase/templateRepo.js', "postTemplateMutation('createTemplate'", 'Template client writes must go through Cloud Functions.');
includes('src/lib/firebase/profileRepo.js', 'MAX_PROFILE_PHOTO_URL_LENGTH', 'Profile photo URL saves must use explicit max-size validation.');
includes('ios/App/App/Info.plist', '<key>NSCameraUsageDescription</key>', 'iOS camera usage description is required.');
includes('ios/App/App/Info.plist', '<key>NSPhotoLibraryUsageDescription</key>', 'iOS photo library usage description is required.');
includes('android/app/src/main/AndroidManifest.xml', 'android.permission.CAMERA', 'Android camera permission is required.');
includes('scripts/validate-native-readiness.mjs', 'NSCameraUsageDescription', 'Native readiness validator must gate iOS camera permission metadata.');
includes('scripts/validate-native-phase-05a.mjs', 'exports.revenueCatWebhook', 'Native phase 5A validator must gate the RevenueCat webhook handoff.');

includes('scripts/deploy-firebase-backend.sh', 'scripts/verify-firebase-backend.sh', 'Backend Firebase deploy must run post-deploy verification.');
includes('scripts/deploy-firebase-full.sh', 'scripts/verify-firebase-backend.sh', 'Full Firebase deploy must run post-deploy verification.');
includes('scripts/verify-firebase-backend.sh', 'Access-Control-Allow-Origin', 'Firebase backend verification must check CORS response headers.');

includes('scripts/validate-ads-release-config.mjs', 'Live AdSense may only be enabled', 'Release validation must gate live AdSense production configuration.');
includes('scripts/validate-observability-release.mjs', 'Production must configure', 'Release validation must gate production observability configuration.');
includes('src/lib/firebase/templateRepo.js', 'MAX_TEMPLATE_LIBRARY_SIZE = 250', 'Template client reads must have a bounded maximum.');
includes('functions/index.js', 'MAX_TEMPLATE_LIBRARY_SIZE = 250', 'Template server reads and creates must have a bounded maximum.');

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
