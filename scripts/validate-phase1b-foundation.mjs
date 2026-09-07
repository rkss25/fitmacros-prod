import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sourceOnly = process.argv.includes('--source-only');
const failures = [];
const pending = [];
const fail = (message) => failures.push(message);
const notePending = (message) => pending.push(message);
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const recoveryExceptionPath = 'docs/migration/react-native/evidence/phase1b/native-ownership-backup-exception.json';

const pkg = JSON.parse(read('package.json'));
const lock = JSON.parse(read('package-lock.json'));
const lockRoot = lock.packages?.[''] || {};
const dependencies = pkg.dependencies || {};
const scripts = pkg.scripts || {};

const requiredFoundationDependencies = [
  'expo',
  'expo-router',
  'expo-dev-client',
  'react',
  'react-dom',
  'react-native',
  'react-native-web',
];
for (const name of requiredFoundationDependencies) {
  if (!dependencies[name]) fail(`Phase 1B item 1/4: missing ${name} dependency.`);
  const resolved = lock.packages?.[`node_modules/${name}`]?.version;
  if (!resolved) fail(`Phase 1B item 1/4: package-lock.json has no resolved ${name} entry.`);
  if (resolved && /(?:alpha|beta|rc|canary|nightly|next)/i.test(resolved)) fail(`Phase 1B item 1: ${name}@${resolved} is prerelease.`);
}
if (!pkg.devDependencies?.typescript) fail('Phase 1B item 1: TypeScript is missing.');
if (pkg.main !== 'expo-router/entry') fail('Phase 1B item 1: package.json main must be expo-router/entry.');

for (const requiredPath of ['src/app/_layout.tsx', 'metro.config.cjs', 'app.config.ts', 'eas.json']) {
  if (!exists(requiredPath)) fail(`Phase 1B foundation file is missing: ${requiredPath}`);
}
if (exists('metro.config.js')) fail('Phase 1B item 2: metro.config.js must not coexist with metro.config.cjs in this ESM repository.');

const metroConfig = read('metro.config.cjs');
if (!metroConfig.includes("require('expo/metro-config')")) fail('Phase 1B item 2: Metro must extend expo/metro-config.');

const appConfig = read('app.config.ts');
if (!appConfig.includes("bundler: 'metro'")) fail('Phase 1B item 2: app.config.ts must set web.bundler=metro.');
if (!appConfig.includes("output: 'static'")) fail('Phase 1B item 3: app.config.ts must set web.output=static.');
if (!appConfig.includes("'expo-router'")) fail('Phase 1B item 1: Expo Router plugin is missing.');
if (!appConfig.includes("'expo-dev-client'")) fail('Phase 1B item 4: expo-dev-client plugin is missing.');
if (!appConfig.includes("applicationId: 'app.fitmacros.app'")) fail('Phase 1B item 5: production app identity app.fitmacros.app is missing.');

const eas = JSON.parse(read('eas.json'));
const expectedVariants = {
  development: 'development',
  preview: 'preview',
  production: 'production',
};
for (const [profile, variant] of Object.entries(expectedVariants)) {
  if (!eas.build?.[profile]) fail(`Phase 1B item 6: EAS ${profile} profile is missing.`);
  if (eas.build?.[profile]?.env?.FITMACROS_APP_VARIANT !== variant) fail(`Phase 1B item 6: EAS ${profile} must set FITMACROS_APP_VARIANT=${variant}.`);
  if (eas.build?.[profile]?.node !== '22.23.1') fail(`Phase 1B item 7: EAS ${profile} must pin Node 22.23.1.`);
}
for (const identity of ['app.fitmacros.app.dev', 'app.fitmacros.app.preview', 'app.fitmacros.app']) {
  if (!appConfig.includes(identity)) fail(`Phase 1B item 6: app.config.ts is missing variant identity ${identity}.`);
}
for (const scheme of ['fitmacros-dev', 'fitmacros-preview', "scheme: 'fitmacros'"]) {
  if (!appConfig.includes(scheme)) fail(`Phase 1B item 6: app.config.ts is missing variant scheme ${scheme}.`);
}

const nvmrc = read('.nvmrc').trim();
if (nvmrc !== '22.23.1') fail(`Phase 1B item 7: .nvmrc must pin Node 22.23.1; found ${nvmrc || '(empty)'}.`);
if (pkg.engines?.node !== '>=22') fail('Phase 1B item 7: root package engines must preserve the existing Node 22+ project contract.');
if (lockRoot.engines?.node !== pkg.engines?.node) fail('Phase 1B item 7: package-lock root engines must match package.json.');
if (pkg.packageManager !== 'npm@10.9.2') fail('Phase 1B item 7: npm package-manager pin must remain committed.');
const functionsPkg = JSON.parse(read('functions/package.json'));
if (functionsPkg.engines?.node !== '22') fail('Phase 1B item 7: Firebase Functions must remain on the supported Node 22 major.');

if (scripts['expo:doctor'] !== 'npx expo-doctor') fail('Phase 1B item 8: package.json must expose expo:doctor.');
if (scripts['expo:deps:check'] !== 'expo install --check') fail('Phase 1B item 8: package.json must expose expo:deps:check.');
if (scripts['expo:variants:validate'] !== 'node ./scripts/validate-expo-app-variants.mjs') fail('Phase 1B item 6: package.json must expose expo:variants:validate.');

for (const directory of [
  'src/platform/analytics',
  'src/platform/ads',
  'src/platform/auth',
  'src/platform/billing',
  'src/platform/camera',
  'src/platform/haptics',
  'src/platform/notifications',
  'src/platform/storage',
  'src/platform/links',
  'src/data/contracts',
  'src/data/firebase',
]) {
  if (!exists(directory)) fail(`Phase 1B item 9: missing platform/data boundary directory ${directory}.`);
}
for (const guard of [
  'scripts/validate-platform-service-adapters.mjs',
  'src/lib/architecture/engineBoundary.test.js',
  'src/lib/architecture/domainAdapterBoundary.test.js',
  'src/lib/architecture/universalRuntimeBoundary.test.js',
]) {
  if (!exists(guard)) fail(`Phase 1B item 9: missing dependency-boundary guard ${guard}.`);
}

const gitignoreLines = new Set(read('.gitignore').split(/\r?\n/).map((line) => line.trim()).filter(Boolean));
if (!gitignoreLines.has('/ios') || !gitignoreLines.has('/android')) {
  fail('Phase 1B item 4: generated Expo ios/android roots must be ignored for CNG ownership.');
}
if (!exists('scripts/validate-expo-native-prebuild.mjs')) fail('Phase 1B item 4: isolated CNG/prebuild validator is missing.');

function validateBackupRecoveryException() {
  const failureCountBefore = failures.length;
  if (!exists(recoveryExceptionPath)) return false;
  let evidence;
  try {
    evidence = JSON.parse(read(recoveryExceptionPath));
  } catch (error) {
    fail(`Phase 1B item 4: backup-recovery exception evidence is not valid JSON: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }

  if (evidence?.phase !== 'Phase 1B' || evidence?.requirement !== 4 || evidence?.decision !== 'user-approved-backup-recovery-exception' || evidence?.status !== 'accepted') {
    fail('Phase 1B item 4: backup-recovery exception evidence does not contain the approved Phase 1B item 4 decision contract.');
    return false;
  }
  const archive = evidence?.recoveryEvidence?.checksumPinnedLegacyArchive;
  if (archive?.name !== 'fitmacros_react_native_migration_phase1_baseline_full_repo_2026-09-03(1).zip') {
    fail('Phase 1B item 4: backup-recovery exception does not identify the approved checksum-pinned legacy archive.');
  }
  if (archive?.sha256 !== '7c306eacdeb923d36ec643c00a33af787fb7b052195c40912e72750b5f28958a') {
    fail('Phase 1B item 4: backup-recovery exception legacy archive SHA-256 does not match the approved Phase 1A baseline archive.');
  }
  if (evidence?.recoveryEvidence?.additionalUserRetainedLegacyBackupsConfirmed !== true) {
    fail('Phase 1B item 4: backup-recovery exception must record the user-confirmed additional legacy backups.');
  }
  if (evidence?.explicitNonClaims?.gitTagVerified !== false || evidence?.explicitNonClaims?.legacyRecoveryBranchVerified !== false) {
    fail('Phase 1B item 4: backup-recovery exception must explicitly avoid claiming Git recovery refs were verified.');
  }
  return failures.length === failureCountBefore;
}

const legacyIosPresent = exists('ios');
const legacyAndroidPresent = exists('android');
if (legacyIosPresent !== legacyAndroidPresent) {
  fail('Phase 1B item 4: ios/android ownership state is inconsistent; both roots must either remain before transfer or be absent after transfer.');
} else if (legacyIosPresent && legacyAndroidPresent) {
  notePending('Phase 1B item 4 native ownership transfer is not complete: legacy Capacitor ios/android are still present. The approved backup-recovery exception authorizes their removal from the migration repository.');
} else if (!validateBackupRecoveryException()) {
  fail(`Phase 1B item 4: ios/android are absent but the approved backup-recovery exception is missing or invalid (${recoveryExceptionPath}).`);
}

if (failures.length) {
  console.error(`Master-plan Phase 1B foundation validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

if (!sourceOnly && pending.length) {
  console.error('Master-plan Phase 1B cannot be formally accepted yet:');
  pending.forEach((message) => console.error(`- ${message}`));
  console.error('Run this gate again after the user-approved backup-recovery exception is recorded and the legacy ios/android roots are removed from the migration repository.');
  process.exit(2);
}

console.log('Master-plan Phase 1B source foundation validation passed for items 1-3 and 5-9.');
if (pending.length) {
  pending.forEach((message) => console.log(`PENDING: ${message}`));
} else {
  console.log('Phase 1B item 4 CNG/native-project ownership is verified under the explicit user-approved backup-recovery exception.');
}
