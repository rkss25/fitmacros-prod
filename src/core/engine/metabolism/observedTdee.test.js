import { describe, expect, it } from 'vitest';
import { computeAdaptive } from '../adaptive/adaptive.js';
import { buildEngineExecutionState } from '../execution/executionState.js';
import { computeObservedTdeeEstimate } from './observedTdee.js';

const PHYSIOLOGY = Object.freeze({ bmr: 1750, tdee: 2700 });
const ACTIVE_TARGET = Object.freeze({ kcal: 2400, proteinG: 170, carbsG: 250, fatG: 70, goal: 'cut' });

function dayId(day) {
  return `2026-04-${String(day).padStart(2, '0')}`;
}

function buildLogs({ count = 21, kcal = 2400, targetForDay = null } = {}) {
  return Array.from({ length: count }, (_, index) => {
    const currentDay = dayId(index + 1);
    const targetSnapshot = typeof targetForDay === 'function' ? targetForDay(index) : null;
    return {
      dayId: currentDay,
      entryCount: 3,
      totals: { kcal, proteinG: 170, carbsG: 250, fatG: 70 },
      ...(targetSnapshot
        ? {
            contextSnapshot: {
              targetSnapshot: {
                targetId: `target-${index}`,
                goal: 'cut',
                effectiveFromDayKey: currentDay,
                ...targetSnapshot,
              },
            },
          }
        : {}),
    };
  });
}

function buildWeights(values = []) {
  return values.map((weightKg, index) => ({ dayId: dayId(index + 1), weightKg }));
}

function buildInput({
  dailyLogs = buildLogs(),
  weightHistory = buildWeights(Array(21).fill(80)),
  dateRange = { startDate: dayId(1), endDate: dayId(21) },
  todayKey = dayId(21),
  activeTarget = ACTIVE_TARGET,
  physiology = PHYSIOLOGY,
} = {}) {
  const execution = buildEngineExecutionState({
    dailyLogs,
    dateRange,
    todayKey,
    activeTarget,
    progress: null,
  });

  return {
    physiology,
    execution,
    dailyLogs,
    weightHistory,
    dateRange,
    todayKey,
    activeTarget,
  };
}

describe('observed TDEE foundation', () => {
  it('returns insufficient when the evidence window is too short', () => {
    const dailyLogs = buildLogs({ count: 10 });
    const result = computeObservedTdeeEstimate(buildInput({
      dailyLogs,
      weightHistory: buildWeights(Array(10).fill(80)),
      dateRange: { startDate: dayId(1), endDate: dayId(10) },
      todayKey: dayId(10),
    }));

    expect(result).toMatchObject({
      status: 'insufficient',
      observedTdeeEstimate: null,
      confidence: 'insufficient',
      recommendedUse: 'formula_tdee_only',
      canInformRecommendations: false,
      canOverrideFormulaTdee: false,
      canTriggerTargetChangeAlone: false,
    });
    expect(result.reasons).toContain('observed_tdee_window_too_short');
  });

  it('returns insufficient when logging coverage cannot support actual intake', () => {
    const dailyLogs = buildLogs({ count: 6 });
    const result = computeObservedTdeeEstimate(buildInput({ dailyLogs }));

    expect(result.status).toBe('insufficient');
    expect(result.observedTdeeEstimate).toBe(null);
    expect(result.reasons).toEqual(expect.arrayContaining([
      'observed_tdee_insufficient_logged_days',
      'observed_tdee_logging_coverage_too_low',
      'observed_tdee_execution_reliability_insufficient',
    ]));
  });

  it('returns insufficient when weigh-ins do not cover both ends of the window', () => {
    const result = computeObservedTdeeEstimate(buildInput({
      weightHistory: buildWeights([80, 79.9, 79.8, 79.7]),
    }));

    expect(result.status).toBe('insufficient');
    expect(result.reasons).toEqual(expect.arrayContaining([
      'observed_tdee_insufficient_weight_entries',
      'observed_tdee_insufficient_late_weight_entries',
    ]));
  });

  it('estimates stable-weight expenditure near average logged intake', () => {
    const stableWeights = buildWeights([
      80.0, 80.1, 79.9, 80.0, 80.05, 79.95, 80.0,
      80.0, 80.05, 79.95, 80.0, 80.02, 79.98, 80.0,
      80.0, 79.98, 80.02, 80.0, 79.99, 80.01, 80.0,
    ]);
    const result = computeObservedTdeeEstimate(buildInput({ weightHistory: stableWeights }));

    expect(result.status).toBe('available');
    expect(result.observedTdeeEstimate).toBeGreaterThanOrEqual(2375);
    expect(result.observedTdeeEstimate).toBeLessThanOrEqual(2425);
    expect(result.confidence).toBe('high');
    expect(result.recommendedUse).toBe('scenario_input_eligible');
    expect(result.canInformRecommendations).toBe(true);
    expect(result.effectiveTdee).toBe(PHYSIOLOGY.tdee);
    expect(result.effectiveTdeeSource).toBe('formula');
  });

  it('estimates expenditure above intake during sustained weight loss', () => {
    const lossWeights = buildWeights(Array.from({ length: 21 }, (_, index) => 80 - (index * 0.08)));
    const result = computeObservedTdeeEstimate(buildInput({ weightHistory: lossWeights }));

    expect(result.status).toBe('available');
    expect(result.observedTdeeEstimate).toBeGreaterThan(2900);
    expect(result.energyBalance.estimatedDailyEnergyChangeKcal).toBeLessThan(0);
  });

  it('estimates expenditure below intake during sustained weight gain', () => {
    const gainWeights = buildWeights(Array.from({ length: 21 }, (_, index) => 80 + (index * 0.04)));
    const result = computeObservedTdeeEstimate(buildInput({ weightHistory: gainWeights }));

    expect(result.status).toBe('available');
    expect(result.observedTdeeEstimate).toBeLessThan(2200);
    expect(result.energyBalance.estimatedDailyEnergyChangeKcal).toBeGreaterThan(0);
  });

  it('reduces confidence when targets changed inside the evidence window', () => {
    const dailyLogs = buildLogs({
      targetForDay: (index) => (
        index < 10
          ? { kcal: 2500, proteinG: 170, carbsG: 275, fatG: 70 }
          : { kcal: 2200, proteinG: 170, carbsG: 200, fatG: 65 }
      ),
    });
    const result = computeObservedTdeeEstimate(buildInput({ dailyLogs }));

    expect(result.status).toBe('available');
    expect(result.dataQuality.targetChangeCount).toBe(1);
    expect(result.dataQuality.reasons).toContain('observed_tdee_target_changed_within_window');
    expect(result.confidence).toBe('moderate');
    expect(result.recommendedUse).toBe('supporting_evidence');
  });

  it('reduces confidence when weight data is noisy', () => {
    const noisyWeights = buildWeights(Array.from({ length: 21 }, (_, index) => 80 + (index % 2 === 0 ? 1.0 : -1.0)));
    const result = computeObservedTdeeEstimate(buildInput({ weightHistory: noisyWeights }));

    expect(result.status).toBe('available');
    expect(result.dataQuality.weightResidualStdDevKg).toBeGreaterThan(0.75);
    expect(result.dataQuality.reasons).toContain('observed_tdee_weight_noise_elevated');
    expect(['low', 'moderate']).toContain(result.confidence);
  });

  it('rejects implausible estimates instead of clamping them into use', () => {
    const implausibleWeights = buildWeights(Array.from({ length: 21 }, (_, index) => 80 - (index * 0.5)));
    const result = computeObservedTdeeEstimate(buildInput({ weightHistory: implausibleWeights }));

    expect(result.status).toBe('rejected');
    expect(result.observedTdeeEstimate).toBe(null);
    expect(result.confidence).toBe('insufficient');
    expect(result.recommendedUse).toBe('formula_tdee_only');
    expect(result.canInformRecommendations).toBe(false);
    expect(result.reasons).toEqual(expect.arrayContaining([
      'observed_tdee_weight_change_rate_implausible',
    ]));
  });

  it('emits deterministic evidence without allowing formula override', () => {
    const result = computeObservedTdeeEstimate(buildInput());

    expect(result.evidenceIds).toEqual(['evidence.metabolism.observed_tdee']);
    expect(result.signalIds).toEqual(['signal.metabolism.observed_tdee']);
    expect(result.evidence.signals[0]).toMatchObject({
      id: 'signal.metabolism.observed_tdee',
      category: 'metabolism',
      basis: 'mixed',
      blocked: false,
    });
    expect(result.canOverrideFormulaTdee).toBe(false);
    expect(result.canTriggerTargetChangeAlone).toBe(false);
  });

  it('does not change adaptive recommendation selection when metabolism is low confidence', () => {
    const commonInput = {
      profile: { sex: 'male', currentWeightKg: 80, goal: 'cut' },
      physiology: PHYSIOLOGY,
      targets: {
        active: ACTIVE_TARGET,
        recommended: ACTIVE_TARGET,
        alignment: { overall: { label: 'aligned' } },
        safeguards: { calorieFloor: 1500, proteinFloor: 140 },
      },
      behavior: {
        loggingCoverage: { score: 90, loggedDays: 14 },
        calorieConsistency: { score: 85 },
      },
      progress: { weightTrend: { ready: true, direction: 'down' } },
      execution: null,
      todayKey: dayId(21),
    };
    const withoutMetabolism = computeAdaptive(commonInput);
    const withLowConfidenceMetabolism = computeAdaptive({
      ...commonInput,
      metabolism: {
        status: 'available',
        formulaTdee: 2700,
        observedTdeeEstimate: 2200,
        confidence: 'low',
        confidenceScore: 55,
        recommendedUse: 'context_only',
        canInformRecommendations: false,
        canOverrideFormulaTdee: false,
        canTriggerTargetChangeAlone: false,
      },
    });

    expect(withLowConfidenceMetabolism.recommendation.type).toBe(withoutMetabolism.recommendation.type);
    expect(withLowConfidenceMetabolism.suggestedAdjustment).toEqual(withoutMetabolism.suggestedAdjustment);
    expect(withLowConfidenceMetabolism.metabolism).toMatchObject({
      confidence: 'low',
      canInformRecommendations: false,
      canTriggerTargetChangeAlone: false,
    });
  });
});
