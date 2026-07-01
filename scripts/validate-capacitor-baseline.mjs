#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];

function readJson(relativePath) {
  const absolutePath = path.join(root, relativePath);
  if (!fs.existsSync(absolutePath)) {
    failures.push(`Missing JSON file: ${relativePath}`);
    return null;
  }

  try {
    return JSON.parse(fs.readFileSync(absolutePath, 'utf8'));
  } catch (error) {
    failures.push(`Invalid JSON in ${relativePath}: ${error.message}`);
    return null;
  }
}

function read(relativePath) {
  const absolutePath = path.join(root, relativePath);
  if (!fs.existsSync(absolutePath)) {
    failures.push(`Missing file: ${relativePath}`);
    return '';
  }

  return fs.readFileSync(absolutePath, 'utf8');
}

function exists(relativePath) {
  return fs.existsSync(path.join(root, relativePath));
}

function assert(condition, message) {
  if (!condition) failures.push(message);
}

const packageJson = readJson('package.json') || {};
const dependencies = packageJson.dependencies || {};
const devDependencies = packageJson.devDependencies || {};
const scripts = packageJson.scripts || {};

for (const dependencyName of ['@capacitor/core', '@capacitor/ios', '@capacitor/android']) {
  assert(Boolean(dependencies[dependencyName]), `package.json must include ${dependencyName} as a dependency.`);
}

assert(Boolean(dependencies['@capacitor-firebase/authentication']), 'package.json must include @capacitor-firebase/authentication as a dependency.');
assert(Boolean(devDependencies['@capacitor/cli']), 'package.json must include @capacitor/cli as a devDependency.');
assert(scripts['cap:sync'] === 'npm run build && npx cap sync', 'package.json must expose cap:sync with build-before-sync.');
assert(scripts['cap:sync:ios'] === 'npm run build && npx cap sync ios', 'package.json must expose cap:sync:ios with build-before-sync.');
assert(scripts['cap:sync:android'] === 'npm run build && npx cap sync android', 'package.json must expose cap:sync:android with build-before-sync.');
assert(scripts['cap:open:ios'] === 'npx cap open ios', 'package.json must expose cap:open:ios for local Xcode opening.');
assert(scripts['cap:open:android'] === 'npx cap open android', 'package.json must expose cap:open:android for local Android Studio opening.');
assert(scripts['native:validate'] === 'node ./scripts/validate-native-readiness.mjs', 'package.json must expose native:validate for native readiness checks.');
assert(scripts['native:phase01:validate'] === 'npm run baseline:validate && npm run capacitor:validate && npm run native:validate && node ./scripts/validate-native-phase-01.mjs', 'package.json must expose native:phase01:validate for Phase 0/1 native foundation checks.');

const capacitorConfig = readJson('capacitor.config.json') || {};
const firebaseAuthenticationConfig = capacitorConfig.plugins?.FirebaseAuthentication || {};
assert(capacitorConfig.appId === 'app.fitmacros.app', 'capacitor.config.json must use appId app.fitmacros.app.');
assert(capacitorConfig.appName === 'fitmacros', 'capacitor.config.json must use lowercase appName fitmacros.');
assert(capacitorConfig.webDir === 'dist', 'capacitor.config.json must use Vite webDir dist.');
assert(firebaseAuthenticationConfig.skipNativeAuth === true, 'FirebaseAuthentication must use skipNativeAuth true so Firebase JS Auth remains source of truth.');
assert(Array.isArray(firebaseAuthenticationConfig.providers), 'FirebaseAuthentication providers must be configured.');
assert(firebaseAuthenticationConfig.providers?.includes('google.com'), 'FirebaseAuthentication providers must include google.com.');

for (const requiredPath of [
  'ios/App/App.xcodeproj/project.pbxproj',
  'ios/App/App/Info.plist',
  'ios/App/App/capacitor.config.json',
  'ios/App/CapApp-SPM/Package.swift',
  'android/app/build.gradle',
  'android/app/capacitor.build.gradle',
  'android/app/src/main/AndroidManifest.xml',
  'android/app/src/main/assets/capacitor.config.json',
  'android/app/src/main/assets/capacitor.plugins.json',
  'android/variables.gradle',
]) {
  assert(exists(requiredPath), `Missing Capacitor platform file: ${requiredPath}`);
}

const iosProject = read('ios/App/App.xcodeproj/project.pbxproj');
const iosInfo = read('ios/App/App/Info.plist');
const iosPackage = read('ios/App/CapApp-SPM/Package.swift');
const androidBuild = read('android/app/build.gradle');
const androidCapacitorBuild = read('android/app/capacitor.build.gradle');
const androidPlugins = read('android/app/src/main/assets/capacitor.plugins.json');
const androidVariables = read('android/variables.gradle');
const androidStrings = read('android/app/src/main/res/values/strings.xml');
const pwaContextHelper = read('src/lib/pwa/isPwaContext.js');
const nativeGoogleAuthHelper = read('src/lib/firebase/nativeGoogleAuth.js');
const firebaseAuthHelper = read('src/lib/firebase/auth.js');
const mobilePlan = read('docs/updates/mobile/pwa-screen-finalization-and-native-mobile-plan.md');
const capacitorDoc = read('docs/updates/mobile/capacitor-native-baseline.md');
const authDoc = read('docs/updates/mobile/auth-provider-foundation-hardening.md');
const nativeProviderDoc = read('docs/updates/mobile/native-auth-provider-readiness.md');
const nativeReleaseDoc = read('docs/updates/mobile/native-release-readiness.md');
const nativePhaseDoc = read('docs/updates/mobile/native-phase-0-1-foundation.md');
const nativeValidateScript = read('scripts/validate-native-readiness.mjs');
const nativePhaseValidateScript = read('scripts/validate-native-phase-01.mjs');

assert(iosProject.includes('PRODUCT_BUNDLE_IDENTIFIER = app.fitmacros.app;'), 'iOS project must use bundle identifier app.fitmacros.app.');
assert(iosInfo.includes('<string>fitmacros</string>'), 'iOS Info.plist must preserve lowercase fitmacros display name.');
assert(iosPackage.includes('@capacitor-firebase/authentication'), 'iOS SPM package must include the Firebase Authentication plugin package path.');
assert(iosPackage.includes('CapacitorFirebaseAuthentication'), 'iOS SPM package must include CapacitorFirebaseAuthentication.');
assert(androidBuild.includes('namespace = "app.fitmacros.app"'), 'Android Gradle config must use namespace app.fitmacros.app.');
assert(androidBuild.includes('applicationId "app.fitmacros.app"'), 'Android Gradle config must use applicationId app.fitmacros.app.');
assert(androidCapacitorBuild.includes("implementation project(':capacitor-firebase-authentication')"), 'Android Capacitor Gradle file must include the Firebase Authentication plugin project.');
assert(androidPlugins.includes('@capacitor-firebase/authentication'), 'Android Capacitor plugins manifest must include @capacitor-firebase/authentication.');
assert(androidVariables.includes('rgcfaIncludeGoogle = true'), 'Android variables must enable Google provider dependencies for the Firebase Authentication plugin.');
assert(androidVariables.includes("androidxCredentialsVersion = '1.3.0'"), 'Android variables must preserve the Credential Manager dependency version.');
assert(androidStrings.includes('<string name="app_name">fitmacros</string>'), 'Android app name must preserve lowercase fitmacros.');
assert(pwaContextHelper.includes('getIsCapacitorNativeContext'), 'PWA context helper must expose Capacitor native runtime detection.');
assert(pwaContextHelper.includes('Capacitor') && pwaContextHelper.includes('isNativePlatform'), 'PWA context helper must detect Capacitor native runtime safely.');
assert(nativeGoogleAuthHelper.includes("import('@capacitor-firebase/authentication')"), 'Native Google auth helper must lazy-load the Capacitor Firebase Authentication plugin.');
assert(nativeGoogleAuthHelper.includes('skipNativeAuth: true'), 'Native Google auth helper must request skipNativeAuth true for JS Auth bridge mode.');
assert(nativeGoogleAuthHelper.includes('GoogleAuthProvider.credential'), 'Native Google auth helper must convert the Google ID token into a Firebase credential.');
assert(nativeGoogleAuthHelper.includes('signInWithCredential'), 'Native Google auth helper must sign the native Google token into Firebase JS Auth.');
assert(firebaseAuthHelper.includes('signInWithNativeGoogle'), 'Shared Firebase auth helper must route native Google sign-in through the native bridge.');
assert(firebaseAuthHelper.includes('signOutNativeGoogle'), 'Shared Firebase auth helper must clean up the native Google session during sign-out.');
assert(mobilePlan.includes('Phase 4 — Capacitor baseline shell is implemented'), 'PWA/mobile plan must record Phase 4 implementation status.');
assert(mobilePlan.includes('Phase 5A — native Google auth bridge foundation is implemented repo-side'), 'PWA/mobile plan must record native Google bridge foundation status.');
assert(capacitorDoc.includes('Native release remains blocked until full provider/device QA passes'), 'Capacitor baseline doc must keep native release blocker visible.');
assert(capacitorDoc.includes('Native camera remains deferred'), 'Capacitor baseline doc must keep native camera blocker visible.');
assert(capacitorDoc.includes('@capacitor-firebase/authentication'), 'Capacitor baseline doc must mention the native auth plugin.');
assert(authDoc.includes('native Google bridge foundation'), 'Auth provider doc must record the native Google bridge foundation.');
assert(authDoc.includes('Google native sign-in is verified on iOS simulator and Android emulator'), 'Auth provider doc must record verified native Google status.');
assert(nativeProviderDoc.includes('| Google | Browser/PWA popup path preserved; retest recommended before web deploy | Simulator/emulator verified after Phase 2B; real-device QA still required | Simulator/emulator verified after Phase 2B; real-device QA still required |'), 'Native provider doc must keep the Phase 2B Google simulator/emulator verification matrix row.');
assert(nativeProviderDoc.includes('| Facebook | Browser path exists; external config still needs production validation | Enabled for testing; not verified | Enabled for testing; not verified |'), 'Native provider doc must record Facebook native as enabled for testing but not verified.');
assert(nativeProviderDoc.includes('| Email magic link | Browser path exists; deployment validation still required | Enabled for testing; return-to-app not implemented | Enabled for testing; return-to-app not implemented |'), 'Native provider doc must record email magic link native as enabled for testing but not release-ready.');
assert(nativeReleaseDoc.includes('Native release remains blocked until full provider/device QA passes'), 'Native release doc must keep release blockers visible.');
assert(nativeReleaseDoc.includes('Phase 0/1 foundation checkpoint'), 'Native release doc must record the Phase 0/1 foundation checkpoint.');
assert(nativePhaseDoc.includes('Phase 0/1 native foundation guardrails are implemented'), 'Native Phase 0/1 doc must record the implemented foundation guardrails.');
assert(nativePhaseDoc.includes('Do not implement native auth hardening in this phase'), 'Native Phase 0/1 doc must preserve auth hardening as a later phase.');
assert(nativePhaseDoc.includes('Do not run `npm run cap:sync` from StackBlitz'), 'Native Phase 0/1 doc must keep Capacitor sync scoped to local native workflow.');
assert(nativeValidateScript.includes('Native readiness validation passed'), 'Native readiness validation script must be present.');
assert(nativePhaseValidateScript.includes('Native Phase 0/1 foundation validation passed'), 'Native Phase 0/1 validation script must be present.');

if (failures.length) {
  console.error('Capacitor baseline validation failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log('Capacitor baseline validation passed.');
