#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

const packageJson = JSON.parse(read('package.json'));
const packageLock = JSON.parse(read('package-lock.json'));
const rootLock = packageLock.packages?.[''] || {};
const scripts = packageJson.scripts || {};
const dependencies = { ...(packageJson.dependencies || {}), ...(packageJson.devDependencies || {}) };

for (const required of [
  'app.config.ts',
  'eas.json',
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
  'scripts/build-expo-web.mjs',
  'scripts/serve-static-web.mjs',
  'vercel.json',
  'docs/migration/react-native/LEGACY-ROLLBACK-REPOSITORY.md',
]) {
  assert(exists(required), `Missing forward Expo owner/recovery evidence: ${required}`);
}

assert(!exists('src/features/protected/universal/AuthenticatedFeatureRouteScreen.d.ts'), 'Forward Expo runtime must not rely on a declaration-only protected route module.');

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
  assert(!exists(retired), `Retired forward runtime owner must stay absent: ${retired}`);
}

assert(packageJson.main === 'expo-router/entry', 'package.json main must be expo-router/entry.');
assert(scripts.dev === 'expo start --web', 'npm run dev must start Expo web.');
assert(scripts.build === 'node ./scripts/build-expo-web.mjs', 'npm run build must use the Expo web build pipeline.');
assert(scripts.preview === 'node ./scripts/serve-static-web.mjs', 'npm run preview must serve the Expo static export.');
assert(scripts['web:build'] === scripts.build, 'web:build must use the same Expo build owner as npm run build.');
assert(scripts['web:preview'] === scripts.preview, 'web:preview must use the same Expo preview owner as npm run preview.');
assert(scripts['expo:web'] === 'expo start --web', 'expo:web must remain available as the explicit Expo web command.');

for (const retiredDependency of [
  'vite',
  '@vitejs/plugin-react',
  '@capacitor/core',
  '@capacitor/cli',
  '@capacitor/android',
  '@capacitor/ios',
  '@capacitor/app',
  '@capacitor/keyboard',
  '@capacitor-firebase/authentication',
  '@revenuecat/purchases-capacitor',
]) {
  assert(!dependencies[retiredDependency], `Forward package.json must not depend directly on retired runtime package ${retiredDependency}.`);
  assert(!rootLock.dependencies?.[retiredDependency] && !rootLock.devDependencies?.[retiredDependency], `Forward package-lock root must not declare retired runtime package ${retiredDependency}.`);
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

const activeSourceFiles = walk('src').filter((file) => /\.(?:js|jsx|ts|tsx)$/.test(file) && !/\.(?:test|spec)\.[jt]sx?$/.test(file));
for (const file of activeSourceFiles) {
  const source = read(file);
  assert(!source.includes("from '@/legacy-app/") && !source.includes("from '../legacy-app/") && !source.includes("from '../../legacy-app/"), `${file} must not import retired src/legacy-app ownership.`);
  assert(!source.includes("from '@capacitor/") && !source.includes('import(\'@capacitor/') && !source.includes('import("@capacitor/'), `${file} must not import Capacitor in the forward Expo source.`);
  assert(!source.includes('@revenuecat/purchases-capacitor'), `${file} must not import the retired Capacitor RevenueCat SDK.`);
}

const packageScriptsText = JSON.stringify(scripts);
assert(!/\bvite(?:\s|\"|')/.test(packageScriptsText), 'Forward package scripts must not invoke the Vite application runtime.');
assert(!/capacitor/i.test(packageScriptsText), 'Forward package scripts must not invoke Capacitor tooling.');

if (failures.length) {
  console.error(`Expo-only forward architecture validation failed (${failures.length}):`);
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log('Expo-only forward architecture validation passed.');
console.log('Verified: Expo Router/runtime/build ownership, Vercel Expo production output, no active Vite/Capacitor application ownership, and preserved standalone legacy rollback evidence.');
