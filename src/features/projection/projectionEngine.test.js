import { describe, expect, it } from 'vitest';

import {
  buildProjectionScenarioState,
  simulateNutritionScenario,
} from './projectionEngine';

describe('projectionEngine wrapper', () => {
  it('delegates scenario-state construction to the engine boundary', () => {
    const result = buildProjectionScenarioState({
      profile: {
        sex: 'male',
        dateOfBirth: '1990-01-01',
        heightCm: 180,
        currentWeightKg: 90,
        targetWeightKg: 78,
        activityLevel: 'moderate',
        goal: 'maintain',
      },
      target: {
        kcal: 2100,
        proteinG: 170,
        carbsG: 200,
        fatG: 60,
      },
    });

    expect(result).toMatchObject({
      sex: 'male',
      heightCm: 180,
      currentWeightKg: 90,
      targetWeightKg: 78,
      activityLevel: 'moderate',
      goal: 'maintain',
      calories: 2100,
      proteinInput: 170,
      carbsInput: 200,
      fatInput: 60,
    });
  });

  it('delegates simulation output packaging to the engine boundary', () => {
    const result = simulateNutritionScenario({
      sex: 'male',
      age: 35,
      heightCm: 180,
      currentWeightKg: 90,
      targetWeightKg: 78,
      activityLevel: 'moderate',
      goal: 'cut',
      calories: 2100,
      macroMode: 'grams',
      proteinInput: 170,
      carbsInput: 200,
      fatInput: 60,
      consistency: 85,
      proteinAdherence: 90,
      planningMode: 'horizon',
      horizonMode: '12w',
    });

    expect(result).toMatchObject({
      referenceMetrics: expect.any(Object),
      macroPlan: expect.any(Object),
      metrics: expect.any(Object),
      insights: expect.any(Array),
      chart: expect.any(Object),
      checkpoints: expect.any(Array),
    });
  });
});
