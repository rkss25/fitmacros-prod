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
const releasePlanScript = read('scripts/plan-release.mjs');
const releaseWorkflowDoc = read('docs/release/release-workflow.md');
const devRules = read('docs/dev-rule/development-session-rules.md');

assertExecutable('scripts/plan-release.mjs');
assert(scripts['release:plan'] === 'node ./scripts/plan-release.mjs', 'package.json must expose release:plan.');
assert(scripts['release:workflow:validate'] === 'node ./scripts/validate-release-workflows.mjs', 'package.json must expose release:workflow:validate.');
assert(String(scripts['release:validate'] || '').includes('npm run release:workflow:validate'), 'release:validate must include release workflow validation.');

for (const fragment of [
  '.nvmrc',
  'functions/',
  'firestore.rules',
  'firebase.indexes.json',
  'storage.rules',
  'src/',
  'public/',
  'ios/',
  'android/',
  '--stdin',
  '--git',
  '--json',
  'firestoreOnly',
]) {
  assert(releasePlanScript.includes(fragment), `release planner must classify ${fragment}.`);
}

for (const command of [
  'bash scripts/deploy-firestore.sh fitmacros-219b1',
  'bash scripts/deploy-firebase-backend.sh fitmacros-219b1',
  'bash scripts/deploy-firebase-full.sh fitmacros-219b1',
  'npm run release:plan',
  'npm run release:validate',
]) {
  assert(releaseWorkflowDoc.includes(command), `release workflow docs must mention ${command}.`);
  assert(devRules.includes(command), `development rules must mention ${command}.`);
}

includes('README.md', 'npm run release:plan', 'README must mention release planning.');
includes('docs/README.md', 'release/release-workflow.md', 'Docs map must include release workflow docs.');
includes('src/features/wiki/wikiContent/technicalDictionary.js', 'Release planner', 'Admin Wiki must define the release planner.');
includes('CHANGELOG.md', 'Release decision and orchestration guardrails', 'Changelog must record this release workflow phase.');

assert(devRules.length < 15000, 'Development rules must remain concise enough to read at the start of every session.');
assert(releaseWorkflowDoc.length < 9000, 'Release workflow docs must remain concise and operational.');

if (failures.length) {
  console.error('Release workflow validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Release workflow validation passed.');
