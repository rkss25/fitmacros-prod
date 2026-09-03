#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const failures = [];
const warnings = [];

function read(path) {
  const absolute = resolve(root, path);
  if (!existsSync(absolute)) {
    failures.push(`Missing file: ${path}`);
    return '';
  }
  return readFileSync(absolute, 'utf8');
}

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function warn(condition, message) {
  if (!condition) warnings.push(message);
}

const packageJson = JSON.parse(read('package.json') || '{}');
const manifest = read('android/app/src/main/AndroidManifest.xml');
const iosInfo = read('ios/App/App/Info.plist');
const iosProject = read('ios/App/App.xcodeproj/project.pbxproj');
const entitlements = read('ios/App/App/App.entitlements');
const bridge = read('src/lib/native/nativeAppUrlBridge.js');
const authStore = read('src/stores/authStore.js');
const app = read('src/legacy-app/App.jsx');
const phaseDoc = read('docs/updates/mobile/native-phase-6-release-readiness.md');

assert(packageJson.dependencies?.['@capacitor/app'], 'package.json must include @capacitor/app for app URL/deep-link handling.');
assert(packageJson.scripts?.['native:release:validate'] === 'npm run native:phase5:validate && node ./scripts/validate-native-release-readiness.mjs', 'package.json must expose native:release:validate after the existing native phase gates.');
assert(manifest.includes('android:launchMode="singleTop"'), 'Android MainActivity must use singleTop for RevenueCat and deep-link compatible purchase return handling.');
assert(manifest.includes('android:autoVerify="true"'), 'Android manifest must include an auto-verified fitmacros login app link.');
assert(manifest.includes('android:host="fitmacros.app"') && manifest.includes('android:pathPrefix="/login"'), 'Android manifest must route production /login links into the app.');
assert(manifest.includes('android:scheme="fitmacros"') && manifest.includes('android:host="login"'), 'Android manifest must include the fitmacros://login fallback scheme.');
assert(manifest.includes('android:allowBackup="false"'), 'Android app backup must be disabled for local auth/session data safety.');
assert(manifest.includes('android:usesCleartextTraffic="false"'), 'Android app must reject cleartext network traffic.');
assert(iosInfo.includes('<string>fitmacros</string>'), 'iOS Info.plist must include the fitmacros custom URL scheme.');
assert(iosProject.includes('CODE_SIGN_ENTITLEMENTS = App/App.entitlements;'), 'iOS target must include App.entitlements in both build configurations.');
assert(entitlements.includes('applinks:fitmacros.app') && entitlements.includes('applinks:www.fitmacros.app'), 'iOS entitlements must declare both production associated domains.');
assert(bridge.includes("import('@capacitor/app')"), 'Native app URL bridge must lazy-load @capacitor/app.');
assert(bridge.includes('TRUSTED_WEB_HOSTS'), 'Native app URL bridge must allowlist trusted production hosts.');
assert(authStore.includes('completeEmailLinkFromUrl'), 'Auth store must own native email-link completion.');
assert(app.includes('useNativeAuthDeepLinks'), 'App root must initialize the shared native auth deep-link hook.');
assert(phaseDoc.includes('Phase 3 pre-release native hardening is implemented repo-side'), 'Native Phase 3 release-readiness doc must record the implemented repo state.');

const icon = readFileSync(resolve(root, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'));
const legacyCapacitorIconSignature = '29e4777e319de3ee5a52c3a8004ec19d0568414004257e36d7c94a077d71c93b';
const { createHash } = await import('node:crypto');
const iconHash = createHash('sha256').update(icon).digest('hex');
assert(iconHash !== legacyCapacitorIconSignature, 'iOS app icon must not remain the default Capacitor placeholder asset.');

warn(existsSync(resolve(root, 'public/.well-known/apple-app-site-association')), 'Apple associated-domain file is not present in public/.well-known; publish it after the Apple Team ID is known.');
warn(existsSync(resolve(root, 'public/.well-known/assetlinks.json')), 'Android Digital Asset Links file is not present in public/.well-known; publish it after release signing fingerprints are known.');
warn(!existsSync(resolve(root, 'dist')), 'Root dist/ is present. Remove it before packaging the full repo ZIP.');

if (failures.length) {
  console.error('Native release readiness validation failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

if (warnings.length) {
  console.warn('Native release readiness warnings:');
  warnings.forEach((warning) => console.warn(`- ${warning}`));
}

console.log('Native release readiness validation passed.');
