import { describe, expect, it } from 'vitest';

import {
  PROFILE_DISPLAY_EMPTY_VALUE,
  buildProfileDisplayModel,
  buildProfileOnboardingBaselineFields,
  formatProfileActivityDisplay,
  formatProfileDateDisplay,
  formatProfileGenderDisplay,
  formatProfileGoalDisplay,
  formatProfileUnitDisplay,
} from './profileDisplay';

describe('profileDisplay', () => {
  it('formats Profile dates with the same dash-separated display used by shared date fields', () => {
    expect(formatProfileDateDisplay('1990-05-15')).toBe('15-May-1990');
  });

  it('uses the shared empty placeholder instead of formatting missing values as zero', () => {
    expect(formatProfileUnitDisplay(undefined, 'kg')).toBe(PROFILE_DISPLAY_EMPTY_VALUE);
    expect(formatProfileUnitDisplay('', 'kcal')).toBe(PROFILE_DISPLAY_EMPTY_VALUE);
  });

  it('centralizes goal, gender, and activity display labels', () => {
    expect(formatProfileGoalDisplay('lose')).toBe('Lose Weight');
    expect(formatProfileGoalDisplay('bulk')).toBe('Gain Weight');
    expect(formatProfileGoalDisplay('maintain')).toBe('Maintain Weight');
    expect(formatProfileGenderDisplay('female')).toBe('Female');
    expect(formatProfileGenderDisplay('unknown')).toBe(PROFILE_DISPLAY_EMPTY_VALUE);
    expect(formatProfileActivityDisplay('very_active')).toBe('Very Active');
  });

  it('builds all Profile read-only sections from the same display model', () => {
    const model = buildProfileDisplayModel({
      savedProfile: {
        preferredName: 'Ronel',
        currentWeightKg: 70,
        targetWeightKg: 60,
      },
      infoForm: {
        preferredName: 'Ronel',
        dateOfBirth: '1990-05-15',
        sex: 'male',
        heightCm: 175,
        currentWeightKg: 70,
        targetWeightKg: 60,
        activityLevel: 'moderate',
        goal: 'cut',
      },
      macroForm: {
        kcal: 1800,
        proteinG: 150,
        carbsG: 170,
        fatG: 55,
      },
      derived: {
        age: 36,
        bmr: 1700,
        tdee: 2400,
      },
      onboardingRecord: {
        currentWeightKg: 72,
        targetWeightKg: 62,
        goal: 'cut',
        activityLevel: 'light',
        bmr: 1680,
        tdee: 2200,
        kcal: 1750,
        proteinG: 145,
        carbsG: 160,
        fatG: 50,
      },
    });

    expect(model.displayName).toBe('Ronel');
    expect(model.goalSummary).toBe('Lose Weight · 70kg → 60kg');
    expect(model.profileFields).toContainEqual({
      key: 'birthDate',
      label: 'Birth Date',
      value: '15-May-1990',
    });
    expect(model.targetFields).toContainEqual({
      key: 'protein',
      label: 'Protein',
      value: '150g',
    });
    expect(model.miniStats).toContainEqual({
      key: 'age',
      label: 'Age',
      value: '36',
    });
    expect(model.onboardingBaselineFields).toContainEqual({
      key: 'activity',
      label: 'Activity',
      value: 'Lightly Active',
    });
  });

  it('keeps onboarding baseline missing values as placeholders', () => {
    expect(buildProfileOnboardingBaselineFields({ currentWeightKg: undefined })).toContainEqual({
      key: 'currentWeight',
      label: 'Current Weight',
      value: PROFILE_DISPLAY_EMPTY_VALUE,
    });
  });
});
