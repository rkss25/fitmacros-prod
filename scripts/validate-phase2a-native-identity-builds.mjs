#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const fail = (message) => failures.push(message);
const read = (relativePath) => {
  try {
    return fs.readFileSync(path.join(root, relativePath), 'utf8');
  } catch {
    fail(`Missing file: ${relativePath}`);
    return '';
  }
};
const readJson = (relativePath) => {
  const text = read(relativePath);
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch (error) {
    fail(`Invalid JSON in ${relativePath}: ${error.message}`);
    return {};
  }
};
const assert = (condition, message) => {
  if (!condition) fail(message);
};

const appConfig = read('app.config.ts');
const eas = readJson('eas.json');
const packageJson = readJson('package.json');
const gitignore = read('.gitignore');
const easignore = read('.easignore');
const phaseDoc = read('docs/migration/react-native/PHASE-2A-NATIVE-IDENTITY-BUILDS.md');
const evidence = readJson('docs/migration/react-native/evidence/phase2a/native-identity-builds.json');

for (const token of [
  "applicationId: 'app.fitmacros.app.dev'",
  "applicationId: 'app.fitmacros.app.preview'",
  "applicationId: 'app.fitmacros.app'",
  "scheme: 'fitmacros-dev'",
  "scheme: 'fitmacros-preview'",
  "scheme: 'fitmacros'",
  "const APP_VERSION = '1.0.0'",
  "policy: 'appVersion'",
  'buildNumber: INITIAL_IOS_BUILD_NUMBER',
  'versionCode: INITIAL_ANDROID_VERSION_CODE',
]) {
  assert(appConfig.includes(token), `app.config.ts must contain ${token}.`);
}

assert(eas.cli?.appVersionSource === 'remote', 'eas.json must use remote app-version source for EAS-managed build numbers.');
assert(typeof eas.cli?.version === 'string' && eas.cli.version.length > 0, 'eas.json must define an EAS CLI version constraint.');

const expectedProfiles = {
  development: { variant: 'development', channel: 'development', internal: true, devClient: true },
  preview: { variant: 'preview', channel: 'preview', internal: true, devClient: false },
  production: { variant: 'production', channel: 'production', internal: false, devClient: false },
};

for (const [profileName, expected] of Object.entries(expectedProfiles)) {
  const profile = eas.build?.[profileName];
  assert(Boolean(profile), `eas.json must define build.${profileName}.`);
  if (!profile) continue;
  assert(profile.node === '22.23.1', `build.${profileName}.node must remain pinned to 22.23.1.`);
  assert(profile.credentialsSource === 'remote', `build.${profileName}.credentialsSource must be remote so signing secrets stay out of the repository.`);
  assert(profile.channel === expected.channel, `build.${profileName}.channel must be ${expected.channel}.`);
  assert(profile.env?.FITMACROS_APP_VARIANT === expected.variant, `build.${profileName} must set FITMACROS_APP_VARIANT=${expected.variant}.`);
  if (expected.internal) assert(profile.distribution === 'internal', `build.${profileName}.distribution must be internal.`);
  if (!expected.internal && profileName === 'production') assert(profile.distribution !== 'internal', 'build.production must remain store-distribution capable.');
  if (expected.devClient) assert(profile.developmentClient === true, 'build.development must create an expo-dev-client build.');
}

assert(eas.build?.production?.autoIncrement === true, 'build.production.autoIncrement must be true so store build numbers are managed safely by EAS.');
assert(eas.build?.['development-simulator']?.extends === 'development', 'development-simulator must extend development.');
assert(eas.build?.['development-simulator']?.ios?.simulator === true, 'development-simulator must produce an iOS Simulator build.');
assert(eas.build?.['preview-simulator']?.extends === 'preview', 'preview-simulator must extend preview.');
assert(eas.build?.['preview-simulator']?.ios?.simulator === true, 'preview-simulator must produce an iOS Simulator build.');

const scripts = packageJson.scripts || {};
assert(scripts['migration:phase2a:source:validate'] === 'node ./scripts/validate-phase2a-native-identity-builds.mjs', 'package.json must expose migration:phase2a:source:validate.');
assert(scripts['migration:phase2a:validate'] === 'npm run migration:phase2a:source:validate && npm run expo:variants:validate && npm run expo:typecheck', 'package.json must expose the focused Phase 2A validation command.');
assert(scripts['native:compile:ios'] === 'node ./scripts/compile-expo-native-development.mjs ios', 'Phase 2A must retain the isolated iOS development compile command.');
assert(scripts['native:compile:android'] === 'node ./scripts/compile-expo-native-development.mjs android', 'Phase 2A must retain the isolated Android development compile command.');
assert(scripts['native:prebuild:clean'] === 'node ./scripts/validate-expo-native-prebuild.mjs', 'Phase 2A must retain clean CNG generation.');
assert(scripts['native:prebuild:development'] === 'node ./scripts/validate-expo-native-prebuild.mjs --variant=development', 'Phase 2A must expose development-variant clean CNG generation.');
assert(scripts['native:prebuild:preview'] === 'node ./scripts/validate-expo-native-prebuild.mjs --variant=preview', 'Phase 2A must expose preview-variant clean CNG generation.');
assert(scripts['native:prebuild:production'] === 'node ./scripts/validate-expo-native-prebuild.mjs --variant=production', 'Phase 2A must expose production-variant clean CNG generation.');

for (const pattern of ['credentials.json', '*.jks', '*.keystore', '*.p8', '*.p12', '*.mobileprovision']) {
  assert(gitignore.includes(pattern), `.gitignore must exclude native signing secret pattern ${pattern}.`);
  assert(easignore.includes(pattern), `.easignore must exclude native signing secret pattern ${pattern}.`);
}

const forbiddenCredentialPatterns = [
  /(^|\/)credentials\.json$/,
  /\.(?:jks|keystore|p8|p12|mobileprovision)$/i,
];
const ignoredRoots = new Set(['node_modules', 'dist', '.expo', '.git']);
const visit = (directory, prefix = '') => {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (prefix === '' && ignoredRoots.has(entry.name)) continue;
    const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (forbiddenCredentialPatterns.some((pattern) => pattern.test(relativePath))) {
      fail(`Signing secret must not be committed: ${relativePath}`);
      continue;
    }
    if (entry.isDirectory()) visit(path.join(directory, entry.name), relativePath);
  }
};
visit(root);

assert(phaseDoc.includes('app.fitmacros.app.dev') && phaseDoc.includes('app.fitmacros.app.preview') && phaseDoc.includes('app.fitmacros.app'), 'Phase 2A doc must record all three native application identities.');
assert(phaseDoc.includes('runtimeVersion') && phaseDoc.includes('development') && phaseDoc.includes('preview') && phaseDoc.includes('production'), 'Phase 2A doc must record runtimeVersion and update-channel policy.');
assert(phaseDoc.includes('EAS-managed remote credentials'), 'Phase 2A doc must state the remote signing-credential policy.');
assert(evidence.phase === '2A', 'Phase 2A evidence ledger must identify phase 2A.');
assert(evidence.status === 'implementation_complete_external_evidence_pending', 'Phase 2A evidence ledger must distinguish repository completion from pending external build/signing evidence.');

if (failures.length) {
  console.error(`Phase 2A native identity/build source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 2A native identity/build source validation passed. Repository identity, variants, EAS build profiles, runtime/update policy, CNG ownership, and signing-secret boundaries are configured; external credentials/build evidence remains separate.');
