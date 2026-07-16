import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const projectRoot = process.cwd();
const scanRoots = [
  path.join(projectRoot, 'src', 'features'),
  path.join(projectRoot, 'src', 'stores'),
  path.join(projectRoot, 'src', 'components'),
];

const allowedImportFiles = new Set([
  path.join(projectRoot, 'src', 'components', 'ui', 'EngineSmartInsightsList.jsx'),
  path.join(projectRoot, 'src', 'components', 'ui', 'EngineSmartInsightsList.test.jsx'),
  path.join(projectRoot, 'src', 'features', 'dashboard', 'DashboardScreen.jsx'),
  path.join(projectRoot, 'src', 'features', 'insights', 'components', 'InsightsSmartSection.jsx'),
  path.join(projectRoot, 'src', 'features', 'projection', 'components', 'ProjectionAnalysisSection.jsx'),
]);

function collectFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  return entries.flatMap((entry) => {
    const resolved = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return collectFiles(resolved);
    }
    return resolved;
  });
}

function importsEngineSmartInsightsList(sourceText) {
  return (
    /import\s+(?:[\s\S]*?\s+from\s+)?['"][^'"]*EngineSmartInsightsList(?:\.jsx)?['"]/m.test(sourceText) ||
    /import\(\s*['"][^'"]*EngineSmartInsightsList(?:\.jsx)?['"]\s*\)/m.test(sourceText)
  );
}

describe('guidance surface architecture boundary', () => {
  it('restricts EngineSmartInsightsList imports to approved guidance surfaces and shared UI wrappers', () => {
    const violations = [];

    for (const root of scanRoots) {
      for (const file of collectFiles(root)) {
        if (!file.endsWith('.js') && !file.endsWith('.jsx')) continue;
        if (allowedImportFiles.has(file)) continue;
        if (file.endsWith('.test.js') || file.endsWith('.test.jsx')) continue;

        const sourceText = fs.readFileSync(file, 'utf8');
        if (importsEngineSmartInsightsList(sourceText)) {
          violations.push(path.relative(projectRoot, file));
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
