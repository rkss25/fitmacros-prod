#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const warnings = [];

const read = (relativePath) => {
  try {
    return fs.readFileSync(path.join(root, relativePath), 'utf8');
  } catch {
    failures.push(`Missing file: ${relativePath}`);
    return '';
  }
};

const readJson = (relativePath) => {
  const text = read(relativePath);
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch (error) {
    failures.push(`Invalid JSON in ${relativePath}: ${error.message}`);
    return {};
  }
};

const assert = (condition, message) => {
  if (!condition) failures.push(message);
};

const includes = (relativePath, fragment, message) => {
  assert(read(relativePath).includes(fragment), message);
};

const packageJson = readJson('package.json');
const lockfile = readJson('package-lock.json');
const functionsPackage = readJson('functions/package.json');
const vercelConfig = readJson('vercel.json');
const expoPreviewVercel = readJson('vercel.expo-preview.json');
const cutoverEvidence = readJson('docs/migration/react-native/evidence/phase1m/cutover-evidence.json');
const cutoverApproved = cutoverEvidence?.gates?.explicitCutoverApproval?.status === 'passed';
const scripts = packageJson.scripts || {};
const rootLock = lockfile.packages?.[''] || {};
const nvmRuntime = read('.nvmrc').trim();

assert(packageJson.engines?.node === '>=22', 'Root package.json must require Node 22 or newer.');
assert(nvmRuntime === '22.23.1', '.nvmrc must pin local and Cloud Shell workflows to the Phase 1B Node 22.23.1 runtime.');
assert(functionsPackage.engines?.node === '22', 'Firebase Functions must target Node 22.');
assert(packageJson.packageManager === 'npm@10.9.2', 'Root package manager must be pinned to npm 10.9.2.');
assert(rootLock.engines?.node === '>=22', 'Root lockfile must record the Node 22+ requirement.');
assert(scripts['production:readiness:validate'] === 'node ./scripts/validate-production-readiness.mjs', 'package.json must expose production:readiness:validate.');
assert(String(scripts['release:validate'] || '').includes('expo:forward:validate') && String(scripts['release:validate'] || '').includes('validate-phase1m-cutover-readiness.mjs') && String(scripts['release:validate'] || '').includes('tsc --noEmit'), 'release:validate must guard Expo-only ownership, cutover readiness, and TypeScript.');
assert(scripts['web:build'] === 'node ./scripts/build-expo-web.mjs', 'web:build must use the repo-owned linear Expo static web pipeline.');
assert(scripts['web:preview'] === 'node ./scripts/serve-static-web.mjs', 'web:preview must serve the Expo dist output.');
assert(scripts['native:doctor'], 'native:doctor must remain available for Phase 1L/native milestone checks.');

for (const lockPath of ['package-lock.json', 'functions/package-lock.json']) {
  const text = read(lockPath);
  assert(!/applied-caas|openai\.org|artifactory/i.test(text), `${lockPath} must not contain internal registry URLs.`);
  assert(!/http:\/\//i.test(text), `${lockPath} must not contain insecure HTTP package URLs.`);
}

const globalHeaders = (vercelConfig.headers || []).find((entry) => entry.source === '/((?!__/auth).*)')?.headers || [];
const headerMap = new Map(globalHeaders.map((entry) => [entry.key, entry.value]));
for (const key of ['Content-Security-Policy', 'X-Frame-Options', 'Cross-Origin-Opener-Policy', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']) {
  assert(headerMap.has(key), `vercel.json must define ${key} for the main application surface.`);
}
assert(headerMap.get('X-Content-Type-Options') === 'nosniff', 'X-Content-Type-Options must remain nosniff.');
assert(headerMap.get('Referrer-Policy') === 'strict-origin-when-cross-origin', 'Referrer-Policy must remain strict-origin-when-cross-origin.');
assert(headerMap.get('Content-Security-Policy')?.includes("object-src 'none'"), "CSP must block object-src.");
assert(headerMap.get('Content-Security-Policy')?.includes("base-uri 'self'"), 'CSP must restrict base-uri.');
assert(headerMap.get('Content-Security-Policy')?.includes("'sha256-67fhrP0+BkBqmgGGXTtgiV0/9EQs3QruYNU/7fnRkI8='"), 'Expo production CSP must retain the observed static-router bootstrap hash as a fallback.');
assert(headerMap.get('Content-Security-Policy')?.includes("script-src-elem 'self' 'unsafe-inline'"), 'Expo production CSP must explicitly allow Expo Router inline script elements during static hydration.');
assert(headerMap.get('Content-Security-Policy')?.includes("script-src-attr 'none'"), 'Expo production CSP must continue blocking inline JavaScript event-handler attributes.');


assert(expoPreviewVercel.buildCommand === 'npm run web:build', 'vercel.expo-preview.json must build the Expo web pipeline.');
assert(expoPreviewVercel.outputDirectory === 'dist', 'vercel.expo-preview.json must publish dist.');
assert(expoPreviewVercel.cleanUrls === true, 'vercel.expo-preview.json must keep clean static URLs.');
if (cutoverApproved) {
  assert(vercelConfig.buildCommand === 'npm run web:build' && vercelConfig.outputDirectory === 'dist', 'Approved production vercel.json must use the Expo/React Native Web dist pipeline.');
  assert(fs.existsSync(path.join(root, 'docs/migration/react-native/LEGACY-ROLLBACK-REPOSITORY.md')), 'Approved cutover must document the separately frozen legacy rollback repository.');
} else {
  assert(!vercelConfig.buildCommand && !vercelConfig.outputDirectory, 'vercel.json must remain production-owned by the legacy deployment until Phase 1M cutover approval.');
}

for (const requiredScript of [
  'activate-node-22.sh',
  'deploy-firestore.sh',
  'deploy-firebase-backend.sh',
  'deploy-firebase-full.sh',
  'verify-firebase-backend.sh',
  'validate-expo-native-prebuild.mjs',
  'compile-expo-native-development.mjs',
  'package-local-repo-zip.sh',
  'validate-expo-only-forward.mjs',
  'plan-release.mjs',
]) {
  assert(fs.existsSync(path.join(root, 'scripts', requiredScript)), `Missing authoritative workflow script: scripts/${requiredScript}`);
}

includes('docs/release/prelaunch-checklist.md', 'npm run production:readiness:validate', 'Prelaunch checklist must include the production readiness validation command.');
includes('docs/release/production-readiness.md', 'Known deferred dependency upgrades', 'Production readiness document must record deferred dependency upgrades.');
includes('CHANGELOG.md', 'Phase 8', 'CHANGELOG.md must record the Phase 8 readiness gate.');

const directDependencies = packageJson.dependencies || {};
const deferred = {
  '@zxing/browser': '0.1.5',
  'lucide-react': '0.577.0',
};
for (const [name, expected] of Object.entries(deferred)) {
  const configured = String(directDependencies[name] || '').replace(/^[~^]/, '');
  if (configured !== expected) {
    warnings.push(`${name} changed from the explicitly reviewed deferred baseline ${expected}; rerun scanner/icon regression validation.`);
  }
}

if (warnings.length) {
  console.warn('Production readiness warnings:');
  for (const warning of warnings) console.warn(`- ${warning}`);
}

if (failures.length) {
  console.error('Production readiness validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Production readiness validation passed.');
