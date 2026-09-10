#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { articleRegistry } from '../src/features/public/articles/articleRegistry.js';

const root = process.cwd();
const flags = new Set(process.argv.slice(2));
const requireCutover = flags.has('--require-cutover');
const failures = [];

function read(relativePath) {
  try {
    return fs.readFileSync(path.join(root, relativePath), 'utf8');
  } catch {
    failures.push(`Missing file: ${relativePath}`);
    return '';
  }
}

function readJson(relativePath) {
  const text = read(relativePath);
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch (error) {
    failures.push(`Invalid JSON in ${relativePath}: ${error.message}`);
    return {};
  }
}

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function unique(values) {
  return [...new Set(values)];
}

function extractStaticRoutes() {
  const source = read('src/navigation/routes/routeContract.ts');
  const pattern = /\{ key: '([^']+)', path: '([^']+)', shell: '([^']+)', indexPolicy: '([^']+)', role: '([^']+)' \}/g;
  const routes = [];
  let match;
  while ((match = pattern.exec(source))) {
    routes.push({
      key: match[1],
      path: match[2],
      shell: match[3],
      indexPolicy: match[4],
      role: match[5],
    });
  }
  return routes;
}

function headerMap(config) {
  return new Map((Array.isArray(config.headers) ? config.headers : []).map((entry) => [entry.source, entry.headers]));
}

function stableHeaders(value) {
  return JSON.stringify(value || []);
}

const packageJson = readJson('package.json');
const scripts = packageJson.scripts || {};
const parity = readJson('docs/migration/react-native/evidence/phase1m/parity-ledger.json');
const evidence = readJson('docs/migration/react-native/evidence/phase1m/cutover-evidence.json');
const phase1lEvidence = readJson('docs/migration/react-native/evidence/phase1l/native-compile-gate.json');
const productionVercel = readJson('vercel.json');
const previewVercel = readJson('vercel.expo-preview.json');

const expectedStaticRoutes = extractStaticRoutes();
const expectedPaths = [
  ...expectedStaticRoutes.map((route) => route.path),
  ...articleRegistry.map((article) => `/articles/${article.slug}`),
];
const ledgerRoutes = Array.isArray(parity.routes) ? parity.routes : [];
const ledgerPaths = ledgerRoutes.map((route) => route.path);

assert(parity.phase === '1M', 'Phase 1M parity ledger must identify phase 1M.');
assert(['pre_cutover_candidate', 'cutover_approved'].includes(parity.status), 'Phase 1M parity ledger must record either pre-cutover candidacy or explicit cutover approval.');
assert(ledgerRoutes.length === expectedPaths.length, `Phase 1M parity ledger must cover all ${expectedPaths.length} production/static routes.`);
assert(unique(ledgerPaths).length === ledgerPaths.length, 'Phase 1M parity ledger contains duplicate route paths.');
for (const routePath of expectedPaths) {
  assert(ledgerPaths.includes(routePath), `Phase 1M parity ledger is missing route ${routePath}.`);
}
for (const route of ledgerRoutes) {
  assert(['verified', 'intentionally_changed_approved', 'out_of_phase1_approved'].includes(route.webDisposition), `${route.path}: invalid web disposition.`);
  assert(['verified', 'intentionally_changed_approved', 'out_of_phase1_approved'].includes(route.nativeDisposition), `${route.path}: invalid native disposition.`);
}

const requiredIntegrations = [
  'brain-domain',
  'firebase-auth-web',
  'firebase-data-firestore',
  'firebase-functions',
  'firebase-auth-helper-rewrite',
  'environment-client-bridge',
  'paddle-web',
  'revenuecat-native',
  'adsense-web',
  'native-ads',
  'consent',
  'ga4-web',
  'observability-web',
  'turnstile-public-submissions',
  'seo-static-html',
  'pwa',
  'vercel-web',
  'scanner-web',
];
const integrationEntries = Array.isArray(parity.integrations) ? parity.integrations : [];
const integrationKeys = integrationEntries.map((entry) => entry.key);
for (const key of requiredIntegrations) {
  assert(integrationKeys.includes(key), `Phase 1M parity ledger is missing integration ${key}.`);
}
for (const integration of integrationEntries) {
  assert(['verified', 'intentionally_changed_approved', 'out_of_phase1_approved'].includes(integration.disposition), `${integration.key}: invalid integration disposition.`);
}

assert(phase1lEvidence.phase === '1L', 'Phase 1L native evidence ledger must remain available.');
assert(['accepted_for_sequencing', 'accepted'].includes(phase1lEvidence.status), 'Phase 1L must be recorded as user-accepted before Phase 1M proceeds.');

assert(previewVercel.buildCommand === 'npm run web:build', 'Phase 1M Vercel preview must use npm run web:build.');
assert(previewVercel.outputDirectory === 'dist', 'Phase 1M Vercel preview must publish dist.');
assert(previewVercel.installCommand === 'npm ci', 'Phase 1M Vercel preview must install from the committed lockfile.');
assert(previewVercel.cleanUrls === true, 'Phase 1M Vercel preview must use clean URLs.');
const previewRewrites = Array.isArray(previewVercel.rewrites) ? previewVercel.rewrites : [];
assert(previewRewrites.some((entry) => entry.source === '/__/auth/(.*)' && String(entry.destination || '').includes('firebaseapp.com/__/auth/$1')), 'Phase 1M Vercel preview must preserve the Firebase auth-helper rewrite.');
assert(!previewRewrites.some((entry) => String(entry.destination || '').endsWith('.html') || entry.source === '/(.*)'), 'Phase 1M Vercel preview must not retain Vite HTML rewrites or SPA fallbacks.');

const productionHeaders = headerMap(productionVercel);
const previewHeaders = headerMap(previewVercel);
for (const [source, headers] of productionHeaders) {
  assert(previewHeaders.has(source), `Phase 1M Vercel preview is missing production header surface ${source}.`);
  if (previewHeaders.has(source)) {
    assert(stableHeaders(previewHeaders.get(source)) === stableHeaders(headers), `Phase 1M Vercel preview changed production header semantics for ${source}.`);
  }
}
for (const source of ['/onboarding', '/feedback', '/install-app']) {
  assert(previewHeaders.has(source), `Phase 1M Vercel preview must noindex migrated protected/context route ${source}.`);
}

const cutoverApproved = evidence?.gates?.explicitCutoverApproval?.status === 'passed';
if (cutoverApproved) {
  assert(productionVercel.buildCommand === 'npm run web:build', 'Approved production vercel.json must build the Expo/React Native Web pipeline.');
  assert(productionVercel.outputDirectory === 'dist', 'Approved production vercel.json must publish Expo dist.');
  assert(productionVercel.installCommand === 'npm ci', 'Approved production vercel.json must install from the committed lockfile.');
  assert(productionVercel.cleanUrls === true, 'Approved production vercel.json must use clean static URLs.');
  const productionRewrites = Array.isArray(productionVercel.rewrites) ? productionVercel.rewrites : [];
  assert(productionRewrites.some((entry) => entry.source === '/__/auth/(.*)' && String(entry.destination || '').includes('firebaseapp.com/__/auth/$1')), 'Approved production vercel.json must preserve the Firebase auth-helper rewrite.');
  assert(!productionRewrites.some((entry) => String(entry.destination || '').endsWith('.html') || entry.source === '/(.*)'), 'Approved production vercel.json must not retain Vite HTML rewrites or SPA fallbacks.');
  assert(JSON.stringify(productionVercel) === JSON.stringify(previewVercel), 'Approved production vercel.json must match the reviewed Expo candidate exactly.');
  assert(fs.existsSync(path.join(root, 'docs/migration/react-native/LEGACY-ROLLBACK-REPOSITORY.md')), 'Approved cutover must preserve durable documentation of the separately frozen legacy rollback artifact.');
} else {
  assert(!productionVercel.buildCommand && !productionVercel.outputDirectory, 'Active vercel.json must remain legacy-owned until explicit Phase 1M cutover approval.');
}
for (const retiredPath of ['vite.config.js', 'src/main.jsx', 'src/legacy-app', 'capacitor.config.json']) {
  assert(!fs.existsSync(path.join(root, retiredPath)), `Forward Expo repository must not retain retired application ownership: ${retiredPath}.`);
}
assert(!Object.keys(packageJson.dependencies || {}).some((name) => name.startsWith('@capacitor/')), 'Forward Expo repository must not retain Capacitor runtime dependencies.');
assert(fs.existsSync(path.join(root, 'docs/migration/react-native/LEGACY-ROLLBACK-REPOSITORY.md')), 'Forward Expo repository must document the separately frozen legacy rollback artifact.');

assert(String(scripts['migration:phase1m:source:validate'] || '').includes('expo:forward:validate') && String(scripts['migration:phase1m:source:validate'] || '').includes('validate-phase1m-cutover-readiness.mjs'), 'Phase 1M source validation must include the Expo-only forward guard and cutover-readiness guard.');
assert(scripts['migration:phase1m:rehearse'] === 'node ./scripts/rehearse-phase1m-cutover.mjs', 'Phase 1M cutover rehearsal must be a direct no-deploy script.');
assert(scripts['migration:phase1m:preview:smoke'] === 'node ./scripts/verify-phase1m-vercel-preview.mjs', 'Phase 1M preview smoke must use the direct preview verifier.');
assert(scripts['migration:phase1m:production:smoke'] === 'node ./scripts/verify-phase1m-vercel-preview.mjs https://fitmacros.app', 'Phase 1M production smoke must reuse the same semantic web verifier against fitmacros.app.');
const expoBuildSource = read('scripts/build-expo-web.mjs');
assert(expoBuildSource.includes('applyExpoPublicEnvironmentAliases'), 'Expo production build must apply the allowlisted client environment bridge before export.');
assert(fs.existsSync(path.join(root, 'scripts/expo-public-env-bridge.mjs')), 'Expo production build environment bridge is missing.');
assert(String(scripts['migration:phase1m:test'] || '').startsWith('vitest run '), 'Phase 1M focused tests must be one direct Vitest command.');
assert(!String(scripts['migration:phase1m:test'] || '').includes('PublicMarketingPages.test.jsx'), 'Phase 1M focused tests must not include slow marketing rendering suites.');
assert(!String(scripts['migration:phase1m:test'] || '').includes('paddleBilling.test.js'), 'Phase 1M focused tests must not include provider/environment-heavy Paddle tests.');
assert(!String(scripts['migration:phase1m:test'] || '').includes('DashboardScreen.test.jsx'), 'Phase 1M focused tests must not include Firebase-heavy feature suites.');
const normalValidate = String(scripts.validate || '');
assert(normalValidate.includes('validate-phase1m-cutover-readiness.mjs') && normalValidate.includes('tsc --noEmit'), 'Normal validate must use the lightweight Phase 1M source gate plus TypeScript.');
assert(!normalValidate.includes('npm run migration:phase1'), 'Normal validate must not recursively replay earlier migration phases.');

for (const requiredFile of [
  'docs/migration/react-native/PHASE-1M-CUTOVER.md',
  'docs/migration/react-native/WEB-CUTOVER-CHECKLIST.md',
  'docs/migration/react-native/LEGACY-RETIREMENT-MANIFEST.md',
  'docs/migration/react-native/evidence/phase1m/parity-ledger.json',
  'docs/migration/react-native/evidence/phase1m/cutover-evidence.json',
]) {
  assert(fs.existsSync(path.join(root, requiredFile)), `Phase 1M required file is missing: ${requiredFile}.`);
}

if (requireCutover) {
  const requiredGates = [
    'fullWebPwaRegression',
    'productionLikeVercelPreview',
    'seoPwaIntegrationValidation',
    'cutoverRehearsal',
    'nativeExitViability',
    'explicitCutoverApproval',
  ];
  for (const key of requiredGates) {
    const status = evidence?.gates?.[key]?.status;
    const accepted = key === 'productionLikeVercelPreview'
      ? ['passed', 'waived_by_user'].includes(status)
      : status === 'passed';
    assert(accepted, `Phase 1M cutover gate ${key} is not passed.`);
  }
}

if (failures.length) {
  console.error(`Phase 1M cutover-readiness validation failed (${failures.length}):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Phase 1M cutover-readiness source validation passed (${expectedPaths.length} routes, ${integrationEntries.length} integrations).`);
if (!requireCutover) {
  const pending = Object.entries(evidence.gates || {})
    .filter(([, gate]) => !['passed', 'waived_by_user'].includes(gate?.status))
    .map(([key]) => key);
  if (pending.length) console.log(`Cutover evidence still pending: ${pending.join(', ')}.`);
}
