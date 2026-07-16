import { describe, expect, it } from 'vitest';
import { classifyTodayState, shouldCarryConstrainedRoom } from './todayState.js';
describe('Today state classification', () => {
  it('classifies open, constrained, nearly closed, and closed calorie runway', () => {
    expect(classifyTodayState({ remaining: { kcal: 700 }, goal: 'maintain' })).toBe('open');
    expect(classifyTodayState({ remaining: { kcal: 300 }, goal: 'maintain' })).toBe('constrained');
    expect(classifyTodayState({ remaining: { kcal: 120 }, goal: 'maintain' })).toBe('nearly_closed');
    expect(classifyTodayState({ remaining: { kcal: 30 }, goal: 'maintain' })).toBe('closed');
  });
  it('carries paper-only constrained room forward only when the macro state supports it', () => {
    expect(shouldCarryConstrainedRoom({ remaining: { kcal: 315, proteinG: -30, carbsG: 140, fatG: 10 }, goal: 'maintain', state: 'constrained' })).toBe(true);
    expect(shouldCarryConstrainedRoom({ remaining: { kcal: 315, proteinG: 35, carbsG: 140, fatG: 10 }, goal: 'maintain', state: 'constrained' })).toBe(false);
  });
});
