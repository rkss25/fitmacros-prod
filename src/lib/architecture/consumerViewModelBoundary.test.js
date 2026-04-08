import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const projectRoot = process.cwd();
const consumerFiles = [
  path.join(projectRoot, 'src', 'features', 'dashboard', 'lib', 'dashboardViewModel.js'),
  path.join(projectRoot, 'src', 'features', 'history', 'lib', 'historyViewModel.js'),
  path.join(projectRoot, 'src', 'features', 'insights', 'lib', 'insightsViewModel.js'),
  path.join(projectRoot, 'src', 'features', 'projection', 'projectionEngine.js'),
  path.join(projectRoot, 'src', 'features', 'projection', 'lib', 'projectionGuidance.js'),
];
const allowedEngineImportSuffixes = [
  '/core/engine/indexPublic',
  '../core/engine/indexPublic',
  '/core/engine/publicRuntime',
  '../core/engine/publicRuntime',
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

describe('consumer view-model boundary', () => {
  it('keeps read-side consumer files on approved public engine surfaces only', () => {
    const violations = [];

    for (const filePath of consumerFiles) {
      const sourceText = fs.readFileSync(filePath, 'utf8');
      const imports = extractEngineImports(sourceText);

      for (const importPath of imports) {
        const isAllowed = allowedEngineImportSuffixes.some((suffix) =>
          importPath.endsWith(suffix)
        );

        if (!isAllowed) {
          violations.push({
            file: path.relative(projectRoot, filePath),
            importPath,
          });
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('keeps projection guidance on the dedicated public runtime path', () => {
    const sourceText = fs.readFileSync(
      path.join(projectRoot, 'src', 'features', 'projection', 'lib', 'projectionGuidance.js'),
      'utf8'
    );

    expect(sourceText).toContain('runProjectionGuidanceEngine');
    expect(sourceText).not.toContain('runCoreEngine');
  });
});
