import { describe, expect, it } from 'vitest';
import { runCoreEngine } from './index';
import {
  buildEngineTargetState,
  computeEngineBehavior,
  computeEnginePhysiology,
  getEngineRecommendedTarget,
  getEngineSuggestedCaloriesFromTdee,
} from './indexPublic';

describe('core engine ownership migration', () => {
  const profile = {
    dateOfBirth: '1990-01-01',
    sex: 'male',
    heightCm: 180,
    currentWeightKg: 80,
    targetWeightKg: 75,
    activityLevel: 'moderate',
    goal: 'cut',
  };

  it('computes physiology with mifflin-st jeor and activity multiplier', () => {
    const physiology = computeEnginePhysiology(profile);

    expect(physiology.bmr).toBeGreaterThan(0);
    expect(physiology.tdee).toBeGreaterThan(physiology.bmr);
    expect(physiology.activityMultiplier).toBe(1.55);
  });

  it('computes recommended targets using current body weight defaults', () => {
    const target = getEngineRecommendedTarget(profile);

    expect(target.goal).toBe('cut');
    expect(target.proteinG).toBe(176);
    expect(target.kcal).toBe(
      target.proteinG * 4 + target.carbsG * 4 + target.fatG * 9
    );
  });

  it('builds recommended active alignment structure', () => {
    const targets = buildEngineTargetState(profile, {
      kcal: 1800,
      proteinG: 160,
      carbsG: 150,
      fatG: 60,
      goal: 'cut',
      source: 'user_override',
    });

    expect(targets.recommended).toBeTruthy();
    expect(targets.active.source).toBe('user_override');
    expect(targets.alignment.overall).toBeTruthy();
  });

  it('computes behavior against active target', () => {
    const behavior = computeEngineBehavior({
      dailyLogs: [
        {
          dayId: '2026-04-01',
          totals: { kcal: 1850, proteinG: 170, carbsG: 150, fatG: 60 },
          entryCount: 3,
        },
        {
          dayId: '2026-04-02',
          totals: { kcal: 1750, proteinG: 165, carbsG: 140, fatG: 58 },
          entryCount: 2,
        },
      ],
      dateRange: { startDate: '2026-04-01', endDate: '2026-04-03' },
      todayKey: '2026-04-03',
      activeTarget: { kcal: 1800 },
    });

    expect(behavior.loggingCoverage.loggedDays).toBe(2);
    expect(behavior.loggingCoverage.totalDays).toBe(3);
    expect(behavior.calorieConsistency.score).toBeGreaterThan(0);
  });

  it('orchestrates physiology, targets, and behavior together', () => {
    const result = runCoreEngine({
      profile,
      activeTarget: null,
      dailyLogs: [],
      weightHistory: [],
      dateRange: { startDate: '2026-04-01', endDate: '2026-04-03' },
      todayKey: '2026-04-03',
    });

    expect(result.physiology.tdee).toBeGreaterThan(0);
    expect(result.targets.recommended).toBeTruthy();
    expect(result.targets.active.goal).toBe('cut');
    expect(
      getEngineSuggestedCaloriesFromTdee(
        result.physiology.tdee,
        'cut',
        'male'
      )
    ).toBeGreaterThan(0);
    expect(result.targets.recommended.kcal).toBe(
      result.targets.recommended.proteinG * 4 +
        result.targets.recommended.carbsG * 4 +
        result.targets.recommended.fatG * 9
    );
    expect(result.context.range).toMatchObject({
      startDate: '2026-04-01',
      endDate: '2026-04-03',
      totalDays: 3,
      loggedDays: 0,
      confidence: 'none',
    });
    expect(result.context.target).toMatchObject({
      hasActiveTarget: true,
      hasRecommendedTarget: true,
      resolutionStrategy: 'active_target_fallback',
    });
    expect(result.context.programPhase).toMatchObject({
      hasActivePhase: false,
      confidence: 'none',
    });
    expect(result.progress.weightTrend.ready).toBe(false);
    expect(result.execution).toMatchObject({
      planned: {
        source: 'daily_context_targets',
      },
      actual: {
        averageLoggedKcal: null,
        loggedDays: 0,
        totalDays: 3,
      },
      reliability: {
        confidence: 'none',
        canUseActualIntake: false,
      },
    });
    expect(result.metabolism).toMatchObject({
      status: 'insufficient',
      formulaTdee: result.physiology.tdee,
      observedTdeeEstimate: null,
      effectiveTdeeSource: 'formula',
      canOverrideFormulaTdee: false,
      canTriggerTargetChangeAlone: false,
    });
    expect(result.memory).toMatchObject({
      status: 'insufficient',
      patterns: [],
      recomputable: true,
      persistenceRecommendation: 'wait_for_eligible_memory_window',
      canTriggerTargetChangeAlone: false,
    });
    expect(result.adaptive.viability.status).toBe('invalid');
    expect(result.recommendations.primary.type).toBe('fix_target_first');
    expect(result.strategy).toMatchObject({
      version: 'brain_strategy_v1',
      status: 'active',
      primaryObjective: 'repair_target_setup',
      horizonDays: 3,
      guardrails: {
        canAutoApplyTargetChange: false,
        canTriggerTargetChangeAlone: false,
      },
      persistence: {
        required: false,
        schemaChangeRequired: false,
      },
    });
    expect(result.coachingReadiness).toMatchObject({
      status: 'not_ready',
      persistence: {
        newFieldsRequired: false,
        schemaChangeRequired: false,
      },
    });
    expect(Array.isArray(result.presentation.smartInsights)).toBe(true);
    expect(result.presentation.smartInsights[0]?.id).toBe('target-alignment');
  });

  it('advances a previous strategy through the lifecycle without moving its review anchor', () => {
    const first = runCoreEngine({
      profile,
      activeTarget: null,
      dailyLogs: [],
      weightHistory: [],
      dateRange: { startDate: '2026-04-01', endDate: '2026-04-03' },
      todayKey: '2026-04-03',
    });
    const second = runCoreEngine({
      profile,
      activeTarget: null,
      dailyLogs: [],
      weightHistory: [],
      dateRange: { startDate: '2026-04-01', endDate: '2026-04-04' },
      todayKey: '2026-04-04',
      previousStrategy: first.strategy,
    });

    expect(first.strategy.lifecycle).toMatchObject({
      event: 'started',
      startedOnDayKey: '2026-04-03',
      reviewDayKey: '2026-04-06',
    });
    expect(second.strategy.lifecycle).toMatchObject({
      event: 'continued',
      startedOnDayKey: '2026-04-03',
      reviewDayKey: '2026-04-06',
      ageDays: 1,
    });
    expect(second.strategy.strategyId).toBe(first.strategy.strategyId);
    expect(second.strategy.review.dayKey).toBe('2026-04-06');
  });

});
