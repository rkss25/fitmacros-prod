#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];

function resolve(relativePath) {
  return path.join(root, relativePath);
}

function exists(relativePath) {
  return fs.existsSync(resolve(relativePath));
}

function read(relativePath) {
  const absolutePath = resolve(relativePath);
  if (!fs.existsSync(absolutePath)) {
    failures.push(`Missing file: ${relativePath}`);
    return '';
  }

  return fs.readFileSync(absolutePath, 'utf8');
}

function readJson(relativePath) {
  const text = read(relativePath);
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch (error) {
    failures.push(`Invalid JSON in ${relativePath}: ${error.message}`);
    return null;
  }
}

function listFiles(relativePath) {
  const base = resolve(relativePath);
  const files = [];

  if (!fs.existsSync(base)) {
    failures.push(`Missing directory: ${relativePath}`);
    return files;
  }

  const walk = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const absolutePath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        walk(absolutePath);
      } else if (entry.isFile()) {
        files.push(path.relative(base, absolutePath).split(path.sep).join('/'));
      }
    }
  };

  walk(base);
  return files.sort();
}

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function assertIncludes(filePath, expectedText, message) {
  assert(read(filePath).includes(expectedText), message);
}

const packageJson = readJson('package.json') || {};
const packageScripts = packageJson.scripts || {};
const rootCapacitorConfig = readJson('capacitor.config.json') || {};
const iosCapacitorConfig = readJson('ios/App/App/capacitor.config.json') || {};
const androidCapacitorConfig = readJson('android/app/src/main/assets/capacitor.config.json') || {};

assert(packageScripts['native:phase01:validate'] === 'npm run baseline:validate && npm run capacitor:validate && npm run native:validate && node ./scripts/validate-native-phase-01.mjs', 'package.json must expose the Phase 0/1 native foundation validator.');
assert(packageScripts['cap:sync'] === 'npm run build && npx cap sync', 'cap:sync must remain build-before-sync.');
assert(packageScripts['cap:sync:ios'] === 'npm run build && npx cap sync ios', 'cap:sync:ios must remain build-before-sync.');
assert(packageScripts['cap:sync:android'] === 'npm run build && npx cap sync android', 'cap:sync:android must remain build-before-sync.');
assert(packageScripts['native:validate'] === 'node ./scripts/validate-native-readiness.mjs', 'native:validate must keep the focused native readiness validator.');
assert(packageScripts['capacitor:validate'] === 'node ./scripts/validate-capacitor-baseline.mjs', 'capacitor:validate must keep the focused Capacitor baseline validator.');
assert(packageScripts['mobile:validate']?.includes('npm run capacitor:validate'), 'mobile:validate must continue to include the Capacitor baseline validator.');

for (const scriptPath of [
  'scripts/check-generated-artifacts.mjs',
  'scripts/validate-capacitor-baseline.mjs',
  'scripts/validate-native-readiness.mjs',
  'scripts/sync-local-native-repo-from-zip.sh',
  'scripts/restore-local-native-repo-backup.sh',
]) {
  assert(exists(scriptPath), `Missing native Phase 0/1 guardrail script: ${scriptPath}`);
}

for (const docPath of [
  'docs/dev-rule/development-session-rules.md',
  'docs/updates/mobile/native-phase-0-1-foundation.md',
  'docs/updates/mobile/capacitor-native-baseline.md',
  'docs/updates/mobile/native-release-readiness.md',
  'docs/updates/mobile/native-auth-provider-readiness.md',
]) {
  assert(exists(docPath), `Missing native Phase 0/1 status doc: ${docPath}`);
}

assert(rootCapacitorConfig.appId === 'app.fitmacros.app', 'Root Capacitor appId must stay app.fitmacros.app.');
assert(rootCapacitorConfig.appName === 'fitmacros', 'Root Capacitor appName must stay lowercase fitmacros.');
assert(rootCapacitorConfig.webDir === 'dist', 'Root Capacitor webDir must stay dist.');
assert(rootCapacitorConfig.plugins?.FirebaseAuthentication?.skipNativeAuth === true, 'Root Capacitor FirebaseAuthentication must keep skipNativeAuth true.');
assert(rootCapacitorConfig.plugins?.FirebaseAuthentication?.providers?.includes('google.com'), 'Root Capacitor FirebaseAuthentication must keep google.com provider.');

for (const [platformName, platformConfig] of [
  ['iOS', iosCapacitorConfig],
  ['Android', androidCapacitorConfig],
]) {
  assert(platformConfig.appId === rootCapacitorConfig.appId, `${platformName} bundled Capacitor appId must match the root config.`);
  assert(platformConfig.appName === rootCapacitorConfig.appName, `${platformName} bundled Capacitor appName must match the root config.`);
  assert(platformConfig.webDir === rootCapacitorConfig.webDir, `${platformName} bundled Capacitor webDir must match the root config.`);
  assert(platformConfig.plugins?.FirebaseAuthentication?.skipNativeAuth === rootCapacitorConfig.plugins?.FirebaseAuthentication?.skipNativeAuth, `${platformName} bundled FirebaseAuthentication skipNativeAuth must match the root config.`);
  assert(platformConfig.plugins?.FirebaseAuthentication?.providers?.includes('google.com'), `${platformName} bundled FirebaseAuthentication providers must include google.com.`);
}

assert(Array.isArray(iosCapacitorConfig.packageClassList) && iosCapacitorConfig.packageClassList.includes('FirebaseAuthenticationPlugin'), 'iOS bundled Capacitor config must include FirebaseAuthenticationPlugin in packageClassList.');

const iosPublicFiles = listFiles('ios/App/App/public');
const androidPublicFiles = listFiles('android/app/src/main/assets/public');
assert(iosPublicFiles.includes('index.html'), 'iOS bundled public assets must include index.html.');
assert(androidPublicFiles.includes('index.html'), 'Android bundled public assets must include index.html.');
assert(iosPublicFiles.length === androidPublicFiles.length && iosPublicFiles.every((file, index) => file === androidPublicFiles[index]), 'iOS and Android bundled public asset file lists must remain in sync after Capacitor copy/sync.');

const iosGoogleService = read('ios/App/App/GoogleService-Info.plist');
const iosInfo = read('ios/App/App/Info.plist');
const reversedClientId = String(iosGoogleService.match(/<key>REVERSED_CLIENT_ID<\/key>\s*<string>([^<]+)<\/string>/)?.[1] || '').trim();
assert(Boolean(reversedClientId), 'iOS GoogleService-Info.plist must include REVERSED_CLIENT_ID.');
assert(Boolean(reversedClientId) && iosInfo.includes(`<string>${reversedClientId}</string>`), 'iOS Info.plist must include the reversed Google client ID URL scheme.');
assertIncludes('android/app/google-services.json', 'app.fitmacros.app', 'Android google-services.json must target app.fitmacros.app.');
assertIncludes('android/app/src/main/AndroidManifest.xml', '<uses-permission android:name="android.permission.INTERNET" />', 'Android manifest must keep INTERNET permission for the Capacitor web shell.');

const syncScript = read('scripts/sync-local-native-repo-from-zip.sh');
assert(syncScript.includes('FITMACROS_LOCAL_REPO'), 'Local native sync script must keep configurable local repo path.');
assert(syncScript.includes("--exclude '.git/'"), 'Local native sync script must preserve the local .git folder when replacing from ZIP.');
assert(syncScript.includes("--exclude 'node_modules/'") && syncScript.includes("--exclude 'functions/node_modules/'") && syncScript.includes("--exclude 'dist/'"), 'Local native sync script must exclude generated dependencies and root dist.');
assert(syncScript.includes('ios/App/App/GoogleService-Info.plist') && syncScript.includes('android/app/google-services.json'), 'Local native sync script must verify native Firebase config files before replacing the local repo.');
assert(syncScript.includes('npm run native:phase01:validate'), 'Local native sync script must run the Phase 0/1 foundation validator.');
assert(syncScript.includes('npm run pwa:validate'), 'Local native sync script must run the full PWA validator during native foundation sync.');
assert(syncScript.includes('npm run cap:sync'), 'Local native sync script must run Capacitor sync after build validation.');
assert(syncScript.includes('rm -rf dist'), 'Local native sync script must remove root dist after Capacitor sync.');

const restoreScript = read('scripts/restore-local-native-repo-backup.sh');
assert(restoreScript.includes('fitmacros_before_restore_'), 'Restore helper must create a safety backup before rollback.');
assert(restoreScript.includes("--exclude '.git/'"), 'Restore helper must preserve local .git while restoring backup contents.');
assert(restoreScript.includes('npm run native:phase01:validate'), 'Restore helper guidance must include the Phase 0/1 foundation validator.');

const phaseDoc = read('docs/updates/mobile/native-phase-0-1-foundation.md');
assert(phaseDoc.includes('Phase 0/1 native foundation guardrails are implemented'), 'Phase 0/1 doc must state the implemented guardrail checkpoint.');
assert(phaseDoc.includes('Do not implement native auth hardening in this phase'), 'Phase 0/1 doc must block auth hardening from this phase.');
assert(phaseDoc.includes('Do not run `npm run cap:sync` from StackBlitz'), 'Phase 0/1 doc must keep Capacitor sync local-native only.');
assert(phaseDoc.includes('Firebase Functions deploy needed: No'), 'Phase 0/1 doc must record that Functions deploy is not needed.');
assert(phaseDoc.includes('Native iOS/Android resync needed: Yes, only for refreshing the local native repo/tooling'), 'Phase 0/1 doc must record the scoped native resync requirement.');
assertIncludes('docs/updates/mobile/capacitor-native-baseline.md', '2026-07-01 Phase 0/1 native foundation guardrails', 'Capacitor baseline doc must include the 2026-07-01 Phase 0/1 checkpoint.');
assertIncludes('docs/updates/mobile/native-release-readiness.md', 'Phase 0/1 foundation checkpoint', 'Native release readiness doc must include the Phase 0/1 checkpoint.');
assertIncludes('docs/README.md', 'updates/mobile/native-phase-0-1-foundation.md', 'Docs README must list the Phase 0/1 native foundation doc.');
assertIncludes('CHANGELOG.md', '2026-07-01 — Native Phase 0/1 foundation guardrails', 'Changelog must record the Native Phase 0/1 guardrail implementation.');

if (failures.length) {
  console.error('Native Phase 0/1 foundation validation failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log('Native Phase 0/1 foundation validation passed.');
