import { describe, expect, it } from 'vitest';
import {
  DOMAIN_RUNTIME_SOURCE,
  FREE_TEMPLATE_LIMIT,
  calculateCaloriesFromMacros,
  getTemplateManagementWeekKey,
  normalizeGoalValue,
} from './domainRuntime';

describe('universal domain runtime', () => {
  it('re-exports canonical domain owners instead of copying formulas', () => {
    expect(DOMAIN_RUNTIME_SOURCE).toBe('canonical-domain');
    expect(calculateCaloriesFromMacros({ proteinG: 100, carbsG: 200, fatG: 50 })).toBe(1650);
    expect(normalizeGoalValue('lose')).toBe('cut');
    expect(FREE_TEMPLATE_LIMIT).toBe(10);
  });

  it('keeps template usage calendar logic platform-neutral and deterministic', () => {
    expect(getTemplateManagementWeekKey(new Date('2026-09-04T12:00:00Z'))).toBe('2026-W36');
  });
});
