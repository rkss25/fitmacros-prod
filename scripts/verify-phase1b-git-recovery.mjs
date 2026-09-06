import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const expectedBaselineCommit = '8b51ec5465b22f3d07060d04f37852649a5cdcd8';
const expectedTag = 'pre-rn-migration-2026-09-03';
const expectedLegacyBranch = 'legacy/react-vite-production';
const expectedMigrationBranch = 'migration/react-native-universal';
const failures = [];
const fail = (message) => failures.push(message);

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

function resolve(spec) {
  const result = git(['rev-parse', spec]);
  return { status: result.status, value: output(result) };
}

function currentBranchFromHeadFile() {
  const headPath = path.join(root, '.git', 'HEAD');
  if (!fs.existsSync(headPath)) return '';
  const head = fs.readFileSync(headPath, 'utf8').trim();
  const prefix = 'ref: refs/heads/';
  return head.startsWith(prefix) ? head.slice(prefix.length) : '';
}

if (!fs.existsSync(path.join(root, '.git'))) {
  fail('No .git directory is available. Run this check in the GitHub-backed migration checkout, not from a ZIP-only handoff.');
} else {
  const baseline = resolve(expectedBaselineCommit);
  if (baseline.status !== 0 || baseline.value !== expectedBaselineCommit) {
    fail(`Exact validated Phase 1A baseline commit is unavailable: ${expectedBaselineCommit}.`);
  }

  const branch = currentBranchFromHeadFile();
  if (!branch) fail('Unable to read the current branch from .git/HEAD or the checkout is detached.');
  else if (branch !== expectedMigrationBranch) fail(`Current branch must be ${expectedMigrationBranch}; found ${branch}.`);

  const tag = resolve(expectedTag);
  const tagCommit = tag.value;
  if (tag.status !== 0 || !tagCommit) {
    fail(`Missing lightweight baseline tag ${expectedTag}.`);
  } else if (tagCommit !== expectedBaselineCommit) {
    fail(`${expectedTag} must point to exact validated baseline ${expectedBaselineCommit}; found ${tagCommit}.`);
  }

  const legacyBranch = resolve(expectedLegacyBranch);
  if (legacyBranch.status !== 0 || !legacyBranch.value) {
    fail(`Missing legacy recovery branch ${expectedLegacyBranch}.`);
  } else if (legacyBranch.value !== expectedBaselineCommit) {
    fail(`${expectedLegacyBranch} must point to exact validated baseline ${expectedBaselineCommit}; found ${legacyBranch.value}.`);
  }

  if (tag.status === 0 && tagCommit === expectedBaselineCommit) {
    for (const relativePath of migrationOnlyMarkers) {
      const marker = resolve(`${expectedTag}:${relativePath}`);
      if (marker.status === 0 && marker.value) fail(`${expectedTag} contains migration-only path ${relativePath}; the tag must preserve the pre-migration baseline.`);
    }
    for (const relativePath of legacyMarkers) {
      const marker = resolve(`${expectedTag}:${relativePath}`);
      if (marker.status !== 0 || !marker.value) fail(`${expectedTag} is missing expected legacy path ${relativePath}.`);
    }
  }

  const remotes = git(['remote']);
  const remoteNames = output(remotes).split(/\r?\n/).filter(Boolean);
  if (remotes.status !== 0 || !remoteNames.includes('origin')) {
    fail('Git remote origin is missing; recovery refs and the migration branch must be preserved remotely before native ownership transfer.');
  } else {
    const fetchOrigin = git(['fetch', 'origin']);
    if (fetchOrigin.status !== 0) {
      fail('Unable to refresh origin. Check GitHub/network access before native ownership transfer.');
    } else {
      const localHead = resolve('HEAD');
      const remoteMigration = resolve(`origin/${expectedMigrationBranch}`);
      if (localHead.status !== 0 || !localHead.value) fail('Unable to resolve the current local HEAD.');
      if (remoteMigration.status !== 0 || !remoteMigration.value) fail(`Remote origin does not contain branch ${expectedMigrationBranch}. Push the migration branch before native ownership transfer.`);
      else if (localHead.value && remoteMigration.value !== localHead.value) fail(`Remote branch ${expectedMigrationBranch} is not at the current local HEAD. Commit and push the Phase 1B candidate before native ownership transfer.`);

      const remoteLegacy = resolve(`origin/${expectedLegacyBranch}`);
      if (remoteLegacy.status !== 0 || !remoteLegacy.value) fail(`Remote origin does not contain recovery branch ${expectedLegacyBranch}.`);
      else if (remoteLegacy.value !== expectedBaselineCommit) fail(`Remote ${expectedLegacyBranch} must point to exact validated baseline ${expectedBaselineCommit}; found ${remoteLegacy.value}.`);

      const fetchTag = git(['fetch', 'origin', 'tag', expectedTag]);
      if (fetchTag.status !== 0) {
        fail(`Remote origin does not expose lightweight tag ${expectedTag}. Push the immutable tag before native ownership transfer.`);
      } else {
        const refreshedTag = resolve(expectedTag);
        if (refreshedTag.status !== 0 || refreshedTag.value !== expectedBaselineCommit) fail(`Remote tag ${expectedTag} must resolve to exact validated baseline ${expectedBaselineCommit}.`);
      }
    }
  }

  if (!failures.length) {
    console.log(`Phase 1A Git recovery proof verified: ${expectedTag} -> ${expectedBaselineCommit}`);
    console.log(`Legacy recovery branch verified: ${expectedLegacyBranch} -> ${expectedBaselineCommit}`);
    console.log(`Active migration branch verified and synchronized with origin: ${expectedMigrationBranch}`);
    console.log('Remote origin contains both recovery references. Native ownership transfer may proceed through the guarded repo helper.');
  }
}

if (failures.length) {
  console.error(`Phase 1A/1B Git recovery verification failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}
