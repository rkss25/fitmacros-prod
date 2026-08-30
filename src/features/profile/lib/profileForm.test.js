import { describe, expect, it } from 'vitest';

import { computeEngineBmr, computeEngineTdee } from '../../../core/engine/indexPublic';
import { TARGET_SOURCES } from '../../../domain/targets';
import { getTodayKey } from '../../../lib/utils/date';

import {
  buildInfoForm,
  buildMacroForm,
  buildRecommendedMacroForm,
  buildTargetPayload,
  getProfileDerivedData,
  hasMacroChanges,
} from './profileForm';

describe('profileForm helpers', () => {
  const infoForm = {
    dateOfBirth: '1990-05-15',
    sex: 'male',
    heightCm: '180',
    currentWeightKg: '82',
    targetWeightKg: '78',
    activityLevel: 'moderate',
    goal: 'cut',
  };

  it('builds macro form from a flat persisted active target', () => {
    const activeTarget = {
      kcal: 2100,
      proteinG: 170,
      carbsG: 180,
      fatG: 65,
    };

    expect(buildMacroForm(activeTarget)).toEqual({
      kcal: '2100',
      proteinG: '170',
      carbsG: '180',
      fatG: '65',
    });
  });

  it('builds empty macro form when active target is null', () => {
    expect(buildMacroForm(null)).toEqual({
      kcal: '',
      proteinG: '',
      carbsG: '',
      fatG: '',
    });
  });

  it('builds recommended macro form from derived data', () => {
    const derived = getProfileDerivedData(infoForm);

    const recommended = buildRecommendedMacroForm(derived, { useDefaults: true });

    expect(Number(recommended.kcal)).toBeGreaterThan(0);
    expect(Number(recommended.proteinG)).toBeGreaterThan(0);
    expect(Number(recommended.carbsG)).toBeGreaterThan(0);
    expect(Number(recommended.fatG)).toBeGreaterThan(0);
  });

  it('returns derived profile data with bmr, tdee, and recommendations', () => {
    const derived = getProfileDerivedData(infoForm);

    expect(derived.tdee).toBeGreaterThan(0);
    expect(derived.bmr).toBeGreaterThan(0);
    expect(derived.age).toBeGreaterThan(0);
    expect(derived.recommendations.kcal).toBeGreaterThan(0);
  });

  it('keeps derived physiology aligned with engine-owned calculations', () => {
    const derived = getProfileDerivedData(infoForm);

    expect(derived.bmr).toBe(computeEngineBmr(infoForm));
    expect(derived.tdee).toBe(computeEngineTdee(infoForm));
  });

  it('builds the target payload from the editable macro form, not from recommendations', () => {
    const derived = getProfileDerivedData(infoForm);
    const recommended = buildRecommendedMacroForm(derived, { useDefaults: true });
    const customMacroForm = {
      kcal: String(Number(recommended.kcal) - 175),
      proteinG: String(Number(recommended.proteinG) - 10),
      carbsG: String(Number(recommended.carbsG) - 20),
      fatG: String(Number(recommended.fatG) - 5),
    };

    expect(buildTargetPayload(customMacroForm, infoForm)).toEqual({
      kcal: Number(customMacroForm.kcal),
      proteinG: Number(customMacroForm.proteinG),
      carbsG: Number(customMacroForm.carbsG),
      fatG: Number(customMacroForm.fatG),
      goal: 'cut',
      currentWeightKg: 82,
      targetWeightKg: 78,
      effectiveFromDayKey: getTodayKey(),
      source: TARGET_SOURCES.legacyUnspecified,
    });

    expect(customMacroForm.kcal).not.toBe(recommended.kcal);
  });

  it('detects macro changes against flat persisted active target', () => {
    const activeTarget = { kcal: 2100, proteinG: 160, carbsG: 180, fatG: 70 };

    expect(hasMacroChanges(buildMacroForm(activeTarget), infoForm, activeTarget)).toBe(false);
    expect(
      hasMacroChanges(
        { kcal: '2100', proteinG: '165', carbsG: '180', fatG: '70' },
        infoForm,
        activeTarget
      )
    ).toBe(true);
  });

  it('normalizes legacy saved profile aliases into the editable information form', () => {
    expect(
      buildInfoForm({
        dateOfBirth: '1990-05-15',
        sex: 'male',
        heightCm: 180,
        weightKg: 83,
        goalWeightKg: 77,
        activityLevel: 'moderate',
        goal: 'maintain',
      })
    ).toEqual({
      dateOfBirth: '1990-05-15',
      sex: 'male',
      heightCm: '180',
      currentWeightKg: '83',
      targetWeightKg: '77',
      activityLevel: 'moderate',
      goal: 'maintain',
    });
  });
});
