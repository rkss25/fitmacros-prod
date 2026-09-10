#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const distIndex = resolve(root, 'dist', 'index.html');

if (!existsSync(distIndex)) {
  console.error('SEO validation requires the Expo static export in dist/. Run npm run web:build first.');
  process.exit(1);
}

function run(label, args) {
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) {
    console.error(`${label} failed.`);
    process.exit(result.status || 1);
  }
}

run('Public content contract validation', ['./scripts/validate-public-content.mjs', '--content-only']);
run('Expo static SEO/PWA validation', ['./scripts/validate-expo-web-foundation.mjs']);

console.log('SEO validation passed for the Expo static web export.');
