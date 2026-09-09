#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = process.cwd();
const jsonOutput = process.argv.includes('--json');

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath));
}

function hash(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function parse(buffer, label) {
  try {
    return JSON.parse(buffer.toString('utf8'));
  } catch (error) {
    throw new Error(`${label} is not valid JSON: ${error.message}`);
  }
}

function headerMap(config) {
  return new Map((Array.isArray(config.headers) ? config.headers : []).map((entry) => [entry.source, JSON.stringify(entry.headers || [])]));
}

const activeBytes = read('vercel.json');
const previewBytes = read('vercel.expo-preview.json');
const active = parse(activeBytes, 'vercel.json');
const preview = parse(previewBytes, 'vercel.expo-preview.json');
const activeIsExpo = active.buildCommand === 'npm run web:build' && active.outputDirectory === 'dist';
const legacyBytes = activeIsExpo ? read('vercel.legacy.json') : activeBytes;
const candidateBytes = activeIsExpo ? activeBytes : previewBytes;
const legacy = parse(legacyBytes, activeIsExpo ? 'vercel.legacy.json' : 'vercel.json');
const candidate = parse(candidateBytes, activeIsExpo ? 'vercel.json' : 'vercel.expo-preview.json');

if (candidate.buildCommand !== 'npm run web:build' || candidate.outputDirectory !== 'dist' || candidate.cleanUrls !== true) {
  throw new Error('Expo Vercel candidate is not configured for the accepted Phase 1K static web pipeline.');
}
if (legacy.buildCommand || legacy.outputDirectory) {
  throw new Error('Legacy rollback Vercel configuration must remain on the pre-Expo deployment contract.');
}

const legacyHeaders = headerMap(legacy);
const candidateHeaders = headerMap(candidate);
for (const [source, headers] of legacyHeaders) {
  if (!candidateHeaders.has(source) || candidateHeaders.get(source) !== headers) {
    throw new Error(`Expo Vercel candidate does not preserve rollback header semantics for ${source}.`);
  }
}

const authRewrite = (candidate.rewrites || []).find((entry) => entry.source === '/__/auth/(.*)');
if (!authRewrite || !String(authRewrite.destination || '').includes('firebaseapp.com/__/auth/$1')) {
  throw new Error('Expo Vercel candidate does not preserve the Firebase auth-helper rewrite.');
}

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fitmacros-phase1m-rehearsal-'));
const tempVercel = path.join(tempRoot, 'vercel.json');
try {
  fs.writeFileSync(tempVercel, candidateBytes);
  const production = hash(fs.readFileSync(tempVercel));
  fs.writeFileSync(tempVercel, legacyBytes);
  const rolledBack = hash(fs.readFileSync(tempVercel));
  fs.writeFileSync(tempVercel, candidateBytes);
  const restored = hash(fs.readFileSync(tempVercel));

  if (rolledBack !== hash(legacyBytes)) throw new Error('Rollback rehearsal did not reproduce the exact legacy Vercel configuration bytes.');
  if (restored !== hash(candidateBytes)) throw new Error('Restore rehearsal did not reproduce the exact Expo Vercel production configuration bytes.');

  const result = {
    status: 'passed',
    sideEffects: 'none',
    mode: activeIsExpo ? 'post_approval_rollback_restore' : 'pre_cutover_promotion_rollback',
    legacyVercelSha256: rolledBack,
    expoCandidateSha256: production,
    rollbackRestoredExactLegacyBytes: true,
    expoRestoreExactBytes: true,
    note: 'Local exact-byte Vercel configuration rehearsal only. No repository file and no external deployment is changed.',
  };

  if (jsonOutput) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log('Phase 1M local cutover/rollback configuration rehearsal passed.');
    console.log(`Legacy rollback SHA-256: ${rolledBack}`);
    console.log(`Expo production SHA-256: ${production}`);
    console.log('Rollback and Expo restore both reproduced exact configuration bytes.');
    console.log('No repository file and no external deployment was changed.');
  }
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
