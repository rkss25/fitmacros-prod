import fs from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

const projectRoot = process.cwd();
const guardedFiles = [
  path.join(projectRoot, 'src', 'features', 'profile', 'useProfileController.js'),
  path.join(projectRoot, 'src', 'features', 'profile', 'OnboardingFlowScreen.jsx'),
];

const forbiddenPatterns = [
  'useEngineTargetState(',
  'useCoreEngineOutput(',
  'runCoreEngine(',
  'buildEngineTargetState(',
];

describe('profile persistence boundary', () => {
  it('keeps editable profile/onboarding macro hydration on persisted active target ownership', () => {
    const violations = [];

    for (const filePath of guardedFiles) {
      const sourceText = fs.readFileSync(filePath, 'utf8');

      if (!sourceText.includes('useActiveTarget')) {
        violations.push({
          file: path.relative(projectRoot, filePath),
          reason: 'missing useActiveTarget boundary',
        });
      }

      for (const pattern of forbiddenPatterns) {
        if (sourceText.includes(pattern)) {
          violations.push({
            file: path.relative(projectRoot, filePath),
            reason: `forbidden persistence-path engine ownership: ${pattern}`,
          });
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
