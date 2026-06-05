import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const PROJECT_ROOT = process.cwd();
const FILES = [
  path.join(PROJECT_ROOT, 'src', 'features', 'projection', 'projectionEngine.js'),
  path.join(PROJECT_ROOT, 'src', 'features', 'projection', 'lib', 'projectionGuidance.js'),
];

describe('projection boundary', () => {
  it('keeps projection wrappers on approved public engine boundaries', () => {
    const violations = [];

    for (const filePath of FILES) {
      const sourceText = fs.readFileSync(filePath, 'utf8');
      const relativePath = path.relative(PROJECT_ROOT, filePath);

      if (sourceText.includes("from '../../core/engine/") && !sourceText.includes("from '../../core/engine/indexPublic'")) {
        violations.push(`${relativePath}: internal engine import`);
      }

      if (sourceText.includes("from '../../../core/engine/") && !sourceText.includes("from '../../../core/engine/indexPublic'") && !sourceText.includes("from '../../../core/engine/publicRuntime'")) {
        violations.push(`${relativePath}: internal engine import`);
      }

      if (relativePath.endsWith('projectionGuidance.js')) {
        if (!sourceText.includes('runProjectionGuidanceEngine')) {
          violations.push(`${relativePath}: missing runProjectionGuidanceEngine wrapper`);
        }
        if (sourceText.includes('runCoreEngine(')) {
          violations.push(`${relativePath}: direct runCoreEngine usage`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
