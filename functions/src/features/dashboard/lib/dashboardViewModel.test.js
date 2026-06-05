import { describe, expect, it } from 'vitest';
import {
  buildDashboardHeroMetrics,
  buildDashboardMacroCards,
  buildDashboardMealCategoryGroups,
  buildDashboardProfileFacts,
  calculateDashboardScreenModel,
  createDashboardScreenModelCalculator,
} from './dashboardViewModel';
import {
  buildEngineDashboardHeroSummary,
  buildEngineDashboardBurnEstimate,
  buildEngineDashboardMacroSummary,
  buildEngineDashboardProfileSummary,
  buildEngineDashboardSummary,
} from '../../../core/engine/indexPublic';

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
    expect(result.burnedCalories).toBeGreaterThanOrEqual(0);
    expect(result.macroCards).toHaveLength(4);
    expect(result.profileFacts[0]?.label).toBe('Goal');
  });


it('builds engine dashboard hero summary deterministically', () => {
  const result = buildEngineDashboardHeroSummary({
    totals: { kcal: 1600 },
    target: { kcal: 2100 },
  });

  expect(result).toEqual({
    loggedCalories: 1600,
    targetCalories: 2100,
  });
});

it('builds engine dashboard burned estimate from the brain estimator', () => {
  const result = buildEngineDashboardBurnEstimate({
    physiology: { bmr: 1600, tdee: 2400 },
    target: { kcal: 2200 },
    now: new Date('2026-05-05T12:00:00'),
  });

  expect(result).toMatchObject({
    estimatedBurnedCalories: 1024,
    activeBurnEstimate: 1024,
    dailyBurnEstimate: 2400,
    dailyActiveBurnEstimate: 560,
    restingBurnEstimate: 774,
    activityBurnEstimate: 190,
    tefBurnEstimate: 60,
    restingPool: 1600,
    activityPool: 560,
    tefPool: 240,
    nonRestingPool: 800,
    bmr: 1600,
    tdee: 2400,
  });
  expect(result.restingProgress).toBeCloseTo(0.4837, 4);
  expect(result.activityProgress).toBeCloseTo(0.34, 4);
  expect(result.tefProgress).toBe(0.25);
});

it('builds engine dashboard macro summary deterministically', () => {
  const result = buildEngineDashboardMacroSummary({
    totals: { kcal: 1600, proteinG: 130, carbsG: 140, fatG: 50 },
    target: { kcal: 2100, proteinG: 170, carbsG: 200, fatG: 70 },
  });

  expect(result).toEqual({
    kcal: { current: 1600, target: 2100 },
    protein: { current: 130, target: 170 },
    carbs: { current: 140, target: 200 },
    fat: { current: 50, target: 70 },
  });
});

  it('builds engine dashboard profile summary deterministically', () => {
    const result = buildEngineDashboardProfileSummary({
      profileInfo: { goal: 'fat_loss', currentWeightKg: 82 },
      physiology: { bmr: 1750, tdee: 2500 },
    });

    expect(result).toEqual({
      goal: 'fat_loss',
      weightKg: 82,
      bmr: 1750,
      tdee: 2500,
    });
  });


  it('formats dashboard profile facts from engine summary output', () => {
    const result = buildDashboardProfileFacts(
      { goal: 'cut', currentWeightKg: 82 },
      { bmr: 1750, tdee: 2500 }
    );

    expect(result).toEqual([
      { label: 'Goal', value: 'Lose Weight' },
      { label: 'Weight', value: '82kg' },
      { label: 'BMR', value: '1750kcal' },
      { label: 'TDEE', value: '2500kcal' },
    ]);
  });

  it('formats hero metrics from engine dashboard summary output', () => {
    const result = buildDashboardHeroMetrics(
      { kcal: 1600 },
      { kcal: 2100 },
      76
    );

    expect(result).toEqual([
      {
        label: 'Logged',
        value: '1600kcal',
        accent: 'var(--macro-kcal)',
      },
      {
        label: 'Target',
        value: '2100kcal',
        accent: 'var(--text)',
      },
      {
        label: 'Progress',
        value: '76%',
        accent: 'var(--text)',
      },
    ]);
  });

  it('formats macro cards from engine macro summary output', () => {
    const result = buildDashboardMacroCards(
      { kcal: 1600, proteinG: 130, carbsG: 140, fatG: 50 },
      { kcal: 2100, proteinG: 170, carbsG: 200, fatG: 70 }
    );

    expect(result).toEqual([
      {
        key: 'kcal',
        label: 'Calories',
        current: 1600,
        target: 2100,
        color: 'var(--macro-kcal)',
        unit: 'kcal',
      },
      {
        key: 'protein',
        label: 'Protein',
        current: 130,
        target: 170,
        color: 'var(--macro-protein)',
        unit: 'g',
      },
      {
        key: 'carbs',
        label: 'Carbs',
        current: 140,
        target: 200,
        color: 'var(--macro-carbs)',
        unit: 'g',
      },
      {
        key: 'fat',
        label: 'Fats',
        current: 50,
        target: 70,
        color: 'var(--macro-fat)',
        unit: 'g',
      },
    ]);
  });



  it('groups today entries by existing meal category and calculates meal totals', () => {
    const result = buildDashboardMealCategoryGroups([
      {
        id: 'entry_1',
        templateName: 'Eggs',
        category: 'breakfast',
        kcal: 200,
        proteinG: 18,
        carbsG: 2,
        fatG: 13,
      },
      {
        id: 'entry_2',
        templateName: 'Chicken rice',
        category: 'lunch',
        kcal: 550,
        proteinG: 45,
        carbsG: 58,
        fatG: 14,
      },
      {
        id: 'entry_3',
        templateName: 'Cookie',
        category: 'snacks',
        kcal: 180,
        proteinG: 3,
        carbsG: 24,
        fatG: 8,
      },
    ]);

    expect(result.map((group) => group.key)).toEqual([
      'breakfast',
      'lunch',
      'dinner',
      'snack',
    ]);
    expect(result.find((group) => group.key === 'breakfast')).toMatchObject({
      label: 'Breakfast',
      itemCount: 1,
      totals: { kcal: 200, proteinG: 18, carbsG: 2, fatG: 13 },
    });
    expect(result.find((group) => group.key === 'lunch')).toMatchObject({
      label: 'Lunch',
      itemCount: 1,
      totals: { kcal: 550, proteinG: 45, carbsG: 58, fatG: 14 },
    });
    expect(result.find((group) => group.key === 'snack')).toMatchObject({
      label: 'Snack',
      itemCount: 1,
      totals: { kcal: 180, proteinG: 3, carbsG: 24, fatG: 8 },
    });
  });

  it('keeps empty meal categories visible in the dashboard meal model', () => {
    const result = buildDashboardMealCategoryGroups([]);

    expect(result).toHaveLength(4);
    expect(result).toEqual([
      {
        key: 'breakfast',
        label: 'Breakfast',
        entries: [],
        totals: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
        itemCount: 0,
      },
      {
        key: 'lunch',
        label: 'Lunch',
        entries: [],
        totals: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
        itemCount: 0,
      },
      {
        key: 'dinner',
        label: 'Dinner',
        entries: [],
        totals: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
        itemCount: 0,
      },
      {
        key: 'snack',
        label: 'Snack',
        entries: [],
        totals: { kcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
        itemCount: 0,
      },
    ]);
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

  it('builds engine dashboard summary math deterministically', () => {
    const result = buildEngineDashboardSummary({
      totals: { kcal: 1600 },
      target: { kcal: 2100 },
      physiology: { bmr: 1750, tdee: 2500 },
    });

    expect(result).toEqual({
      remainingCalories: 500,
      intakeRatio: 76,
      bmr: 1750,
      tdee: 2500,
    });
  });

});

// FILE: /mnt/data/fitrepo/src/features/dashboard/lib/dashboardViewModel.test.js