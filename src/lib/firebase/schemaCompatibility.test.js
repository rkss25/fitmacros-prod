import { describe, expect, it } from 'vitest';
import {
  normalizeActiveTargetProjectionForRead,
  normalizeDailyLogEntryForRead,
  normalizeDailyLogSummaryForRead,
  normalizeHistoricalTargetForRead,
  normalizeTemplateDocumentForRead,
  normalizeUserDocumentForRead,
  normalizeUserPreferencesForRead,
} from './schemaCompatibility';

describe('schemaCompatibility', () => {
  it('normalizes user preferences safely', () => {
    expect(normalizeUserPreferencesForRead()).toEqual({
      unitSystem: 'metric',
      heroWidgets: null,
      highlightWidgets: null,
      consent: null,
    });
    expect(normalizeUserPreferencesForRead({ unitSystem: 'imperial' })).toEqual({
      unitSystem: 'imperial',
      heroWidgets: null,
      highlightWidgets: null,
      consent: null,
    });
    expect(
      normalizeUserPreferencesForRead({
        unitSystem: 'metric',
        consent: {
          analytics: true,
          marketing: false,
          hasInteracted: true,
          updatedAt: 123,
        },
      })
    ).toEqual({
      unitSystem: 'metric',
      heroWidgets: null,
      highlightWidgets: null,
      consent: {
        analytics: true,
        marketing: false,
        hasInteracted: true,
        updatedAt: 123,
      },
    });
  });

  it('normalizes an active target projection for reads', () => {
    const result = normalizeActiveTargetProjectionForRead({
      targetId: 'target_1',
      goal: ' cut ',
      proteinG: '180',
      carbsG: '200',
      fatG: '60',
      kcal: '2200',
      currentWeightKg: '85',
      targetWeightKg: '78',
      schemaVersion: '1',
      writeScope: ' active_target ',
    });

    expect(result).toMatchObject({
      targetId: 'target_1',
      goal: 'cut',
      proteinG: 180,
      carbsG: 200,
      fatG: 60,
      kcal: 2200,
      currentWeightKg: 85,
      targetWeightKg: 78,
      schemaVersion: 1,
      writeScope: 'active_target',
    });
  });

  it('returns null when an active target projection has no targetId', () => {
    expect(
      normalizeActiveTargetProjectionForRead({
        goal: 'cut',
        proteinG: 180,
        carbsG: 200,
        fatG: 60,
        kcal: 2200,
        currentWeightKg: 85,
        targetWeightKg: 78,
      })
    ).toBeNull();
  });

  it('normalizes a historical target snapshot for reads', () => {
    const result = normalizeHistoricalTargetForRead({
      targetId: 'hist_1',
      goal: ' gain ',
      proteinG: '150',
      carbsG: '280',
      fatG: '70',
      kcal: '2700',
      currentWeightKg: '68',
      targetWeightKg: '72',
      schemaVersion: '1',
      writeScope: ' target_history ',
    });

    expect(result).toMatchObject({
      targetId: 'hist_1',
      goal: 'gain',
      proteinG: 150,
      carbsG: 280,
      fatG: 70,
      kcal: 2700,
      currentWeightKg: 68,
      targetWeightKg: 72,
      schemaVersion: 1,
      writeScope: 'target_history',
    });
  });

  it('normalizes a root user document safely for reads', () => {
    const result = normalizeUserDocumentForRead('user_1', {
      uid: ' user_1 ',
      email: ' test@example.com ',
      displayName: ' FitMacros User ',
      photoURL: ' https://example.com/avatar.png ',
      onboardingCompleted: 1,
      preferences: { unitSystem: 'imperial' },
      profile: {
        sex: 'male',
        dateOfBirth: '1990-06-01',
        heightCm: '182',
        weightKg: '87',
        currentWeightKg: '87',
        targetWeightKg: '80',
        goalWeightKg: '80',
        activityLevel: 'active',
        goal: 'cut',
      },
      activeTarget: {
        targetId: 'target_1',
        goal: 'cut',
        proteinG: '180',
        carbsG: '210',
        fatG: '65',
        kcal: '2300',
        currentWeightKg: '87',
        targetWeightKg: '80',
        schemaVersion: '1',
        writeScope: 'active_target',
      },
      schemaVersion: '1',
      writeScope: ' user_profile ',
    });

    expect(result.uid).toBe('user_1');
    expect(result.email).toBe('test@example.com');
    expect(result.displayName).toBe('FitMacros User');
    expect(result.photoURL).toBe('https://example.com/avatar.png');
    expect(result.onboardingCompleted).toBe(true);
    expect(result.preferences).toEqual({
      unitSystem: 'imperial',
      heroWidgets: null,
      highlightWidgets: null,
      consent: null,
    });
    expect(result.profile?.sex).toBe('male');
    expect(result.activeTarget?.targetId).toBe('target_1');
    expect(result.activeTarget?.source).toBe('legacy_unspecified');
    expect(result.schemaVersion).toBe(1);
    expect(result.writeScope).toBe('user_profile');
  });

  it('keeps profile null when the source document does not have a profile block', () => {
    const result = normalizeUserDocumentForRead('user_2', {
      schemaVersion: '1',
      writeScope: 'user_onboarding',
    });

    expect(result.profile).toBeNull();
    expect(result.preferences.unitSystem).toBe('metric');
    expect(result.preferences.consent).toBeNull();
    expect(result.activeTarget).toBeNull();
  });

  it('normalizes a template document safely for reads', () => {
    const result = normalizeTemplateDocumentForRead({
      id: 'template_1',
      name: ' Chicken Rice ',
      category: ' Lunch ',
      favorite: 1,
      defaultServings: '2',
      proteinG: '45',
      carbsG: '60',
      fatG: '12',
      kcal: '520',
      schemaVersion: '1',
      writeScope: ' template_library ',
    });

    expect(result.id).toBe('template_1');
    expect(result.name).toBe('Chicken Rice');
    expect(result.category).toBe('Lunch');
    expect(result.favorite).toBe(true);
    expect(result.defaultServings).toBe(2);
    expect(result.proteinG).toBe(45);
    expect(result.carbsG).toBe(60);
    expect(result.fatG).toBe(12);
    expect(result.kcal).toBe(520);
    expect(result.schemaVersion).toBe(1);
    expect(result.writeScope).toBe('template_library');
  });

  it('normalizes a daily summary safely for reads', () => {
    const result = normalizeDailyLogSummaryForRead({
      id: '2026-03-12',
      totals: {
        protein: '100',
        carbs: '150',
        fats: '40',
        calories: '1400',
      },
      entriesCount: '3',
      schemaVersion: '1',
      writeScope: ' daily_log_summary ',
    });

    expect(result.id).toBe('2026-03-12');
    expect(result.dayId).toBe('2026-03-12');
    expect(result.entryCount).toBe(3);
    expect(result.totals.proteinG).toBe(100);
    expect(result.totals.carbsG).toBe(150);
    expect(result.totals.fatG).toBe(40);
    expect(result.totals.kcal).toBe(1400);
    expect(result.schemaVersion).toBe(1);
    expect(result.writeScope).toBe('daily_log_summary');
  });

  it('normalizes a daily entry safely for reads', () => {
    const result = normalizeDailyLogEntryForRead({
      id: 'entry_1',
      name: ' Greek Yogurt ',
      mealType: ' snack ',
      portion: '1.5',
      protein: '20',
      carbs: '10',
      fats: '5',
      calories: '165',
      created_at: 'legacy-created',
      schemaVersion: '1',
      writeScope: ' daily_log_entry ',
    });

    expect(result.id).toBe('entry_1');
    expect(result.templateName).toBe('Greek Yogurt');
    expect(result.category).toBe('snack');
    expect(result.servings).toBe(1.5);
    expect(result.proteinG).toBe(20);
    expect(result.carbsG).toBe(10);
    expect(result.fatG).toBe(5);
    expect(result.kcal).toBe(165);
    expect(result.schemaVersion).toBe(1);
    expect(result.writeScope).toBe('daily_log_entry');
  });
});

// FILE: /src/lib/firebase/schemaCompatibility.test.js