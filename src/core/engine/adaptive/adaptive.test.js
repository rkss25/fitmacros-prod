import { describe, expect, it } from 'vitest';
import {
  buildAdaptiveRecommendation,
  computeAdaptive,
  computeAdaptiveConfidence,
  computeAdaptiveViability,
  computeAggressiveness,
  computeDistributionQuality,
  computeSustainability,
} from './adaptive';
import { buildEngineTargetState } from '../targets/targets';
import { computeEngineProgress } from '../progress/progress';

const profile = {
  dateOfBirth: '1990-01-01',
  sex: 'male',
  heightCm: 180,
  currentWeightKg: 80,
  targetWeightKg: 75,
  activityLevel: 'moderate',
  goal: 'cut',
};

function buildBehavior({ coverage = 85, loggedDays = 14, consistency = 82 } = {}) {
  return {
    loggingCoverage: {
      score: coverage,
      loggedDays,
      totalDays: 14,
    },
    calorieConsistency: {
      score: consistency,
    },
  };
}

describe('engine adaptive', () => {
  it('marks obviously broken targets invalid', () => {
    const viability = computeAdaptiveViability({
      activeTarget: { kcal: 500, proteinG: 1, carbsG: 1, fatG: 1 },
      profile,
      physiology: { tdee: 2500 },
      behavior: buildBehavior({ coverage: 10, loggedDays: 2, consistency: null }),
      progress: { weightTrend: { ready: false } },
    });

    expect(viability.status).toBe('invalid');
    expect(viability.canAnalyze).toBe(false);
    expect(viability.reasons).toContain('kcal_below_hard_minimum');
  });

  it('scores aggressiveness and distribution quality deterministically', () => {
    const targets = buildEngineTargetState(profile, {
      kcal: 1500,
      proteinG: 120,
      carbsG: 90,
      fatG: 40,
      goal: 'cut',
      source: 'user_override',
    });

    const aggressiveness = computeAggressiveness({
      activeTarget: targets.active,
      physiology: { tdee: 2700 },
      goal: 'cut',
    });
    const distributionQuality = computeDistributionQuality({
      activeTarget: targets.active,
      recommended: targets.recommended,
      profile,
      safeguards: targets.safeguards,
    });

    expect(aggressiveness.label).toBe('very_aggressive');
    expect(distributionQuality.score).toBeLessThan(100);
    expect(distributionQuality.notes.length).toBeGreaterThan(0);
  });

  it('computes confidence and sustainability from behavior plus progress', () => {
    const progress = computeEngineProgress({
      todayKey: '2026-04-14',
      weightHistory: [
        { dayId: '2026-04-01', weightKg: 82.0 },
        { dayId: '2026-04-02', weightKg: 81.9 },
        { dayId: '2026-04-03', weightKg: 81.8 },
        { dayId: '2026-04-04', weightKg: 81.7 },
        { dayId: '2026-04-05', weightKg: 81.6 },
        { dayId: '2026-04-06', weightKg: 81.6 },
        { dayId: '2026-04-07', weightKg: 81.5 },
        { dayId: '2026-04-08', weightKg: 81.2 },
        { dayId: '2026-04-09', weightKg: 81.1 },
        { dayId: '2026-04-10', weightKg: 81.0 },
        { dayId: '2026-04-11', weightKg: 80.9 },
        { dayId: '2026-04-12', weightKg: 80.8 },
        { dayId: '2026-04-13', weightKg: 80.7 },
        { dayId: '2026-04-14', weightKg: 80.6 },
      ],
    });
    const confidence = computeAdaptiveConfidence({
      viability: { status: 'valid' },
      behavior: buildBehavior({ coverage: 86, loggedDays: 14, consistency: 88 }),
      progress,
    });
    const sustainability = computeSustainability({
      aggressiveness: { score: 75 },
      distributionQuality: { score: 82 },
      behavior: buildBehavior({ coverage: 86, loggedDays: 14, consistency: 88 }),
      confidence,
    });

    expect(confidence.label).toBe('high');
    expect(sustainability.score).toBeGreaterThan(70);
    expect(['sustainable', 'highly_sustainable']).toContain(sustainability.label);
  });

  it('uses engine-owned priority ordering for recommendations', () => {
    const keepCurrent = buildAdaptiveRecommendation({
      viability: { status: 'valid' },
      targetAnalysis: {
        confidence: { label: 'high' },
        sustainability: { label: 'sustainable' },
        aggressiveness: { label: 'balanced' },
        distributionQuality: { label: 'acceptable' },
        weightTrend: { direction: 'down' },
        loggingCoverageScore: 90,
      },
      targets: {
        active: { kcal: 2200, proteinG: 170, goal: 'cut' },
        recommended: { kcal: 1800, proteinG: 176, carbsG: 160, fatG: 60 },
        alignment: { overall: { label: 'materially_misaligned' } },
        safeguards: { calorieFloor: 1400, proteinFloor: 144 },
      },
    });

    const revisedRecommendation = buildAdaptiveRecommendation({
      viability: { status: 'valid' },
      targetAnalysis: {
        confidence: { label: 'high' },
        sustainability: { label: 'fragile' },
        aggressiveness: { label: 'balanced' },
        distributionQuality: { label: 'acceptable' },
        weightTrend: { direction: 'down' },
        loggingCoverageScore: 90,
      },
      targets: {
        active: { kcal: 2200, proteinG: 170, goal: 'cut' },
        recommended: { kcal: 1800, proteinG: 176, carbsG: 160, fatG: 60 },
        alignment: { overall: { label: 'materially_misaligned' } },
        safeguards: { calorieFloor: 1400, proteinFloor: 144 },
      },
    });

    expect(keepCurrent.type).toBe('keep_current_target');
    expect(revisedRecommendation.type).toBe('consider_revised_recommendation');
  });

  it('computes full adaptive output without mutating active targets', () => {
    const targets = buildEngineTargetState(profile, {
      kcal: 1450,
      proteinG: 170,
      carbsG: 120,
      fatG: 35,
      goal: 'cut',
      source: 'user_override',
    });
    const originalKcal = targets.active.kcal;

    const adaptive = computeAdaptive({
      profile,
      physiology: { tdee: 2600 },
      targets,
      behavior: buildBehavior({ coverage: 84, loggedDays: 14, consistency: 75 }),
      progress: computeEngineProgress({
        todayKey: '2026-04-14',
        weightHistory: [
          { dayId: '2026-04-01', weightKg: 82.0 },
          { dayId: '2026-04-02', weightKg: 81.9 },
          { dayId: '2026-04-03', weightKg: 81.8 },
          { dayId: '2026-04-04', weightKg: 81.7 },
          { dayId: '2026-04-05', weightKg: 81.6 },
          { dayId: '2026-04-06', weightKg: 81.6 },
          { dayId: '2026-04-07', weightKg: 81.5 },
          { dayId: '2026-04-08', weightKg: 81.2 },
          { dayId: '2026-04-09', weightKg: 81.1 },
          { dayId: '2026-04-10', weightKg: 81.0 },
          { dayId: '2026-04-11', weightKg: 80.9 },
          { dayId: '2026-04-12', weightKg: 80.8 },
          { dayId: '2026-04-13', weightKg: 80.7 },
          { dayId: '2026-04-14', weightKg: 80.6 },
        ],
      }),
      todayKey: '2026-04-14',
    });

    expect(adaptive.viability.status).not.toBe(null);
    expect(adaptive.recommendation).toBeTruthy();
    expect(targets.active.kcal).toBe(originalKcal);
  });
});

describe('engine adaptive program phase awareness', () => {
  it('uses the active program phase as the analysis goal when it differs from target goal', () => {
    const targets = buildEngineTargetState(
      { ...profile, goal: 'cut' },
      {
        kcal: 2800,
        proteinG: 180,
        carbsG: 330,
        fatG: 80,
        goal: 'cut',
        source: 'user_override',
      }
    );

    const adaptive = computeAdaptive({
      profile: { ...profile, goal: 'cut' },
      physiology: { tdee: 2500 },
      targets,
      behavior: buildBehavior({ coverage: 90, loggedDays: 14, consistency: 88 }),
      progress: { weightTrend: { ready: true, direction: 'up' } },
      programPhaseContext: {
        hasActivePhase: true,
        phaseType: 'gain',
        phaseLabel: 'gain',
      },
      todayKey: '2026-04-14',
    });

    expect(adaptive.targetAnalysis.basedOn).toBe('active_program_phase');
    expect(adaptive.targetAnalysis.analysisGoal).toBe('gain');
    expect(adaptive.targetAnalysis.programPhase).toMatchObject({
      hasActivePhase: true,
      phaseType: 'gain',
      energy: {
        energyState: 'surplus',
        alignment: 'aligned',
      },
      weightTrend: {
        alignment: 'aligned',
      },
    });
    expect(adaptive.targetAnalysis.notes).toContain('program_phase:gain');
  });

  it('flags target setup as working against an active cut phase when calories are above TDEE', () => {
    const targets = buildEngineTargetState(profile, {
      kcal: 2800,
      proteinG: 180,
      carbsG: 330,
      fatG: 80,
      goal: 'maintain',
      source: 'user_override',
    });

    const adaptive = computeAdaptive({
      profile,
      physiology: { tdee: 2400 },
      targets,
      behavior: buildBehavior({ coverage: 90, loggedDays: 14, consistency: 88 }),
      progress: { weightTrend: { ready: true, direction: 'up' } },
      programPhaseContext: {
        hasActivePhase: true,
        phaseType: 'cut',
        phaseLabel: 'cut',
      },
      todayKey: '2026-04-14',
    });

    expect(adaptive.targetAnalysis.analysisGoal).toBe('cut');
    expect(adaptive.targetAnalysis.programPhase.energy).toMatchObject({
      energyState: 'surplus',
      alignment: 'misaligned',
      tone: 'warning',
    });
    expect(adaptive.targetAnalysis.programPhase.energySentence).toMatch(/working against the phase intent/i);
  });
});

describe('engine adaptive execution-vs-plan separation', () => {
  function buildExecutionFixture({ actualAverage = 2500, plannedAverage = 1800, canUseActualIntake = true, coverage = 90, loggedDays = 14 } = {}) {
    return {
      actual: {
        averageLoggedKcal: actualAverage,
        averageLoggedProteinG: 170,
        averageLoggedCarbsG: 240,
        averageLoggedFatG: 75,
        loggedDays,
        totalDays: 14,
      },
      planned: {
        averageTargetKcal: plannedAverage,
        averageProteinG: 176,
        averageCarbsG: 150,
        averageFatG: 55,
      },
      reliability: {
        confidence: canUseActualIntake ? 'high' : 'very_low',
        loggingCoverage: coverage,
        loggedDays,
        totalDays: 14,
        canUseActualIntake,
        canJudgeExecution: canUseActualIntake,
        reasons: canUseActualIntake ? ['strong_logging_coverage'] : ['low_logging_coverage'],
      },
      deltas: {
        kcalVsTarget: actualAverage - plannedAverage,
        proteinVsTarget: -6,
        carbsVsTarget: 90,
        fatVsTarget: 20,
      },
    };
  }

  it('adaptive_uses_actual_average_intake_when_coverage_is_sufficient', () => {
    const targets = buildEngineTargetState(profile, {
      kcal: 1800,
      proteinG: 176,
      carbsG: 150,
      fatG: 55,
      goal: 'cut',
      source: 'user_override',
    });

    const adaptive = computeAdaptive({
      profile,
      physiology: { tdee: 2400 },
      targets,
      behavior: buildBehavior({ coverage: 90, loggedDays: 14, consistency: 88 }),
      progress: { weightTrend: { ready: true, direction: 'up' } },
      execution: buildExecutionFixture({ actualAverage: 2500, plannedAverage: 1800, canUseActualIntake: true }),
      programPhaseContext: {
        hasActivePhase: true,
        phaseType: 'cut',
        phaseLabel: 'cut',
      },
      todayKey: '2026-04-14',
    });

    expect(adaptive.targetAnalysis.execution).toMatchObject({
      basis: 'actual_logged_intake',
      averageIntakeKcal: 2500,
    });
    expect(adaptive.targetAnalysis.programPhase.energy).toMatchObject({
      energyState: 'surplus',
      alignment: 'misaligned',
    });
    expect(adaptive.targetAnalysis.notes).toContain('actual_logged_intake_used_for_phase_energy');
  });

  it('adaptive_falls_back_to_plan_when_execution_data_is_weak', () => {
    const targets = buildEngineTargetState(profile, {
      kcal: 1800,
      proteinG: 176,
      carbsG: 150,
      fatG: 55,
      goal: 'cut',
      source: 'user_override',
    });

    const adaptive = computeAdaptive({
      profile,
      physiology: { tdee: 2400 },
      targets,
      behavior: buildBehavior({ coverage: 25, loggedDays: 2, consistency: 80 }),
      progress: { weightTrend: { ready: true, direction: 'down' } },
      execution: buildExecutionFixture({ actualAverage: 2500, plannedAverage: 1800, canUseActualIntake: false, coverage: 25, loggedDays: 2 }),
      programPhaseContext: {
        hasActivePhase: true,
        phaseType: 'cut',
        phaseLabel: 'cut',
      },
      todayKey: '2026-04-14',
    });

    expect(adaptive.targetAnalysis.execution).toMatchObject({
      basis: 'planned_target_fallback',
      averageIntakeKcal: 1800,
    });
    expect(adaptive.targetAnalysis.programPhase.energy).toMatchObject({
      energyState: 'deficit',
      alignment: 'aligned',
    });
    expect(adaptive.targetAnalysis.notes).toContain('execution_data_not_reliable_for_actual_intake');
  });

  it('cut_user_target_deficit_but_actual_surplus_gets_execution_warning', () => {
    const targets = buildEngineTargetState(profile, {
      kcal: 1800,
      proteinG: 176,
      carbsG: 150,
      fatG: 55,
      goal: 'cut',
      source: 'user_override',
    });

    const adaptive = computeAdaptive({
      profile,
      physiology: { tdee: 2400 },
      targets,
      behavior: buildBehavior({ coverage: 92, loggedDays: 14, consistency: 72 }),
      progress: { weightTrend: { ready: true, direction: 'up' } },
      execution: buildExecutionFixture({ actualAverage: 2550, plannedAverage: 1800, canUseActualIntake: true }),
      programPhaseContext: {
        hasActivePhase: true,
        phaseType: 'cut',
        phaseLabel: 'cut',
      },
      todayKey: '2026-04-14',
    });

    expect(adaptive.targetAnalysis.programPhase.energy.alignment).toBe('misaligned');
    expect(adaptive.targetAnalysis.execution.diagnostics).toContain('execution_actual_surplus_against_cut');
    expect(adaptive.targetAnalysis.notes).toContain('execution_actual_surplus_against_cut');
  });

  it('gain_user_target_surplus_but_actual_deficit_gets_execution_warning', () => {
    const gainProfile = { ...profile, goal: 'gain', targetWeightKg: 85 };
    const targets = buildEngineTargetState(gainProfile, {
      kcal: 2800,
      proteinG: 176,
      carbsG: 350,
      fatG: 77,
      goal: 'gain',
      source: 'user_override',
    });

    const adaptive = computeAdaptive({
      profile: gainProfile,
      physiology: { tdee: 2400 },
      targets,
      behavior: buildBehavior({ coverage: 92, loggedDays: 14, consistency: 72 }),
      progress: { weightTrend: { ready: true, direction: 'down' } },
      execution: buildExecutionFixture({ actualAverage: 2000, plannedAverage: 2800, canUseActualIntake: true }),
      programPhaseContext: {
        hasActivePhase: true,
        phaseType: 'gain',
        phaseLabel: 'gain',
      },
      todayKey: '2026-04-14',
    });

    expect(adaptive.targetAnalysis.programPhase.energy).toMatchObject({
      energyState: 'deficit',
      alignment: 'misaligned',
    });
    expect(adaptive.targetAnalysis.execution.diagnostics).toContain('execution_actual_deficit_against_gain');
    expect(adaptive.targetAnalysis.notes).toContain('execution_actual_deficit_against_gain');
  });
});
