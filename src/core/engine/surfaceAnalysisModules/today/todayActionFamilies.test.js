import { describe, expect, it } from 'vitest';
import { classifyTodayActionFamily } from './todayActionFamilies.js';
describe('Today action-family classification', () => {
  it('defers paper-only constrained room instead of forcing a token finish', () => {
    expect(classifyTodayActionFamily({ remaining: { kcal: 315, proteinG: -30, carbsG: 140, fatG: 10 }, goal: 'maintain', state: 'constrained' })).toBe('defer_to_tomorrow');
  });
  it('keeps gain-specific productive completion ahead of non-applicable correction memory', () => {
    expect(classifyTodayActionFamily({ remaining: { kcal: 700, proteinG: 40, carbsG: 90, fatG: 20 }, goal: 'gain', state: 'open', correctionMemory: { preferredActionFamily: 'defer_to_tomorrow' } })).toBe('productive_completion');
  });
});
