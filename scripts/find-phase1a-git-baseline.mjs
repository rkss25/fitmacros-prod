import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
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
    maxBuffer: 50 * 1024 * 1024,
  });
}

function stderr(result) {
  return String(result.stderr || '').trim();
}

if (!fs.existsSync(path.join(root, '.git'))) {
  console.error('No .git directory is available. Run this helper in the GitHub-backed StackBlitz/local checkout.');
  process.exit(1);
}

// StackBlitz/WebContainer Git does not expose every native Git plumbing command.
// Use only the porcelain commands already needed by the project workflow: log + rev-parse.
let commitsResult = git(['log', '--all', '--format=%H']);
if (commitsResult.status !== 0) {
  commitsResult = git(['log', '--format=%H']);
}
if (commitsResult.status !== 0) {
  console.error(stderr(commitsResult) || 'Unable to enumerate Git history with git log.');
  process.exit(1);
}

const commits = [...new Set(String(commitsResult.stdout || '').trim().split(/\r?\n/).filter(Boolean))];
if (!commits.length) {
  console.error('Git history is empty. Fetch the repository history before locating the Phase 1A baseline.');
  process.exit(1);
}

const matches = [];
let revParsePathSupportChecked = false;

for (const commit of commits) {
  let matchesBaseline = true;
  for (const [relativePath, expectedBlob] of Object.entries(expectedGitBlobs)) {
    const result = git(['rev-parse', '--verify', `${commit}:${relativePath}`]);
    if (!revParsePathSupportChecked) {
      revParsePathSupportChecked = true;
      const message = stderr(result);
      if (result.status !== 0 && /not a git command|unknown option|unsupported/i.test(message)) {
        console.error('This Git runtime cannot resolve historical path objects with git rev-parse. Run this helper in a full Git checkout (for example the Mac development checkout) instead of guessing the tag target.');
        process.exit(3);
      }
    }
    const actualBlob = String(result.stdout || '').trim();
    if (result.status !== 0 || actualBlob !== expectedBlob) {
      matchesBaseline = false;
      break;
    }
  }
  if (matchesBaseline) {
    const hasMigrationMarker = migrationOnlyMarkers.some((relativePath) => {
      const markerResult = git(['rev-parse', '--verify', `${commit}:${relativePath}`]);
      return markerResult.status === 0 && String(markerResult.stdout || '').trim();
    });
    if (!hasMigrationMarker) matches.push(commit);
  }
}

if (!matches.length) {
  console.error('No pre-migration Git commit matches the Phase 1A immutable baseline Git-object fingerprints while remaining free of React-Native/Expo migration markers.');
  console.error('If this checkout is shallow, fetch full history first. Do not guess the migration tag target.');
  process.exit(2);
}

console.log('Phase 1A baseline commit candidate(s), newest first:');
for (const commit of matches) {
  const subject = git(['log', '-1', '--format=%h %ci %s', commit]);
  console.log(`- ${String(subject.stdout || commit).trim()}`);
}
console.log('Use the newest matching commit as the immutable pre-rn-migration-2026-09-03 tag target, then verify with npm run migration:phase1b:git:verify.');
