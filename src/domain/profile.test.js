import {
  calculateBmr,
  calculateTdee,
  getActivityMultiplier,
  getAgeFromDateOfBirth,
  getExpectedGoalForWeights,
  normalizeProfileInput,
  sanitizeProfileForWrite,
  validateProfileInput,
} from './profile';
import {
  computeEngineBmr,
  computeEngineTdee,
  getEngineActivityMultiplier,
} from '../core/engine/indexPublic';

describe('profile domain', () => {

  it('derives the expected goal from current and target weight', () => {
    expect(getExpectedGoalForWeights(70, 60)).toBe('cut');
    expect(getExpectedGoalForWeights(70, 80)).toBe('gain');
    expect(getExpectedGoalForWeights(70, 70.2)).toBe('maintain');
  });

  it('blocks a goal that contradicts current and target weight', () => {
    const result = validateProfileInput({
      dateOfBirth: '1990-05-15',
      sex: 'male',
      heightCm: 180,
      currentWeightKg: 70,
      targetWeightKg: 60,
      activityLevel: 'moderate',
      goal: 'gain',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.goal).toContain('Lose weight');
  });

  it('normalizes a valid profile input', () => {
    const result = normalizeProfileInput({
      dateOfBirth: '1990-05-15',
      sex: 'male',
      heightCm: '180',
      currentWeightKg: '82.4',
      targetWeightKg: '78',
      activityLevel: 'active',
      goal: 'cut',
    });

    expect(result.sex).toBe('male');
    expect(result.heightCm).toBe(180);
    expect(result.currentWeightKg).toBe(82.4);
    expect(result.targetWeightKg).toBe(78);
    expect(result.activityLevel).toBe('active');
    expect(result.goal).toBe('cut');
  });

  it('flags invalid profile input', () => {
    const result = validateProfileInput({
      dateOfBirth: '',
      sex: 'unknown',
      heightCm: 50,
      currentWeightKg: 5,
      targetWeightKg: 1000,
      activityLevel: 'x',
      goal: 'x',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.dateOfBirth).toBeTruthy();
    expect(result.errors.heightCm).toBeTruthy();
    expect(result.errors.currentWeightKg).toBeTruthy();
    expect(result.errors.targetWeightKg).toBeTruthy();
  });

  it('sanitizes a valid profile for write', () => {
    const result = sanitizeProfileForWrite({
      dateOfBirth: '1992-01-10',
      sex: 'female',
      heightCm: '167',
      currentWeightKg: '64.2',
      targetWeightKg: '60',
      activityLevel: 'moderate',
      goal: 'cut',
    });

    expect(result).toEqual({
      dateOfBirth: '1992-01-10',
      sex: 'female',
      heightCm: 167,
      currentWeightKg: 64.2,
      targetWeightKg: 60,
      activityLevel: 'moderate',
      goal: 'cut',
      weightKg: 64.2,
      goalWeightKg: 60,
    });
  });

  it('throws when sanitizing invalid profile input', () => {
    expect(() =>
      sanitizeProfileForWrite({
        dateOfBirth: '',
        sex: 'male',
        heightCm: 90,
        currentWeightKg: 60,
        targetWeightKg: 55,
        activityLevel: 'moderate',
        goal: 'cut',
      })
    ).toThrow();
  });

  it('calculates age from date of birth', () => {
    const age = getAgeFromDateOfBirth('2000-01-01');
    expect(age).toBeGreaterThan(20);
  });

  it('delegates BMR and TDEE calculation to engine physiology', () => {
    const profile = {
      dateOfBirth: '1990-05-15',
      sex: 'male',
      heightCm: 180,
      currentWeightKg: 80,
      activityLevel: 'moderate',
      goal: 'maintain',
    };

    expect(calculateBmr(profile)).toBe(computeEngineBmr(profile));
    expect(calculateTdee(profile)).toBe(computeEngineTdee(profile));
  });


  it('keeps aliased persistence-safe profile normalization aligned with engine physiology', () => {
    const profile = {
      dateOfBirth: '1990-05-15',
      sex: 'male',
      heightCm: 180,
      weightKg: 80,
      goalWeightKg: 75,
      activityLevel: 'moderate',
      goal: 'cut',
    };

    expect(calculateBmr(profile)).toBe(computeEngineBmr(normalizeProfileInput(profile)));
    expect(calculateTdee(profile)).toBe(computeEngineTdee(normalizeProfileInput(profile)));
  });

  it('delegates activity multiplier lookup to engine physiology', () => {
    expect(getActivityMultiplier('active')).toBe(
      getEngineActivityMultiplier('active')
    );
  });
});
