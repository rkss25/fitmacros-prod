import {
  getRecommendedMacroTarget,
  normalizeTarget,
  normalizeTargetSource,
  sanitizeTargetForWrite,
  TARGET_SOURCES,
  validateTargetInput,
} from './targets';
import {
  buildEngineMacroRecommendations,
  getEngineRecommendedTarget,
  getEngineGoalAdjustedCalories,
  getEngineCarbFloor,
} from '../core/engine/indexPublic';

describe('targets domain', () => {
  it('builds macro recommendations', () => {
    const result = buildEngineMacroRecommendations({
      goal: 'cut',
      currentWeightKg: 80,
      targetWeightKg: 75,
      suggestedCalories: 2200,
    });

    expect(result.goal).toBe('cut');
    expect(result.kcal).toBe(2200);
    expect(result.proteinG).toBeGreaterThan(0);
    expect(result.carbsG).toBeGreaterThanOrEqual(0);
    expect(result.fatG).toBeGreaterThan(0);
  });

  it('derives adjusted calories from profile goal', () => {
    const result = getEngineRecommendedTarget({
      dateOfBirth: '1990-05-15',
      sex: 'male',
      heightCm: 180,
      currentWeightKg: 80,
      activityLevel: 'moderate',
      goal: 'cut',
    });

    expect(result.kcal).toBeGreaterThan(0);
  });

  it('validates a correct target input', () => {
    const result = validateTargetInput({
      goal: 'maintain',
      kcal: 2400,
      proteinG: 180,
      carbsG: 240,
      fatG: 70,
      currentWeightKg: 80,
      targetWeightKg: 80,
    });

    expect(result.isValid).toBe(true);
  });

  it('flags invalid target input', () => {
    const result = validateTargetInput({
      goal: 'maintain',
      kcal: 200,
      proteinG: 5000,
      carbsG: -1,
      fatG: 9999,
      currentWeightKg: 5,
      targetWeightKg: 900,
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.kcal).toBeTruthy();
    expect(result.errors.proteinG).toBeTruthy();
    expect(result.errors.fatG).toBeTruthy();
  });

  it('sanitizes a valid target for write', () => {
    const result = sanitizeTargetForWrite({
      goal: 'gain',
      kcal: '2800',
      proteinG: '180',
      carbsG: '320',
      fatG: '70',
      currentWeightKg: '75',
      targetWeightKg: '80',
    });

    expect(result.goal).toBe('gain');
    expect(result.source).toBe(TARGET_SOURCES.legacyUnspecified);
    expect(result.kcal).toBe(2800);
    expect(result.proteinG).toBe(180);
    expect(result.carbsG).toBe(320);
    expect(result.fatG).toBe(70);
  });


  it('persists bounded target provenance and derives legacy values safely', () => {
    expect(normalizeTargetSource('USER_OVERRIDE')).toBe(TARGET_SOURCES.userOverride);
    expect(normalizeTargetSource('unknown-source')).toBe(TARGET_SOURCES.legacyUnspecified);
    expect(normalizeTarget({ kcal: 2000 })?.source).toBe(TARGET_SOURCES.legacyUnspecified);

    const saved = sanitizeTargetForWrite({
      source: TARGET_SOURCES.userOverride,
      goal: 'maintain',
      kcal: 2200,
      proteinG: 160,
      carbsG: 220,
      fatG: 65,
      currentWeightKg: 80,
      targetWeightKg: 80,
    });

    expect(saved.source).toBe(TARGET_SOURCES.userOverride);
  });

  it('throws when sanitizing invalid target input', () => {
    expect(() =>
      sanitizeTargetForWrite({
        goal: 'gain',
        kcal: 100,
        proteinG: 0,
        carbsG: 0,
        fatG: 0,
      })
    ).toThrow();
  });

  it('keeps recommended macro target aligned with the public engine recommendation', () => {
    const profile = {
      dateOfBirth: '1990-05-15',
      sex: 'male',
      heightCm: 180,
      currentWeightKg: 80,
      targetWeightKg: 75,
      activityLevel: 'moderate',
      goal: 'cut',
    };

    expect(getRecommendedMacroTarget(profile)).toEqual(
      expect.objectContaining(getEngineRecommendedTarget(profile))
    );
  });

  it('builds a recommended macro target from profile', () => {
    const result = getRecommendedMacroTarget({
      dateOfBirth: '1990-05-15',
      sex: 'male',
      heightCm: 180,
      currentWeightKg: 80,
      targetWeightKg: 75,
      activityLevel: 'moderate',
      goal: 'cut',
    });

    expect(result).toBeTruthy();
    expect(result.source).toBe(TARGET_SOURCES.engineRecommended);
    expect(result.kcal).toBeGreaterThan(0);
    expect(result.proteinG).toBeGreaterThan(0);
  });

  it('uses bounded percentage calorie adjustments instead of fixed offsets', () => {
    expect(getEngineGoalAdjustedCalories(2500, 'cut', 'male')).toBe(2200);
    expect(getEngineGoalAdjustedCalories(2500, 'gain', 'male')).toBe(2700);
    expect(getEngineGoalAdjustedCalories(1800, 'cut', 'female')).toBe(1550);
  });

  it('uses a goal-aware carb floor instead of a flat 50 g minimum', () => {
    expect(getEngineCarbFloor('cut', 80)).toBe(64);
    expect(getEngineCarbFloor('maintain', 80)).toBe(80);
    expect(getEngineCarbFloor('gain', 80)).toBe(96);
  });
});
