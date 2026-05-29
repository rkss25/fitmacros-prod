const MIN_READY_LOGGED_DAYS = 7;
const MIN_OBSERVATION_LOGGED_DAYS = 3;
const MIN_WEEKLY_COVERAGE_PERCENT = 70;
const MIN_PHASE_REVIEW_DAYS = 28;
const MIN_PHASE_OBSERVATION_DAYS = 14;
const STRONG_SCORE_PERCENT = 80;
const REPEATED_DIRECTION_DAYS = 3;

function toFiniteNumber(value, fallback = 0) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

function round(value, precision = 0) {
  const factor = 10 ** precision;
  return Math.round(toFiniteNumber(value) * factor) / factor;
}

function normalizeString(value = '') {
  return String(value || '').trim();
}

function getLoggedSeriesDays(behavior = null) {
  return Array.isArray(behavior?.dailySeries)
    ? behavior.dailySeries.filter((day) => day?.isLogged)
    : [];
}

function getRangeContext(context = null, behavior = null) {
  return context?.range || behavior?.rangeContext || {};
}

function getProgramPhaseContext(context = null) {
  return context?.programPhase || {};
}

function getTargetContext(context = null, targets = null) {
  return context?.target || {
    active: targets?.active || null,
    recommended: targets?.recommended || null,
    hasActiveTarget: Boolean(targets?.active?.kcal),
    hasRecommendedTarget: Boolean(targets?.recommended?.kcal),
    hasHistoricalSnapshots: false,
    snapshotCoveragePercent: 0,
  };
}

function getExpectedWeightTrend(context = null) {
  return normalizeString(context?.programPhase?.expectedWeightTrend);
}

function getOppositeDirection(direction = '') {
  if (direction === 'up') return 'down';
  if (direction === 'down') return 'up';
  return '';
}

function getMatchedDirectionCount(loggedSeriesDays = [], direction = '') {
  if (!direction) return 0;
  return loggedSeriesDays.filter((day) => day?.calorieAdherenceDirection === direction).length;
}

function buildRecurringIssueSignals({ behavior = null, context = null } = {}) {
  const loggedSeriesDays = getLoggedSeriesDays(behavior);
  const issueSignals = [];
  const expectedWeightTrend = getExpectedWeightTrend(context);
  const expectedCalorieDirection = expectedWeightTrend === 'up'
    ? 'under'
    : expectedWeightTrend === 'down'
      ? 'over'
      : '';
  const repeatedExpectedConflictDays = getMatchedDirectionCount(loggedSeriesDays, expectedCalorieDirection);
  const repeatedOverDays = getMatchedDirectionCount(loggedSeriesDays, 'over');
  const repeatedUnderDays = getMatchedDirectionCount(loggedSeriesDays, 'under');

  if (repeatedExpectedConflictDays >= REPEATED_DIRECTION_DAYS && expectedCalorieDirection) {
    issueSignals.push({
      id: `phase.calorie_direction.${expectedCalorieDirection}`,
      category: 'phaseAlignment',
      severity: 'watch',
      evidence: {
        matchedDays: repeatedExpectedConflictDays,
        loggedDays: loggedSeriesDays.length,
        expectedWeightTrend,
      },
      summary: expectedCalorieDirection === 'over'
        ? 'Several logged days are running above target during a phase that expects downward pressure.'
        : 'Several logged days are running below target during a phase that expects upward pressure.',
    });
  }

  if (!expectedCalorieDirection && repeatedOverDays >= REPEATED_DIRECTION_DAYS) {
    issueSignals.push({
      id: 'calories.repeated_over_target',
      category: 'calories',
      severity: 'watch',
      evidence: {
        matchedDays: repeatedOverDays,
        loggedDays: loggedSeriesDays.length,
      },
      summary: 'Several logged days are repeatedly finishing above target.',
    });
  }

  if (!expectedCalorieDirection && repeatedUnderDays >= REPEATED_DIRECTION_DAYS) {
    issueSignals.push({
      id: 'calories.repeated_under_target',
      category: 'calories',
      severity: 'info',
      evidence: {
        matchedDays: repeatedUnderDays,
        loggedDays: loggedSeriesDays.length,
      },
      summary: 'Several logged days are repeatedly finishing below target.',
    });
  }

  return issueSignals;
}

function buildImprovementSignals({ behavior = null, context = null, progress = null } = {}) {
  const rangeContext = getRangeContext(context, behavior);
  const programPhaseContext = getProgramPhaseContext(context);
  const loggedDays = toFiniteNumber(rangeContext.loggedDays);
  const signals = [];
  const coverage = toFiniteNumber(rangeContext.coverage);
  const consistencyScore = toFiniteNumber(behavior?.calorieConsistency?.score, -1);
  const adherenceScore = toFiniteNumber(behavior?.calorieAdherence?.score, -1);
  const expectedWeightTrend = normalizeString(programPhaseContext.expectedWeightTrend);
  const actualWeightTrend = normalizeString(progress?.weightTrend?.direction);

  if (loggedDays >= MIN_READY_LOGGED_DAYS && coverage >= MIN_WEEKLY_COVERAGE_PERCENT) {
    signals.push({
      id: 'logging.coverage.ready',
      category: 'loggingCoverage',
      strength: 'moderate',
      evidence: { loggedDays, coverage },
      summary: 'Logging coverage is strong enough for recurring coaching checks.',
    });
  }

  if (consistencyScore >= STRONG_SCORE_PERCENT) {
    signals.push({
      id: 'calories.consistency.strong',
      category: 'consistency',
      strength: 'moderate',
      evidence: { score: round(consistencyScore, 1) },
      summary: 'Calorie consistency is stable enough to compare against longer-term outcomes.',
    });
  }

  if (adherenceScore >= STRONG_SCORE_PERCENT) {
    signals.push({
      id: 'calories.adherence.strong',
      category: 'adherence',
      strength: 'moderate',
      evidence: { score: round(adherenceScore, 1) },
      summary: 'Calorie adherence is strong enough to treat as a meaningful execution signal.',
    });
  }

  if (
    expectedWeightTrend
    && progress?.weightTrend?.ready
    && actualWeightTrend
    && (actualWeightTrend === expectedWeightTrend || (expectedWeightTrend === 'flat' && ['flat', 'slight_down', 'slight_up'].includes(actualWeightTrend)))
  ) {
    signals.push({
      id: 'weight_trend.phase_aligned',
      category: 'weightTrend',
      strength: 'moderate',
      evidence: { expectedDirection: expectedWeightTrend, actualDirection: actualWeightTrend },
      summary: 'Weight trend is aligned with the active phase expectation.',
    });
  }

  return signals;
}

function buildPlateauRisk({ behavior = null, context = null, progress = null } = {}) {
  const rangeContext = getRangeContext(context, behavior);
  const programPhaseContext = getProgramPhaseContext(context);
  const loggedDays = toFiniteNumber(rangeContext.loggedDays);
  const consistencyScore = toFiniteNumber(behavior?.calorieConsistency?.score, 0);
  const adherenceScore = toFiniteNumber(behavior?.calorieAdherence?.score, 0);
  const expectedDirection = normalizeString(programPhaseContext.expectedWeightTrend);
  const actualDirection = normalizeString(progress?.weightTrend?.direction);
  const hasUsefulWeightTrend = Boolean(progress?.weightTrend?.ready && actualDirection);
  const reasons = [];

  if (loggedDays < MIN_READY_LOGGED_DAYS || !hasUsefulWeightTrend || !expectedDirection || expectedDirection === 'flat') {
    return {
      status: 'unknown',
      confidence: 'low',
      reasons: ['needs_more_logged_days_or_weight_trend'],
    };
  }

  const oppositeDirection = getOppositeDirection(expectedDirection);
  const executionLooksStrong = consistencyScore >= STRONG_SCORE_PERCENT && adherenceScore >= STRONG_SCORE_PERCENT;

  if (executionLooksStrong && actualDirection === 'flat') {
    reasons.push('strong_execution_but_flat_weight_trend');
  }

  if (oppositeDirection && actualDirection === oppositeDirection) {
    reasons.push('weight_trend_opposes_phase_direction');
  }

  if (!reasons.length) {
    return {
      status: 'low',
      confidence: 'medium',
      reasons: ['weight_trend_not_showing_plateau_pressure'],
    };
  }

  return {
    status: reasons.includes('weight_trend_opposes_phase_direction') ? 'elevated' : 'watch',
    confidence: executionLooksStrong ? 'medium' : 'low',
    reasons,
  };
}

function buildPhaseTransitionReadiness({ behavior = null, context = null, progress = null } = {}) {
  const rangeContext = getRangeContext(context, behavior);
  const programPhaseContext = getProgramPhaseContext(context);
  const durationDaysSoFar = toFiniteNumber(programPhaseContext.durationDaysSoFar);
  const loggedDays = toFiniteNumber(rangeContext.loggedDays);
  const coverage = toFiniteNumber(rangeContext.coverage);
  const reasons = [];

  if (!programPhaseContext.hasActivePhase) {
    return {
      status: 'not_applicable',
      confidence: 'none',
      reasons: ['no_active_program_phase'],
    };
  }

  if (durationDaysSoFar < MIN_PHASE_OBSERVATION_DAYS) {
    return {
      status: 'too_early',
      confidence: 'low',
      reasons: ['phase_is_still_early'],
    };
  }

  if (loggedDays < MIN_READY_LOGGED_DAYS || coverage < MIN_WEEKLY_COVERAGE_PERCENT) {
    reasons.push('needs_better_recent_logging_coverage');
  }

  if (!progress?.weightTrend?.ready) {
    reasons.push('needs_weight_trend_confirmation');
  }

  if (durationDaysSoFar >= MIN_PHASE_REVIEW_DAYS && !reasons.length) {
    return {
      status: 'review_ready',
      confidence: 'medium',
      reasons: ['phase_has_enough_duration_and_evidence_for_review'],
    };
  }

  return {
    status: 'monitor',
    confidence: reasons.length ? 'low' : 'medium',
    reasons: reasons.length ? reasons : ['phase_has_enough_history_to_monitor'],
  };
}

function buildCoachingCadence({ behavior = null, context = null, progress = null } = {}) {
  const rangeContext = getRangeContext(context, behavior);
  const loggedDays = toFiniteNumber(rangeContext.loggedDays);
  const coverage = toFiniteNumber(rangeContext.coverage);
  const confidence = normalizeString(rangeContext.confidence || 'none');
  const weightTrendReady = Boolean(progress?.weightTrend?.ready);
  const reasons = [];

  if (loggedDays < MIN_OBSERVATION_LOGGED_DAYS) {
    return {
      mode: 'not_ready',
      recommendedCadenceDays: 0,
      confidence: 'none',
      reasons: ['needs_at_least_three_logged_days'],
    };
  }

  if (loggedDays < MIN_READY_LOGGED_DAYS || coverage < MIN_WEEKLY_COVERAGE_PERCENT || ['none', 'low'].includes(confidence)) {
    if (loggedDays < MIN_READY_LOGGED_DAYS) reasons.push('needs_more_logged_days');
    if (coverage < MIN_WEEKLY_COVERAGE_PERCENT) reasons.push('needs_better_range_coverage');
    if (['none', 'low'].includes(confidence)) reasons.push('range_confidence_is_still_low');

    return {
      mode: 'observe',
      recommendedCadenceDays: 14,
      confidence: 'low',
      reasons,
    };
  }

  return {
    mode: weightTrendReady ? 'weekly_check_in' : 'weekly_logging_review',
    recommendedCadenceDays: 7,
    confidence: weightTrendReady ? 'medium' : 'low',
    reasons: weightTrendReady
      ? ['range_and_weight_trend_ready_for_weekly_review']
      : ['range_ready_but_weight_trend_still_missing'],
  };
}

function buildDataReadiness({ behavior = null, context = null, progress = null, targets = null } = {}) {
  const rangeContext = getRangeContext(context, behavior);
  const targetContext = getTargetContext(context, targets);
  const programPhaseContext = getProgramPhaseContext(context);
  const missingCapabilities = [];
  const loggedDays = toFiniteNumber(rangeContext.loggedDays);
  const coverage = toFiniteNumber(rangeContext.coverage);

  if (loggedDays < MIN_READY_LOGGED_DAYS) missingCapabilities.push('more_logged_days');
  if (coverage < MIN_WEEKLY_COVERAGE_PERCENT) missingCapabilities.push('higher_recent_logging_coverage');
  if (!progress?.weightTrend?.ready) missingCapabilities.push('weight_trend_confirmation');
  if (!targetContext.hasHistoricalSnapshots) missingCapabilities.push('historical_target_snapshot_coverage');
  if (!programPhaseContext.hasActivePhase) missingCapabilities.push('active_program_phase_context');

  return {
    hasRangeContext: Boolean(rangeContext.startDate && rangeContext.endDate),
    hasTargetContext: Boolean(targetContext.hasActiveTarget || targetContext.hasRecommendedTarget),
    hasProgramPhaseContext: Boolean(programPhaseContext.hasActivePhase),
    hasWeightTrend: Boolean(progress?.weightTrend?.ready),
    hasEnoughLoggedDays: loggedDays >= MIN_READY_LOGGED_DAYS,
    hasEnoughCoverage: coverage >= MIN_WEEKLY_COVERAGE_PERCENT,
    missingCapabilities,
  };
}

function buildPersistenceReadiness() {
  return {
    newFieldsRequired: false,
    schemaChangeRequired: false,
    notes: [
      'PI-6 does not require new persisted fields.',
      'Future coaching memory should be documented with read compatibility and Firestore rules before any schema change.',
    ],
  };
}

function getOverallReadinessStatus({ cadence = null, dataReadiness = null } = {}) {
  if (cadence?.mode === 'not_ready') return 'not_ready';
  if (!dataReadiness?.hasEnoughLoggedDays || !dataReadiness?.hasEnoughCoverage) return 'observe';
  if (!dataReadiness?.hasWeightTrend) return 'range_ready';
  return 'coaching_ready';
}

function getReadinessScore({ dataReadiness = null, improvementSignals = [], recurringIssues = [], plateauRisk = null } = {}) {
  let score = 0;

  if (dataReadiness?.hasRangeContext) score += 15;
  if (dataReadiness?.hasTargetContext) score += 15;
  if (dataReadiness?.hasEnoughLoggedDays) score += 20;
  if (dataReadiness?.hasEnoughCoverage) score += 15;
  if (dataReadiness?.hasWeightTrend) score += 20;
  if (dataReadiness?.hasProgramPhaseContext) score += 10;
  if (improvementSignals.length) score += 5;
  if (recurringIssues.length) score -= 5;
  if (plateauRisk?.status === 'elevated') score -= 10;

  return Math.max(0, Math.min(100, score));
}

export function buildLongTermCoachingReadiness({
  behavior = null,
  context = null,
  progress = null,
  targets = null,
} = {}) {
  const cadence = buildCoachingCadence({ behavior, context, progress });
  const recurringIssues = buildRecurringIssueSignals({ behavior, context });
  const improvementSignals = buildImprovementSignals({ behavior, context, progress });
  const plateauRisk = buildPlateauRisk({ behavior, context, progress });
  const phaseTransition = buildPhaseTransitionReadiness({ behavior, context, progress });
  const dataReadiness = buildDataReadiness({ behavior, context, progress, targets });
  const persistence = buildPersistenceReadiness();
  const readinessScore = getReadinessScore({
    dataReadiness,
    improvementSignals,
    recurringIssues,
    plateauRisk,
  });

  return {
    status: getOverallReadinessStatus({ cadence, dataReadiness }),
    readinessScore,
    cadence,
    signals: {
      recurringIssues,
      improvementSignals,
      plateauRisk,
      phaseTransition,
    },
    dataReadiness,
    persistence,
  };
}
