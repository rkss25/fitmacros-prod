import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const PROJECT_ROOT = process.cwd();
const SEARCH_ROOTS = [
  path.join(PROJECT_ROOT, 'src', 'features'),
  path.join(PROJECT_ROOT, 'src', 'stores'),
  path.join(PROJECT_ROOT, 'src', 'components'),
];
const SOURCE_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx']);
const ALLOWED_FILES = new Set([
  path.join(PROJECT_ROOT, 'src', 'stores', 'coreEngine.selectors.js'),
  path.join(PROJECT_ROOT, 'src', 'stores', 'coreEngine.presentation.js'),
]);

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

describe('engine guidance boundary', () => {
  it('keeps smart-insight extraction behind shared selectors only', () => {
    const violations = [];

    for (const searchRoot of SEARCH_ROOTS) {
      for (const filePath of walkSourceFiles(searchRoot)) {
        if (ALLOWED_FILES.has(filePath)) continue;

        const sourceText = fs.readFileSync(filePath, 'utf8');
        if (sourceText.includes('presentation?.smartInsights') || sourceText.includes('presentation.smartInsights')) {
          violations.push(path.relative(PROJECT_ROOT, filePath));
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
