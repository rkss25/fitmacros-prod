#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8');
const exists = (relativePath) => fs.existsSync(path.join(root, relativePath));
const assert = (condition, message) => { if (!condition) failures.push(message); };

const flows = {
  auth: '.maestro/phase2m/auth-entry.yaml',
  navigation: '.maestro/phase2m/authenticated/core-navigation.yaml',
  account: '.maestro/phase2m/authenticated/profile-account.yaml',
  integrations: '.maestro/phase2m/authenticated/integrations.yaml',
  cameraPermission: '.maestro/phase2m/authenticated/camera-permission.yaml',
  offlineShell: '.maestro/phase2m/authenticated/offline-shell.yaml',
};

for (const file of [...Object.values(flows), '.maestro/phase2m/README.md']) {
  assert(exists(file), `Missing Phase 2M Maestro source owner: ${file}`);
}

if (!failures.length) {
  const auth = read(flows.auth);
  for (const token of ['appId: app.fitmacros.app.dev', 'clearState: true', 'Sign in to continue', 'Continue with Google', 'Email']) {
    assert(auth.includes(token), `Auth-entry Maestro flow must include ${token}.`);
  }

  const navigation = read(flows.navigation);
  for (const token of ['fitmacros-dev://today', 'History tab', 'Quick Log tab', 'Insights tab', 'Meals tab', 'Today tab']) {
    assert(navigation.includes(token), `Authenticated navigation Maestro flow must include ${token}.`);
  }

  const account = read(flows.account);
  for (const token of ['fitmacros-dev://profile', 'Profile photo', 'Choose photo', 'Take photo', 'Open more navigation', 'Delete Account']) {
    assert(account.includes(token), `Profile/account Maestro flow must include ${token}.`);
  }

  const offlineShell = read(flows.offlineShell);
  for (const token of ['fitmacros-dev://today', 'setAirplaneMode: enabled', 'setAirplaneMode: disabled', 'Today']) {
    assert(offlineShell.includes(token), `Offline-shell Maestro flow must include ${token}.`);
  }

  const cameraPermission = read(flows.cameraPermission);
  for (const token of ['setPermissions:', 'camera: deny', 'Barcode Scanner', 'Camera permission is needed to scan automatically.', 'Meal Scanner', 'Camera permission is required for Meal Scan.', 'camera: allow']) {
    assert(cameraPermission.includes(token), `Camera-permission Maestro flow must include ${token}.`);
  }

  const integrations = read(flows.integrations);
  for (const token of ['fitmacros-dev://quick-log', 'Barcode Scan', 'Meal Scan', 'fitmacros-dev://notifications', 'Daily logging reminder', 'fitmacros-dev://premium', 'fitmacros-dev://projection-simulator']) {
    assert(integrations.includes(token), `Integration-surface Maestro flow must include ${token}.`);
  }

  const combined = Object.values(flows).map(read).join('\n');
  for (const forbidden of ['password:', 'token:', 'apiKey:', 'authBypass', 'skipAuth', 'testUid']) {
    assert(!combined.includes(forbidden), `Phase 2M E2E flows must not embed credentials or a production auth bypass: ${forbidden}`);
  }

  const readme = read('.maestro/phase2m/README.md');
  assert(readme.includes('does **not** contain a production auth bypass'), 'Maestro documentation must make the authenticated-session precondition explicit.');
  assert(readme.includes('manual/device matrix'), 'Maestro documentation must keep system/provider/device QA explicit rather than pretending repository flows replace it.');
}

if (failures.length) {
  console.error(`Phase 2M E2E source validation failed (${failures.length}):`);
  failures.forEach((message) => console.error(`- ${message}`));
  process.exit(1);
}

console.log('Phase 2M E2E source validation passed.');
console.log('Verified signed-out auth smoke plus authenticated core-navigation/profile/account/integration/camera-permission/offline-shell flows without embedded credentials or an auth bypass.');
console.log('Execution remains a Workflow 2 simulator/device evidence action.');
