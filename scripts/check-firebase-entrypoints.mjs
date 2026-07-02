import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SEARCH_ROOTS = ['src', 'functions'];
const ALLOWED_PRODUCTION_FILES = new Map([
  ['src/features/admin/adminApi.js', 'Approved admin API token boundary for admin-only HTTP Function calls.'],
  ['src/features/assisted-entry/scannerApi.js', 'Approved assisted-entry API token boundary for scanner HTTP Function calls.'],
  ['src/lib/firebase/adminClaims.js', 'Approved admin custom-claims token boundary.'],
  ['src/lib/firebase/autoLogServerSync.js', 'Approved auto-log server sync API token boundary.'],
  ['src/lib/firebase/foodImageRepo.js', 'Approved food image Storage/Firestore boundary.'],
  ['src/lib/firebase/usageQuotaApi.js', 'Approved usage quota API token boundary.'],
  ['src/lib/firebase/welcomeEmail.js', 'Approved welcome email API token boundary.'],
  ['src/features/account/lib/accountDeletionApi.js', 'Approved Function API boundary; direct token call is documented as an ARCH-09 HTTP exception.'],
  ['src/features/public/lib/publicSubmissionApi.js', 'Approved public submission API boundary.'],
  ['src/lib/firebase/auth.js', 'Approved Firebase Auth boundary wrapper.'],
  ['src/lib/firebase/nativeGoogleAuth.js', 'Approved native Google Auth bridge boundary; returns native Google credentials into Firebase JS Auth.'],
  ['src/lib/firebase/billingRepo.js', 'Approved migrated entitlement polling boundary; realtime onSnapshot is prohibited.'],
  ['src/lib/firebase/client.js', 'Firebase client initialization/emulator setup; permanent infrastructure exception.'],
  ['src/lib/firebase/dailyLogs/dailyLogAdjustments.js', 'Approved migrated daily adjustment write boundary.'],
  ['src/lib/firebase/dailyLogs/dailyLogAutoLog.js', 'Approved migrated auto-log write/read boundary.'],
  ['src/lib/firebase/dailyLogs/dailyLogDeletes.js', 'Approved migrated daily delete write boundary.'],
  ['src/lib/firebase/dailyLogs/dailyLogManualWrites.js', 'Approved migrated manual logging write boundary.'],
  ['src/lib/firebase/dailyLogs/dailyLogReads.js', 'Approved migrated Today/History read boundary.'],
  ['src/lib/firebase/dailyLogs/dailyLogShared.js', 'Reference/payload helper used by daily-log repos.'],
  ['src/lib/firebase/onboardingRepo.js', 'Approved migrated onboarding baseline boundary.'],
  ['src/lib/firebase/profileRepo.js', 'Approved migrated profile read/write boundary.'],
  ['src/lib/firebase/programPhaseRepo.js', 'Approved migrated program phase write boundary.'],
  ['src/lib/firebase/sessionController.js', 'ARCH-02 Firebase session controller; owns client session readiness and lifecycle recovery.'],
  ['src/lib/firebase/sessionWarmupRepo.js', 'Compatibility wrapper over ARCH-02 session controller until later migrations remove old imports.'],
  ['src/lib/firebase/paddleBilling.js', 'Approved Paddle Function token boundary.'],
  ['src/lib/firebase/targetRepo.js', 'Approved migrated target write/read boundary.'],
  ['src/lib/firebase/templateRepo.js', 'Approved migrated template read/write boundary.'],
  ['src/lib/firebase/weightLogRepo.js', 'Approved migrated weight-log write/read boundary.'],
  ['functions/index.js', 'Backend Admin SDK transactions; not client session-controller scope.'],
]);


const BANNED_FULL_FIRESTORE_IMPORT_PATTERN = /from\s+['"]firebase\/firestore['"]/;
const BANNED_PRODUCTION_ON_SNAPSHOT_PATTERN = /\bonSnapshot\s*\(/;

function readFileText(filePath) {
  return fs.readFileSync(path.join(ROOT, filePath), 'utf8');
}

function isProductionClientFile(filePath) {
  return filePath.startsWith('src/') &&
    !/\.test\.|\.spec\./.test(filePath) &&
    !filePath.includes('/__mocks__/');
}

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
  const text = readFileText(filePath);
  return DIRECT_ENTRYPOINT_PATTERNS.some((pattern) => pattern.test(text));
}

const detectedFiles = SEARCH_ROOTS.flatMap(walk)
  .filter(hasDirectFirebaseEntrypoint)
  .sort();

const unexpectedFiles = detectedFiles.filter((filePath) => !ALLOWED_PRODUCTION_FILES.has(filePath));
const bannedFullFirestoreImports = SEARCH_ROOTS.flatMap(walk)
  .filter(isProductionClientFile)
  .filter((filePath) => BANNED_FULL_FIRESTORE_IMPORT_PATTERN.test(readFileText(filePath)))
  .sort();
const bannedProductionSnapshots = SEARCH_ROOTS.flatMap(walk)
  .filter(isProductionClientFile)
  .filter((filePath) => BANNED_PRODUCTION_ON_SNAPSHOT_PATTERN.test(readFileText(filePath)))
  .sort();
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
  console.error('Update docs/updates/firebase/firebase-operation-inventory.md before adding new direct SDK surfaces.');
  for (const filePath of unexpectedFiles) {
    console.error(`- ${filePath}`);
  }
}

if (bannedFullFirestoreImports.length) {
  console.error('\nProduction client files must not import the full Firestore SDK. Use firebase/firestore/lite unless a future approved phase explicitly reintroduces realtime listeners.');
  for (const filePath of bannedFullFirestoreImports) {
    console.error(`- ${filePath}`);
  }
}

if (bannedProductionSnapshots.length) {
  console.error('\nProduction client files must not use onSnapshot. Realtime listeners are prohibited after the Firestore watch-stream ca9/b815 incident unless re-approved with tests.');
  for (const filePath of bannedProductionSnapshots) {
    console.error(`- ${filePath}`);
  }
}

if (unexpectedFiles.length || bannedFullFirestoreImports.length || bannedProductionSnapshots.length) {
  process.exit(1);
}

console.log('\nFirebase/Auth entry-point guard passed.');
