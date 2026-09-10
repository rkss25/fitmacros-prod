#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (relativePath) => {
  try { return fs.readFileSync(path.join(root, relativePath), 'utf8'); }
  catch { failures.push(`Missing file: ${relativePath}`); return ''; }
};
const readJson = (relativePath) => {
  const text = read(relativePath);
  if (!text) return {};
  try { return JSON.parse(text); }
  catch (error) { failures.push(`Invalid JSON in ${relativePath}: ${error.message}`); return {}; }
};
const assert = (condition, message) => { if (!condition) failures.push(message); };

const packageJson = readJson('package.json');
const scripts = packageJson.scripts || {};
const planner = read('scripts/plan-release.mjs');
const releaseDoc = read('docs/release/release-workflow.md');
const devRules = read('docs/dev-rule/development-session-rules.md');

assert(scripts['release:plan'] === 'node ./scripts/plan-release.mjs', 'package.json must expose release:plan.');
assert(scripts['release:workflow:validate'] === 'node ./scripts/validate-release-workflows.mjs', 'package.json must expose release:workflow:validate.');
assert(scripts['release:validate'] === 'npm run expo:forward:validate && node ./scripts/validate-phase1m-cutover-readiness.mjs && tsc --noEmit', 'release:validate must combine the Expo-only forward ownership gate, Phase 1M lightweight readiness gate, and TypeScript check.');
assert(scripts['web:build'] === 'node ./scripts/build-expo-web.mjs', 'web:build must target the repo-owned linear Expo static export runner.');
assert(scripts['web:preview'] === 'node ./scripts/serve-static-web.mjs', 'web:preview must serve Expo dist.');
assert(scripts['repo:zip-local'] === 'bash ./scripts/package-local-repo-zip.sh', 'repo:zip-local must use the CNG-aware packager.');

for (const token of [
  'vercelDeploy',
  'nativeBuild',
  'nativeValidation',
  'easUpdateCandidate',
  'noDeploy',
  'firestoreOnly',
  '--stdin',
  '--git',
  '--json',
]) {
  assert(planner.includes(token), `release planner must classify ${token}.`);
}

for (const command of [
  'npm run release:plan',
  'npm run validate',
  'npm run migration:phase1m:source:validate',
  'npm run migration:phase1m:test',
  'npm run migration:phase1m:rehearse',
  'npm run web:build',
  'npm run web:preview',
  'npm run repo:zip-local',
  'bash scripts/deploy-firestore.sh fitmacros-219b1',
  'bash scripts/deploy-firebase-backend.sh fitmacros-219b1',
  'bash scripts/deploy-firebase-full.sh fitmacros-219b1',
]) {
  assert(releaseDoc.includes(command), `release workflow docs must mention ${command}.`);
}

assert(releaseDoc.includes('EAS Update candidate'), 'Release workflow docs must explain EAS Update candidate classification.');
assert(releaseDoc.includes('Phase 1M'), 'Release workflow docs must preserve the Phase 1M production-cutover boundary.');
assert(devRules.includes('Phase 1M') && devRules.includes('Expo Router is the sole application router') && devRules.includes('does **not** declare Phase 1 complete'), 'Development rules must record Expo-only forward ownership while keeping Phase 1M/hard-exit work open.');
assert(devRules.includes('npm run release:plan'), 'Development rules must retain release planner usage.');
assert(read('README.md').includes('npm run web:build'), 'README must expose the Expo web build command.');
assert(read('docs/README.md').includes('release/release-workflow.md'), 'Docs map must include release workflow docs.');

if (failures.length) {
  console.error('Release workflow validation failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log('Release workflow validation passed.');
