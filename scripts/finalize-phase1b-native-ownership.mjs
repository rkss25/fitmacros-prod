import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const failures = [];
const fail = (message) => failures.push(message);

function git(args) {
  return spawnSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
}

if (!fs.existsSync(path.join(root, '.git'))) {
  fail('No .git directory is available. Native ownership transfer must run in the GitHub-backed migration checkout.');
}

if (!failures.length) {
  const verify = spawnSync(process.execPath, ['scripts/verify-phase1b-git-recovery.mjs'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
  if (verify.stdout) process.stdout.write(verify.stdout);
  if (verify.stderr) process.stderr.write(verify.stderr);
  if (verify.status !== 0) fail('Git recovery proof did not pass; tracked legacy native projects were not touched.');
}

if (!failures.length) {
  const status = git(['status', '--porcelain']);
  if (status.status !== 0) fail('Unable to read Git working-tree status.');
  else if (String(status.stdout || '').trim()) fail('Working tree must be clean before native ownership transfer. Commit/push the Phase 1B candidate first.');
}

const iosPath = path.join(root, 'ios');
const androidPath = path.join(root, 'android');
if (!failures.length && !fs.existsSync(iosPath) && !fs.existsSync(androidPath)) {
  console.log('Tracked legacy native roots are already absent. Expo CNG ownership transfer is already staged/completed in this branch.');
  process.exit(0);
}
if (!failures.length && (!fs.existsSync(iosPath) || !fs.existsSync(androidPath))) {
  fail('Native reference state is inconsistent: ios/ and android/ must either both exist before transfer or both be absent after transfer.');
}

if (!failures.length) {
  const tracked = git(['ls-files', '--', 'ios', 'android']);
  const trackedFiles = String(tracked.stdout || '').split(/\r?\n/).filter(Boolean);
  if (tracked.status !== 0) fail('Unable to inspect tracked legacy native files.');
  else if (!trackedFiles.some((file) => file.startsWith('ios/')) || !trackedFiles.some((file) => file.startsWith('android/'))) {
    fail('Both legacy ios/ and android/ must still be tracked before the guarded ownership transfer.');
  }
}

if (!failures.length) {
  const result = git(['rm', '-r', '--', 'ios', 'android']);
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
  if (result.status !== 0) fail('git rm failed; inspect the working tree before retrying.');
}

if (failures.length) {
  console.error(`Phase 1B native ownership transfer stopped safely (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 1B item 4 ownership transfer staged successfully.');
console.log('The legacy Capacitor ios/android roots are now staged for removal from the migration branch only.');
console.log('Do not regenerate or commit Expo native roots; CNG owns them from app.config.ts/plugins and .gitignore keeps them untracked.');
console.log('Review git status, commit the staged removal, then run the Phase 1B acceptance gates.');
