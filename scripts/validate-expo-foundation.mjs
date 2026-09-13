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
const dependencies = packageJson.dependencies || {};
const scripts = packageJson.scripts || {};
const packageLock = JSON.parse(read('package-lock.json'));
const lockRoot = packageLock.packages?.[''] || {};
const expoLock = packageLock.packages?.['node_modules/expo'] || {};
const expoCliLock = packageLock.packages?.['node_modules/expo/node_modules/@expo/cli'] || {};

for (const file of [
  'app.config.ts',
  'eas.json',
  'metro.config.cjs',
  'tsconfig.json',
  'expo-env.d.ts',
  '.easignore',
  'src/app/_layout.tsx',
  'src/navigation/shells/PlatformRouteShell.web.tsx',
  'src/navigation/shells/PlatformRouteShell.native.tsx',
  'src/app/+html.tsx',
  'src/web/seo/RouteSeo.web.tsx',
  'src/web/seo/RouteSeo.native.tsx',
  'src/web/pwa/WebPlatformBootstrap.web.tsx',
  'src/web/pwa/WebPlatformBootstrap.native.tsx',
  'vercel.expo-preview.json',
]) {
  assert(exists(file), `Missing Expo foundation file: ${file}`);
}

assert(!exists('metro.config.js'), 'metro.config.js must not coexist with metro.config.cjs in this ESM package.');
assert(!exists('src/expo-foundation'), 'The temporary Phase 1B.1 src/expo-foundation route root must be removed in Phase 1B.2.');
assert(packageJson.main === 'expo-router/entry', 'package.json main must point to expo-router/entry.');

const requiredDependencies = {
  expo: '~57.0.22',
  'expo-constants': '~57.0.17',
  'expo-dev-client': '~57.0.19',
  'expo-linking': '~57.0.10',
  'expo-router': '~57.0.21',
  'expo-status-bar': '~57.0.1',
  react: '19.2.3',
  'react-dom': '19.2.3',
  'react-native': '0.86.3',
  'react-native-safe-area-context': '~5.7.0',
  'react-native-screens': '~4.26.0',
  'react-native-web': '~0.21.0',
};

for (const [name, version] of Object.entries(requiredDependencies)) {
  assert(dependencies[name] === version, `${name} must remain on the Expo SDK 57 compatibility baseline (${version}).`);
  assert(lockRoot.dependencies?.[name] === version, `package-lock.json root dependency for ${name} must match package.json (${version}).`);
  assert(Boolean(packageLock.packages?.[`node_modules/${name}`]), `package-lock.json must contain a resolved entry for ${name}.`);
}

assert(packageJson.devDependencies?.typescript === '~6.0.3', 'TypeScript must remain on the SDK 57-compatible ~6.0.3 line.');
assert(lockRoot.devDependencies?.typescript === '~6.0.3', 'package-lock.json root TypeScript dependency must match package.json.');
assert(Boolean(packageLock.packages?.['node_modules/typescript']), 'package-lock.json must contain a resolved TypeScript entry.');

assert(expoLock.dependencies?.['@expo/cli'] === '^57.0.24', 'Expo 57.0.22 lock metadata must require @expo/cli ^57.0.24.');
assert(expoCliLock.version === '57.0.24', "package-lock.json must resolve Expo's nested @expo/cli to 57.0.24.");
assert(expoCliLock.resolved === 'https://registry.npmjs.org/@expo/cli/-/cli-57.0.24.tgz', "package-lock.json must resolve Expo's nested @expo/cli from the 57.0.24 registry tarball.");

assert(scripts.dev === 'expo start --web', 'npm run dev must use Expo web in the forward repository.');
assert(scripts.build === 'node ./scripts/build-expo-web.mjs', 'npm run build must use the Expo web build owner.');
assert(scripts.preview === 'node ./scripts/serve-static-web.mjs', 'npm run preview must serve the Expo static export.');
assert(scripts['expo:forward:validate'] === 'node ./scripts/validate-expo-only-forward.mjs', 'package.json must expose expo:forward:validate.');
assert(scripts['expo:start'] === 'expo start --dev-client', 'package.json must expose expo:start.');
assert(scripts['expo:web'] === 'expo start --web', 'package.json must expose expo:web.');
assert(scripts['expo:config'] === 'expo config --type public', 'package.json must expose expo:config.');
assert(scripts['expo:deps:check'] === 'expo install --check', 'package.json must expose expo:deps:check.');
assert(scripts['expo:doctor'] === 'npx expo-doctor', 'package.json must expose expo:doctor.');
assert(scripts['expo:variants:validate'] === 'node ./scripts/validate-expo-app-variants.mjs', 'package.json must expose expo:variants:validate.');
assert(scripts['expo:typecheck'] === 'tsc --noEmit', 'package.json must expose expo:typecheck.');
assert(scripts['expo:routing:validate'] === 'node ./scripts/validate-expo-routing.mjs', 'package.json must expose expo:routing:validate.');
assert(scripts['expo:web:source:validate']?.includes('npm run expo:assets:validate') && scripts['expo:web:source:validate']?.includes('validate-expo-web-foundation.mjs --source-only'), 'package.json must expose expo:web:source:validate with public asset integrity before the Phase 1B.3 source guard.');
assert(scripts['expo:web:validate'] === 'node ./scripts/validate-expo-web-foundation.mjs', 'package.json must expose expo:web:validate.');
assert(scripts['web:build'] === 'node ./scripts/build-expo-web.mjs', 'package.json must expose the Phase 1K linear Expo static web build owner.');
assert(scripts['expo:web:build'] === scripts['web:build'], 'expo:web:build must remain an alias of the Phase 1K linear web build owner.');
const expoWebBuildRunner = read('scripts/build-expo-web.mjs');
assert(expoWebBuildRunner.includes("'export', '--platform', 'web'"), 'The Phase 1K linear web build runner must perform Expo static web export.');
assert(scripts['expo:assets:validate'] === 'node ./scripts/validate-expo-public-assets.mjs', 'package.json must expose expo:assets:validate.');
assert(scripts['expo:native:prebuild:validate'] === 'node ./scripts/validate-expo-native-prebuild.mjs', 'package.json must expose the isolated Expo native prebuild validator.');
const nativePrebuildValidator = read('scripts/validate-expo-native-prebuild.mjs');
assert(nativePrebuildValidator.includes("'plugins'"), 'The isolated Expo native prebuild validator must copy local config plugins into its temporary CNG workspace.');
assert(nativePrebuildValidator.includes("development: 'fitmacros-dev'") && nativePrebuildValidator.includes("preview: 'fitmacros-preview'") && nativePrebuildValidator.includes("production: 'fitmacros'"), 'The isolated Expo native prebuild validator must validate every app variant custom URI scheme.');
assert(nativePrebuildValidator.includes('android:launchMode=') && nativePrebuildValidator.includes('singleTop'), 'The isolated Expo native prebuild validator must enforce RevenueCat-safe Android singleTop launch mode.');
assert(scripts['expo:integration:source:validate']?.includes('validate-foundation-integration.mjs'), 'package.json must expose expo:integration:source:validate.');
assert(Boolean(scripts['expo:integration:gate']), 'package.json must expose expo:integration:gate.');

const appConfig = read('app.config.ts');
assert(appConfig.includes("name: 'fitmacros'"), 'Expo config must preserve the production fitmacros product name.');
assert(appConfig.includes("applicationId: 'app.fitmacros.app'"), 'Expo production application identity must preserve app.fitmacros.app.');
assert(appConfig.includes("applicationId: 'app.fitmacros.app.dev'"), 'Expo development variant must use an independent application identity.');
assert(appConfig.includes("applicationId: 'app.fitmacros.app.preview'"), 'Expo preview variant must use an independent application identity.');
assert(appConfig.includes("bundler: 'metro'"), 'Expo web must use Metro.');
assert(appConfig.includes("output: 'static'"), 'Expo web must use static output from Phase 1B.3 onward.');
assert(appConfig.includes("'expo-router'"), 'Expo config must include expo-router.');
assert(!appConfig.includes('root:'), 'Phase 1B.2 must use the standard src/app Expo Router root, not a custom route root.');
assert(appConfig.includes("'expo-dev-client'"), 'Expo config must include expo-dev-client.');

const metroConfig = read('metro.config.cjs');
assert(metroConfig.includes("require('expo/metro-config')"), 'Metro config must extend Expo defaults through CommonJS.');
assert(metroConfig.includes('module.exports = config'), 'Metro config must export CommonJS for the ESM-package Expo Doctor compatibility fix.');

const easIgnore = read('.easignore');
assert(/^\/ios$/m.test(easIgnore), '.easignore must exclude generated ios/ from EAS/CNG source uploads.');
assert(/^\/android$/m.test(easIgnore), '.easignore must exclude generated android/ from EAS/CNG source uploads.');

const eas = JSON.parse(read('eas.json'));
assert(eas.build?.development?.developmentClient === true, 'EAS development profile must produce a development client.');
assert(eas.build?.development?.distribution === 'internal', 'EAS development profile must use internal distribution.');
assert(eas.build?.preview?.distribution === 'internal', 'EAS preview profile must use internal distribution.');
assert(Boolean(eas.build?.production), 'EAS production profile must exist.');
assert(eas.build?.development?.env?.FITMACROS_APP_VARIANT === 'development', 'EAS development profile must select the development application variant.');
assert(eas.build?.preview?.env?.FITMACROS_APP_VARIANT === 'preview', 'EAS preview profile must select the preview application variant.');
assert(eas.build?.production?.env?.FITMACROS_APP_VARIANT === 'production', 'EAS production profile must select the production application variant.');

assert(read('.nvmrc').trim() === '22.23.1', 'Phase 1B must pin Node 22.23.1 in .nvmrc.');
assert(packageJson.engines?.node === '>=22', 'package.json engines must preserve the existing Node 22+ project contract.');
assert(lockRoot.engines?.node === packageJson.engines?.node, 'package-lock.json root Node engine must match package.json.');

const tsconfig = JSON.parse(read('tsconfig.json'));
assert(tsconfig.extends === 'expo/tsconfig.base', 'tsconfig.json must extend expo/tsconfig.base.');
assert(tsconfig.compilerOptions?.strict === true, 'New Expo TypeScript code must use strict mode.');
assert(tsconfig.compilerOptions?.allowJs === true, 'TypeScript baseline must allow existing JavaScript during controlled migration.');
assert(tsconfig.compilerOptions?.checkJs === false, 'Migration must not mass-typecheck the legacy JavaScript application.');

for (const requiredWebPath of [
  'public/sw.js',
  'public/manifest.webmanifest',
  'src/features/protected/universal/AuthenticatedSessionRuntime.web.tsx',
  'src/features/protected/universal/AuthenticatedWebShell.web.tsx',
  'src/navigation/protected/ExpoProtectedNavigationProvider.web.tsx',
  'src/web/seo/routeManifest.js',
]) {
  assert(exists(requiredWebPath), `Missing active Expo/web owner: ${requiredWebPath}`);
}

for (const retiredPath of [
  'vite.config.js',
  'index.html',
  'src/main.jsx',
  'src/legacy-app',
  'capacitor.config.json',
  'src/components/layout/AppShell.jsx',
  'src/features/protected/universal/AuthenticatedFeatureRuntime.web.tsx',
  'src/features/protected/universal/useLegacyProtectedRouteSync.web.ts',
]) {
  assert(!exists(retiredPath), `Retired forward runtime path must stay absent: ${retiredPath}`);
}

assert(!packageJson.devDependencies?.vite, 'The forward repository must not keep Vite as a direct development dependency.');
for (const dependencyName of Object.keys({ ...(packageJson.dependencies || {}), ...(packageJson.devDependencies || {}) })) {
  assert(!dependencyName.startsWith('@capacitor/'), `The forward repository must not keep Capacitor dependency ${dependencyName}.`);
}
assert(!packageJson.dependencies?.['@revenuecat/purchases-capacitor'], 'The forward repository must not keep the Capacitor RevenueCat SDK.');

assert(!exists('ios') && !exists('android'), 'Generated Expo ios/android roots must remain absent from the source-of-truth repository under CNG.');
const gitignore = read('.gitignore');
assert(/^\/ios$/m.test(gitignore), '.gitignore must ignore generated Expo ios/ under CNG.');
assert(/^\/android$/m.test(gitignore), '.gitignore must ignore generated Expo android/ under CNG.');

if (failures.length) {
  console.error('Expo foundation validation failed:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Expo foundation validation passed.');
