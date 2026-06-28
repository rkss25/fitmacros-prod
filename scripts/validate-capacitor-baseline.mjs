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

assert(Boolean(devDependencies['@capacitor/cli']), 'package.json must include @capacitor/cli as a devDependency.');
assert(scripts['cap:sync'] === 'npm run build && npx cap sync', 'package.json must expose cap:sync with build-before-sync.');
assert(scripts['cap:sync:ios'] === 'npm run build && npx cap sync ios', 'package.json must expose cap:sync:ios with build-before-sync.');
assert(scripts['cap:sync:android'] === 'npm run build && npx cap sync android', 'package.json must expose cap:sync:android with build-before-sync.');
assert(scripts['cap:open:ios'] === 'npx cap open ios', 'package.json must expose cap:open:ios for local Xcode opening.');
assert(scripts['cap:open:android'] === 'npx cap open android', 'package.json must expose cap:open:android for local Android Studio opening.');

const capacitorConfig = readJson('capacitor.config.json') || {};
assert(capacitorConfig.appId === 'app.fitmacros.app', 'capacitor.config.json must use appId app.fitmacros.app.');
assert(capacitorConfig.appName === 'fitmacros', 'capacitor.config.json must use lowercase appName fitmacros.');
assert(capacitorConfig.webDir === 'dist', 'capacitor.config.json must use Vite webDir dist.');

for (const requiredPath of [
  'ios/App/App.xcodeproj/project.pbxproj',
  'ios/App/App/Info.plist',
  'ios/App/App/capacitor.config.json',
  'android/app/build.gradle',
  'android/app/src/main/AndroidManifest.xml',
  'android/app/src/main/assets/capacitor.config.json',
]) {
  assert(exists(requiredPath), `Missing Capacitor platform file: ${requiredPath}`);
}

const iosProject = read('ios/App/App.xcodeproj/project.pbxproj');
const iosInfo = read('ios/App/App/Info.plist');
const androidBuild = read('android/app/build.gradle');
const androidStrings = read('android/app/src/main/res/values/strings.xml');
const pwaContextHelper = read('src/lib/pwa/isPwaContext.js');
const mobilePlan = read('docs/updates/mobile/pwa-screen-finalization-and-native-mobile-plan.md');
const capacitorDoc = read('docs/updates/mobile/capacitor-native-baseline.md');

assert(iosProject.includes('PRODUCT_BUNDLE_IDENTIFIER = app.fitmacros.app;'), 'iOS project must use bundle identifier app.fitmacros.app.');
assert(iosInfo.includes('<string>fitmacros</string>'), 'iOS Info.plist must preserve lowercase fitmacros display name.');
assert(androidBuild.includes('namespace = "app.fitmacros.app"'), 'Android Gradle config must use namespace app.fitmacros.app.');
assert(androidBuild.includes('applicationId "app.fitmacros.app"'), 'Android Gradle config must use applicationId app.fitmacros.app.');
assert(androidStrings.includes('<string name="app_name">fitmacros</string>'), 'Android app name must preserve lowercase fitmacros.');
assert(pwaContextHelper.includes('window.Capacitor?.isNativePlatform?.() === true'), 'PWA context helper must include Capacitor native runtime detection.');
assert(mobilePlan.includes('Phase 4 — Capacitor baseline shell is implemented'), 'PWA/mobile plan must record Phase 4 implementation status.');
assert(capacitorDoc.includes('Native auth remains blocked'), 'Capacitor baseline doc must keep native auth blocker visible.');
assert(capacitorDoc.includes('Native camera remains deferred'), 'Capacitor baseline doc must keep native camera blocker visible.');

if (failures.length) {
  console.error('Capacitor baseline validation failed:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

console.log('Capacitor baseline validation passed.');
