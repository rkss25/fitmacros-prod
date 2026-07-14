#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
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

function includes(relativePath, fragment, message) {
  assert(read(relativePath).includes(fragment), message);
}

function assertExecutable(relativePath) {
  const fullPath = path.join(root, relativePath);
  try {
    const mode = fs.statSync(fullPath).mode;
    assert((mode & 0o111) !== 0, `${relativePath} must be executable.`);
  } catch {
    failures.push(`Missing executable script: ${relativePath}`);
  }
}

const packageJson = readJson('package.json');
const scripts = packageJson.scripts || {};
const backendScript = read('scripts/deploy-firebase-backend.sh');
const fullScript = read('scripts/deploy-firebase-full.sh');
const verifyScript = read('scripts/verify-firebase-backend.sh');
const devRules = read('docs/dev-rule/development-session-rules.md');
const firebaseDoc = read('docs/release/firebase-deployment.md');
const lockfileText = `${read('package-lock.json')}\n${read('functions/package-lock.json')}`;

assertExecutable('scripts/deploy-firebase-backend.sh');
assertExecutable('scripts/deploy-firebase-full.sh');
assertExecutable('scripts/verify-firebase-backend.sh');

assert(scripts['firebase:deploy:backend'] === 'bash ./scripts/deploy-firebase-backend.sh', 'package.json must expose firebase:deploy:backend through the repo-owned backend script.');
assert(scripts['firebase:deploy:full'] === 'bash ./scripts/deploy-firebase-full.sh', 'package.json must expose firebase:deploy:full through the repo-owned full script.');
assert(scripts['firebase:verify:backend'] === 'bash ./scripts/verify-firebase-backend.sh', 'package.json must expose firebase:verify:backend through the repo-owned verification script.');
assert(scripts['deployment:validate'] === 'node ./scripts/validate-deployment-workflows.mjs', 'package.json must expose deployment:validate.');
assert(String(scripts['release:validate'] || '').includes('npm run deployment:validate'), 'release:validate must include deployment workflow validation.');

for (const [name, content] of [
  ['deploy-firebase-backend.sh', backendScript],
  ['deploy-firebase-full.sh', fullScript],
]) {
  assert(content.includes('set -euo pipefail'), `${name} must fail fast.`);
  assert(content.includes('FIREBASE_CLI_VERSION="${FIREBASE_CLI_VERSION:-15.23.0}"'), `${name} must pin the Firebase CLI version.`);
  assert(content.includes('Node 22 or newer is required'), `${name} must require Node 22 or newer.`);
  assert(content.includes('packages\\.applied-caas\\|artifactory/api/npm'), `${name} must reject internal registry lockfiles.`);
  assert(content.includes('npm --prefix functions ci'), `${name} must install Functions dependencies from the committed lockfile.`);
  assert(content.includes('npm --prefix functions test'), `${name} must run Functions tests before deploy.`);
  assert(content.includes('firebase-functions/package.json'), `${name} must verify the Firebase Functions SDK is installed before deploy.`);
  assert(content.includes('scripts/verify-firebase-backend.sh'), `${name} must run post-deploy backend verification unless explicitly skipped.`);
}

assert(backendScript.includes('--only functions,firestore:rules,firestore:indexes'), 'Backend deploy must deploy Functions, Firestore rules, and Firestore indexes together.');
assert(fullScript.includes('--only functions,firestore:rules,firestore:indexes,storage'), 'Full deploy must deploy Functions, Firestore rules, Firestore indexes, and Storage rules together.');

for (const fn of [
  'getDailyLogDaySummary',
  'listDailyLogDayEntries',
  'listDailyLogSummariesPage',
  'logDailyEntryFromTemplate',
  'logCustomDailyEntry',
  'upsertDailyAdjustment',
  'deleteDailyEntry',
  'createTemplate',
  'updateTemplate',
  'deleteTemplate',
]) {
  assert(verifyScript.includes(fn), `Backend verification must cover ${fn}.`);
}

assert(verifyScript.includes('Access-Control-Allow-Origin'), 'Backend verification must check CORS response headers.');
assert(verifyScript.includes('https://fitmacros.app'), 'Backend verification must check the production origin by default.');

includes('docs/dev-rule/development-session-rules.md', 'bash scripts/deploy-firebase-full.sh fitmacros-219b1', 'Development rules must mention the full Firebase deployment script.');
includes('docs/dev-rule/development-session-rules.md', 'bash scripts/verify-firebase-backend.sh fitmacros-219b1', 'Development rules must mention backend verification.');
includes('docs/release/firebase-deployment.md', 'Post-deploy verification', 'Firebase deployment docs must include post-deploy verification.');
includes('docs/release/firebase-deployment.md', 'FITMACROS_SKIP_FIREBASE_VERIFY', 'Firebase deployment docs must explain the verification escape hatch.');

assert(!/packages\.applied-caas|artifactory\/api\/npm/.test(lockfileText), 'Lockfiles must not contain internal npm registry URLs.');
assert(devRules.length < 14000, 'Development rules must remain concise enough to read at the start of every session.');
assert(firebaseDoc.length < 8000, 'Firebase deployment docs must remain concise and operational.');

if (failures.length) {
  console.error('Deployment workflow validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Deployment workflow validation passed.');
