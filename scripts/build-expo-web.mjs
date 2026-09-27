#!/usr/bin/env node
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyExpoPublicEnvironmentAliases } from './expo-public-env-bridge.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const expoCli = resolve(repoRoot, 'node_modules/expo/bin/cli');

function run(label, executable, args) {
  console.log(`\n[web:build] ${label}`);
  const result = spawnSync(executable, args, {
    cwd: repoRoot,
    env: process.env,
    stdio: 'inherit',
  });

  if (result.error) {
    console.error(`[web:build] ${label} could not start: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`[web:build] ${label} failed with exit code ${result.status ?? 'unknown'}.`);
    process.exit(result.status || 1);
  }
}

function runNode(label, args) {
  run(label, process.execPath, args);
}

if (!existsSync(expoCli)) {
  console.error('Expo CLI is not installed. Run the normal repository install first.');
  process.exit(1);
}

const environmentBridge = applyExpoPublicEnvironmentAliases(process.env);
console.log(`[web:build] client environment bridge: ${environmentBridge.applied.length} EXPO_PUBLIC_* aliases populated from existing client-safe VITE_* values.`);

// Keep the production-candidate web pipeline linear. Each substantive check runs once.
runNode('Skia CanvasKit', ['./scripts/setup-skia-web.mjs']);
runNode('public content', ['./scripts/validate-public-content.mjs', '--content-only']);
runNode('SEO assets', ['./scripts/generate-seo-assets.mjs']);
runNode('public assets', ['./scripts/validate-expo-public-assets.mjs']);
runNode('Expo web source', ['./scripts/validate-expo-web-foundation.mjs', '--source-only']);
run('Expo static export', process.execPath, [expoCli, 'export', '--platform', 'web']);
runNode('service-worker build stamp', ['./scripts/stamp-service-worker-build.mjs']);
runNode('Expo web export', ['./scripts/validate-expo-web-foundation.mjs']);

console.log('\nfitmacros Expo web build passed.');
