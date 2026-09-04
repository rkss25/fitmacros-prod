import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const expectedTag = 'pre-rn-migration-2026-09-03';
const expectedBranch = 'migration/react-native-universal';
const failures = [];
const fail = (message) => failures.push(message);

const fingerprints = {
  'package.json': '158cce3a32bf1ad80bf1a9bda08eb09f02840d291a5991299c592c267369274c',
  'package-lock.json': '69194f1e75a8e35c6b09c9126cf5fa2f3ea0299f74394b8395337042d3e2b5b0',
  'src/app/seo/routeManifest.js': 'f08e8affc60892676ddc49c661cd80ea34b9812ad95437f5c5e3327b91222b48',
  'src/app/routes.config.js': '699c0db5faccf3c452a6ff09e3790e471280ae9f8d61c142ee16d0437a9a8dc8',
  'src/core/engine/scenarios/brainScenarioFixtures.js': '3c2b145cebd6d7351ca0e5edf9cd0f221e1fee190415b125138af32c60b6a16a',
  'firestore.rules': '013b488b4befa952d6df2f0de5c8cc5e8437d2d73944ca96695906c6fed603e2',
  'firebase.indexes.json': '29b18f49830c3ea6a864786f973e8e64a90698cfee79271d3110dbe8d191c969',
  'vercel.json': 'bd228afd35060b0e3c9edd00b258cad50807ac62f76f89a6bb02f20e82f5824b',
  'public/manifest.webmanifest': 'af06860f42f5d1f131ec893d6200d9fef6e67bd9aa7d047c74ed57048b586fef',
  'public/sw.js': '29d98f99ca4513afdd9c97bf4cfa9fed2b668f1a90f93e67984ec5ec1be38509',
};

function git(args, options = {}) {
  return spawnSync('git', args, {
    cwd: root,
    encoding: options.encoding === null ? null : 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
}

function remoteRef(ref) {
  const result = git(['ls-remote', 'origin', ref]);
  if (result.status !== 0) {
    fail(`Unable to verify ${ref} on origin. Check GitHub/network access before native ownership transfer.`);
    return '';
  }
  const line = String(result.stdout || '').trim().split(/\r?\n/).find(Boolean) || '';
  return line.split(/\s+/)[0] || '';
}

if (!fs.existsSync(path.join(root, '.git'))) {
  fail('No .git directory is available. Run this check in the GitHub-backed migration checkout, not from a ZIP-only handoff.');
} else {
  const branchResult = git(['branch', '--show-current']);
  const branch = String(branchResult.stdout || '').trim();
  if (branchResult.status !== 0) fail('Unable to read the current Git branch.');
  else if (branch !== expectedBranch) fail(`Current branch must be ${expectedBranch}; found ${branch || '(detached HEAD)'}.`);

  const tagCommitResult = git(['rev-parse', '--verify', `${expectedTag}^{commit}`]);
  const tagCommit = String(tagCommitResult.stdout || '').trim();
  if (tagCommitResult.status !== 0 || !tagCommit) {
    fail(`Missing immutable baseline tag ${expectedTag}.`);
  } else {
    for (const [relativePath, expectedHash] of Object.entries(fingerprints)) {
      const fileResult = git(['show', `${expectedTag}:${relativePath}`], { encoding: null });
      if (fileResult.status !== 0 || !fileResult.stdout) {
        fail(`${expectedTag} does not contain baseline file ${relativePath}.`);
        continue;
      }
      const actualHash = crypto.createHash('sha256').update(fileResult.stdout).digest('hex');
      if (actualHash !== expectedHash) {
        fail(`${expectedTag}:${relativePath} does not match the Phase 1A baseline fingerprint.`);
      }
    }
  }

  const originResult = git(['remote', 'get-url', 'origin']);
  if (originResult.status !== 0 || !String(originResult.stdout || '').trim()) {
    fail('Git remote origin is missing; the rollback tag must be preserved in the GitHub-backed repository before native ownership transfer.');
  } else {
    const localTagRefResult = git(['rev-parse', `refs/tags/${expectedTag}`]);
    const localTagRef = String(localTagRefResult.stdout || '').trim();
    const remoteTagRef = remoteRef(`refs/tags/${expectedTag}`);
    if (!remoteTagRef) fail(`Remote origin does not contain tag ${expectedTag}. Push the tag before native ownership transfer.`);
    else if (localTagRef && remoteTagRef !== localTagRef) fail(`Remote tag ${expectedTag} does not match the local immutable tag object/ref.`);

    const remoteBranchRef = remoteRef(`refs/heads/${expectedBranch}`);
    if (!remoteBranchRef) fail(`Remote origin does not contain branch ${expectedBranch}. Push the migration branch before native ownership transfer.`);
  }

  if (!failures.length) {
    console.log(`Phase 1A Git recovery proof verified: ${expectedTag} -> ${tagCommit}`);
    console.log(`Active migration branch verified: ${expectedBranch}`);
    console.log('Remote origin contains the same immutable baseline tag and the migration branch. Native ownership transfer may proceed through the guarded repo helper.');
  }
}

if (failures.length) {
  console.error(`Phase 1A/1B Git recovery verification failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}
