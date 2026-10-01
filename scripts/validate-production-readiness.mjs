#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const json = (file) => JSON.parse(read(file));
const assert = (condition, message) => { if (!condition) failures.push(message); };
const pkg = json('package.json');
const lock = json('package-lock.json');
const functionsPkg = json('functions/package.json');
const vercel = json('vercel.json');
const scripts = pkg.scripts || {};

assert(pkg.engines?.node === '22.x', 'Root package.json must require the supported Node 22 runtime.');
assert(read('.nvmrc').trim() === '22.23.1', '.nvmrc must pin the supported Node runtime.');
assert(functionsPkg.engines?.node === '22', 'Firebase Functions must target Node 22.');
assert(pkg.packageManager === 'npm@10.9.2', 'Root package manager must be pinned.');
assert(lock.packages?.['']?.engines?.node === '22.x', 'Root lockfile must record the Node requirement.');
assert(scripts['production:readiness:validate'] === 'node ./scripts/validate-production-readiness.mjs', 'Production readiness validator must be exposed.');
assert(scripts['release:validate'], 'Release validation must be available.');
assert(scripts['web:build'] === 'node ./scripts/build-expo-web.mjs', 'web:build must use Expo static export.');
assert(vercel.buildCommand === 'npm run web:build' && vercel.outputDirectory === 'dist', 'Production Vercel must publish Expo dist.');
for (const file of ['docs/release/prelaunch-checklist.md', 'docs/release/production-readiness.md', 'scripts/validate-expo-only-forward.mjs', 'scripts/plan-release.mjs']) {
  assert(fs.existsSync(path.join(root, file)), `Missing active readiness owner: ${file}`);
}
for (const lockPath of ['package-lock.json', 'functions/package-lock.json']) {
  const text = read(lockPath);
  assert(!/applied-caas|openai\.org|artifactory/i.test(text), `${lockPath} must not contain internal registry URLs.`);
  assert(!/http:\/\//i.test(text), `${lockPath} must not contain insecure HTTP package URLs.`);
}
if (failures.length) {
  console.error('Production readiness validation failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}
console.log('Production readiness validation passed.');
