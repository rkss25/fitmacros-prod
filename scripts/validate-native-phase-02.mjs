#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const warnings = [];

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

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function warn(condition, message) {
  if (!condition) warnings.push(message);
}

const packageJson = readJson('package.json') || {};
const scripts = packageJson.scripts || {};
const capacitorConfig = readJson('capacitor.config.json') || {};
const bundledIosCapacitorConfig = readJson('ios/App/App/capacitor.config.json') || {};
const bundledAndroidCapacitorConfig = readJson('android/app/src/main/assets/capacitor.config.json') || {};
const androidGoogleServices = readJson('android/app/google-services.json') || {};
const androidClient = androidGoogleServices.client?.find((candidate) => (
  candidate?.client_info?.android_client_info?.package_name === capacitorConfig.appId
)) || androidGoogleServices.client?.[0] || null;

for (const requiredPath of [
  'src/lib/firebase/auth.js',
  'src/lib/firebase/auth.test.js',
  'src/lib/firebase/nativeGoogleAuth.js',
  'src/lib/firebase/client.js',
  'ios/App/App/AppDelegate.swift',
  'ios/App/App/Info.plist',
  'ios/App/App/GoogleService-Info.plist',
  'android/app/google-services.json',
  'android/app/build.gradle',
  'android/variables.gradle',
  'docs/updates/mobile/native-phase-2-auth-hardening.md',
  'docs/updates/mobile/auth-provider-foundation-hardening.md',
  'docs/updates/mobile/native-auth-provider-readiness.md',
]) {
  assert(exists(requiredPath), `Missing Native Phase 2 auth hardening file: ${requiredPath}`);
}

const sharedAuth = read('src/lib/firebase/auth.js');
const sharedAuthTest = read('src/lib/firebase/auth.test.js');
const nativeGoogleAuth = read('src/lib/firebase/nativeGoogleAuth.js');
const firebaseClient = read('src/lib/firebase/client.js');
const iosAppDelegate = read('ios/App/App/AppDelegate.swift');
const iosInfo = read('ios/App/App/Info.plist');
const iosProject = read('ios/App/App.xcodeproj/project.pbxproj');
const iosGoogleService = read('ios/App/App/GoogleService-Info.plist');
const androidBuild = read('android/app/build.gradle');
const androidVariables = read('android/variables.gradle');
const phaseTwoDoc = read('docs/updates/mobile/native-phase-2-auth-hardening.md');
const authFoundationDoc = read('docs/updates/mobile/auth-provider-foundation-hardening.md');
const nativeProviderDoc = read('docs/updates/mobile/native-auth-provider-readiness.md');
const nativeReleaseDoc = read('docs/updates/mobile/native-release-readiness.md');
const syncScript = read('scripts/sync-local-native-repo-from-zip.sh');
const restoreScript = read('scripts/restore-local-native-repo-backup.sh');
const nativeReadinessScript = read('scripts/validate-native-readiness.mjs');

assert(scripts['native:phase2:validate'] === 'npm run native:phase01:validate && node ./scripts/validate-native-phase-02.mjs', 'package.json must expose native:phase2:validate after Phase 2 auth hardening.');
assert(capacitorConfig.appId === 'app.fitmacros.app', 'Root Capacitor appId must remain app.fitmacros.app.');
assert(capacitorConfig.plugins?.FirebaseAuthentication?.skipNativeAuth === true, 'Root FirebaseAuthentication must keep skipNativeAuth true so Firebase JS Auth remains source of truth.');
assert(capacitorConfig.plugins?.FirebaseAuthentication?.providers?.includes('google.com'), 'Root FirebaseAuthentication must keep google.com enabled.');
assert(bundledIosCapacitorConfig.plugins?.FirebaseAuthentication?.skipNativeAuth === true, 'iOS bundled Capacitor config must keep FirebaseAuthentication skipNativeAuth true after sync.');
assert(bundledAndroidCapacitorConfig.plugins?.FirebaseAuthentication?.skipNativeAuth === true, 'Android bundled Capacitor config must keep FirebaseAuthentication skipNativeAuth true after sync.');

assert(sharedAuth.includes('if (getIsCapacitorNativeContext()) {\n    clearPendingGoogleRedirect();\n    await waitForAuthStateRestoration();\n\n    return null;\n  }'), 'resolveGoogleRedirectSignInResult must skip Firebase Web redirect resolution inside Capacitor native sessions.');
assert(sharedAuth.includes('return signInWithNativeGoogle();'), 'Native Google sign-in must still route through signInWithNativeGoogle.');
assert(sharedAuth.includes('signInWithPopup(auth, googleProvider)'), 'Browser/PWA Google sign-in must remain popup-first.');
assert(sharedAuth.includes('signInWithRedirect(auth, googleProvider)'), 'Browser/PWA redirect fallback path must remain present for non-native sessions.');
assert(sharedAuthTest.includes('skips Firebase Web redirect resolution inside Capacitor native sessions'), 'auth.test.js must cover the native redirect-resolution skip.');
assert(sharedAuthTest.includes('expect(getRedirectResultMock).not.toHaveBeenCalled()'), 'auth.test.js must assert native startup does not call Firebase Web getRedirectResult.');
assert(nativeGoogleAuth.includes('FirebaseAuthentication.signInWithGoogle'), 'Native Google helper must keep the Capacitor native Google call.');
assert(nativeGoogleAuth.includes('skipNativeAuth: true'), 'Native Google helper must keep skipNativeAuth true.');
assert(nativeGoogleAuth.includes('GoogleAuthProvider.credential'), 'Native Google helper must keep Firebase JS credential handoff.');
assert(nativeGoogleAuth.includes('signInWithCredential(auth, firebaseCredential)'), 'Native Google helper must keep Firebase JS Auth as the app source of truth.');
assert(firebaseClient.includes('if (getIsCapacitorNativeContext())'), 'Firebase client must keep the native initialization branch isolated from browser popup/redirect resolver state.');
assert(firebaseClient.includes('popupRedirectResolver: browserPopupRedirectResolver'), 'Firebase client must keep browser popup/redirect resolver for web/PWA only.');

assert(iosAppDelegate.includes('configureNativeFirebaseAppIfNeeded()'), 'iOS AppDelegate must call the shared native Firebase configure helper.');
assert(iosAppDelegate.includes('private static var didConfigureNativeFirebaseApp = false'), 'iOS AppDelegate must use its own static Firebase configure guard.');
assert(!iosAppDelegate.includes('FirebaseApp.allApps'), 'iOS AppDelegate must not call FirebaseApp.allApps before configuration because it can emit Firebase Core startup warnings.');
assert(!iosAppDelegate.includes('FirebaseApp.app()'), 'iOS AppDelegate must not call FirebaseApp.app() before configuration because it can emit Firebase Core startup warnings.');
assert(iosAppDelegate.includes('Self.didConfigureNativeFirebaseApp = true'), 'iOS AppDelegate must mark native Firebase configured after successful configure calls.');
assert(iosAppDelegate.includes('Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist")'), 'iOS AppDelegate must explicitly resolve GoogleService-Info.plist from the app bundle.');
assert(iosAppDelegate.includes('FirebaseOptions(contentsOfFile: filePath)'), 'iOS AppDelegate must create FirebaseOptions from the bundled GoogleService-Info.plist.');
assert(iosAppDelegate.includes('FirebaseApp.configure(options: options)'), 'iOS AppDelegate must configure Firebase with explicit options when the bundled plist is available.');
assert(iosAppDelegate.includes('FirebaseApp.configure()'), 'iOS AppDelegate must retain the standard Firebase configure fallback.');
assert(iosProject.includes('GoogleService-Info.plist in Resources'), 'iOS Xcode project must keep GoogleService-Info.plist in Copy Bundle Resources.');
assert(iosGoogleService.includes('<key>BUNDLE_ID</key>') && iosGoogleService.includes('<string>app.fitmacros.app</string>'), 'iOS GoogleService-Info.plist must match bundle ID app.fitmacros.app.');
const reversedClientIdMatch = iosGoogleService.match(/<key>REVERSED_CLIENT_ID<\/key>\s*<string>([^<]+)<\/string>/);
const reversedClientId = String(reversedClientIdMatch?.[1] || '').trim();
assert(Boolean(reversedClientId), 'iOS GoogleService-Info.plist must include REVERSED_CLIENT_ID.');
assert(Boolean(reversedClientId) && iosInfo.includes(`<string>${reversedClientId}</string>`), 'iOS Info.plist must include the reversed Google client ID URL scheme.');
assert(androidBuild.includes('namespace = "app.fitmacros.app"'), 'Android namespace must remain app.fitmacros.app.');
assert(androidBuild.includes('applicationId "app.fitmacros.app"'), 'Android applicationId must remain app.fitmacros.app.');
assert(androidVariables.includes('rgcfaIncludeGoogle = true'), 'Android native Google dependencies must remain enabled.');
assert(androidClient?.client_info?.android_client_info?.package_name === 'app.fitmacros.app', 'Android google-services.json must keep package name app.fitmacros.app.');

assert(syncScript.includes('npm run native:phase2:validate'), 'Local native sync helper must run native:phase2:validate.');
assert(syncScript.includes('DerivedData cleanup did not finish'), 'Local native sync helper must keep iOS DerivedData cleanup non-fatal.');
assert(restoreScript.includes('npm run native:phase2:validate'), 'Local native restore helper must recommend native:phase2:validate.');
assert(nativeReadinessScript.includes('native:phase2:validate'), 'Native readiness validator must guard the Phase 2 script contract.');
assert(nativeReadinessScript.includes('skips Firebase Web redirect resolution inside Capacitor native sessions'), 'Native readiness validator must guard the Phase 2 redirect-skip test.');

assert(phaseTwoDoc.includes('Phase 2 native auth hardening is implemented'), 'Phase 2 native auth doc must record implementation status.');
assert(phaseTwoDoc.includes('Firebase Web redirect resolution is skipped inside Capacitor native sessions'), 'Phase 2 native auth doc must record the native redirect-skip fix.');
assert(phaseTwoDoc.includes('Facebook remains testing-only'), 'Phase 2 native auth doc must keep Facebook release status honest.');
assert(phaseTwoDoc.includes('Email magic link remains testing-only'), 'Phase 2 native auth doc must keep email magic-link release status honest.');
assert(authFoundationDoc.includes('2026-07-01 native auth hardening checkpoint'), 'Auth foundation doc must record the Phase 2 checkpoint.');
assert(nativeProviderDoc.includes('Simulator/emulator verified after Phase 2B; real-device QA still required'), 'Native provider readiness doc must record Phase 2B simulator/emulator verification while preserving real-device QA as a blocker.');
assert(nativeReleaseDoc.includes('Phase 2 native auth hardening checkpoint'), 'Native release doc must record Phase 2 checkpoint.');

warn(!exists('dist'), 'Root dist/ is present. Remove it before packaging or committing the repo.');
warn(!exists('node_modules'), 'Root node_modules/ is present. Exclude it from repo ZIP delivery.');
warn(!exists('functions/node_modules'), 'functions/node_modules/ is present. Exclude it from repo ZIP delivery.');

if (failures.length) {
  console.error('Native Phase 2 auth hardening validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

if (warnings.length) {
  console.warn('Native Phase 2 auth hardening validation warnings:');
  for (const warning of warnings) console.warn(`- ${warning}`);
}

console.log('Native Phase 2 auth hardening validation passed.');
