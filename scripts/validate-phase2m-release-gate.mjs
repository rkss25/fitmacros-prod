#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const evidencePath = path.join(root, 'docs/migration/react-native/evidence/phase2m/release-gate.json');

if (!fs.existsSync(evidencePath)) {
  console.error('Phase 2M release-gate evidence is missing.');
  process.exit(1);
}

const evidence = JSON.parse(fs.readFileSync(evidencePath, 'utf8'));
const entries = Object.entries(evidence.evidence || {}).filter(([, value]) => value?.required !== false);
const invalid = entries.filter(([, value]) => !['passed', 'pending', 'blocked', 'deferred'].includes(value?.status));
if (invalid.length) {
  console.error('Phase 2M release-gate evidence contains invalid status values:');
  invalid.forEach(([key, value]) => console.error(`- ${key}: ${String(value?.status)}`));
  process.exit(1);
}

const open = entries.filter(([, value]) => value.status !== 'passed');
if (open.length) {
  console.error(`Phase 2M release gate is OPEN (${open.length} required evidence rows not passed):`);
  for (const [key, value] of open) {
    console.error(`- ${key}: ${String(value.status).toUpperCase()} — ${String(value.notes || 'No notes recorded.')}`);
  }
  console.error('Do not mark Phase 2 or Phase 2M complete until every required evidence row is passed.');
  process.exit(1);
}

if (String(evidence.status).toUpperCase() !== 'PASS') {
  console.error('All evidence rows are passed, but the release-gate ledger itself is not marked PASS. Review and explicitly close the gate before production submission.');
  process.exit(1);
}

console.log('Phase 2M native release gate PASS.');
console.log('All required source, native/device, accessibility, provider/store, backend, distribution and submission-approval evidence rows are recorded as passed.');
