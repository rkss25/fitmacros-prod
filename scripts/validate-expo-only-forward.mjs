#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const assert = (condition, message) => { if (!condition) failures.push(message); };

const packageJson = JSON.parse(read('package.json'));
const packageLock = JSON.parse(read('package-lock.json'));
const rootLock = packageLock.packages?.[''] || {};
const scripts = packageJson.scripts || {};
const dependencies = { ...(packageJson.dependencies || {}), ...(packageJson.devDependencies || {}) };

for (const required of [
  'app.config.ts',
  'metro.config.cjs',
  'src/app/_layout.tsx',
  'src/app/+html.tsx',
  'src/app/(protected)/_layout.web.tsx',
  'src/app/(onboarding)/_layout.web.tsx',
  'src/features/protected/universal/AuthenticatedSessionRuntime.web.tsx',
  'src/features/protected/universal/AuthenticatedWebShell.web.tsx',
  'src/features/protected/universal/AuthenticatedFeatureRouteScreen.tsx',
  'src/navigation/protected/ExpoProtectedNavigationProvider.web.tsx',
  'src/web/pwa/WebPlatformBootstrap.web.tsx',
  'src/web/seo/routeManifest.js',
  'src/modernization-preview/PreviewRoot.tsx',
  'scripts/build-expo-web.mjs',
  'scripts/serve-static-web.mjs',
  'scripts/setup-skia-web.mjs',
  'vercel.json',
]) {
  assert(exists(required), `Missing current Expo/web owner: ${required}`);
}

for (const retired of [
  'index.html',
  'vite.config.js',
  'src/main.jsx',
  'src/legacy-app',
  'capacitor.config.json',
  'src/components/layout/AppShell.jsx',
  'src/features/protected/universal/AuthenticatedFeatureRuntime.web.tsx',
  'src/features/protected/universal/useLegacyProtectedRouteSync.web.ts',
]) {
  assert(!exists(retired), `Retired runtime owner must stay absent: ${retired}`);
}

assert(packageJson.main === 'expo-router/entry', 'package.json main must be expo-router/entry.');
assert(scripts.dev === 'npm run skia:web:setup && expo start --web', 'npm run dev must prepare CanvasKit and start Expo web.');
assert(scripts['expo:web'] === 'npm run skia:web:setup && expo start --web', 'expo:web must prepare CanvasKit and start Expo web.');
assert(scripts.build === 'node ./scripts/build-expo-web.mjs', 'npm run build must use the Expo web build pipeline.');
assert(scripts.preview === 'node ./scripts/serve-static-web.mjs', 'npm run preview must serve the Expo static export.');
assert(scripts['web:build'] === scripts.build, 'web:build must use the same Expo build owner as npm run build.');
assert(scripts['web:preview'] === scripts.preview, 'web:preview must use the same Expo preview owner as npm run preview.');

for (const retiredDependency of [
  'vite', '@vitejs/plugin-react', '@capacitor/core', '@capacitor/cli', '@capacitor/android', '@capacitor/ios',
  '@capacitor/app', '@capacitor/keyboard', '@capacitor-firebase/authentication', '@revenuecat/purchases-capacitor',
]) {
  assert(!dependencies[retiredDependency], `package.json must not depend directly on retired runtime package ${retiredDependency}.`);
  assert(!rootLock.dependencies?.[retiredDependency] && !rootLock.devDependencies?.[retiredDependency], `package-lock root must not declare retired runtime package ${retiredDependency}.`);
}

const buildRunner = read('scripts/build-expo-web.mjs');
assert(buildRunner.includes("'export', '--platform', 'web'"), 'Expo web build runner must invoke Expo static export.');
assert(!buildRunner.includes('vite build'), 'Expo web build runner must not invoke Vite.');

const vercel = JSON.parse(read('vercel.json'));
assert(vercel.buildCommand === 'npm run web:build', 'Production Vercel must build Expo web.');
assert(vercel.outputDirectory === 'dist', 'Production Vercel must publish Expo dist.');

function walk(relativeDir) {
  const absoluteDir = path.join(root, relativeDir);
  if (!fs.existsSync(absoluteDir)) return [];
  return fs.readdirSync(absoluteDir, { withFileTypes: true }).flatMap((entry) => {
    const relative = path.join(relativeDir, entry.name).replaceAll('\\', '/');
    return entry.isDirectory() ? walk(relative) : [relative];
  });
}

for (const file of walk('src').filter((file) => /\.(?:js|jsx|ts|tsx)$/.test(file) && !/\.(?:test|spec)\.[jt]sx?$/.test(file))) {
  const source = read(file);
  assert(!source.includes("from '@/legacy-app/") && !source.includes("from '../legacy-app/") && !source.includes("from '../../legacy-app/"), `${file} must not import retired src/legacy-app ownership.`);
  assert(!source.includes("from '@capacitor/") && !source.includes("import('@capacitor/") && !source.includes('import("@capacitor/'), `${file} must not import Capacitor in current Expo source.`);
  assert(!source.includes('@revenuecat/purchases-capacitor'), `${file} must not import the retired Capacitor RevenueCat SDK.`);
}

const packageScriptsText = JSON.stringify(scripts);
assert(!/\bvite(?:\s|\"|')/.test(packageScriptsText), 'Package scripts must not invoke the Vite application runtime.');
assert(!/capacitor/i.test(packageScriptsText), 'Package scripts must not invoke Capacitor tooling.');
assert(!/migration:phase|native:compile|native:smoke|native:e2e/.test(packageScriptsText), 'Retired native migration commands must not return to package scripts.');

if (failures.length) {
  console.error(`Expo-forward architecture validation failed (${failures.length}):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('Expo-forward architecture validation passed.');
console.log('Verified: Expo web ownership, Modernization Preview presence, Vercel output, and retired Vite/Capacitor/migration command absence.');
