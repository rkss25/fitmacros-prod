import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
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

function git(args, encoding = 'utf8') {
  return spawnSync('git', args, {
    cwd: root,
    encoding,
    maxBuffer: 50 * 1024 * 1024,
  });
}

if (!fs.existsSync(path.join(root, '.git'))) {
  console.error('No .git directory is available. Run this helper in the GitHub-backed StackBlitz/local checkout.');
  process.exit(1);
}

const commitsResult = git(['rev-list', '--all', '--date-order']);
if (commitsResult.status !== 0) {
  console.error(String(commitsResult.stderr || 'Unable to enumerate Git history.').trim());
  process.exit(1);
}

const commits = String(commitsResult.stdout || '').trim().split(/\r?\n/).filter(Boolean);
const matches = [];

for (const commit of commits) {
  let matchesBaseline = true;
  for (const [relativePath, expectedHash] of Object.entries(fingerprints)) {
    const result = git(['show', `${commit}:${relativePath}`], null);
    if (result.status !== 0 || !result.stdout) {
      matchesBaseline = false;
      break;
    }
    const actualHash = crypto.createHash('sha256').update(result.stdout).digest('hex');
    if (actualHash !== expectedHash) {
      matchesBaseline = false;
      break;
    }
  }
  if (matchesBaseline) matches.push(commit);
}

if (!matches.length) {
  console.error('No Git commit matches all Phase 1A immutable baseline fingerprints. Do not guess the migration tag target.');
  process.exit(2);
}

console.log('Phase 1A baseline commit candidate(s), newest first:');
for (const commit of matches) {
  const subject = git(['show', '-s', '--format=%h %ci %s', commit]);
  console.log(`- ${String(subject.stdout || commit).trim()}`);
}
console.log('Use the newest matching commit as the immutable pre-rn-migration-2026-09-03 tag target, then verify with npm run migration:phase1b:git:verify.');
