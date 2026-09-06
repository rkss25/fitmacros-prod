import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const expectedBaselineCommit = '8b51ec5465b22f3d07060d04f37852649a5cdcd8';
const migrationOnlyMarkers = [
  'app.config.ts',
  'eas.json',
  'metro.config.cjs',
  'docs/migration/react-native/README.md',
  'scripts/validate-phase1a-closure.mjs',
  'src/app/_layout.tsx',
  'src/platform/serviceAdapter.ts',
];
const legacyMarkers = [
  'capacitor.config.json',
  'src/main.jsx',
  'ios',
  'android',
];

function git(args) {
  return spawnSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
}

function output(result) {
  return String(result.stdout || '').trim();
}

function stderr(result) {
  return String(result.stderr || '').trim();
}

function resolveGitObject(spec) {
  const result = git(['rev-parse', spec]);
  return {
    status: result.status,
    value: output(result),
    error: stderr(result),
  };
}

if (!fs.existsSync(path.join(root, '.git'))) {
  console.error('No .git directory is available. Run this helper in the GitHub-backed StackBlitz/local checkout.');
  process.exit(1);
}

const baseline = resolveGitObject(expectedBaselineCommit);
if (baseline.status !== 0 || baseline.value !== expectedBaselineCommit) {
  console.error(`The exact validated Phase 1A baseline commit is not available in this checkout: ${expectedBaselineCommit}`);
  console.error('Fetch the repository history from origin before continuing. Do not guess or substitute another baseline commit.');
  process.exit(2);
}

const presentMigrationMarkers = migrationOnlyMarkers.filter((relativePath) => {
  const marker = resolveGitObject(`${expectedBaselineCommit}:${relativePath}`);
  return marker.status === 0 && Boolean(marker.value);
});
if (presentMigrationMarkers.length) {
  console.error(`The recorded exact baseline commit unexpectedly contains migration-only paths: ${presentMigrationMarkers.join(', ')}`);
  console.error('Stop: repository evidence and Git history disagree about the pre-migration baseline.');
  process.exit(3);
}

const missingLegacyMarkers = legacyMarkers.filter((relativePath) => {
  const marker = resolveGitObject(`${expectedBaselineCommit}:${relativePath}`);
  return marker.status !== 0 || !marker.value;
});
if (missingLegacyMarkers.length) {
  console.error(`The recorded exact baseline commit is missing expected legacy React/Vite/Capacitor paths: ${missingLegacyMarkers.join(', ')}`);
  console.error('Stop: repository evidence and Git history disagree about the pre-migration baseline.');
  process.exit(4);
}

console.log('Exact Phase 1A baseline commit verified from durable Phase 1A evidence:');
console.log(`- ${expectedBaselineCommit}`);
console.log('The commit contains the legacy React/Vite/Capacitor markers and no Expo/React-Native migration-only markers checked by this helper.');
console.log('Use this exact commit as the immutable pre-rn-migration-2026-09-03 tag and legacy/react-vite-production branch target.');
