import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const expectedTag = 'pre-rn-migration-2026-09-03';
const expectedBranch = 'migration/react-native-universal';
const failures = [];
const fail = (message) => failures.push(message);

const expectedGitBlobs = {
  'package.json': '526f644aa27c28ab1cb2e74e05370af8ac3fa44c',
  'package-lock.json': '25ec611ebf3d8490ae650377b3db472118919d61',
  'src/app/seo/routeManifest.js': '5b60a6d65cdea50bf71c0363f3b5d0ace57ffb4d',
  'src/app/routes.config.js': '5c013d9553c8d9a5bc76529964f139b3c03a91c0',
  'src/core/engine/scenarios/brainScenarioFixtures.js': 'd275b641373a0d6821d5d806ddccc614f66ac04e',
  'firestore.rules': 'c0317015281a89dd21ad9c049330f13286b2bc36',
  'firebase.indexes.json': '4e94e9ce188e91d1388a488a7a1325b4328f8dcc',
  'vercel.json': '96a52410e96b0562cd914c54058a927d52173155',
  'public/manifest.webmanifest': 'e05e2fc1313610f9eece71cf7da807f6d24b9480',
  'public/sw.js': '4435d427dce6f56397b82ca54f73308fc957b82d',
};
const migrationOnlyMarkers = [
  'app.config.ts',
  'eas.json',
  'metro.config.cjs',
  'docs/migration/react-native/README.md',
  'scripts/validate-phase1a-closure.mjs',
  'src/app/_layout.tsx',
  'src/platform/serviceAdapter.ts',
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
  const branch = currentBranchFromHeadFile();
  if (!branch) fail('Unable to read the current branch from .git/HEAD or the checkout is detached.');
  else if (branch !== expectedBranch) fail(`Current branch must be ${expectedBranch}; found ${branch}.`);

  const tag = resolve(expectedTag);
  const tagCommit = tag.value;
  if (tag.status !== 0 || !tagCommit) {
    fail(`Missing lightweight baseline tag ${expectedTag}.`);
  } else {
    for (const [relativePath, expectedBlob] of Object.entries(expectedGitBlobs)) {
      const file = resolve(`${expectedTag}:${relativePath}`);
      if (file.status !== 0 || file.value !== expectedBlob) fail(`${expectedTag}:${relativePath} does not match the Phase 1A baseline Git-object fingerprint.`);
    }
    for (const relativePath of migrationOnlyMarkers) {
      const marker = resolve(`${expectedTag}:${relativePath}`);
      if (marker.status === 0 && marker.value) fail(`${expectedTag} contains migration-only path ${relativePath}; the tag must point to the last pre-migration commit.`);
    }
  }

  const remotes = git(['remote']);
  const remoteNames = output(remotes).split(/\r?\n/).filter(Boolean);
  if (remotes.status !== 0 || !remoteNames.includes('origin')) {
    fail('Git remote origin is missing; the rollback tag and migration branch must be preserved remotely before native ownership transfer.');
  } else {
    const fetchOrigin = git(['fetch', 'origin']);
    if (fetchOrigin.status !== 0) {
      fail('Unable to refresh origin. Check GitHub/network access before native ownership transfer.');
    } else {
      const localHead = resolve('HEAD');
      const remoteBranch = resolve(`origin/${expectedBranch}`);
      if (localHead.status !== 0 || !localHead.value) fail('Unable to resolve the current local HEAD.');
      if (remoteBranch.status !== 0 || !remoteBranch.value) fail(`Remote origin does not contain branch ${expectedBranch}. Push the migration branch before native ownership transfer.`);
      else if (localHead.value && remoteBranch.value !== localHead.value) fail(`Remote branch ${expectedBranch} is not at the current local HEAD. Commit and push the Phase 1B candidate before native ownership transfer.`);

      const fetchTag = git(['fetch', 'origin', 'tag', expectedTag]);
      if (fetchTag.status !== 0) {
        fail(`Remote origin does not expose lightweight tag ${expectedTag}. Push the immutable tag before native ownership transfer.`);
      } else {
        const refreshedTag = resolve(expectedTag);
        if (tagCommit && refreshedTag.value && refreshedTag.value !== tagCommit) fail(`Remote tag ${expectedTag} does not resolve to the same baseline commit as the local tag.`);
      }
    }
  }

  if (!failures.length) {
    console.log(`Phase 1A Git recovery proof verified: ${expectedTag} -> ${tagCommit}`);
    console.log(`Active migration branch verified and synchronized with origin: ${expectedBranch}`);
    console.log('Remote origin contains the immutable baseline tag. Native ownership transfer may proceed through the guarded repo helper.');
  }
}

if (failures.length) {
  console.error(`Phase 1A/1B Git recovery verification failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}
