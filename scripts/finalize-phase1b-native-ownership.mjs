import fs from 'node:fs';
import os from 'node:os';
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

function output(result) {
  return `${String(result.stdout || '')}\n${String(result.stderr || '')}`.trim();
}

function workingTreeIsClean(text) {
  return /nothing to commit, working tree clean/i.test(String(text || ''));
}

function pathDeletionIsReported(text, rootName) {
  const normalized = String(text || '').replace(/\\/g, '/');
  return new RegExp(`deleted:\\s+${rootName}/`, 'i').test(normalized) || new RegExp(`deleted:\\s+${rootName}$`, 'im').test(normalized);
}

if (!fs.existsSync(path.join(root, '.git'))) fail('No .git directory is available. Native ownership transfer must run in the GitHub-backed migration checkout.');

if (!failures.length) {
  const verify = spawnSync(process.execPath, ['scripts/verify-phase1b-git-recovery.mjs'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });
  if (verify.stdout) process.stdout.write(verify.stdout);
  if (verify.stderr) process.stderr.write(verify.stderr);
  if (verify.status !== 0) fail('Git recovery proof did not pass; legacy native projects were not touched.');
}

if (!failures.length) {
  const status = git(['status']);
  const statusText = output(status);
  if (status.status !== 0) fail('Unable to read Git working-tree status.');
  else if (!workingTreeIsClean(statusText)) fail('Working tree must be clean before native ownership transfer. Commit/push the Phase 1B candidate first.');
}

const iosPath = path.join(root, 'ios');
const androidPath = path.join(root, 'android');
if (!failures.length && !fs.existsSync(iosPath) && !fs.existsSync(androidPath)) {
  console.log('Legacy native roots are already absent. Expo CNG ownership transfer is already staged/completed in this branch.');
  process.exit(0);
}
if (!failures.length && (!fs.existsSync(iosPath) || !fs.existsSync(androidPath))) fail('Native reference state is inconsistent: ios/ and android/ must either both exist before transfer or both be absent after transfer.');

if (!failures.length) {
  const backupRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fitmacros-phase1b-native-backup-'));
  const backupIos = path.join(backupRoot, 'ios');
  const backupAndroid = path.join(backupRoot, 'android');
  let removalVerified = false;

  try {
    fs.cpSync(iosPath, backupIos, { recursive: true });
    fs.cpSync(androidPath, backupAndroid, { recursive: true });
    fs.rmSync(iosPath, { recursive: true, force: true });
    fs.rmSync(androidPath, { recursive: true, force: true });

    const status = git(['status']);
    const statusText = output(status);
    const iosDeleted = pathDeletionIsReported(statusText, 'ios');
    const androidDeleted = pathDeletionIsReported(statusText, 'android');
    if (status.status !== 0 || !iosDeleted || !androidDeleted) {
      fs.cpSync(backupIos, iosPath, { recursive: true });
      fs.cpSync(backupAndroid, androidPath, { recursive: true });
      fail('After filesystem removal, plain `git status` did not prove that both native roots are tracked deletions. The directories were restored; complete this ownership transfer in the full Mac Git checkout instead of guessing.');
    } else {
      removalVerified = true;
      console.log('ios/android were removed from the migration working tree and plain `git status` proves both roots are tracked deletions.');
      console.log('Use the StackBlitz Git UI or `git add -A` followed by a commit to record the deletions.');
    }
  } catch (error) {
    if (!fs.existsSync(iosPath) && fs.existsSync(backupIos)) fs.cpSync(backupIos, iosPath, { recursive: true });
    if (!fs.existsSync(androidPath) && fs.existsSync(backupAndroid)) fs.cpSync(backupAndroid, androidPath, { recursive: true });
    fail(`Filesystem ownership-transfer attempt failed and restoration was attempted: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (removalVerified || (fs.existsSync(iosPath) && fs.existsSync(androidPath))) fs.rmSync(backupRoot, { recursive: true, force: true });
  }
}

if (failures.length) {
  console.error(`Phase 1B native ownership transfer stopped safely (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 1B item 4 ownership transfer prepared successfully.');
console.log('The legacy Capacitor ios/android roots are removed from the migration working tree only.');
console.log('Do not regenerate or commit Expo native roots; CNG owns them from app.config.ts/plugins and .gitignore keeps them untracked.');
console.log('Review git status, commit/push the deletions, then run the Phase 1B acceptance gates.');
