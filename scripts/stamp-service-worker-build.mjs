#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const repoRoot = path.resolve(path.dirname(__filename), '..');
const serviceWorkerPath = path.join(repoRoot, 'dist', 'sw.js');
const PLACEHOLDER = '__FITMACROS_BUILD_ID__';

function createBuildId() {
  const deploymentId = process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_URL || process.env.VERCEL_GIT_COMMIT_SHA || '';
  const stablePrefix = deploymentId.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 12);
  const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, 14);

  return stablePrefix ? `${stablePrefix}-${timestamp}` : timestamp;
}

try {
  const source = await fs.readFile(serviceWorkerPath, 'utf8');

  if (!source.includes(PLACEHOLDER)) {
    throw new Error('dist/sw.js does not contain the service-worker build placeholder.');
  }

  const buildId = createBuildId();
  const stampedSource = source.replaceAll(PLACEHOLDER, buildId);

  await fs.writeFile(serviceWorkerPath, stampedSource);
  console.log(`Stamped service worker build id: fitmacros-sw-${buildId}`);
} catch (error) {
  console.error(`Failed to stamp service worker build id: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
