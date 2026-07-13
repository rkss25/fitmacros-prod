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
  if (!exists(relativePath)) {
    failures.push(`Missing file: ${relativePath}`);
    return '';
  }

  return fs.readFileSync(resolve(relativePath), 'utf8');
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
const capacitorConfig = readJson('capacitor.config.json') || {};
const androidGoogleServices = readJson('android/app/google-services.json') || {};
const androidClient = androidGoogleServices.client?.find((candidate) => (
  candidate?.client_info?.android_client_info?.package_name === capacitorConfig.appId
)) || androidGoogleServices.client?.[0] || null;
const dependencies = packageJson.dependencies || {};
const devDependencies = packageJson.devDependencies || {};
const scripts = packageJson.scripts || {};

assert(capacitorConfig.appId === 'app.fitmacros.app', 'capacitor.config.json appId must be app.fitmacros.app.');
assert(capacitorConfig.appName === 'fitmacros', 'capacitor.config.json appName must be lowercase fitmacros.');
assert(capacitorConfig.webDir === 'dist', 'capacitor.config.json webDir must be dist.');
assert(capacitorConfig.plugins?.FirebaseAuthentication?.skipNativeAuth === true, 'FirebaseAuthentication must keep skipNativeAuth true.');
assert(capacitorConfig.plugins?.FirebaseAuthentication?.providers?.includes('google.com'), 'FirebaseAuthentication providers must include google.com.');

for (const dependencyName of ['@capacitor/core', '@capacitor/ios', '@capacitor/android', '@capacitor-firebase/authentication']) {
  assert(Boolean(dependencies[dependencyName]), `package.json dependencies must include ${dependencyName}.`);
}
assert(Boolean(devDependencies['@capacitor/cli']), 'package.json devDependencies must include @capacitor/cli.');
assert(scripts['native:validate'] === 'node ./scripts/validate-native-readiness.mjs', 'package.json must expose native:validate.');
assert(scripts['native:phase01:validate'] === 'npm run baseline:validate && npm run capacitor:validate && npm run native:validate && node ./scripts/validate-native-phase-01.mjs', 'package.json must expose native:phase01:validate for Phase 0/1 native foundation checks.');
assert(scripts['native:phase2:validate'] === 'npm run native:phase01:validate && node ./scripts/validate-native-phase-02.mjs', 'package.json must expose native:phase2:validate for Phase 2 native auth hardening checks.');
assert(scripts['native:phase3:validate'] === 'npm run native:phase2:validate && node ./scripts/validate-native-phase-03.mjs', 'package.json must expose native:phase3:validate for Phase 3 native UI shell hardening checks.');
assert(scripts['native:phase4:validate'] === 'npm run native:phase3:validate && node ./scripts/validate-native-phase-04.mjs', 'package.json must expose native:phase4:validate for Phase 4 Firebase/backend/native compatibility checks.');

for (const requiredPath of [
  'ios/App/App.xcodeproj/project.pbxproj',
  'ios/App/App/Info.plist',
  'ios/App/App/AppDelegate.swift',
  'ios/App/App/GoogleService-Info.plist',
  'ios/App/App/public/index.html',
  'android/app/build.gradle',
  'android/app/google-services.json',
  'android/app/src/main/AndroidManifest.xml',
  'android/app/src/main/assets/capacitor.config.json',
  'android/app/src/main/assets/capacitor.plugins.json',
  'android/app/src/main/assets/public/index.html',
  'android/variables.gradle',
  'scripts/validate-native-phase-02.mjs',
  'scripts/validate-native-phase-03.mjs',
  'scripts/validate-native-phase-04.mjs',
  'docs/updates/mobile/native-phase-2-auth-hardening.md',
  'docs/updates/mobile/native-phase-3-ui-shell-hardening.md',
  'docs/updates/mobile/native-phase-4-firebase-backend-compatibility.md',
]) {
  assert(exists(requiredPath), `Missing native readiness file: ${requiredPath}`);
}

const iosProject = read('ios/App/App.xcodeproj/project.pbxproj');
const iosInfo = read('ios/App/App/Info.plist');
const iosAppDelegate = read('ios/App/App/AppDelegate.swift');
const iosGoogleService = read('ios/App/App/GoogleService-Info.plist');
const androidBuild = read('android/app/build.gradle');
const androidManifest = read('android/app/src/main/AndroidManifest.xml');
const androidVariables = read('android/variables.gradle');
const androidPlugins = read('android/app/src/main/assets/capacitor.plugins.json');
const nativeAuth = read('src/lib/firebase/nativeGoogleAuth.js');
const authClient = read('src/lib/firebase/client.js');
const sharedAuth = read('src/lib/firebase/auth.js');
const sharedAuthTest = read('src/lib/firebase/auth.test.js');
const loginScreen = read('src/features/auth/LoginScreen.jsx');
const nativePhaseValidateScript = read('scripts/validate-native-phase-01.mjs');
const nativePhaseTwoValidateScript = read('scripts/validate-native-phase-02.mjs');
const nativePhaseThreeValidateScript = read('scripts/validate-native-phase-03.mjs');
const nativePhaseFourValidateScript = read('scripts/validate-native-phase-04.mjs');
const nativePhaseDoc = read('docs/updates/mobile/native-phase-0-1-foundation.md');
const nativePhaseTwoDoc = read('docs/updates/mobile/native-phase-2-auth-hardening.md');
const nativePhaseThreeDoc = read('docs/updates/mobile/native-phase-3-ui-shell-hardening.md');
const nativePhaseFourDoc = read('docs/updates/mobile/native-phase-4-firebase-backend-compatibility.md');

assert(iosProject.includes('PRODUCT_BUNDLE_IDENTIFIER = app.fitmacros.app;'), 'iOS bundle identifier must remain app.fitmacros.app.');
assert(iosInfo.includes('<string>fitmacros</string>'), 'iOS display name must remain lowercase fitmacros.');
assert(iosInfo.includes('<key>NSCameraUsageDescription</key>'), 'iOS Info.plist must include NSCameraUsageDescription for barcode and meal photo camera access.');
assert(iosInfo.includes('<key>NSPhotoLibraryUsageDescription</key>'), 'iOS Info.plist must include NSPhotoLibraryUsageDescription for photo picker access.');
assert(iosInfo.includes('<key>NSPhotoLibraryAddUsageDescription</key>'), 'iOS Info.plist must include NSPhotoLibraryAddUsageDescription for photo save/export access.');
assert(androidManifest.includes('android.permission.CAMERA'), 'AndroidManifest.xml must include android.permission.CAMERA for barcode and meal photo camera access.');
assert(androidManifest.includes('android.hardware.camera') && androidManifest.includes('android:required="false"'), 'AndroidManifest.xml must declare the camera feature as optional so non-camera devices are not excluded.');
const reversedClientIdMatch = iosGoogleService.match(/<key>REVERSED_CLIENT_ID<\/key>\s*<string>([^<]+)<\/string>/);
const reversedClientId = String(reversedClientIdMatch?.[1] || '').trim();
assert(Boolean(reversedClientId), 'GoogleService-Info.plist must include REVERSED_CLIENT_ID.');
assert(Boolean(reversedClientId) && iosInfo.includes(`<string>${reversedClientId}</string>`), 'iOS Info.plist must include the Google reversed client ID URL scheme from GoogleService-Info.plist.');
assert(iosAppDelegate.includes('configureNativeFirebaseAppIfNeeded()'), 'iOS AppDelegate must configure Firebase through the native Firebase helper.');
assert(iosAppDelegate.includes('private static var didConfigureNativeFirebaseApp = false'), 'iOS AppDelegate must keep the local Phase 2B Firebase configure guard.');
assert(!iosAppDelegate.includes('FirebaseApp.allApps'), 'iOS AppDelegate must not query FirebaseApp.allApps before configuration.');
assert(!iosAppDelegate.includes('FirebaseApp.app()'), 'iOS AppDelegate must not query FirebaseApp.app() before configuration.');
assert(iosAppDelegate.includes('FirebaseOptions(contentsOfFile: filePath)'), 'iOS AppDelegate must explicitly load FirebaseOptions from the bundled GoogleService-Info.plist.');
assert(iosAppDelegate.includes('FirebaseApp.configure(options: options)'), 'iOS AppDelegate must configure Firebase with explicit options when the bundled plist is available.');
assert(iosAppDelegate.includes('FirebaseApp.configure()'), 'iOS AppDelegate must keep the standard Firebase configure fallback.');
assert(iosGoogleService.includes('<key>BUNDLE_ID</key>') && iosGoogleService.includes('<string>app.fitmacros.app</string>'), 'GoogleService-Info.plist must match bundle ID app.fitmacros.app.');
assert(androidBuild.includes('namespace = "app.fitmacros.app"'), 'Android namespace must remain app.fitmacros.app.');
assert(androidBuild.includes('applicationId "app.fitmacros.app"'), 'Android applicationId must remain app.fitmacros.app.');
assert(androidVariables.includes('rgcfaIncludeGoogle = true'), 'Android Google provider dependencies must remain enabled.');
assert(androidPlugins.includes('@capacitor-firebase/authentication'), 'Android Capacitor plugins must include @capacitor-firebase/authentication.');
assert(androidClient?.client_info?.android_client_info?.package_name === 'app.fitmacros.app', 'android/app/google-services.json must contain package name app.fitmacros.app.');
assert(nativeAuth.includes('FirebaseAuthentication.signInWithGoogle'), 'nativeGoogleAuth.js must call native Google sign-in.');
assert(nativeAuth.includes('skipNativeAuth: true'), 'nativeGoogleAuth.js must request skipNativeAuth true.');
assert(nativeAuth.includes('GoogleAuthProvider.credential'), 'nativeGoogleAuth.js must bridge native Google tokens into Firebase JS Auth credentials.');
assert(nativeAuth.includes('signInWithCredential'), 'nativeGoogleAuth.js must sign the native credential into Firebase JS Auth.');
assert(authClient.includes('browserPopupRedirectResolver'), 'Firebase Auth client must import the browser popup/redirect resolver for web/PWA sessions.');
assert(authClient.includes('if (getIsCapacitorNativeContext())'), 'Firebase Auth initialization must keep a Capacitor native branch before configuring browser popup/redirect resolver state.');
assert(authClient.includes('popupRedirectResolver: browserPopupRedirectResolver'), 'Firebase Auth initialization must restore the browser popup/redirect resolver for non-native web/PWA sessions.');
assert(sharedAuth.includes('signInWithNativeGoogle'), 'Google auth must keep the native bridge branch for Capacitor sessions.');
assert(sharedAuth.includes('if (getIsCapacitorNativeContext()) {\n    clearPendingGoogleRedirect();\n    await waitForAuthStateRestoration();\n\n    return null;\n  }'), 'Google redirect result resolution must be skipped in Capacitor native sessions.');
assert(sharedAuthTest.includes('skips Firebase Web redirect resolution inside Capacitor native sessions'), 'auth.test.js must cover skipping Firebase Web redirect resolution inside Capacitor native sessions.');
assert(sharedAuth.includes('signInWithPopup(auth, googleProvider)'), 'Browser/PWA Google auth must use the Firebase popup flow owned by the web Auth client resolver.');
assert(loginScreen.includes('Continue with Facebook'), 'LoginScreen must expose Facebook sign-in for native exploratory testing.');
assert(loginScreen.includes('Continue with email'), 'LoginScreen must expose email-link sign-in for native exploratory testing.');
assert(!loginScreen.includes('Facebook coming soon on app'), 'LoginScreen must not hide Facebook behind native coming-soon copy while native provider testing is enabled.');
assert(!loginScreen.includes('Email coming soon on app'), 'LoginScreen must not hide email-link behind native coming-soon copy while native provider testing is enabled.');
assert(nativePhaseValidateScript.includes('Native Phase 0/1 foundation validation passed'), 'Native Phase 0/1 validation script must remain present.');
assert(nativePhaseTwoValidateScript.includes('Native Phase 2 auth hardening validation passed'), 'Native Phase 2 validation script must remain present.');
assert(nativePhaseThreeValidateScript.includes('Native Phase 3 UI shell validation passed'), 'Native Phase 3 validation script must remain present.');
assert(nativePhaseDoc.includes('Phase 0/1 native foundation guardrails are implemented'), 'Native Phase 0/1 doc must remain present.');
assert(nativePhaseTwoDoc.includes('Phase 2 native auth hardening is implemented'), 'Native Phase 2 doc must remain present.');
assert(nativePhaseThreeDoc.includes('Phase 3 native UI shell hardening is implemented'), 'Native Phase 3 doc must remain present.');
assert(nativePhaseFourValidateScript.includes('normalizeSubmissionOrigin'), 'Phase 4 validation script must guard native-aware backend origin normalization.');
assert(nativePhaseFourDoc.includes('Phase 4 Firebase/backend/native compatibility hardening is implemented'), 'Native Phase 4 backend compatibility doc must remain present.');
assert(nativePhaseFourDoc.includes('Paddle billing remains web-only for Phase 5'), 'Phase 4 doc must preserve billing policy boundaries.');

warn(!exists('dist'), 'Root dist/ is present. Remove it before packaging or committing the repo.');
warn(!exists('node_modules'), 'Root node_modules/ is present. Exclude it from repo ZIP delivery.');
warn(!exists('functions/node_modules'), 'functions/node_modules/ is present. Exclude it from repo ZIP delivery.');

if (failures.length) {
  console.error('Native readiness validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

if (warnings.length) {
  console.warn('Native readiness validation warnings:');
  for (const warning of warnings) console.warn(`- ${warning}`);
}

console.log('Native readiness validation passed.');
