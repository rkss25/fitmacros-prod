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
const firestoreDeployScript = read('scripts/deploy-firestore.sh');
const backendScript = read('scripts/deploy-firebase-backend.sh');
const fullScript = read('scripts/deploy-firebase-full.sh');
const verifyScript = read('scripts/verify-firebase-backend.sh');
const firebaseCliRunner = read('scripts/run-firebase-cli.sh');
const firebaseCliSetup = read('scripts/setup-firebase-cli.sh');
const node22Activator = read('scripts/activate-node-22.sh');
const pinnedNodeVersion = read('.nvmrc').trim();
const firestoreRulesTestScript = read('scripts/run-firestore-rule-tests.sh');
const firestoreRules = read('firestore.rules');
const devRules = read('docs/dev-rule/development-session-rules.md');
const firebaseDoc = read('docs/release/firebase-deployment.md');
const lockfileText = `${read('package-lock.json')}\n${read('functions/package-lock.json')}`;

for (const scriptPath of [
  'scripts/activate-node-22.sh',
  'scripts/deploy-firestore.sh',
  'scripts/deploy-firebase-backend.sh',
  'scripts/deploy-firebase-full.sh',
  'scripts/verify-firebase-backend.sh',
  'scripts/run-firebase-cli.sh',
  'scripts/setup-firebase-cli.sh',
  'scripts/run-firestore-rule-tests.sh',
]) {
  assertExecutable(scriptPath);
}

assert(scripts['firebase:deploy:firestore'] === 'bash ./scripts/deploy-firestore.sh', 'package.json must expose firebase:deploy:firestore through the repo-owned Firestore script.');
assert(scripts['firebase:deploy:backend'] === 'bash ./scripts/deploy-firebase-backend.sh', 'package.json must expose firebase:deploy:backend through the repo-owned backend script.');
assert(scripts['firebase:deploy:full'] === 'bash ./scripts/deploy-firebase-full.sh', 'package.json must expose firebase:deploy:full through the repo-owned full script.');
assert(scripts['firebase:verify:backend'] === 'bash ./scripts/verify-firebase-backend.sh', 'package.json must expose firebase:verify:backend through the repo-owned verification script.');
assert(verifyScript.includes('"https://fitmacros.app"'), 'Firebase backend verification must cover the production web origin by default.');
assert(verifyScript.includes('"capacitor://localhost"'), 'Firebase backend verification must cover the iOS Capacitor origin by default.');
assert(verifyScript.includes('"https://localhost"'), 'Firebase backend verification must cover the Android Capacitor v8 origin by default.');
assert(verifyScript.includes('FITMACROS_VERIFY_ORIGIN'), 'Firebase backend verification must retain a single-origin override for focused diagnostics.');

assert(scripts['deployment:validate'] === 'node ./scripts/validate-deployment-workflows.mjs', 'package.json must expose deployment:validate.');
assert(String(scripts['release:validate'] || '').includes('npm run deployment:validate'), 'release:validate must include deployment workflow validation.');

assert(pinnedNodeVersion === '22.23.1', '.nvmrc must pin the Phase 1B Node runtime to 22.23.1.');
assert(node22Activator.includes('FITMACROS_PINNED_NODE_VERSION') && node22Activator.includes('CURRENT_VERSION') && node22Activator.includes('!= "$FITMACROS_PINNED_NODE_VERSION"'), 'Node activator must require the exact .nvmrc Node patch.');
assert(node22Activator.includes('/usr/local/nvm/nvm.sh'), 'Node activator must support Google Cloud Shell nvm.');
assert(node22Activator.includes('brew --prefix node@22'), 'Node activator must support the local Homebrew Node 22 install.');

assert(firestoreDeployScript.includes('set -euo pipefail'), 'deploy-firestore.sh must fail fast.');
assert(firestoreDeployScript.includes('source "$NODE_22_ACTIVATOR"'), 'Firestore deploy must activate Node 22.');
assert(firestoreDeployScript.includes('npm ci --ignore-scripts'), 'Firestore deploy must install root dependencies from the lockfile.');
assert(firestoreDeployScript.includes('npm run test:rules'), 'Firestore deploy must run emulator tests before deployment.');
assert(firestoreDeployScript.includes('--only firestore:rules,firestore:indexes'), 'Firestore deploy must deploy only Firestore rules and indexes.');
assert(!firestoreDeployScript.includes('functions,'), 'Firestore-only deploy must not include Firebase Functions.');
assert(!firestoreDeployScript.includes('npm --prefix functions'), 'Firestore-only deploy must not install or test Functions.');

for (const [name, content] of [
  ['deploy-firebase-backend.sh', backendScript],
  ['deploy-firebase-full.sh', fullScript],
]) {
  assert(content.includes('set -euo pipefail'), `${name} must fail fast.`);
  assert(content.includes('FIREBASE_CLI_RUNNER="$ROOT_DIR/scripts/run-firebase-cli.sh"'), `${name} must use the repo-owned Firebase CLI runner.`);
  assert(content.includes('NODE_22_ACTIVATOR="$ROOT_DIR/scripts/activate-node-22.sh"'), `${name} must use the Node 22 activator.`);
  assert(content.includes('source "$NODE_22_ACTIVATOR"'), `${name} must activate the exact Node 22 runtime.`);
  assert(content.includes('packages\\.applied-caas\\|artifactory/api/npm'), `${name} must reject internal registry lockfiles.`);
  assert(content.includes('npm ci --ignore-scripts'), `${name} must install root dependencies for Firestore emulator validation.`);
  assert(content.includes('npm run test:rules'), `${name} must run Firestore rules tests before deploy.`);
  assert(content.includes('npm --prefix functions ci'), `${name} must install Functions dependencies from the committed lockfile.`);
  assert(content.includes('npm --prefix functions test'), `${name} must run Functions tests before deploy.`);
  assert(content.indexOf('npm run test:rules') < content.indexOf('npm --prefix functions test'), `${name} must run Firestore rules tests before Functions tests and deployment.`);
  assert(content.includes('firebase-functions/package.json'), `${name} must verify the Firebase Functions SDK is installed before deploy.`);
  assert(content.includes('scripts/verify-firebase-backend.sh'), `${name} must run post-deploy backend verification unless explicitly skipped.`);
}

assert(firebaseCliRunner.includes('EXPECTED_VERSION="${FIREBASE_CLI_VERSION:-15.24.0}"'), 'Firebase CLI runner must pin version 15.24.0.');
assert(firebaseCliRunner.includes('exec "$FIREBASE_BIN" "$@"'), 'Firebase CLI runner must execute the installed Firebase binary.');
assert(!firebaseCliRunner.includes('npx'), 'Firebase CLI runner must not install Firebase through npx.');
assert(firebaseCliSetup.includes('https://firebase.tools'), 'Firebase CLI setup must use the official standalone installer.');
assert(firebaseCliSetup.includes('EXPECTED_VERSION="${FIREBASE_CLI_VERSION:-15.24.0}"'), 'Firebase CLI setup must verify version 15.24.0.');
assert(scripts['test:rules'] === 'bash ./scripts/run-firestore-rule-tests.sh', 'test:rules must use the repo-owned Firestore rules test runner.');
assert(firestoreRulesTestScript.includes('FIREBASE_CLI_RUNNER="$ROOT_DIR/scripts/run-firebase-cli.sh"'), 'Firestore rules tests must use the repo-owned Firebase CLI runner.');
assert(firestoreRulesTestScript.includes('source "$NODE_22_ACTIVATOR"'), 'Firestore rules tests must activate the exact Node 22 runtime.');
assert(firestoreRulesTestScript.includes('node_modules/vitest/vitest.mjs'), 'Firestore rules tests must invoke Vitest through the repository Node runtime.');
assert(firestoreRulesTestScript.includes('--project "$PROJECT_ID"'), 'Firestore rules tests must use an explicit Firebase project.');

const brainPatternListValidatorMatch = firestoreRules.match(/function validBrainMemoryPatternList\(values\) \{([\s\S]*?)\n    \}/);
const brainPatternListValidator = brainPatternListValidatorMatch?.[1] || '';
assert(Boolean(brainPatternListValidatorMatch), 'firestore.rules must define validBrainMemoryPatternList(values).');
assert(brainPatternListValidator.includes('values is list'), 'Brain memory rules must require patterns to remain a list.');
assert(brainPatternListValidator.includes('values.size() <= 12'), 'Brain memory rules must keep the 12-pattern document cap.');
for (const forbiddenScalingCheck of [
  'values[',
  'validBrainMemoryPattern(',
  '.hasAll(',
  '.hasOnly(',
]) {
  assert(!brainPatternListValidator.includes(forbiddenScalingCheck), `Brain memory pattern-list rules must remain constant-cost and must not use ${forbiddenScalingCheck}.`);
}
assert(!firestoreRules.includes('function validBrainMemoryPattern(data)'), 'Firestore must treat nested Brain patterns as untrusted advisory cache data and must not reintroduce per-item rule evaluation.');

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

includes('docs/dev-rule/development-session-rules.md', 'bash scripts/deploy-firestore.sh fitmacros-219b1', 'Development rules must mention the Firestore-only deployment script.');
includes('docs/dev-rule/development-session-rules.md', 'bash scripts/deploy-firebase-full.sh fitmacros-219b1', 'Development rules must mention the full Firebase deployment script.');
includes('docs/dev-rule/development-session-rules.md', 'bash scripts/verify-firebase-backend.sh fitmacros-219b1', 'Development rules must mention backend verification.');
includes('docs/release/firebase-deployment.md', 'Post-deploy verification', 'Firebase deployment docs must include post-deploy verification.');
includes('docs/release/firebase-deployment.md', 'bash scripts/setup-firebase-cli.sh', 'Firebase deployment docs must include standalone CLI setup.');
includes('docs/release/firebase-deployment.md', 'bash scripts/deploy-firestore.sh fitmacros-219b1', 'Firebase deployment docs must include the Firestore-only deploy path.');
includes('docs/release/firebase-deployment.md', 'FITMACROS_SKIP_FIREBASE_VERIFY', 'Firebase deployment docs must explain the verification escape hatch.');

assert(!/packages\.applied-caas|artifactory\/api\/npm/.test(lockfileText), 'Lockfiles must not contain internal npm registry URLs.');
assert(devRules.length < 14500, 'Development rules must remain concise enough to read at the start of every session.');
assert(firebaseDoc.length < 8500, 'Firebase deployment docs must remain concise and operational.');

if (failures.length) {
  console.error('Deployment workflow validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Deployment workflow validation passed.');
