#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const fail = (message) => failures.push(message);
const assert = (condition, message) => {
  if (!condition) fail(message);
};

const packageJson = JSON.parse(read('package.json'));
const dependencies = packageJson.dependencies || {};
const scripts = packageJson.scripts || {};

const requiredFiles = [
  'app.config.ts',
  'eas.json',
  'metro.config.js',
  'tsconfig.json',
  'expo-env.d.ts',
  'src/expo-foundation/_layout.tsx',
  'src/expo-foundation/index.tsx',
];

for (const file of requiredFiles) {
  assert(exists(file), `Missing Expo foundation file: ${file}`);
}

assert(packageJson.main === 'expo-router/entry', 'package.json main must point to expo-router/entry.');

const requiredDependencies = {
  expo: '~57.0.9',
  'expo-constants': '~57.0.17',
  'expo-dev-client': '~57.0.18',
  'expo-linking': '~57.0.9',
  'expo-router': '~57.0.18',
  'expo-status-bar': '~57.0.1',
  react: '19.2.3',
  'react-dom': '19.2.3',
  'react-native': '0.86.2',
  'react-native-safe-area-context': '~5.7.0',
  'react-native-screens': '~4.26.0',
  'react-native-web': '~0.21.0',
};

for (const [name, version] of Object.entries(requiredDependencies)) {
  assert(dependencies[name] === version, `${name} must remain pinned to the Phase 1B.1 Expo SDK 57 compatibility baseline (${version}).`);
}


const packageLock = JSON.parse(read('package-lock.json'));
const lockRoot = packageLock.packages?.[''] || {};

for (const [name, version] of Object.entries(requiredDependencies)) {
  assert(lockRoot.dependencies?.[name] === version, `package-lock.json root dependency for ${name} must match package.json (${version}).`);
  assert(Boolean(packageLock.packages?.[`node_modules/${name}`]), `package-lock.json must contain a resolved entry for ${name}.`);
}

assert(
  lockRoot.devDependencies?.typescript === '~6.0.3',
  'package-lock.json root TypeScript dependency must match the Phase 1B.1 package manifest.',
);
assert(Boolean(packageLock.packages?.['node_modules/typescript']), 'package-lock.json must contain a resolved TypeScript entry.');

assert(packageJson.devDependencies?.typescript === '~6.0.3', 'TypeScript must remain on the SDK 57-compatible ~6.0.3 line.');
assert(scripts.dev === 'vite', 'Legacy npm run dev must remain Vite until production cutover.');
assert(scripts.build?.includes('vite build'), 'Legacy npm run build must remain the Vite production build until cutover.');
assert(scripts['expo:start'] === 'expo start --dev-client', 'package.json must expose expo:start for development-build Metro sessions.');
assert(scripts['expo:web'] === 'expo start --web', 'package.json must expose expo:web for universal web foundation checks.');
assert(scripts['expo:config'] === 'expo config --type public', 'package.json must expose expo:config.');
assert(scripts['expo:deps:check'] === 'expo install --check', 'package.json must expose expo:deps:check.');
assert(scripts['expo:doctor'] === 'npx expo-doctor', 'package.json must expose expo:doctor.');
assert(scripts['expo:foundation:validate']?.includes('validate-expo-foundation.mjs'), 'package.json must expose expo:foundation:validate.');

const appConfig = read('app.config.ts');
assert(appConfig.includes("name: 'fitmacros'"), 'Expo config must preserve the fitmacros product name.');
assert(appConfig.includes("bundleIdentifier: 'app.fitmacros.app'"), 'Expo iOS bundle identifier must preserve app.fitmacros.app.');
assert(appConfig.includes("package: 'app.fitmacros.app'"), 'Expo Android package must preserve app.fitmacros.app.');
assert(appConfig.includes("bundler: 'metro'"), 'Expo web must use Metro.');
assert(appConfig.includes("root: './src/expo-foundation'"), 'Phase 1B.1 must isolate its placeholder router root from the live Vite src/app directory.');
assert(appConfig.includes("'expo-dev-client'"), 'Expo config must include expo-dev-client CNG configuration.');

const eas = JSON.parse(read('eas.json'));
assert(eas.build?.development?.developmentClient === true, 'EAS development profile must produce a development client.');
assert(eas.build?.development?.distribution === 'internal', 'EAS development profile must use internal distribution.');
assert(eas.build?.preview?.distribution === 'internal', 'EAS preview profile must use internal distribution.');
assert(Boolean(eas.build?.production), 'EAS production profile placeholder must exist.');

const tsconfig = JSON.parse(read('tsconfig.json'));
assert(tsconfig.extends === 'expo/tsconfig.base', 'tsconfig.json must extend expo/tsconfig.base.');
assert(tsconfig.compilerOptions?.strict === true, 'New Expo TypeScript code must use strict mode.');
assert(tsconfig.compilerOptions?.allowJs === true, 'TypeScript baseline must allow existing JavaScript during controlled migration.');
assert(tsconfig.compilerOptions?.checkJs === false, 'Phase 1B.1 must not mass-typecheck the legacy JavaScript application.');

for (const legacyPath of [
  'vite.config.js',
  'index.html',
  'src/main.jsx',
  'src/app/App.jsx',
  'capacitor.config.json',
  'ios',
  'android',
  'public/sw.js',
  'public/manifest.webmanifest',
]) {
  assert(exists(legacyPath), `Phase 1B.1 must preserve the current production/reference implementation: ${legacyPath}`);
}

const foundationFiles = fs.readdirSync(path.join(root, 'src/expo-foundation')).sort();
assert(
  foundationFiles.length === 2 && foundationFiles[0] === '_layout.tsx' && foundationFiles[1] === 'index.tsx',
  'Phase 1B.1 Expo router root must contain only the minimal placeholder layout and index route; product routing belongs to Phase 1B.2.',
);

for (const file of ['src/expo-foundation/_layout.tsx', 'src/expo-foundation/index.tsx']) {
  const source = read(file);
  for (const forbiddenImport of ['../app/', '@/features/', '@/core/', '@/domain/', '@/stores/', '@/lib/firebase/']) {
    assert(!source.includes(forbiddenImport), `${file} must not import product/runtime code during Phase 1B.1 (${forbiddenImport}).`);
  }
}

if (failures.length) {
  console.error('Expo Phase 1B.1 foundation validation failed:');
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Expo Phase 1B.1 foundation validation passed.');
