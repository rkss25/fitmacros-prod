const SCENARIO_RANGE = Object.freeze({ startDate: '2026-04-01', endDate: '2026-04-14' });
const SCENARIO_TODAY_KEY = '2026-04-14';

const BASE_CUT_PROFILE = Object.freeze({
  dateOfBirth: '1990-01-01',
  sex: 'male',
  heightCm: 180,
  currentWeightKg: 80,
  targetWeightKg: 75,
  activityLevel: 'moderate',
  goal: 'cut',
});

const BASE_GAIN_PROFILE = Object.freeze({
  ...BASE_CUT_PROFILE,
  currentWeightKg: 72,
  targetWeightKg: 78,
  goal: 'gain',
});

const BASE_MAINTAIN_PROFILE = Object.freeze({
  ...BASE_CUT_PROFILE,
  targetWeightKg: 80,
  goal: 'maintain',
});

const CUT_TARGET = Object.freeze({
  kcal: 2000,
  proteinG: 160,
  carbsG: 210,
  fatG: 62,
  goal: 'cut',
  source: 'user_override',
});

const GAIN_TARGET = Object.freeze({
  kcal: 3000,
  proteinG: 160,
  carbsG: 395,
  fatG: 80,
  goal: 'gain',
  source: 'user_override',
});

const MAINTAIN_TARGET = Object.freeze({
  kcal: 2100,
  proteinG: 155,
  carbsG: 230,
  fatG: 65,
  goal: 'maintain',
  source: 'user_override',
});

function dayId(dayNumber) {
  return `2026-04-${String(dayNumber).padStart(2, '0')}`;
}

function scenarioDays(startDay = 1, count = 14) {
  return Array.from({ length: count }, (_, index) => dayId(startDay + index));
}

function buildLoggedDay(dayKey, totals = {}, options = {}) {
  const targetSnapshot = options.targetSnapshot
    ? {
        targetId: options.targetSnapshot.targetId || `scenario-target-${dayKey}`,
        goal: options.targetSnapshot.goal || options.targetSnapshot.targetGoal || 'cut',
        kcal: options.targetSnapshot.kcal,
        proteinG: options.targetSnapshot.proteinG,
        carbsG: options.targetSnapshot.carbsG,
        fatG: options.targetSnapshot.fatG,
        effectiveFromDayKey: options.targetSnapshot.effectiveFromDayKey || dayKey,
      }
    : null;

  return {
    dayId: dayKey,
    entryCount: options.entryCount ?? 3,
    totals: {
      kcal: totals.kcal ?? 0,
      proteinG: totals.proteinG ?? 0,
      carbsG: totals.carbsG ?? 0,
      fatG: totals.fatG ?? 0,
    },
    ...(targetSnapshot ? { contextSnapshot: { targetSnapshot } } : {}),
  };
}

function buildRepeatedLoggedDays({
  count = 14,
  startDay = 1,
  totals = {},
  totalsForDay = null,
  targetSnapshot = null,
} = {}) {
  return scenarioDays(startDay, count).map((currentDayId, index) => {
    const resolvedTotals = typeof totalsForDay === 'function'
      ? totalsForDay({ dayId: currentDayId, index })
      : totals;
    const resolvedTargetSnapshot = typeof targetSnapshot === 'function'
      ? targetSnapshot({ dayId: currentDayId, index })
      : targetSnapshot;

    return buildLoggedDay(currentDayId, resolvedTotals, { targetSnapshot: resolvedTargetSnapshot });
  });
}

function buildWeightHistory(values = []) {
  return values.map((weightKg, index) => ({
    dayId: dayId(index + 1),
    weightKg,
  }));
}

const STEADY_DOWN_WEIGHTS = Object.freeze([80, 79.9, 79.8, 79.7, 79.6, 79.5, 79.4, 79.3, 79.2, 79.1, 79, 78.9, 78.8, 78.7]);
const FLAT_WEIGHTS = Object.freeze([80, 80.1, 79.9, 80, 80.05, 80, 80, 80, 80.05, 79.95, 80, 80.02, 79.98, 80]);
const UP_WEIGHTS = Object.freeze([80, 80, 80.1, 80.1, 80.2, 80.2, 80.3, 80.4, 80.5, 80.5, 80.6, 80.6, 80.7, 80.8]);
const DOWN_GAIN_WEIGHTS = Object.freeze([72, 72, 71.9, 71.9, 71.8, 71.8, 71.7, 71.6, 71.5, 71.5, 71.4, 71.4, 71.3, 71.2]);

function buildEngineInput({ profile, activeTarget, dailyLogs, weightHistory = [], programPhase = null, dateRange = SCENARIO_RANGE, todayKey = SCENARIO_TODAY_KEY } = {}) {
  return {
    profile,
    activeTarget,
    dailyLogs,
    weightHistory,
    dateRange,
    todayKey,
    ...(programPhase ? { activeProgramPhase: programPhase } : {}),
  };
}

function isFridayOrSaturday(dayKey = '') {
  const weekday = new Date(`${dayKey}T00:00:00`).getDay();
  return weekday === 5 || weekday === 6;
}

const weekendPatternLogs = buildRepeatedLoggedDays({
  totalsForDay: ({ dayId: currentDayId }) => (
    isFridayOrSaturday(currentDayId)
      ? { kcal: 2850, proteinG: 160, carbsG: 340, fatG: 85 }
      : { kcal: 1700, proteinG: 160, carbsG: 145, fatG: 50 }
  ),
});

const lowCoverageWeekendPatternLogs = buildRepeatedLoggedDays({
  count: 4,
  totalsForDay: ({ dayId: currentDayId }) => (
    isFridayOrSaturday(currentDayId)
      ? { kcal: 2850, proteinG: 160, carbsG: 340, fatG: 85 }
      : { kcal: 1700, proteinG: 160, carbsG: 145, fatG: 50 }
  ),
});

const highVarianceMaintainLogs = buildRepeatedLoggedDays({
  totalsForDay: ({ index }) => (
    index % 2 === 0
      ? { kcal: 1600, proteinG: 145, carbsG: 160, fatG: 50 }
      : { kcal: 2600, proteinG: 165, carbsG: 300, fatG: 80 }
  ),
});

const targetChangeLogs = buildRepeatedLoggedDays({
  totalsForDay: ({ index }) => (
    index < 7
      ? { kcal: 2200, proteinG: 160, carbsG: 250, fatG: 65 }
      : { kcal: 1800, proteinG: 165, carbsG: 160, fatG: 55 }
  ),
  targetSnapshot: ({ index }) => (
    index < 7
      ? { goal: 'cut', kcal: 2200, proteinG: 160, carbsG: 250, fatG: 65 }
      : { goal: 'cut', kcal: 1800, proteinG: 165, carbsG: 160, fatG: 55 }
  ),
});

const cutActualSurplusInput = buildEngineInput({
  profile: BASE_CUT_PROFILE,
  activeTarget: { kcal: 2200, proteinG: 170, carbsG: 245, fatG: 70, goal: 'cut', source: 'user_override' },
  dailyLogs: buildRepeatedLoggedDays({ totals: { kcal: 2900, proteinG: 170, carbsG: 390, fatG: 75 } }),
  weightHistory: buildWeightHistory(UP_WEIGHTS),
  programPhase: { type: 'cut', startDate: '2026-04-01', endDate: '2026-04-30' },
});

const gainActualDeficitInput = buildEngineInput({
  profile: BASE_GAIN_PROFILE,
  activeTarget: GAIN_TARGET,
  dailyLogs: buildRepeatedLoggedDays({ totals: { kcal: 2100, proteinG: 200, carbsG: 180, fatG: 60 } }),
  weightHistory: buildWeightHistory(DOWN_GAIN_WEIGHTS),
  programPhase: { type: 'gain', startDate: '2026-04-01', endDate: '2026-04-30' },
});

export const brainScenarioCatalog = Object.freeze([
  {
    scenarioId: 'cut_low_logging_should_not_adjust_target',
    description: 'Sparse cut logs should prioritize logging evidence over target adjustment.',
    scope: ['engine', 'recommendations', 'evidence', 'execution'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: { kcal: 1900, proteinG: 165, carbsG: 180, fatG: 55, goal: 'cut', source: 'user_override' },
      dailyLogs: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 1900, proteinG: 160, carbsG: 200, fatG: 60 } }),
      weightHistory: [],
    }),
    expected: {
      primaryRecommendationType: 'improve_logging_first',
      primaryConfidence: 'low',
      executionBasis: 'planned_target_fallback',
      executionCanUseActualIntake: false,
      executionDiagnosticsInclude: ['planned_target_used_for_phase_energy', 'execution_data_not_reliable_for_actual_intake'],
      evidenceIdsInclude: ['evidence.adaptive.improve_logging_first.recommendation_basis'],
      blockedSignalReasonsInclude: ['low_logging_coverage', 'execution_reliability_insufficient', 'weight_trend_missing'],
      decisionTypesInclude: ['improve_logging_first'],
    },
  },
  {
    scenarioId: 'cut_strong_adherence_flat_weight_plateau_watch',
    description: 'A conservative cut with strong logs and flat trend should flag calorie tightening rather than a logging problem.',
    scope: ['engine', 'recommendations', 'evidence', 'progress'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: { kcal: 2600, proteinG: 170, carbsG: 315, fatG: 75, goal: 'cut', source: 'user_override' },
      dailyLogs: buildRepeatedLoggedDays({ totals: { kcal: 2600, proteinG: 170, carbsG: 315, fatG: 75 } }),
      weightHistory: buildWeightHistory(FLAT_WEIGHTS),
    }),
    expected: {
      primaryRecommendationType: 'consider_lowering_calories',
      primaryConfidence: 'high',
      executionBasis: 'actual_logged_intake',
      executionCanUseActualIntake: true,
      weightTrendDirection: 'flat',
      adaptiveNotesInclude: ['weight_trend_not_matching_goal_expectation'],
      evidenceIdsInclude: ['evidence.adaptive.consider_lowering_calories.recommendation_basis'],
      signalValuesInclude: ['actual_logged_intake', 'flat'],
      decisionTypesInclude: ['consider_lowering_calories'],
    },
  },
  {
    scenarioId: 'cut_over_target_but_still_below_tdee',
    description: 'Today guidance should preserve TDEE context when a cut day is over target but still below maintenance.',
    scope: ['today'],
    todayInput: {
      todayEntriesCount: 6,
      activeTarget: { kcal: 2200, proteinG: 150, carbsG: 260, fatG: 60, goal: 'cut', tdee: 2700 },
      totals: { kcal: 2350, proteinG: 160, carbsG: 270, fatG: 70 },
      templates: [],
    },
    expected: {
      todayCardIdsInclude: ['today-summary', 'today-action-family'],
      todayTextIncludes: ['below TDEE', 'stop here'],
      todayTextExcludes: ['above TDEE'],
    },
  },
  {
    scenarioId: 'gain_underfueling_with_high_protein',
    description: 'A gain phase with high protein but actual intake below plan should preserve the under-fueling execution signal.',
    scope: ['engine', 'execution', 'programPhase'],
    engineInput: gainActualDeficitInput,
    expected: {
      primaryRecommendationType: 'keep_current_target',
      executionBasis: 'actual_logged_intake',
      executionCanUseActualIntake: true,
      executionDiagnosticsInclude: ['execution_actual_deficit_against_gain'],
      adaptiveNotesInclude: ['program_phase:gain', 'phase_energy:misaligned', 'phase_weight_trend:misaligned'],
      executionDeltas: { kcalVsTarget: -900, proteinVsTarget: 40 },
      signalValuesInclude: ['actual_logged_intake', 'down'],
    },
  },
  {
    scenarioId: 'maintenance_high_variance_stable_average',
    description: 'Insights should not over-trust a clean average when maintenance days are highly variable.',
    scope: ['insights'],
    engineInput: buildEngineInput({
      profile: BASE_MAINTAIN_PROFILE,
      activeTarget: MAINTAIN_TARGET,
      dailyLogs: highVarianceMaintainLogs,
      weightHistory: buildWeightHistory(Array(14).fill(80)),
    }),
    insightsInput: ({ engineOutput }) => ({
      historyDays: highVarianceMaintainLogs,
      activeTarget: engineOutput.targets.active,
      range: SCENARIO_RANGE,
      engineOutput,
    }),
    expected: {
      insightsCardIdsInclude: ['insights-trust'],
      insightsTextIncludes: ['weekly average looks cleaner than the daily execution'],
      insightsToneById: { 'insights-trust': 'warning' },
    },
  },
  {
    scenarioId: 'weekend_overshoot_good_weekdays',
    description: 'Insights should preserve the weekend drift signal instead of hiding it behind a clean weekday pattern.',
    scope: ['insights', 'behavior'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: CUT_TARGET,
      dailyLogs: weekendPatternLogs,
      weightHistory: buildWeightHistory(STEADY_DOWN_WEIGHTS),
    }),
    insightsInput: ({ engineOutput }) => ({
      historyDays: weekendPatternLogs,
      activeTarget: engineOutput.targets.active,
      range: SCENARIO_RANGE,
      engineOutput,
    }),
    expected: {
      insightsCardIdsInclude: ['insights-weekend-pattern'],
      insightsTextIncludes: ['Weekends are carrying most of the weekly drift'],
      insightsToneById: { 'insights-weekend-pattern': 'warning' },
    },
  },
  {
    scenarioId: 'manual_target_differs_from_recommended_but_safe',
    description: 'A safe manual target should be respected while still carrying target-alignment evidence.',
    scope: ['engine', 'targets', 'evidence'],
    engineInput: buildEngineInput({
      profile: BASE_MAINTAIN_PROFILE,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'maintain', source: 'user_override' },
      dailyLogs: buildRepeatedLoggedDays({ totals: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70 } }),
      weightHistory: buildWeightHistory(Array(14).fill(80)),
    }),
    expected: {
      primaryRecommendationType: 'keep_current_target',
      primaryConfidence: 'high',
      executionBasis: 'actual_logged_intake',
      signalValuesInclude: ['slightly_misaligned'],
      evidenceIdsInclude: ['evidence.adaptive.keep_current_target.recommendation_basis'],
      suggestedAdjustmentType: 'hold_current_targets',
    },
  },
  {
    scenarioId: 'manual_target_below_floor_fix_target_first',
    description: 'A target below the hard minimum should be blocked by target viability before normal coaching.',
    scope: ['engine', 'targets', 'recommendations'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: { kcal: 500, proteinG: 1, carbsG: 1, fatG: 1, goal: 'cut', source: 'user_override' },
      dailyLogs: buildRepeatedLoggedDays({ totals: { kcal: 500, proteinG: 1, carbsG: 1, fatG: 1 } }),
      weightHistory: buildWeightHistory(STEADY_DOWN_WEIGHTS),
    }),
    expected: {
      primaryRecommendationType: 'fix_target_first',
      viabilityStatus: 'invalid',
      viabilityReasonsInclude: ['kcal_below_hard_minimum', 'macros_obviously_broken'],
      evidenceIdsInclude: ['evidence.adaptive.fix_target_first.recommendation_basis'],
      blockedSignalReasonsInclude: ['target_not_viable'],
    },
  },
  {
    scenarioId: 'protein_crowding_do_not_recommend_more_protein',
    description: 'Today guidance should avoid asking for more protein when protein is already crowding the day.',
    scope: ['today'],
    todayInput: {
      todayEntriesCount: 5,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 260, fatG: 60, goal: 'cut' },
      totals: { kcal: 1700, proteinG: 225, carbsG: 110, fatG: 60 },
      templates: [
        { id: 'rice', name: 'Rice Bowl', kcal: 320, proteinG: 20, carbsG: 55, fatG: 4 },
        { id: 'shake', name: 'Protein Shake', kcal: 220, proteinG: 45, carbsG: 5, fatG: 2 },
      ],
    },
    expected: {
      todayCardIdsInclude: ['today-fat-tight'],
      todayCardIdsExclude: ['today-protein-gap'],
      todayTextExcludes: ['Protein is still', 'Protein Shake'],
    },
  },
  {
    scenarioId: 'fat_crowding_recommend_leaner_finish',
    description: 'Today guidance should prefer a leaner finish when fat is tight and protein remains short.',
    scope: ['today'],
    todayInput: {
      todayEntriesCount: 5,
      activeTarget: { kcal: 2200, proteinG: 160, carbsG: 220, fatG: 70, goal: 'cut' },
      totals: { kcal: 1750, proteinG: 110, carbsG: 160, fatG: 78 },
      templates: [
        { id: 'lean', name: 'Lean Rice Bowl', kcal: 300, proteinG: 45, carbsG: 25, fatG: 4 },
        { id: 'fried', name: 'Fried Combo', kcal: 500, proteinG: 25, carbsG: 30, fatG: 28 },
      ],
    },
    expected: {
      todayCardIdsInclude: ['today-protein-gap', 'today-template-suggestion-0'],
      todayTextIncludes: ['Lean Rice Bowl', 'leaner protein source'],
      todayTextExcludes: ['Fried Combo'],
    },
  },
  {
    scenarioId: 'carb_floor_low_carb_cut_warning',
    description: 'A low-carb cut target should remain visible as a target-quality warning.',
    scope: ['engine', 'targets'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: { kcal: 1800, proteinG: 180, carbsG: 20, fatG: 110, goal: 'cut', source: 'user_override' },
      dailyLogs: buildRepeatedLoggedDays({ totals: { kcal: 1800, proteinG: 180, carbsG: 20, fatG: 110 } }),
      weightHistory: buildWeightHistory(STEADY_DOWN_WEIGHTS),
    }),
    expected: {
      viabilityStatus: 'questionable',
      viabilityReasonsInclude: ['carbs_below_30g', 'carbs_below_science_floor'],
      distributionNotesInclude: ['carbs_below_30g', 'carbs_below_science_floor'],
      evidenceIdsInclude: ['evidence.adaptive.consider_revised_recommendation.recommendation_basis'],
    },
  },
  {
    scenarioId: 'target_changed_mid_range_uses_daily_snapshots',
    description: 'Historical execution should compare logged days against their daily target snapshots, not only the latest active target.',
    scope: ['engine', 'execution', 'dailyContext'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: { kcal: 1800, proteinG: 165, carbsG: 160, fatG: 55, goal: 'cut', source: 'user_override' },
      dailyLogs: targetChangeLogs,
      weightHistory: buildWeightHistory(STEADY_DOWN_WEIGHTS),
    }),
    expected: {
      executionBasis: 'actual_logged_intake',
      executionPlanned: {
        averageTargetKcal: 2000,
        averageProteinG: 163,
        averageCarbsG: 205,
        averageFatG: 60,
        source: 'daily_context_targets',
      },
      executionActual: {
        averageLoggedKcal: 2000,
      },
      executionReliability: {
        targetSnapshotCoverage: 100,
      },
    },
  },
  {
    scenarioId: 'active_program_phase_cut_expected_down_but_actual_up',
    description: 'Active cut phases should preserve both energy and weight-trend misalignment evidence.',
    scope: ['engine', 'programPhase', 'execution'],
    engineInput: cutActualSurplusInput,
    expected: {
      primaryRecommendationType: 'keep_current_target',
      executionBasis: 'actual_logged_intake',
      executionDiagnosticsInclude: ['execution_actual_surplus_against_cut'],
      adaptiveNotesInclude: ['program_phase:cut', 'phase_energy:misaligned', 'phase_weight_trend:misaligned'],
      weightTrendDirection: 'up',
      executionDeltas: { kcalVsTarget: 700 },
    },
  },
  {
    scenarioId: 'active_program_phase_gain_expected_up_but_actual_down',
    description: 'Active gain phases should preserve execution-underfueling and weight-trend misalignment evidence.',
    scope: ['engine', 'programPhase', 'execution'],
    engineInput: gainActualDeficitInput,
    expected: {
      primaryRecommendationType: 'keep_current_target',
      executionBasis: 'actual_logged_intake',
      executionDiagnosticsInclude: ['execution_actual_deficit_against_gain'],
      adaptiveNotesInclude: ['program_phase:gain', 'phase_energy:misaligned', 'phase_weight_trend:misaligned'],
      weightTrendDirection: 'down',
      executionDeltas: { kcalVsTarget: -900 },
    },
  },
  {
    scenarioId: 'observed_tdee_low_logging_stays_unavailable',
    description: 'Observed TDEE should remain unavailable when actual intake coverage is too weak.',
    scope: ['engine', 'metabolism', 'evidence'],
    engineInput: buildEngineInput({
      profile: BASE_MAINTAIN_PROFILE,
      activeTarget: { ...MAINTAIN_TARGET, kcal: 2400 },
      dailyLogs: buildRepeatedLoggedDays({ count: 6, totals: { kcal: 2400, proteinG: 160, carbsG: 270, fatG: 70 } }),
      weightHistory: buildWeightHistory(Array(21).fill(80)),
      dateRange: { startDate: '2026-04-01', endDate: '2026-04-21' },
      todayKey: '2026-04-21',
    }),
    expected: {
      metabolismStatus: 'insufficient',
      metabolismConfidence: 'insufficient',
      metabolismRecommendedUse: 'formula_tdee_only',
      metabolismCanInformRecommendations: false,
      metabolismReasonsInclude: [
        'observed_tdee_insufficient_logged_days',
        'observed_tdee_logging_coverage_too_low',
      ],
      metabolismEvidenceIdsInclude: ['evidence.metabolism.observed_tdee'],
      blockedSignalReasonsInclude: ['observed_tdee_insufficient_data'],
    },
  },
  {
    scenarioId: 'observed_tdee_stable_weight_matches_execution',
    description: 'A mature stable-weight window should estimate observed TDEE near average logged intake without replacing formula TDEE.',
    scope: ['engine', 'metabolism', 'evidence'],
    engineInput: buildEngineInput({
      profile: BASE_MAINTAIN_PROFILE,
      activeTarget: { ...MAINTAIN_TARGET, kcal: 2400 },
      dailyLogs: buildRepeatedLoggedDays({ count: 21, totals: { kcal: 2400, proteinG: 160, carbsG: 270, fatG: 70 } }),
      weightHistory: buildWeightHistory([
        80, 80.1, 79.9, 80, 80.05, 79.95, 80,
        80, 80.05, 79.95, 80, 80.02, 79.98, 80,
        80, 79.98, 80.02, 80, 79.99, 80.01, 80,
      ]),
      dateRange: { startDate: '2026-04-01', endDate: '2026-04-21' },
      todayKey: '2026-04-21',
    }),
    expected: {
      metabolismStatus: 'available',
      metabolismConfidence: 'high',
      metabolismRecommendedUse: 'scenario_input_eligible',
      metabolismCanInformRecommendations: true,
      metabolismObservedTdeeRange: [2375, 2425],
      metabolismEvidenceIdsInclude: ['evidence.metabolism.observed_tdee'],
      signalValuesInclude: [2400],
    },
  },
  {
    scenarioId: 'observed_tdee_target_change_reduces_confidence',
    description: 'Target changes inside the observed-TDEE window should reduce confidence without discarding an otherwise plausible estimate.',
    scope: ['engine', 'metabolism', 'dailyContext'],
    engineInput: buildEngineInput({
      profile: BASE_MAINTAIN_PROFILE,
      activeTarget: { ...MAINTAIN_TARGET, kcal: 2200 },
      dailyLogs: buildRepeatedLoggedDays({
        count: 21,
        totals: { kcal: 2400, proteinG: 160, carbsG: 270, fatG: 70 },
        targetSnapshot: ({ index }) => (
          index < 10
            ? { goal: 'maintain', kcal: 2500, proteinG: 160, carbsG: 290, fatG: 70 }
            : { goal: 'maintain', kcal: 2200, proteinG: 160, carbsG: 215, fatG: 65 }
        ),
      }),
      weightHistory: buildWeightHistory(Array(21).fill(80)),
      dateRange: { startDate: '2026-04-01', endDate: '2026-04-21' },
      todayKey: '2026-04-21',
    }),
    expected: {
      metabolismStatus: 'available',
      metabolismConfidence: 'moderate',
      metabolismRecommendedUse: 'supporting_evidence',
      metabolismCanInformRecommendations: true,
      metabolismObservedTdeeRange: [2390, 2410],
      metabolismTargetChangeCount: 1,
      metabolismReasonsInclude: ['observed_tdee_target_changed_within_window'],
    },
  },
  {
    scenarioId: 'memory_repeated_weekend_drift_becomes_active',
    description: 'Repeated weekend overshoot across independent weeks should become an evidence-backed computed memory risk.',
    scope: ['engine', 'memory', 'evidence', 'insights'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: CUT_TARGET,
      dailyLogs: weekendPatternLogs,
      weightHistory: buildWeightHistory(STEADY_DOWN_WEIGHTS),
    }),
    insightsInput: ({ engineOutput }) => ({
      historyDays: weekendPatternLogs,
      activeTarget: CUT_TARGET,
      range: SCENARIO_RANGE,
      engineOutput,
    }),
    expected: {
      memoryStatus: 'available',
      memoryRiskTypesInclude: ['recurring_weekend_drift'],
      memoryPatternStatusByType: {
        recurring_weekend_drift: 'active',
      },
      memoryEvidenceIdsInclude: ['evidence.memory.recurring_weekend_drift'],
      memoryCanTriggerTargetChangeAlone: false,
      insightsCardIdsInclude: ['insights-weekend-pattern'],
      insightsMemoryInfluencedIdsInclude: ['insights-weekend-pattern'],
      insightsMemoryEvidenceIdsById: {
        'insights-weekend-pattern': ['evidence.memory.recurring_weekend_drift'],
      },
      insightsFirstFindingId: 'insights-weekend-pattern',
    },
  },
  {
    scenarioId: 'memory_low_logging_separates_missing_data_from_food_behavior',
    description: 'Sparse logging should create a logging reliability memory while blocking confident food-behavior memory.',
    scope: ['engine', 'memory', 'execution'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: CUT_TARGET,
      dailyLogs: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 2400, proteinG: 100, carbsG: 260, fatG: 80 } }),
      weightHistory: [],
    }),
    expected: {
      memoryStatus: 'available',
      memoryRiskTypesInclude: ['recurring_logging_gap'],
      memoryPatternStatusByType: {
        recurring_logging_gap: 'active',
        recurring_calorie_overshoot: 'insufficient',
      },
      memoryPatternReasonsByType: {
        recurring_calorie_overshoot: ['memory_food_pattern_blocked_by_data_quality'],
      },
      memoryCanTriggerTargetChangeAlone: false,
    },
  },
  {
    scenarioId: 'memory_recent_improvement_resolves_old_overshoot_pattern',
    description: 'Recent controlled execution should resolve an older calorie-overshoot memory instead of keeping it permanently active.',
    scope: ['engine', 'memory'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: CUT_TARGET,
      dailyLogs: buildRepeatedLoggedDays({
        count: 21,
        totalsForDay: ({ index }) => (
          index < 14
            ? { kcal: 2300, proteinG: 160, carbsG: 250, fatG: 70 }
            : { kcal: 1980, proteinG: 160, carbsG: 205, fatG: 61 }
        ),
      }),
      weightHistory: buildWeightHistory(Array(21).fill(80)),
      dateRange: { startDate: '2026-04-01', endDate: '2026-04-21' },
      todayKey: '2026-04-21',
    }),
    expected: {
      memoryStatus: 'available',
      memoryPatternStatusByType: {
        recurring_calorie_overshoot: 'resolved',
      },
      memoryPatternDirectionByType: {
        recurring_calorie_overshoot: 'improving',
      },
      memoryPatternReasonsByType: {
        recurring_calorie_overshoot: ['memory_recent_evidence_contradicts_pattern'],
      },
      memoryCanTriggerTargetChangeAlone: false,
    },
  },
  {
    scenarioId: 'memory_fat_crowding_guides_today_lean_recovery',
    description: 'Active fat-crowding memory should safely prioritize a lean recovery action when the current day supports it.',
    scope: ['engine', 'memory', 'today'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: CUT_TARGET,
      dailyLogs: buildRepeatedLoggedDays({
        totals: { kcal: 2000, proteinG: 160, carbsG: 160, fatG: 80 },
      }),
      weightHistory: buildWeightHistory(STEADY_DOWN_WEIGHTS),
    }),
    todayInput: ({ engineOutput }) => ({
      totals: { kcal: 1300, proteinG: 145, carbsG: 150, fatG: 54 },
      activeTarget: CUT_TARGET,
      todayEntriesCount: 4,
      templates: [
        { id: 'lean', name: 'Lean Rice Bowl', kcal: 420, proteinG: 35, carbsG: 55, fatG: 6 },
      ],
      historyDays: [],
      todayDayId: SCENARIO_TODAY_KEY,
      engineOutput,
    }),
    expected: {
      memoryRiskTypesInclude: ['recurring_fat_crowding'],
      todayCardIdsInclude: ['today-action-family'],
      todayTextIncludes: ['lighter recovery choice'],
      todayMemoryInfluencedIdsInclude: ['today-summary', 'today-action-family'],
      todayMemoryEvidenceIdsById: {
        'today-action-family': ['evidence.memory.recurring_fat_crowding'],
      },
      memoryCanTriggerTargetChangeAlone: false,
    },
  },
  {
    scenarioId: 'strategy_low_logging_shared_across_reporting_ranges',
    description: 'A logging-first strategy should remain identical on Today and Insights even when Insights renders a different reporting range.',
    scope: ['engine', 'strategy', 'today', 'insights', 'rangeIsolation'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: CUT_TARGET,
      dailyLogs: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 } }),
      weightHistory: [],
    }),
    strategySurfaceInput: ({ engineOutput }) => ({
      today: {
        totals: { kcal: 900, proteinG: 75, carbsG: 95, fatG: 28 },
        activeTarget: CUT_TARGET,
        todayEntriesCount: 2,
        templates: [],
        historyDays: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 } }),
        todayDayId: SCENARIO_TODAY_KEY,
        engineOutput,
      },
      insights: {
        historyDays: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 } }),
        activeTarget: CUT_TARGET,
        range: SCENARIO_RANGE,
        engineOutput,
      },
      alternateInsights: {
        historyDays: buildRepeatedLoggedDays({ count: 2, startDay: 10, totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 } }),
        activeTarget: CUT_TARGET,
        range: { startDate: '2026-04-10', endDate: '2026-04-11' },
        engineOutput,
      },
    }),
    expected: {
      primaryRecommendationType: 'improve_logging_first',
      strategyStatus: 'active',
      strategyPrimaryObjective: 'improve_logging_consistency',
      strategyLifecycleEvent: 'started',
      strategyManualTargetProtected: true,
      strategyCanAutoApplyTargetChange: false,
      strategyCanTriggerTargetChangeAlone: false,
      strategyTitleParity: true,
      alternateInsightsStrategyTitleParity: true,
      insightsSuppressedAnalysisIdsInclude: ['insights-logging-consistency'],
      insightsSuppressedCountMinimum: 1,
    },
  },
  {
    scenarioId: 'strategy_manual_target_review_remains_user_controlled',
    description: 'A calorie-review strategy should protect a manual target and never auto-apply the suggested change.',
    scope: ['engine', 'strategy', 'targets'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: { kcal: 2600, proteinG: 170, carbsG: 315, fatG: 75, goal: 'cut', source: 'user_override' },
      dailyLogs: buildRepeatedLoggedDays({ totals: { kcal: 2600, proteinG: 170, carbsG: 315, fatG: 75 } }),
      weightHistory: buildWeightHistory(FLAT_WEIGHTS),
    }),
    expected: {
      primaryRecommendationType: 'consider_lowering_calories',
      strategyStatus: 'active',
      strategyPrimaryObjective: 'evaluate_calorie_decrease',
      strategyLifecycleEvent: 'started',
      strategyManualTargetProtected: true,
      strategyCanAutoApplyTargetChange: false,
      strategyCanTriggerTargetChangeAlone: false,
    },
  },
  {
    scenarioId: 'strategy_target_review_receipt_completes_same_day',
    description: 'A real target-review receipt should complete a review strategy without waiting for a later calendar day.',
    scope: ['engine', 'strategy', 'lifecycle', 'targets'],
    engineSteps: [
      buildEngineInput({
        profile: BASE_CUT_PROFILE,
        activeTarget: { kcal: 2600, proteinG: 170, carbsG: 315, fatG: 75, goal: 'cut', source: 'user_override' },
        dailyLogs: buildRepeatedLoggedDays({ totals: { kcal: 2600, proteinG: 170, carbsG: 315, fatG: 75 } }),
        weightHistory: buildWeightHistory(FLAT_WEIGHTS),
      }),
      ({ lastEngineOutput }) => ({
        ...buildEngineInput({
          profile: BASE_CUT_PROFILE,
          activeTarget: { kcal: 2600, proteinG: 170, carbsG: 315, fatG: 75, goal: 'cut', source: 'user_override' },
          dailyLogs: buildRepeatedLoggedDays({ totals: { kcal: 2600, proteinG: 170, carbsG: 315, fatG: 75 } }),
          weightHistory: buildWeightHistory(FLAT_WEIGHTS),
        }),
        previousStrategy: lastEngineOutput.strategy,
        strategyProgress: { targetReviewCompleted: true },
      }),
    ],
    expected: {
      primaryRecommendationType: 'consider_lowering_calories',
      strategyStatus: 'completed',
      strategyPrimaryObjective: 'evaluate_calorie_decrease',
      strategyLifecycleEvent: 'completed',
      strategyManualTargetProtected: true,
      strategyCanAutoApplyTargetChange: false,
      strategyCanTriggerTargetChangeAlone: false,
      strategyCompletionReasonsInclude: ['strategy_completion_criteria_satisfied'],
    },
  },
  {
    scenarioId: 'strategy_terminal_cooldown_prevents_next_day_restart',
    description: 'A completed strategy with unchanged context and evidence should stay terminal on the next day.',
    scope: ['engine', 'strategy', 'lifecycle'],
    engineSteps: [
      buildEngineInput({
        profile: BASE_CUT_PROFILE,
        activeTarget: CUT_TARGET,
        dailyLogs: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 } }),
        weightHistory: [],
      }),
      ({ lastEngineOutput }) => ({
        ...buildEngineInput({
          profile: BASE_CUT_PROFILE,
          activeTarget: CUT_TARGET,
          dailyLogs: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 } }),
          weightHistory: [],
          todayKey: '2026-04-15',
        }),
        previousStrategy: {
          ...lastEngineOutput.strategy,
          status: 'completed',
          lifecycle: {
            ...lastEngineOutput.strategy.lifecycle,
            event: 'completed',
            terminalOnDayKey: '2026-04-14',
            reeligibleOnDayKey: '2026-04-21',
            terminalEvidenceFingerprint: lastEngineOutput.strategy.source.evidenceFingerprint,
            terminalMaterialEvidenceFingerprint:
              lastEngineOutput.strategy.source.materialEvidenceFingerprint,
            lastEvaluatedDayKey: '2026-04-14',
            completion: {
              isComplete: true,
              completedOnDayKey: '2026-04-14',
              satisfiedCriterionIds: lastEngineOutput.strategy.successCriteria
                .filter((criterion) => criterion.trackingMode !== 'advisory')
                .map((criterion) => criterion.id),
              pendingCriterionIds: [],
              reasons: ['strategy_completion_criteria_satisfied'],
            },
          },
        },
      }),
    ],
    expected: {
      primaryRecommendationType: 'improve_logging_first',
      strategyStatus: 'completed',
      strategyPrimaryObjective: 'improve_logging_consistency',
      strategyLifecycleEvent: 'completed',
      strategyLifecycleReasonsInclude: ['strategy_terminal_cooldown_active'],
      strategyCanAutoApplyTargetChange: false,
      strategyCanTriggerTargetChangeAlone: false,
    },
  },

  {
    scenarioId: 'strategy_terminal_rolling_window_does_not_restart',
    description: 'A completed strategy should remain terminal when the canonical coaching window advances without a material coaching change.',
    scope: ['engine', 'strategy', 'lifecycle', 'rangeIsolation'],
    engineSteps: [
      buildEngineInput({
        profile: BASE_CUT_PROFILE,
        activeTarget: CUT_TARGET,
        dailyLogs: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 } }),
        weightHistory: [],
      }),
      ({ lastEngineOutput }) => ({
        ...buildEngineInput({
          profile: BASE_CUT_PROFILE,
          activeTarget: CUT_TARGET,
          dailyLogs: buildRepeatedLoggedDays({
            count: 4,
            startDay: 2,
            totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 },
          }),
          weightHistory: [],
          dateRange: { startDate: '2026-04-02', endDate: '2026-04-15' },
          todayKey: '2026-04-15',
        }),
        previousStrategy: {
          ...lastEngineOutput.strategy,
          status: 'completed',
          lifecycle: {
            ...lastEngineOutput.strategy.lifecycle,
            event: 'completed',
            terminalOnDayKey: '2026-04-14',
            reeligibleOnDayKey: '2026-04-21',
            terminalEvidenceFingerprint: lastEngineOutput.strategy.source.evidenceFingerprint,
            terminalMaterialEvidenceFingerprint:
              lastEngineOutput.strategy.source.materialEvidenceFingerprint,
            lastEvaluatedDayKey: '2026-04-14',
            completion: {
              isComplete: true,
              completedOnDayKey: '2026-04-14',
              satisfiedCriterionIds: lastEngineOutput.strategy.successCriteria
                .filter((criterion) => criterion.trackingMode !== 'advisory')
                .map((criterion) => criterion.id),
              pendingCriterionIds: [],
              reasons: ['strategy_completion_criteria_satisfied'],
            },
          },
        },
      }),
    ],
    expected: {
      primaryRecommendationType: 'improve_logging_first',
      strategyStatus: 'completed',
      strategyPrimaryObjective: 'improve_logging_consistency',
      strategyLifecycleEvent: 'completed',
      strategyLifecycleReasonsInclude: ['strategy_terminal_cooldown_active'],
      strategyCanAutoApplyTargetChange: false,
      strategyCanTriggerTargetChangeAlone: false,
    },
  },
  {
    scenarioId: 'strategy_terminal_material_target_change_reeligible',
    description: 'A completed strategy should become eligible again when the active target identity materially changes.',
    scope: ['engine', 'strategy', 'lifecycle', 'targets'],
    engineSteps: [
      buildEngineInput({
        profile: BASE_CUT_PROFILE,
        activeTarget: { ...CUT_TARGET, targetId: 'target_v1' },
        dailyLogs: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 } }),
        weightHistory: [],
      }),
      ({ lastEngineOutput }) => ({
        ...buildEngineInput({
          profile: BASE_CUT_PROFILE,
          activeTarget: { ...CUT_TARGET, targetId: 'target_v2' },
          dailyLogs: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 } }),
          weightHistory: [],
          todayKey: '2026-04-15',
        }),
        previousStrategy: {
          ...lastEngineOutput.strategy,
          status: 'completed',
          lifecycle: {
            ...lastEngineOutput.strategy.lifecycle,
            event: 'completed',
            terminalOnDayKey: '2026-04-14',
            reeligibleOnDayKey: '2026-04-21',
            terminalEvidenceFingerprint: lastEngineOutput.strategy.source.evidenceFingerprint,
            terminalMaterialEvidenceFingerprint:
              lastEngineOutput.strategy.source.materialEvidenceFingerprint,
            lastEvaluatedDayKey: '2026-04-14',
          },
        },
      }),
    ],
    expected: {
      primaryRecommendationType: 'improve_logging_first',
      strategyStatus: 'active',
      strategyPrimaryObjective: 'improve_logging_consistency',
      strategyLifecycleEvent: 'replaced',
      strategyReasonsInclude: ['strategy_terminal_context_changed'],
      strategyCanAutoApplyTargetChange: false,
      strategyCanTriggerTargetChangeAlone: false,
    },
  },

  {
    scenarioId: 'strategy_terminal_program_phase_change_reeligible',
    description: 'A completed strategy should become eligible again when the active program phase materially changes.',
    scope: ['engine', 'strategy', 'lifecycle', 'programPhase'],
    engineSteps: [
      buildEngineInput({
        profile: BASE_CUT_PROFILE,
        activeTarget: CUT_TARGET,
        dailyLogs: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 } }),
        weightHistory: [],
        programPhase: { id: 'phase_v1', type: 'cut' },
      }),
      ({ lastEngineOutput }) => ({
        ...buildEngineInput({
          profile: BASE_CUT_PROFILE,
          activeTarget: CUT_TARGET,
          dailyLogs: buildRepeatedLoggedDays({ count: 4, totals: { kcal: 1900, proteinG: 155, carbsG: 195, fatG: 58 } }),
          weightHistory: [],
          programPhase: { id: 'phase_v2', type: 'maintenance' },
          todayKey: '2026-04-15',
        }),
        previousStrategy: {
          ...lastEngineOutput.strategy,
          status: 'completed',
          lifecycle: {
            ...lastEngineOutput.strategy.lifecycle,
            event: 'completed',
            terminalOnDayKey: '2026-04-14',
            reeligibleOnDayKey: '2026-04-21',
            terminalEvidenceFingerprint: lastEngineOutput.strategy.source.evidenceFingerprint,
            terminalMaterialEvidenceFingerprint:
              lastEngineOutput.strategy.source.materialEvidenceFingerprint,
            lastEvaluatedDayKey: '2026-04-14',
          },
        },
      }),
    ],
    expected: {
      primaryRecommendationType: 'improve_logging_first',
      strategyStatus: 'active',
      strategyPrimaryObjective: 'improve_logging_consistency',
      strategyLifecycleEvent: 'replaced',
      strategyReasonsInclude: ['strategy_terminal_context_changed'],
      strategyCanAutoApplyTargetChange: false,
      strategyCanTriggerTargetChangeAlone: false,
    },
  },
  {
    scenarioId: 'strategy_conflict_suppression_preserves_distinct_warning',
    description: 'Shared strategy suppression should remove duplicate logging guidance while preserving a distinct weekend warning.',
    scope: ['engine', 'strategy', 'insights', 'presentation'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: CUT_TARGET,
      dailyLogs: lowCoverageWeekendPatternLogs,
      weightHistory: [],
    }),
    strategySurfaceInput: ({ engineOutput }) => ({
      insights: {
        historyDays: lowCoverageWeekendPatternLogs,
        activeTarget: CUT_TARGET,
        range: SCENARIO_RANGE,
        engineOutput,
      },
    }),
    expected: {
      primaryRecommendationType: 'improve_logging_first',
      strategyStatus: 'active',
      strategyPrimaryObjective: 'improve_logging_consistency',
      insightsSuppressedAnalysisIdsInclude: ['insights-logging-consistency'],
      insightsRetainedAnalysisIdsInclude: ['insights-weekend-pattern'],
      insightsRetainedToneById: { 'insights-weekend-pattern': 'warning' },
      strategyCanAutoApplyTargetChange: false,
      strategyCanTriggerTargetChangeAlone: false,
    },
  },
  {
    scenarioId: 'strategy_memory_support_is_advisory_not_completion_gate',
    description: 'Mature durable memory may support a strategy, but its criterion should remain advisory rather than blocking lifecycle completion.',
    scope: ['engine', 'strategy', 'memory', 'lifecycle'],
    engineInput: buildEngineInput({
      profile: BASE_CUT_PROFILE,
      activeTarget: CUT_TARGET,
      dailyLogs: weekendPatternLogs,
      weightHistory: buildWeightHistory(STEADY_DOWN_WEIGHTS),
    }),
    expected: {
      strategyStatus: 'active',
      strategyAdvisoryCriteriaMinimum: 1,
      strategyCanAutoApplyTargetChange: false,
      strategyCanTriggerTargetChangeAlone: false,
      memoryCanTriggerTargetChangeAlone: false,
    },
  },
  {
    scenarioId: 'projection_aggressive_timeline_flags_realism',
    description: 'Projection should continue flagging an unrealistic target-date timeline without needing UI logic.',
    scope: ['projection'],
    projectionInput: {
      sex: 'male',
      age: 36,
      heightCm: 180,
      currentWeightKg: 80,
      targetWeightKg: 70,
      activityLevel: 'moderate',
      goal: 'cut',
      planningMode: 'targetDate',
      targetDate: '2026-05-15',
      calories: 1800,
      macroMode: 'grams',
      proteinInput: 170,
      carbsInput: 150,
      fatInput: 55,
      execution: 90,
      recoveryQuality: 75,
    },
    expected: {
      projectionTargetDateRealismLabel: 'Very aggressive',
      projectionInsightTitlesInclude: ['Projection outlook'],
      projectionAdaptiveTimelineLabel: 'aggressive',
      projectionChartMinimumPoints: 2,
    },
  },
]);

export function getBrainScenarioById(scenarioId = '') {
  return brainScenarioCatalog.find((scenario) => scenario.scenarioId === scenarioId) || null;
}

export const brainScenarioMetadata = Object.freeze({
  range: SCENARIO_RANGE,
  todayKey: SCENARIO_TODAY_KEY,
  scenarioCount: brainScenarioCatalog.length,
});
