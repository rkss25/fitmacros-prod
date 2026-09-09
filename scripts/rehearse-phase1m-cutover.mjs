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

const legacyBytes = read('vercel.json');
const candidateBytes = read('vercel.expo-preview.json');
const legacy = parse(legacyBytes, 'vercel.json');
const candidate = parse(candidateBytes, 'vercel.expo-preview.json');

if (candidate.buildCommand !== 'npm run web:build' || candidate.outputDirectory !== 'dist' || candidate.cleanUrls !== true) {
  throw new Error('Expo Vercel candidate is not configured for the accepted Phase 1K static web pipeline.');
}

const legacyHeaders = headerMap(legacy);
const candidateHeaders = headerMap(candidate);
for (const [source, headers] of legacyHeaders) {
  if (!candidateHeaders.has(source) || candidateHeaders.get(source) !== headers) {
    throw new Error(`Expo Vercel candidate does not preserve production header semantics for ${source}.`);
  }
}

const authRewrite = (candidate.rewrites || []).find((entry) => entry.source === '/__/auth/(.*)');
if (!authRewrite || !String(authRewrite.destination || '').includes('firebaseapp.com/__/auth/$1')) {
  throw new Error('Expo Vercel candidate does not preserve the Firebase auth-helper rewrite.');
}

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fitmacros-phase1m-rehearsal-'));
const tempVercel = path.join(tempRoot, 'vercel.json');
try {
  fs.writeFileSync(tempVercel, legacyBytes);
  const before = hash(fs.readFileSync(tempVercel));
  fs.writeFileSync(tempVercel, candidateBytes);
  const promoted = hash(fs.readFileSync(tempVercel));
  fs.writeFileSync(tempVercel, legacyBytes);
  const rolledBack = hash(fs.readFileSync(tempVercel));

  if (before !== rolledBack) throw new Error('Rollback rehearsal did not restore the exact legacy Vercel configuration bytes.');
  if (promoted !== hash(candidateBytes)) throw new Error('Promotion rehearsal did not reproduce the exact Expo Vercel candidate bytes.');

  const result = {
    status: 'passed',
    sideEffects: 'none',
    legacyVercelSha256: before,
    expoCandidateSha256: promoted,
    rollbackRestoredExactLegacyBytes: true,
    note: 'This is a local configuration promotion/rollback rehearsal only. Production-like Vercel preview deployment and runtime verification remain separate Phase 1M evidence.',
  };

  if (jsonOutput) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log('Phase 1M local cutover configuration rehearsal passed.');
    console.log(`Legacy vercel.json SHA-256: ${before}`);
    console.log(`Expo candidate SHA-256: ${promoted}`);
    console.log('Rollback restored the exact legacy vercel.json bytes.');
    console.log('No repository file and no external deployment was changed.');
  }
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
