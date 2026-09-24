import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const projectRoot = process.cwd();

function read(relativePath) {
  return fs.readFileSync(path.join(projectRoot, relativePath), 'utf8');
}

describe('Brain canonical coaching-window architecture boundary', () => {
  it('keeps the Insights reporting range out of the shared Brain engine input', () => {
    const source = read('src/features/insights/universal/useProgressEngine.web.js');
    const callMatch = source.match(/useCoreEngineOutput\(\{([\s\S]*?)\}\);/);

    expect(callMatch).toBeTruthy();
    expect(callMatch[1]).toMatch(/\buserId\b/);
    expect(callMatch[1]).not.toContain('activeRange');
    expect(callMatch[1]).not.toContain('historyDays');
  });

  it('requires Today to render Brain guidance from the account-scoped coaching history', () => {
    const source = read('src/features/dashboard/DashboardScreen.jsx');

    expect(source).toContain('useCoachingHistoryDaysForUser');
    expect(source).toContain('historyDays: coachingHistoryDays');
    expect(source).not.toMatch(/buildTodayGuidanceModel\([\s\S]*?historyDays:\s*historyDays/);
  });

  it('keeps canonical coaching readiness and persistence inside the shared selector boundary', () => {
    const source = read('src/stores/coreEngine.selectors.js');

    expect(source).toContain('useCoachingHistoryDaysForUser');
    expect(source).toContain('canonicalCoachingInputReady');
    expect(source).toContain('coachingHistoryUserId === userId');
    expect(source).toContain('return canonicalCoachingInputReady ? engineOutput : null');
  });
});
