#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const jsonOutput = process.argv.includes('--json');
const read = (relativePath) => fs.readFileSync(path.join(root, relativePath));
const hash = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');

const activeBytes = read('vercel.json');
const previewBytes = read('vercel.expo-preview.json');
const rollbackDoc = read('docs/migration/react-native/LEGACY-ROLLBACK-REPOSITORY.md').toString('utf8');
const active = JSON.parse(activeBytes.toString('utf8'));
const preview = JSON.parse(previewBytes.toString('utf8'));

if (active.buildCommand !== 'npm run web:build' || active.outputDirectory !== 'dist' || active.cleanUrls !== true) {
  throw new Error('Active Vercel configuration is not the Expo static production pipeline.');
}
if (JSON.stringify(active) !== JSON.stringify(preview)) {
  throw new Error('Active Expo production Vercel config must match the reviewed Expo preview candidate.');
}
if (!rollbackDoc.includes('fitmacros-phase1-legacy-rollback-2026-09-09.zip') || !rollbackDoc.includes('verified recovery artifact')) {
  throw new Error('Separate legacy rollback artifact evidence is missing or incomplete.');
}

const result = {
  status: 'passed',
  sideEffects: 'none',
  mode: 'expo_production_with_external_legacy_rollback',
  expoProductionSha256: hash(activeBytes),
  externalRollbackEvidence: true,
  note: 'Validates Expo production configuration and separately frozen rollback evidence. No repository file or deployment is changed.',
};

if (jsonOutput) console.log(JSON.stringify(result, null, 2));
else {
  console.log('Phase 1M Expo production / external rollback rehearsal passed.');
  console.log(`Expo production SHA-256: ${result.expoProductionSha256}`);
  console.log('Separate frozen legacy rollback evidence is present.');
  console.log('No repository file and no external deployment was changed.');
}
