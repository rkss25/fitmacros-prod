import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SEARCH_ROOTS = ['src', 'functions'];
const ALLOWED_PRODUCTION_FILES = new Map([
  ['src/features/account/lib/accountDeletionApi.js', 'Function API token helper; migrate under ARCH-09 token policy.'],
  ['src/features/public/lib/publicSubmissionApi.js', 'Public/feedback Function API helper; migrate under ARCH-09 token policy.'],
  ['src/lib/firebase/auth.js', 'Firebase Auth boundary wrapper; review under ARCH-09.'],
  ['src/lib/firebase/billingRepo.js', 'Entitlement read/polling migration target for ARCH-09; realtime onSnapshot is intentionally avoided after FIRESTORE-48.'],
  ['src/lib/firebase/client.js', 'Firebase client initialization/emulator setup; permanent infrastructure exception.'],
  ['src/lib/firebase/dailyLogs/dailyLogAdjustments.js', 'Daily adjustment write migration target.'],
  ['src/lib/firebase/dailyLogs/dailyLogAutoLog.js', 'Auto-log migration target for ARCH-09.'],
  ['src/lib/firebase/dailyLogs/dailyLogDeletes.js', 'Daily delete write migration target.'],
  ['src/lib/firebase/dailyLogs/dailyLogManualWrites.js', 'Manual logging migration target for ARCH-05.'],
  ['src/lib/firebase/dailyLogs/dailyLogReads.js', 'Daily read migration target for ARCH-06.'],
  ['src/lib/firebase/dailyLogs/dailyLogShared.js', 'Reference/payload helper used by daily-log repos.'],
  ['src/lib/firebase/onboardingRepo.js', 'Onboarding baseline migration target for ARCH-04.'],
  ['src/lib/firebase/profileRepo.js', 'Profile write/read migration target for ARCH-04/ARCH-08.'],
  ['src/lib/firebase/programPhaseRepo.js', 'Program phase migration target for ARCH-08.'],
  ['src/lib/firebase/sessionController.js', 'ARCH-02 Firebase session controller; owns client session readiness and lifecycle recovery.'],
  ['src/lib/firebase/sessionWarmupRepo.js', 'Compatibility wrapper over ARCH-02 session controller until later migrations remove old imports.'],
  ['src/lib/firebase/stripeBilling.js', 'Stripe Function token helper; migrate under ARCH-09 token policy.'],
  ['src/lib/firebase/targetRepo.js', 'Target migration target for ARCH-08.'],
  ['src/lib/firebase/templateRepo.js', 'Template migration target for ARCH-07.'],
  ['src/lib/firebase/weightLogRepo.js', 'Weight-log migration target for ARCH-08.'],
  ['functions/index.js', 'Backend Admin SDK transactions; not client session-controller scope.'],
]);

const DIRECT_ENTRYPOINT_PATTERNS = [
  /from\s+['"]firebase\/(firestore|auth)['"]/,
  /\b(getDoc|getDocs|setDoc|updateDoc|deleteDoc|writeBatch|runTransaction|onSnapshot|enableNetwork|disableNetwork|getIdToken|getIdTokenResult)\s*\(/,
  /\.getIdToken\s*\(/,
  /\.runTransaction\s*\(/,
  /verifyIdToken\s*\(/,
];

function walk(dir) {
  const absoluteDir = path.join(ROOT, dir);
  if (!fs.existsSync(absoluteDir)) return [];

  const entries = fs.readdirSync(absoluteDir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const absolutePath = path.join(absoluteDir, entry.name);
    const relativePath = path.relative(ROOT, absolutePath).split(path.sep).join('/');

    if (entry.isDirectory()) {
      if (['node_modules', 'dist', '.git'].includes(entry.name)) continue;
      files.push(...walk(relativePath));
      continue;
    }

    if (!entry.isFile()) continue;
    if (!/\.(js|jsx|mjs|ts|tsx)$/.test(entry.name)) continue;
    if (/\.test\.|\.spec\./.test(entry.name)) continue;

    files.push(relativePath);
  }

  return files;
}

function hasDirectFirebaseEntrypoint(filePath) {
  const text = fs.readFileSync(path.join(ROOT, filePath), 'utf8');
  return DIRECT_ENTRYPOINT_PATTERNS.some((pattern) => pattern.test(text));
}

const detectedFiles = SEARCH_ROOTS.flatMap(walk)
  .filter(hasDirectFirebaseEntrypoint)
  .sort();

const unexpectedFiles = detectedFiles.filter((filePath) => !ALLOWED_PRODUCTION_FILES.has(filePath));
const missingAllowedFiles = [...ALLOWED_PRODUCTION_FILES.keys()]
  .filter((filePath) => !detectedFiles.includes(filePath))
  .sort();

console.log('Firebase/Auth entry-point guard');
console.log(`Detected production files: ${detectedFiles.length}`);

for (const filePath of detectedFiles) {
  const reason = ALLOWED_PRODUCTION_FILES.get(filePath) || 'UNAPPROVED';
  console.log(`- ${filePath} — ${reason}`);
}

if (missingAllowedFiles.length) {
  console.log('\nAllowed files with no direct entry point currently detected:');
  for (const filePath of missingAllowedFiles) {
    console.log(`- ${filePath}`);
  }
}

if (unexpectedFiles.length) {
  console.error('\nUnexpected Firebase/Auth entry-point files detected.');
  console.error('Update docs/dev-rule/firebase-operation-inventory.md before adding new direct SDK surfaces.');
  for (const filePath of unexpectedFiles) {
    console.error(`- ${filePath}`);
  }
  process.exit(1);
}

console.log('\nFirebase/Auth entry-point guard passed.');
