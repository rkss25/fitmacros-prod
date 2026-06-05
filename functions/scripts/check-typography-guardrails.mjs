import fs from 'node:fs';
import path from 'node:path';

import { SCREEN_FILE_TYPE_MAP, getAllowedRolesForFile } from '../src/styles/screenTypography.js';

const ROOT = process.cwd();
const ROLE_PATTERN = /typography\.(\w+)/g;

function walk(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir)) {
    const filePath = path.join(dir, entry);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      results = results.concat(walk(filePath));
    } else if (filePath.endsWith('.jsx')) {
      results.push(filePath);
    }
  }
  return results;
}

function getUsedRoles(source) {
  return [...source.matchAll(ROLE_PATTERN)].map((match) => match[1]);
}

const files = walk(path.join(ROOT, 'src'));
const violations = [];

for (const absoluteFile of files) {
  const file = absoluteFile.replaceAll('\\', '/').replace(`${ROOT.replaceAll('\\', '/')}/`, '');
  const allowed = getAllowedRolesForFile(file);
  if (!allowed.length) continue;

  const allowedSet = new Set(allowed);
  const source = fs.readFileSync(absoluteFile, 'utf8');
  for (const role of getUsedRoles(source)) {
    if (!allowedSet.has(role)) {
      violations.push({ file, role, type: SCREEN_FILE_TYPE_MAP[file] });
    }
  }
}

for (const file of Object.keys(SCREEN_FILE_TYPE_MAP)) {
  if (!fs.existsSync(path.join(ROOT, file))) {
    violations.push({ file, role: 'registry-missing-file', type: SCREEN_FILE_TYPE_MAP[file] });
  }
}

if (violations.length) {
  console.error('Typography Guardrail Violations:');
  console.table(violations);
  process.exit(1);
}

console.log('Typography guardrails passed.');
