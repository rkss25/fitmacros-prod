#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const json = (file) => JSON.parse(read(file));
const assert = (condition, message) => { if (!condition) failures.push(message); };
const pkg = json('package.json');
const functionsPkg = json('functions/package.json');
const preview = json('vercel.expo-preview.json');
const scripts = pkg.scripts || {};

assert(scripts['release:validate'], 'release:validate must be available.');
assert(scripts['release:validate:extended'], 'release:validate:extended must be available.');
assert(scripts['web:build'] === 'node ./scripts/build-expo-web.mjs', 'web:build must use the Expo static export runner.');
assert(scripts['web:preview'] === 'node ./scripts/serve-static-web.mjs', 'web:preview must serve Expo dist.');
assert(scripts['deployment:validate'] === 'node ./scripts/validate-deployment-workflows.mjs', 'deployment validation must be available.');
assert(preview.buildCommand === 'npm run web:build' && preview.outputDirectory === 'dist', 'Preview Vercel output must be Expo dist.');
assert(functionsPkg.dependencies?.['firebase-admin'], 'Functions must declare firebase-admin.');
assert(functionsPkg.dependencies?.['firebase-functions'], 'Functions must declare firebase-functions.');
assert(read('scripts/build-expo-web.mjs').includes("'export', '--platform', 'web'"), 'Web build must static-export Expo web.');
assert(read('scripts/validate-ads-release-config.mjs').includes('Live AdSense may only be enabled'), 'AdSense release gating must remain available.');
assert(read('scripts/validate-observability-release.mjs').includes('Production must configure'), 'Observability release gating must remain available.');

if (failures.length) {
  console.error('Release config validation failed:');
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}
console.log('Release config validation passed.');
