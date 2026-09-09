#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contractPath = path.join(repoRoot, 'src', 'runtime', 'config', 'clientEnvironment.ts');

export function readClientEnvironmentAliases() {
  const source = fs.readFileSync(contractPath, 'utf8');
  const blockMatch = source.match(/CLIENT_ENVIRONMENT_MAP\s*=\s*Object\.freeze\(\{([\s\S]*?)\}\s*as const\)/);
  if (!blockMatch) {
    throw new Error('Unable to locate CLIENT_ENVIRONMENT_MAP in src/runtime/config/clientEnvironment.ts.');
  }

  const aliases = [];
  const pairPattern = /^\s*(VITE_[A-Z0-9_]+):\s*'(EXPO_PUBLIC_[A-Z0-9_]+)',?\s*$/gm;
  let match;
  while ((match = pairPattern.exec(blockMatch[1]))) {
    aliases.push(Object.freeze({ legacyKey: match[1], expoKey: match[2] }));
  }

  if (aliases.length === 0) {
    throw new Error('CLIENT_ENVIRONMENT_MAP does not contain any VITE_* to EXPO_PUBLIC_* aliases.');
  }

  return Object.freeze(aliases);
}

export function applyExpoPublicEnvironmentAliases(environment = process.env) {
  const aliases = readClientEnvironmentAliases();
  const applied = [];

  for (const { legacyKey, expoKey } of aliases) {
    const expoValue = String(environment[expoKey] ?? '').trim();
    const legacyValue = environment[legacyKey];
    if (expoValue || legacyValue === undefined || legacyValue === '') continue;
    environment[expoKey] = legacyValue;
    applied.push(expoKey);
  }

  return Object.freeze({ aliasCount: aliases.length, applied: Object.freeze(applied) });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = applyExpoPublicEnvironmentAliases(process.env);
  console.log(`Expo public environment bridge ready (${result.aliasCount} client-safe mappings; ${result.applied.length} aliases populated from existing VITE_* values).`);
}
