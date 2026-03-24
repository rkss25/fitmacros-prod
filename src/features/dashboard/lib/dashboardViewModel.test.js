import { describe, expect, it } from 'vitest';
import {
  calculateDashboardScreenModel,
  createDashboardScreenModelCalculator,
} from './dashboardViewModel';

describe('dashboardViewModel', () => {
  it('builds a stable dashboard screen model from profile, totals, and target data', () => {
    const result = calculateDashboardScreenModel({
      profileRecord: {
        profile: {
          goal: 'fat_loss',
          currentWeightKg: 82,
          weightKg: 82,
          heightCm: 178,
          age: 34,
          sex: 'male',
          activityLevel: 'moderate',
        },
      },
      todayTotals: {
        kcal: 1600,
        proteinG: 130,
        carbsG: 140,
        fatG: 50,
      },
      activeTarget: {
        kcal: 2100,
        proteinG: 170,
        carbsG: 200,
        fatG: 70,
      },
      todayEntriesCount: 3,
    });

    expect(result.todayCount).toBe(3);
    expect(result.remainingCalories).toBe(500);
    expect(result.intakeRatio).toBe(76);
    expect(result.heroMetrics).toHaveLength(3);
    expect(result.macroCards).toHaveLength(4);
    expect(result.profileFacts[0]?.label).toBe('Goal');
  });

  it('returns the same memoized model object when inputs are unchanged by reference', () => {
    const profileRecord = {
      profile: {
        goal: 'maintain',
        currentWeightKg: 75,
        heightCm: 175,
        age: 30,
        sex: 'male',
        activityLevel: 'light',
      },
    };
    const todayTotals = {
      kcal: 1800,
      proteinG: 140,
      carbsG: 160,
      fatG: 60,
    };
    const activeTarget = {
      kcal: 2200,
      proteinG: 170,
      carbsG: 220,
      fatG: 70,
    };
    const calculate = createDashboardScreenModelCalculator();

    const resultA = calculate({
      profileRecord,
      todayTotals,
      activeTarget,
      todayEntriesCount: 4,
    });
    const resultB = calculate({
      profileRecord,
      todayTotals,
      activeTarget,
      todayEntriesCount: 4,
    });

    expect(resultA).toBe(resultB);
  });
});

// FILE: /mnt/data/fitrepo/src/features/dashboard/lib/dashboardViewModel.test.js