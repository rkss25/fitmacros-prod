import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const projectRoot = process.cwd();
const domainFiles = [
  path.join(projectRoot, 'src', 'domain', 'profile.js'),
  path.join(projectRoot, 'src', 'domain', 'targets.js'),
];
const allowedEngineImportSuffix = '/core/engine/indexPublic';
const forbiddenPatterns = [
  'core/engine/publicRuntime',
  'core/engine/projection/',
  'core/engine/physiology/',
  'core/engine/targets/',
  'runCoreEngine(',
  'runProjectionGuidanceEngine(',
];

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

describe('domain adapter boundary', () => {
  it('keeps intentional domain adapters on the public engine boundary only', () => {
    const violations = [];

    for (const filePath of domainFiles) {
      const sourceText = fs.readFileSync(filePath, 'utf8');
      const imports = extractEngineImports(sourceText);

      for (const importPath of imports) {
        if (!importPath.endsWith(allowedEngineImportSuffix)) {
          violations.push({
            file: path.relative(projectRoot, filePath),
            importPath,
          });
        }
      }

      for (const pattern of forbiddenPatterns) {
        if (sourceText.includes(pattern)) {
          violations.push({
            file: path.relative(projectRoot, filePath),
            importPath: pattern,
          });
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
