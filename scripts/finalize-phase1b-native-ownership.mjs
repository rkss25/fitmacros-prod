import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = process.cwd();
const evidencePath = path.join(root, 'docs/migration/react-native/evidence/phase1b/native-ownership-backup-exception.json');
const iosPath = path.join(root, 'ios');
const androidPath = path.join(root, 'android');
const failures = [];
const fail = (message) => failures.push(message);

function readEvidence() {
  if (!fs.existsSync(evidencePath)) {
    fail('Approved Phase 1B backup-recovery exception evidence is missing.');
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(evidencePath, 'utf8'));
  } catch (error) {
    fail(`Approved Phase 1B backup-recovery exception evidence is invalid JSON: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

function validateEvidence(evidence) {
  if (!evidence) return;
  if (evidence.phase !== 'Phase 1B' || evidence.requirement !== 4 || evidence.decision !== 'user-approved-backup-recovery-exception' || evidence.status !== 'accepted') {
    fail('Phase 1B backup-recovery exception evidence does not match the approved item-4 decision.');
  }
  const archive = evidence.recoveryEvidence?.checksumPinnedLegacyArchive;
  if (archive?.name !== 'fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip' || archive?.sha256 !== '7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a') {
    fail('Phase 1B backup-recovery exception does not match the approved checksum-pinned legacy archive.');
  }
  if (evidence.recoveryEvidence?.additionalUserRetainedLegacyBackupsConfirmed !== true) {
    fail('Phase 1B backup-recovery exception does not record the user-confirmed additional legacy backups.');
  }
}

const evidence = readEvidence();
validateEvidence(evidence);

const iosPresent = fs.existsSync(iosPath);
const androidPresent = fs.existsSync(androidPath);
if (iosPresent !== androidPresent) fail('Native ownership state is inconsistent: ios/ and android/ must either both exist before transfer or both be absent after transfer.');

if (failures.length) {
  console.error(`Phase 1B native ownership transfer stopped safely (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

if (!iosPresent && !androidPresent) {
  console.log('Phase 1B item 4 ownership transfer is already complete under the explicit user-approved backup-recovery exception.');
  console.log('Expo CNG owns generated ios/android roots; keep them ignored/untracked and generate them only from app.config.ts/config plugins when required.');
  process.exit(0);
}

const backupRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fitmacros-phase1b-native-backup-'));
const backupIos = path.join(backupRoot, 'ios');
const backupAndroid = path.join(backupRoot, 'android');
let removed = false;

try {
  fs.cpSync(iosPath, backupIos, { recursive: true, force: true });
  fs.cpSync(androidPath, backupAndroid, { recursive: true, force: true });
  fs.rmSync(iosPath, { recursive: true, force: true });
  fs.rmSync(androidPath, { recursive: true, force: true });

  if (fs.existsSync(iosPath) || fs.existsSync(androidPath)) {
    throw new Error('ios/android still exist after removal.');
  }
  removed = true;
} catch (error) {
  if (!fs.existsSync(iosPath) && fs.existsSync(backupIos)) fs.cpSync(backupIos, iosPath, { recursive: true, force: true });
  if (!fs.existsSync(androidPath) && fs.existsSync(backupAndroid)) fs.cpSync(backupAndroid, androidPath, { recursive: true, force: true });
  console.error(`Phase 1B native ownership transfer failed and restoration was attempted: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
} finally {
  if (removed || (fs.existsSync(iosPath) && fs.existsSync(androidPath))) fs.rmSync(backupRoot, { recursive: true, force: true });
}

console.log('Phase 1B item 4 ownership transfer completed under the explicit user-approved backup-recovery exception.');
console.log('Removed legacy Capacitor ios/android roots from the migration repository.');
console.log('Expo CNG now owns generated native roots through app.config.ts/config plugins; /ios and /android remain ignored/untracked.');
console.log('This does not claim Xcode, Gradle, simulator/device, EAS, or store validation.');
