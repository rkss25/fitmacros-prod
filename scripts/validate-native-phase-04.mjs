#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const failures = [];

function read(relativePath) {
  const absolutePath = resolve(root, relativePath);
  if (!existsSync(absolutePath)) {
    failures.push(`Missing file: ${relativePath}`);
    return '';
  }

  return readFileSync(absolutePath, 'utf8');
}

function assert(condition, message) {
  if (!condition) failures.push(message);
}

function includes(file, fragment, message = `${file} must include ${fragment}`) {
  assert(read(file).includes(fragment), message);
}

function notIncludes(file, fragment, message = `${file} must not include ${fragment}`) {
  assert(!read(file).includes(fragment), message);
}

const packageJson = JSON.parse(read('package.json') || '{}');
const scripts = packageJson.scripts || {};

assert(
  scripts['native:phase4:validate'] === 'npm run native:phase3:validate && node ./scripts/validate-native-phase-04.mjs',
  'package.json must expose native:phase4:validate after Phase 3 validation.'
);

for (const requiredPath of [
  'functions/index.js',
  'functions/submissionSecurityHelpers.js',
  'functions/submissionSecurityHelpers.test.js',
  'functions/billingHelpers.js',
  'functions/billingHelpers.test.js',
  'functions/observabilityHelpers.js',
  'functions/observabilityHelpers.test.js',
  'functions/.env',
  'docs/updates/mobile/native-phase-4-firebase-backend-compatibility.md',
  'docs/updates/firebase/firebase-operation-inventory.md',
]) {
  assert(existsSync(resolve(root, requiredPath)), `Missing Phase 4 backend compatibility file: ${requiredPath}`);
}

includes(
  'functions/index.js',
  'normalizeOrigin: normalizeSubmissionOrigin',
  'Functions index must import a native-aware submission origin normalizer.'
);
includes(
  'functions/index.js',
  'normalizeOrigin: normalizeBillingOrigin',
  'Functions index must keep billing origin normalization separate from native-capable submission origins.'
);
includes(
  'functions/index.js',
  'const requestOrigin = normalizeSubmissionOrigin(req.headers.origin || \'\');\n  const hasOriginPolicy = allowedOrigins.length > 0 || allowedOriginPatterns.length > 0;',
  'Admin HTTP guards must use native-aware submission origin normalization.'
);
includes(
  'functions/index.js',
  'function assertProtectedRequestOrigin(req, res, submissionConfig) {\n  const requestOrigin = normalizeSubmissionOrigin(req.headers.origin || \'\');',
  'Protected native/backend HTTP guards must use native-aware submission origin normalization.'
);
includes(
  'functions/index.js',
  'const requestOrigin = normalizeSubmissionOrigin(req.headers.origin || \'\');\n  const rawKey = `${rateKey}|${resolveRequestIp(req)}|${requestOrigin}`;',
  'Durable submission rate keys must preserve native origins instead of collapsing them to same-origin.'
);
includes(
  'functions/index.js',
  'function applyCors(req, res, allowedOrigins = readPaddleConfig().allowedOrigins) {\n  const requestOrigin = normalizeBillingOrigin(req.headers.origin || \'\');',
  'Paddle CORS must keep billing-only http/https origin normalization.'
);
includes(
  'functions/index.js',
  'function assertAllowedPaddleRequestOrigin(req, res) {\n  const requestOrigin = normalizeBillingOrigin(req.headers.origin || \'\');',
  'Paddle request guards must stay web-origin-only for Phase 5 billing policy work.'
);
includes(
  'functions/index.js',
  'exports.syncMyAutoLogNow = onRequest',
  'Phase 4 must keep the syncMyAutoLogNow HTTP endpoint present.'
);
includes(
  'functions/index.js',
  'const submissionConfig = readPublicSubmissionConfig();\n    if (!assertProtectedRequestOrigin(req, res, submissionConfig)) return;\n\n    const authToken = await authenticateHttpRequest(req);',
  'syncMyAutoLogNow must use the protected native-capable request guard instead of Paddle origin policy.'
);
notIncludes(
  'functions/index.js',
  'if (!assertAllowedPaddleRequestOrigin(req, res)) return;\n\n    const authToken = await authenticateHttpRequest(req);',
  'syncMyAutoLogNow must not gate native auto-log sync through the Paddle origin policy.'
);

includes(
  'functions/observabilityHelpers.js',
  "} = require('./submissionSecurityHelpers');",
  'Observability origin checks must use native-capable submission origin helpers.'
);
includes(
  'functions/observabilityHelpers.js',
  'env.PUBLIC_SUBMISSION_ALLOWED_ORIGINS',
  'Observability origin config must inherit public/native origins when no observability-specific list is set.'
);
includes(
  'functions/observabilityHelpers.js',
  'env.PUBLIC_SUBMISSION_ALLOWED_ORIGIN_PATTERNS',
  'Observability origin config must inherit public/native origin patterns when no observability-specific pattern list is set.'
);
includes(
  'functions/observabilityHelpers.js',
  'return isAllowedOrigin(normalizedOrigin, allowedOrigins, allowedOriginPatterns);',
  'Observability origin checks must evaluate wildcard patterns as well as exact native origins.'
);

const functionsEnv = read('functions/.env');
assert(
  /PUBLIC_SUBMISSION_ALLOWED_ORIGINS=.*capacitor:\/\/localhost/.test(functionsEnv),
  'functions/.env PUBLIC_SUBMISSION_ALLOWED_ORIGINS must include capacitor://localhost for native WebView HTTP Functions.'
);
assert(
  functionsEnv.split(/\r?\n/).some((line) => line.startsWith('PUBLIC_SUBMISSION_ALLOWED_ORIGINS=') && line.split('=')[1]?.split(',').includes('http://localhost')),
  'functions/.env PUBLIC_SUBMISSION_ALLOWED_ORIGINS must retain no-port http://localhost for compatible local/native flows.'
);
assert(
  functionsEnv.split(/\r?\n/).some((line) => line.startsWith('PUBLIC_SUBMISSION_ALLOWED_ORIGINS=') && line.split('=')[1]?.split(',').includes('https://localhost')),
  'functions/.env PUBLIC_SUBMISSION_ALLOWED_ORIGINS must include https://localhost for Capacitor Android v8 WebView HTTP Functions.'
);
assert(
  /OBSERVABILITY_ALLOWED_ORIGINS=.*capacitor:\/\/localhost/.test(functionsEnv),
  'functions/.env OBSERVABILITY_ALLOWED_ORIGINS must include capacitor://localhost for native observability ingest.'
);
assert(
  functionsEnv.split(/\r?\n/).some((line) => line.startsWith('OBSERVABILITY_ALLOWED_ORIGINS=') && line.split('=')[1]?.split(',').includes('https://localhost')),
  'functions/.env OBSERVABILITY_ALLOWED_ORIGINS must include https://localhost for Capacitor Android v8 observability ingest.'
);
assert(
  !/^PADDLE_ALLOWED_ORIGINS=.*capacitor:\/\/localhost/m.test(functionsEnv),
  'functions/.env PADDLE_ALLOWED_ORIGINS must not include capacitor://localhost before the Phase 5 native billing strategy.'
);

includes(
  'functions/submissionSecurityHelpers.test.js',
  'native Capacitor and Android HTTPS localhost origins can be explicitly allowed',
  'Submission origin tests must cover native Capacitor and no-port localhost origins.'
);
includes(
  'functions/billingHelpers.test.js',
  'billing origins intentionally reject Capacitor native schemes',
  'Billing origin tests must prove Paddle remains web-only in Phase 4.'
);
includes(
  'functions/observabilityHelpers.test.js',
  'supports native origins through public submission fallback',
  'Observability tests must cover native origin fallback.'
);

const phaseFourDoc = read('docs/updates/mobile/native-phase-4-firebase-backend-compatibility.md');
for (const phrase of [
  'Phase 4 Firebase/backend/native compatibility hardening is implemented',
  'capacitor://localhost',
  'https://localhost',
  'scripts/verify-firebase-backend.sh',
  'Paddle billing remains web-only for Phase 5',
  'Firebase Functions deploy is required',
  'No Firestore rules, Storage rules, indexes, auth provider behavior, billing checkout flow, ads, analytics, simulator math, food logging logic, or profile data logic changed',
  'native:phase4:validate',
]) {
  assert(phaseFourDoc.includes(phrase), `Phase 4 doc must record: ${phrase}`);
}

includes(
  'docs/updates/firebase/firebase-operation-inventory.md',
  'Native Phase 4 backend compatibility checkpoint',
  'Firebase operation inventory must record the native Phase 4 backend compatibility checkpoint.'
);

if (failures.length) {
  console.error('Native Phase 4 Firebase/backend compatibility validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Native Phase 4 Firebase/backend compatibility validation passed.');
