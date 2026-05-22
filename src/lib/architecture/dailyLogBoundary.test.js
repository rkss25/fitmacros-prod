import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const PROJECT_ROOT = process.cwd();
const SEARCH_ROOTS = [
  path.join(PROJECT_ROOT, 'src', 'features'),
  path.join(PROJECT_ROOT, 'src', 'components'),
  path.join(PROJECT_ROOT, 'src', 'stores'),
];
const SOURCE_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx']);
const FORBIDDEN_IMPORT_PATTERNS = [
  /from\s+['"][^'"]*todayLogStore(?:\.selectors)?[^'"]*['"]/g,
  /from\s+['"][^'"]*historyStore(?:\.selectors)?[^'"]*['"]/g,
];

function walkSourceFiles(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...walkSourceFiles(entryPath));
      continue;
    }

    const extension = path.extname(entry.name);
    const isTestFile = /\.test\.[jt]sx?$/.test(entry.name);

    if (SOURCE_EXTENSIONS.has(extension) && !isTestFile) {
      files.push(entryPath);
    }
  }

  return files;
}

describe('daily log store boundary', () => {
  it('keeps non-legacy layers off retired today/history store adapters', () => {
    const violations = [];

    for (const searchRoot of SEARCH_ROOTS) {
      for (const filePath of walkSourceFiles(searchRoot)) {
        const sourceText = fs.readFileSync(filePath, 'utf8');

        for (const pattern of FORBIDDEN_IMPORT_PATTERNS) {
          pattern.lastIndex = 0;
          if (pattern.test(sourceText)) {
            violations.push(path.relative(PROJECT_ROOT, filePath));
            break;
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
