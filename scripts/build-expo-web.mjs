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

runNode('source credential guard', ['./scripts/check-secret-exposure.mjs', '--source']);

// Keep Vercel's deployment-critical path intentionally small. Source/hardening
// validators remain available through their dedicated validation commands and CI.
runNode('Skia CanvasKit', ['./scripts/setup-skia-web.mjs']);
runNode('SEO assets', ['./scripts/generate-seo-assets.mjs']);
run('Expo static export', process.execPath, [expoCli, 'export', '--platform', 'web']);
runNode('service-worker build stamp', ['./scripts/stamp-service-worker-build.mjs']);
runNode('exported-bundle credential guard', ['./scripts/check-secret-exposure.mjs', '--bundle']);
runNode('Expo web export', ['./scripts/validate-expo-web-foundation.mjs']);

console.log('\nfitmacros Expo web build passed.');
