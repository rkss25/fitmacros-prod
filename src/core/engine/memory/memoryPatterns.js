import {
  buildEngineRangeContext,
  resolveEngineDayTarget,
} from '../dailyContext/dailyContext.js';
import { getRecurringPatternSignals } from '../brainKernel/recurringPatterns.js';
import {
  BRAIN_MEMORY_CLASSIFICATIONS,
  BRAIN_MEMORY_STATUSES,
  BRAIN_MEMORY_TYPES,
  createBrainMemoryItem,
} from './memoryTypes.js';
import { buildMemoryDataQuality, scoreMemoryPattern } from './memoryScoring.js';

function isWeekendDay(dayKey = '') {
  if (!dayKey) return false;
  const weekday = new Date(`${dayKey}T12:00:00Z`).getUTCDay();
  return weekday === 5 || weekday === 6;
}

function getWeekKey(dayKey = '') {
  if (!dayKey) return '';
  const date = new Date(`${dayKey}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return '';
  const weekday = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() - weekday + 1);
  return date.toISOString().slice(0, 10);
}

function getDistinctWeeks(dayKeys = []) {
  return new Set((Array.isArray(dayKeys) ? dayKeys : []).map(getWeekKey).filter(Boolean)).size;
}

function getRecentKeys(dayKeys = []) {
  const sorted = Array.from(new Set((Array.isArray(dayKeys) ? dayKeys : []).filter(Boolean))).sort();
  if (!sorted.length) return [];
  const recentCount = Math.min(7, Math.max(3, Math.ceil(sorted.length * 0.35)));
  return sorted.slice(-recentCount);
}

function getTargetSignature(target = null) {
  if (!target) return '';
  return [target.kcal, target.proteinG, target.carbsG, target.fatG, target.goal]
    .map((value) => String(value ?? ''))
    .join(':');
}

function countTargetChanges(days = [], activeTarget = null) {
  const signatures = Array.from(new Set(
    (Array.isArray(days) ? days : [])
      .filter((day) => day?.isLogged)
      .map((day) => getTargetSignature(resolveEngineDayTarget(day, activeTarget)))
      .filter(Boolean)
  ));
  return Math.max(signatures.length - 1, 0);
}

function countPhaseChanges(programPhase = null, startDate = '', endDate = '') {
  const phases = Array.isArray(programPhase?.phases) ? programPhase.phases : [];
  const overlapping = phases.filter((phase) => {
    const start = String(phase?.startDayKey || '').trim();
    const end = String(phase?.endDayKey || '').trim();
    if (!start) return false;
    if (endDate && start > endDate) return false;
    if (startDate && end && end < startDate) return false;
    return true;
  });
  return Math.max(overlapping.length - 1, 0);
}

function buildDayFacts(rangeContext = null, activeTarget = null) {
  return (rangeContext?.days || []).map((day) => {
    const target = resolveEngineDayTarget(day, activeTarget);
    const totals = day?.totals || {};
    const targetKcal = Number(target?.kcal || 0);
    const targetProtein = Number(target?.proteinG || 0);
    const actualKcal = Number(totals?.kcal || 0);
    const actualProtein = Number(totals?.proteinG || 0);
    const calorieDelta = targetKcal > 0 ? actualKcal - targetKcal : null;
    const proteinRatio = targetProtein > 0 ? actualProtein / targetProtein : null;
    const recurring = getRecurringPatternSignals({
      totals,
      activeTarget: target,
      dayId: day?.dayId,
      mode: 'history',
    });

    return {
      dayKey: day?.dayId || '',
      isLogged: Boolean(day?.isLogged),
      isWeekend: isWeekendDay(day?.dayId || ''),
      target,
      totals,
      calorieDelta,
      proteinRatio,
      recurring,
      calorieWithinTargetBand: Boolean(
        day?.isLogged &&
        targetKcal > 0 &&
        Math.abs(calorieDelta) <= Math.max(100, targetKcal * 0.08)
      ),
      proteinMet: Boolean(
        day?.isLogged &&
        targetProtein > 0 &&
        proteinRatio >= 0.9 &&
        proteinRatio <= 1.25
      ),
      proteinMiss: Boolean(
        day?.isLogged &&
        targetProtein > 0 &&
        (proteinRatio < 0.8 || targetProtein - actualProtein >= 20)
      ),
    };
  });
}

function buildPatternItem({
  type,
  classification,
  eligibleFacts = [],
  supportingFacts = [],
  evidenceWindow,
  dataQuality,
  requiredOccurrences = 3,
  requiredWeeks = 2,
  requiredRate = 30,
  allowFoodPattern = true,
  reasons = [],
  payload = null,
} = {}) {
  const eligibleDayKeys = eligibleFacts.map((fact) => fact.dayKey).filter(Boolean);
  const supportingDayKeys = supportingFacts.map((fact) => fact.dayKey).filter(Boolean);
  const recentKeys = new Set(getRecentKeys(eligibleDayKeys));
  const recentEligibleFacts = eligibleFacts.filter((fact) => recentKeys.has(fact.dayKey));
  const supportingSet = new Set(supportingDayKeys);
  const recentSupportingFacts = recentEligibleFacts.filter((fact) => supportingSet.has(fact.dayKey));
  const contradictingDayKeys = recentEligibleFacts
    .filter((fact) => !supportingSet.has(fact.dayKey))
    .map((fact) => fact.dayKey);
  const distinctWeeks = getDistinctWeeks(supportingDayKeys);
  const scored = scoreMemoryPattern({
    occurrences: supportingFacts.length,
    eligibleOccurrences: eligibleFacts.length,
    distinctWeeks,
    dataQualityScore: dataQuality?.score || 0,
    recentSupporting: recentSupportingFacts.length,
    recentEligible: recentEligibleFacts.length,
    requiredOccurrences,
    requiredWeeks,
    requiredRate,
    classification,
  });
  let status = scored.status;
  const combinedReasons = [...reasons, ...scored.reasons];

  if (!allowFoodPattern && classification !== BRAIN_MEMORY_CLASSIFICATIONS.context) {
    status = BRAIN_MEMORY_STATUSES.insufficient;
    combinedReasons.push('memory_food_pattern_blocked_by_data_quality');
  }

  if (status === BRAIN_MEMORY_STATUSES.insufficient && supportingFacts.length < 2) {
    return null;
  }

  return createBrainMemoryItem({
    type,
    classification,
    status,
    direction: scored.direction,
    occurrences: supportingFacts.length,
    eligibleOccurrences: eligibleFacts.length,
    occurrenceRate: scored.occurrenceRate,
    distinctWeeks,
    confidence: status === BRAIN_MEMORY_STATUSES.insufficient ? 'none' : scored.confidence,
    confidenceScore: status === BRAIN_MEMORY_STATUSES.insufficient ? 0 : scored.confidenceScore,
    evidenceWindow,
    evidenceIds: [`evidence.memory.${type}`],
    signalIds: [`signal.memory.${type}`],
    supportingDayKeys,
    contradictingDayKeys,
    reasons: Array.from(new Set(combinedReasons)),
    payload: {
      ...payload,
      recentRate: scored.recentRate,
      recentContradictionRate: scored.recentContradictionRate,
    },
    canInformFutureGuidance: status === BRAIN_MEMORY_STATUSES.active,
    canInfluenceGuidance: status === BRAIN_MEMORY_STATUSES.active,
  });
}

function buildProgramPhaseResponseItem({
  rangeContext,
  programPhase,
  progress,
  execution,
  evidenceWindow,
  dataQuality,
} = {}) {
  const phase = programPhase?.active;
  const phaseType = String(phase?.phaseType || '').trim();
  const direction = String(progress?.weightTrend?.direction || '').trim();
  const trendReady = Boolean(progress?.weightTrend?.ready);
  const loggedDayKeys = (rangeContext?.days || [])
    .filter((day) => day?.isLogged)
    .map((day) => day.dayId)
    .filter(Boolean);

  if (!phaseType || !trendReady || loggedDayKeys.length < 7) return null;

  const expectedDirection = phaseType === 'cut'
    ? 'down'
    : phaseType === 'gain'
      ? 'up'
      : 'flat';
  const aligned = direction === expectedDirection;
  const classification = aligned
    ? BRAIN_MEMORY_CLASSIFICATIONS.strength
    : BRAIN_MEMORY_CLASSIFICATIONS.risk;
  const distinctWeeks = getDistinctWeeks(loggedDayKeys);
  const confidenceScore = Math.min(
    Number(dataQuality?.score || 0),
    execution?.reliability?.canUseActualIntake ? 80 : 55
  );
  const status = distinctWeeks >= 2 && confidenceScore >= 55
    ? BRAIN_MEMORY_STATUSES.active
    : BRAIN_MEMORY_STATUSES.emerging;

  return createBrainMemoryItem({
    type: BRAIN_MEMORY_TYPES.programPhaseResponse,
    classification,
    status,
    direction: aligned ? 'aligned' : 'misaligned',
    occurrences: loggedDayKeys.length,
    eligibleOccurrences: loggedDayKeys.length,
    occurrenceRate: 100,
    distinctWeeks,
    confidenceScore,
    evidenceWindow,
    evidenceIds: [`evidence.memory.${BRAIN_MEMORY_TYPES.programPhaseResponse}`],
    signalIds: [`signal.memory.${BRAIN_MEMORY_TYPES.programPhaseResponse}`],
    supportingDayKeys: aligned ? loggedDayKeys : [],
    contradictingDayKeys: aligned ? [] : loggedDayKeys.slice(-Math.min(7, loggedDayKeys.length)),
    reasons: [
      `memory_program_phase:${phaseType}`,
      aligned ? 'memory_program_phase_response_aligned' : 'memory_program_phase_response_misaligned',
    ],
    payload: {
      phaseType,
      expectedWeightDirection: expectedDirection,
      observedWeightDirection: direction,
      executionBasis: execution?.reliability?.canUseActualIntake ? 'actual_logged_intake' : 'planned_target_fallback',
    },
    canInformFutureGuidance: false,
  });
}

function buildObservedTdeeMemoryItem({ metabolism, evidenceWindow } = {}) {
  if (metabolism?.status !== 'available' || !metabolism?.observedTdeeEstimate) return null;

  const confidenceScore = Math.min(Number(metabolism?.confidenceScore || 0), 55);
  return createBrainMemoryItem({
    type: BRAIN_MEMORY_TYPES.observedTdeePattern,
    classification: BRAIN_MEMORY_CLASSIFICATIONS.context,
    status: BRAIN_MEMORY_STATUSES.emerging,
    direction: 'single_window',
    occurrences: 1,
    eligibleOccurrences: 1,
    occurrenceRate: 100,
    distinctWeeks: Math.max(Math.ceil(Number(evidenceWindow?.days || 0) / 7), 1),
    confidence: confidenceScore >= 35 ? 'low' : 'very_low',
    confidenceScore,
    evidenceWindow,
    evidenceIds: [`evidence.memory.${BRAIN_MEMORY_TYPES.observedTdeePattern}`],
    signalIds: [`signal.memory.${BRAIN_MEMORY_TYPES.observedTdeePattern}`],
    reasons: ['memory_observed_tdee_requires_repeated_independent_windows'],
    payload: {
      formulaTdee: metabolism.formulaTdee,
      observedTdeeEstimate: metabolism.observedTdeeEstimate,
      differenceFromFormulaKcal: metabolism.differenceFromFormulaKcal,
      sourceConfidence: metabolism.confidence,
      recommendedUse: metabolism.recommendedUse,
    },
    canInformFutureGuidance: false,
  });
}

export function buildMemoryPatternState({
  dailyLogs = [],
  dateRange = null,
  todayKey = '',
  activeTarget = null,
  programPhase = null,
  progress = null,
  execution = null,
  metabolism = null,
} = {}) {
  const rangeContext = buildEngineRangeContext({ dailyLogs, dateRange, todayKey });
  const facts = buildDayFacts(rangeContext, activeTarget);
  const loggedFacts = facts.filter((fact) => fact.isLogged);
  const evidenceWindow = {
    startDate: rangeContext.startDate || '',
    endDate: rangeContext.endDate || '',
    label: rangeContext.rangeLabel || '',
    days: rangeContext.totalDays || 0,
  };
  const allDayKeys = facts.map((fact) => fact.dayKey).filter(Boolean);
  const distinctWeeks = getDistinctWeeks(allDayKeys);
  const targetChangeCount = countTargetChanges(rangeContext.days, activeTarget);
  const phaseChangeCount = countPhaseChanges(programPhase, rangeContext.startDate, rangeContext.endDate);
  const dataQuality = buildMemoryDataQuality({
    totalDays: rangeContext.totalDays,
    loggedDays: rangeContext.loggedDays,
    coverage: rangeContext.coverage,
    distinctWeeks,
    targetChangeCount,
    phaseChangeCount,
  });
  if (rangeContext.totalDays < 7) {
    return {
      rangeContext,
      evidenceWindow,
      dataQuality,
      items: [],
    };
  }

  const items = [];
  const push = (item) => {
    if (item) items.push(item);
  };

  push(buildPatternItem({
    type: BRAIN_MEMORY_TYPES.recurringLoggingGap,
    classification: BRAIN_MEMORY_CLASSIFICATIONS.risk,
    eligibleFacts: facts,
    supportingFacts: facts.filter((fact) => !fact.isLogged),
    evidenceWindow,
    dataQuality,
    requiredOccurrences: 3,
    requiredWeeks: 2,
    requiredRate: 25,
    allowFoodPattern: dataQuality.canJudgeLoggingPattern,
    reasons: ['memory_logging_gaps_reduce_coaching_reliability'],
  }));

  push(buildPatternItem({
    type: BRAIN_MEMORY_TYPES.recurringCalorieOvershoot,
    classification: BRAIN_MEMORY_CLASSIFICATIONS.risk,
    eligibleFacts: loggedFacts.filter((fact) => Number(fact?.target?.kcal || 0) > 0),
    supportingFacts: loggedFacts.filter((fact) => fact.recurring?.overTargetDay),
    evidenceWindow,
    dataQuality,
    allowFoodPattern: dataQuality.canJudgeFoodPatterns,
  }));

  const weekendEligible = loggedFacts.filter((fact) => fact.isWeekend && Number(fact?.target?.kcal || 0) > 0);
  push(buildPatternItem({
    type: BRAIN_MEMORY_TYPES.recurringWeekendDrift,
    classification: BRAIN_MEMORY_CLASSIFICATIONS.risk,
    eligibleFacts: weekendEligible,
    supportingFacts: weekendEligible.filter((fact) => fact.recurring?.weekendBreak),
    evidenceWindow,
    dataQuality,
    requiredOccurrences: 2,
    requiredWeeks: 2,
    requiredRate: 50,
    allowFoodPattern: dataQuality.canJudgeFoodPatterns,
  }));

  push(buildPatternItem({
    type: BRAIN_MEMORY_TYPES.recurringProteinMiss,
    classification: BRAIN_MEMORY_CLASSIFICATIONS.risk,
    eligibleFacts: loggedFacts.filter((fact) => Number(fact?.target?.proteinG || 0) > 0),
    supportingFacts: loggedFacts.filter((fact) => fact.proteinMiss),
    evidenceWindow,
    dataQuality,
    allowFoodPattern: dataQuality.canJudgeFoodPatterns,
  }));

  push(buildPatternItem({
    type: BRAIN_MEMORY_TYPES.recurringFatCrowding,
    classification: BRAIN_MEMORY_CLASSIFICATIONS.risk,
    eligibleFacts: loggedFacts.filter((fact) => Number(fact?.target?.fatG || 0) > 0),
    supportingFacts: loggedFacts.filter((fact) => fact.recurring?.fatCrowding),
    evidenceWindow,
    dataQuality,
    allowFoodPattern: dataQuality.canJudgeFoodPatterns,
  }));

  push(buildPatternItem({
    type: BRAIN_MEMORY_TYPES.stableTargetExecution,
    classification: BRAIN_MEMORY_CLASSIFICATIONS.strength,
    eligibleFacts: loggedFacts.filter((fact) => Number(fact?.target?.kcal || 0) > 0),
    supportingFacts: loggedFacts.filter((fact) => fact.calorieWithinTargetBand),
    evidenceWindow,
    dataQuality,
    requiredOccurrences: 5,
    requiredWeeks: 2,
    requiredRate: 70,
    allowFoodPattern: dataQuality.canJudgeFoodPatterns,
  }));

  push(buildPatternItem({
    type: BRAIN_MEMORY_TYPES.consistentProteinExecution,
    classification: BRAIN_MEMORY_CLASSIFICATIONS.strength,
    eligibleFacts: loggedFacts.filter((fact) => Number(fact?.target?.proteinG || 0) > 0),
    supportingFacts: loggedFacts.filter((fact) => fact.proteinMet),
    evidenceWindow,
    dataQuality,
    requiredOccurrences: 5,
    requiredWeeks: 2,
    requiredRate: 70,
    allowFoodPattern: dataQuality.canJudgeFoodPatterns,
  }));

  push(buildProgramPhaseResponseItem({
    rangeContext,
    programPhase,
    progress,
    execution,
    evidenceWindow,
    dataQuality,
  }));
  push(buildObservedTdeeMemoryItem({ metabolism, evidenceWindow }));

  return {
    rangeContext,
    evidenceWindow,
    dataQuality,
    items: items.sort((left, right) => {
      const statusOrder = { active: 0, emerging: 1, resolved: 2, insufficient: 3 };
      return (statusOrder[left.status] ?? 9) - (statusOrder[right.status] ?? 9)
        || Number(right.confidenceScore || 0) - Number(left.confidenceScore || 0)
        || String(left.type).localeCompare(String(right.type));
    }),
  };
}
