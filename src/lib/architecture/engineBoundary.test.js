import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const PROJECT_ROOT = process.cwd();
const SEARCH_ROOTS = [
  path.join(PROJECT_ROOT, 'src', 'features'),
  path.join(PROJECT_ROOT, 'src', 'stores'),
  path.join(PROJECT_ROOT, 'src', 'components'),
  path.join(PROJECT_ROOT, 'src', 'runtime'),
];
const ALLOWED_ENGINE_IMPORT_SUFFIXES = [
  '/core/engine/indexPublic',
  '../core/engine/indexPublic',
  '/core/engine/publicRuntime',
  '../core/engine/publicRuntime',
];
const SOURCE_EXTENSIONS = new Set(['.js', '.jsx', '.ts', '.tsx']);

function walkSourceFiles(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...walkSourceFiles(entryPath));
      continue;
    }

    if (SOURCE_EXTENSIONS.has(path.extname(entry.name))) {
      files.push(entryPath);
    }
  }

  return files;
}

function extractEngineImports(sourceText = '') {
  const imports = [];
  const pattern = /from\s+['"]([^'"]*core\/engine[^'"]*)['"]/g;

  let match = pattern.exec(sourceText);
  while (match) {
    imports.push(match[1]);
    match = pattern.exec(sourceText);
  }

  return imports;
}

describe('engine import boundary', () => {
  it('keeps non-engine layers on the public engine boundary only', () => {
    const violations = [];

    for (const searchRoot of SEARCH_ROOTS) {
      for (const filePath of walkSourceFiles(searchRoot)) {
        const sourceText = fs.readFileSync(filePath, 'utf8');
        const imports = extractEngineImports(sourceText);

        for (const importPath of imports) {
          const isAllowed = ALLOWED_ENGINE_IMPORT_SUFFIXES.some((suffix) => importPath.endsWith(suffix));

          if (!isAllowed) {
            violations.push({
              file: path.relative(PROJECT_ROOT, filePath),
              importPath,
            });
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
