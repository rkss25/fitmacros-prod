import { describe, expect, it } from 'vitest';

import {
  buildProjectionGuidanceEngineOutput,
  buildProjectionGuidanceInput,
} from './projectionGuidance';

describe('projectionGuidance', () => {
  const savedProfile = {
    dateOfBirth: '1990-01-01',
    sex: 'male',
    heightCm: 180,
    currentWeightKg: 90,
    targetWeightKg: 78,
    activityLevel: 'moderate',
    goal: 'cut',
  };

  const scenario = {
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
  };

  it('builds a normalized engine runtime input from the current scenario', () => {
    const result = buildProjectionGuidanceInput({ scenario, savedProfile });

    expect(result.profile).toMatchObject({
      dateOfBirth: '1990-01-01',
      sex: 'male',
      heightCm: 180,
      currentWeightKg: 90,
      targetWeightKg: 78,
      activityLevel: 'moderate',
      goal: 'cut',
    });
    expect(result.activeTarget).toMatchObject({
      kcal: 1400,
      proteinG: 120,
      carbsG: 90,
      fatG: 35,
      source: 'projection_scenario',
    });
  });

  it('builds engine output with scenario-driven target guidance', () => {
    const result = buildProjectionGuidanceEngineOutput({ scenario, savedProfile });

    expect(result.targets.active).toMatchObject({
      kcal: 1400,
      proteinG: 120,
      carbsG: 90,
      fatG: 35,
      source: 'projection_scenario',
    });
    expect(Array.isArray(result.presentation.smartInsights)).toBe(true);
    expect(result.presentation.smartInsights.length).toBeGreaterThan(0);
  });
});
