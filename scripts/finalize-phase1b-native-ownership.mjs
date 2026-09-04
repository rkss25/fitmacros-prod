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

function gitCommandMissing(result) {
  return /not a git command/i.test(String(result.stderr || ''));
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
  if (verify.status !== 0) fail('Git recovery proof did not pass; legacy native projects were not touched.');
}

if (!failures.length) {
  const status = git(['status', '--short']);
  if (status.status !== 0) fail('Unable to read Git working-tree status.');
  else if (String(status.stdout || '').trim()) fail('Working tree must be clean before native ownership transfer. Commit/push the Phase 1B candidate first.');
}

const iosPath = path.join(root, 'ios');
const androidPath = path.join(root, 'android');
if (!failures.length && !fs.existsSync(iosPath) && !fs.existsSync(androidPath)) {
  console.log('Legacy native roots are already absent. Expo CNG ownership transfer is already staged/completed in this branch.');
  process.exit(0);
}
if (!failures.length && (!fs.existsSync(iosPath) || !fs.existsSync(androidPath))) {
  fail('Native reference state is inconsistent: ios/ and android/ must either both exist before transfer or both be absent after transfer.');
}

if (!failures.length) {
  const result = git(['rm', '-r', '--', 'ios', 'android']);
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr && !gitCommandMissing(result)) process.stderr.write(result.stderr);

  if (result.status !== 0 && gitCommandMissing(result)) {
    const backupRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fitmacros-phase1b-native-backup-'));
    const backupIos = path.join(backupRoot, 'ios');
    const backupAndroid = path.join(backupRoot, 'android');
    let keepBackup = true;

    try {
      fs.cpSync(iosPath, backupIos, { recursive: true });
      fs.cpSync(androidPath, backupAndroid, { recursive: true });
      fs.rmSync(iosPath, { recursive: true, force: true });
      fs.rmSync(androidPath, { recursive: true, force: true });

      const status = git(['status', '--short']);
      const lines = String(status.stdout || '').split(/\r?\n/).filter(Boolean);
      const iosDeleted = lines.some((line) => /D.+ios\//.test(line));
      const androidDeleted = lines.some((line) => /D.+android\//.test(line));
      if (status.status !== 0 || !iosDeleted || !androidDeleted) {
        fs.cpSync(backupIos, iosPath, { recursive: true });
        fs.cpSync(backupAndroid, androidPath, { recursive: true });
        fail('This Git runtime does not support git rm and did not report both native roots as tracked deletions after filesystem removal. The native roots were restored; complete this ownership transfer in a full Git checkout.');
      } else {
        keepBackup = false;
        console.log('This Git runtime does not expose git rm; ios/android were removed through the filesystem and Git reports both as tracked deletions.');
        console.log('Use the StackBlitz Git UI or git add -A followed by a commit to record the deletions on the migration branch.');
      }
    } catch (error) {
      if (!fs.existsSync(iosPath) && fs.existsSync(backupIos)) fs.cpSync(backupIos, iosPath, { recursive: true });
      if (!fs.existsSync(androidPath) && fs.existsSync(backupAndroid)) fs.cpSync(backupAndroid, androidPath, { recursive: true });
      fail(`Filesystem fallback failed and attempted restoration: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      if (!keepBackup) fs.rmSync(backupRoot, { recursive: true, force: true });
    }
  } else if (result.status !== 0) {
    fail('git rm failed; legacy native projects were not intentionally removed. Inspect the working tree before retrying.');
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
