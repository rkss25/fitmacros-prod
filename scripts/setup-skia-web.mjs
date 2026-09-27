#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destination = join(repoRoot, 'public', 'canvaskit.wasm');

let packageJsonPath;
try {
  packageJsonPath = require.resolve('canvaskit-wasm/package.json');
} catch {
  console.error('[skia:web] canvaskit-wasm is unavailable. Run the repository dependency install before starting/exporting web.');
  process.exit(1);
}

const source = join(dirname(packageJsonPath), 'bin', 'full', 'canvaskit.wasm');
if (!existsSync(source)) {
  console.error(`[skia:web] CanvasKit WASM was not found at ${source}.`);
  process.exit(1);
}

mkdirSync(dirname(destination), { recursive: true });
const sourceBytes = statSync(source).size;
const destinationBytes = existsSync(destination) ? statSync(destination).size : -1;
if (destinationBytes !== sourceBytes) {
  copyFileSync(source, destination);
}
const bytes = statSync(destination).size;
console.log(`[skia:web] CanvasKit ready: public/canvaskit.wasm (${bytes} bytes${destinationBytes === sourceBytes ? ', unchanged' : ''}).`);
