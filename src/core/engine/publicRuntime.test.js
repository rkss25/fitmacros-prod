import { describe, expect, it } from 'vitest';

import { runProjectionGuidanceEngine } from './publicRuntime';

describe('publicRuntime', () => {
  it('runs projection guidance through the public runtime boundary', () => {
    const result = runProjectionGuidanceEngine({
      savedProfile: {
        dateOfBirth: '1990-01-01',
        sex: 'male',
        heightCm: 180,
        currentWeightKg: 90,
        targetWeightKg: 78,
        activityLevel: 'moderate',
        goal: 'cut',
      },
      scenario: {
        birthDate: '1990-01-01',
        sex: 'male',
        heightCm: 180,
        currentWeightKg: 90,
        targetWeightKg: 78,
        activityLevel: 'moderate',
        goal: 'cut',
        calories: 1400,
        macroMode: 'grams',
        proteinInput: 120,
        carbsInput: 90,
        fatInput: 35,
      },
      todayKey: '2026-04-06',
    });

    expect(result.targets.active).toMatchObject({
      kcal: 1400,
      proteinG: 120,
      carbsG: 90,
      fatG: 35,
      source: 'projection_scenario',
      effectiveDate: '2026-04-06',
    });
    expect(Array.isArray(result.presentation.smartInsights)).toBe(true);
  });
});
