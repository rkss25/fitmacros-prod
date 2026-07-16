import {
  BRAIN_MEMORY_CLASSIFICATIONS,
  BRAIN_MEMORY_STATUSES,
  BRAIN_MEMORY_TYPES,
} from './memoryTypes.js';

export const BRAIN_MEMORY_GUIDANCE_VERSION = 'brain_memory_guidance_v1';

const GUIDANCE_ELIGIBLE_TYPES = new Set([
  BRAIN_MEMORY_TYPES.recurringWeekendDrift,
  BRAIN_MEMORY_TYPES.recurringCalorieOvershoot,
  BRAIN_MEMORY_TYPES.recurringProteinMiss,
  BRAIN_MEMORY_TYPES.recurringFatCrowding,
  BRAIN_MEMORY_TYPES.recurringLoggingGap,
  BRAIN_MEMORY_TYPES.stableTargetExecution,
  BRAIN_MEMORY_TYPES.consistentProteinExecution,
]);

const MEMORY_TYPE_PRIORITY = Object.freeze({
  [BRAIN_MEMORY_TYPES.recurringLoggingGap]: 100,
  [BRAIN_MEMORY_TYPES.recurringWeekendDrift]: 95,
  [BRAIN_MEMORY_TYPES.recurringFatCrowding]: 90,
  [BRAIN_MEMORY_TYPES.recurringProteinMiss]: 86,
  [BRAIN_MEMORY_TYPES.recurringCalorieOvershoot]: 82,
  [BRAIN_MEMORY_TYPES.stableTargetExecution]: 70,
  [BRAIN_MEMORY_TYPES.consistentProteinExecution]: 68,
});

const RECURRING_PATTERN_MEMORY_TYPE = Object.freeze({
  'weekend-break': BRAIN_MEMORY_TYPES.recurringWeekendDrift,
  'fat-carb-crowding': BRAIN_MEMORY_TYPES.recurringFatCrowding,
});

const RECOMMENDATION_MEMORY_TYPES = Object.freeze({
  improve_logging_first: [BRAIN_MEMORY_TYPES.recurringLoggingGap],
  consider_lowering_calories: [BRAIN_MEMORY_TYPES.recurringCalorieOvershoot],
  keep_current_target: [BRAIN_MEMORY_TYPES.stableTargetExecution],
});

function uniqueStrings(values = []) {
  return Array.from(new Set((Array.isArray(values) ? values : []).filter(Boolean).map(String)));
}

function getPatternPriority(pattern = {}) {
  return Number(MEMORY_TYPE_PRIORITY[pattern?.type] || 0)
    + Number(pattern?.confidenceScore || 0) / 10;
}

function sortPatterns(patterns = []) {
  return [...patterns].sort((left, right) => (
    getPatternPriority(right) - getPatternPriority(left)
    || String(left?.type || '').localeCompare(String(right?.type || ''))
  ));
}

function getMemoryPatterns(memory = null) {
  return Array.isArray(memory?.patterns) ? memory.patterns.filter(Boolean) : [];
}

function isGuidanceEligiblePattern(pattern = null) {
  return Boolean(
    pattern
    && pattern.status === BRAIN_MEMORY_STATUSES.active
    && pattern.canInformFutureGuidance
    && GUIDANCE_ELIGIBLE_TYPES.has(pattern.type)
  );
}

function getEvidenceRecords(memory = null, typeSet = new Set()) {
  return (memory?.evidence?.evidence || []).filter((record) => typeSet.has(record?.subject));
}

function getSignalRecords(memory = null, typeSet = new Set()) {
  return (memory?.evidence?.signals || []).filter((signal) => {
    const type = String(signal?.id || '').replace(/^signal\.memory\./, '');
    return typeSet.has(type);
  });
}

export function getMemoryTypeForRecurringPattern(patternType = '') {
  return RECURRING_PATTERN_MEMORY_TYPE[String(patternType || '').trim()] || '';
}

export function getBrainMemoryPattern(memory = null, type = '', statuses = null) {
  const allowedStatuses = Array.isArray(statuses) ? new Set(statuses) : null;
  return getMemoryPatterns(memory).find((pattern) => (
    pattern?.type === type
    && (!allowedStatuses || allowedStatuses.has(pattern?.status))
  )) || null;
}

export function buildBrainMemoryGuidance(memory = null) {
  const patterns = getMemoryPatterns(memory);
  const activePatterns = sortPatterns(patterns.filter(isGuidanceEligiblePattern));
  const resolvedPatterns = sortPatterns(patterns.filter((pattern) => (
    GUIDANCE_ELIGIBLE_TYPES.has(pattern?.type)
    && pattern?.status === BRAIN_MEMORY_STATUSES.resolved
  )));
  const activeRisks = activePatterns.filter((pattern) => pattern.classification === BRAIN_MEMORY_CLASSIFICATIONS.risk);
  const activeStrengths = activePatterns.filter((pattern) => pattern.classification === BRAIN_MEMORY_CLASSIFICATIONS.strength);
  const activeTypes = new Set(activePatterns.map((pattern) => pattern.type));
  const evidence = getEvidenceRecords(memory, activeTypes);
  const signals = getSignalRecords(memory, activeTypes);
  const hasLoggingGap = activeTypes.has(BRAIN_MEMORY_TYPES.recurringLoggingGap);

  return {
    version: BRAIN_MEMORY_GUIDANCE_VERSION,
    status: activePatterns.length ? 'available' : 'inactive',
    activePatternTypes: activePatterns.map((pattern) => pattern.type),
    resolvedPatternTypes: resolvedPatterns.map((pattern) => pattern.type),
    primaryRiskType: activeRisks[0]?.type || '',
    primaryStrengthType: activeStrengths[0]?.type || '',
    confidence: memory?.confidence || 'none',
    confidenceScore: Number(memory?.confidenceScore || 0),
    confidenceCap: hasLoggingGap ? 'low' : '',
    evidenceIds: uniqueStrings(evidence.map((record) => record.id)),
    signalIds: uniqueStrings(signals.map((signal) => signal.id)),
    evidence,
    signals,
    reasons: uniqueStrings([
      activePatterns.length ? 'memory_active_patterns_available_for_guidance' : 'memory_no_active_guidance_patterns',
      hasLoggingGap ? 'memory_logging_gap_caps_history_guidance_confidence' : '',
    ]),
    canInfluenceGuidance: activePatterns.length > 0,
    canTriggerTargetChangeAlone: false,
  };
}

export function resolveBrainMemoryGuidance(memory = null) {
  if (memory?.guidance?.version === BRAIN_MEMORY_GUIDANCE_VERSION) {
    return memory.guidance;
  }
  return buildBrainMemoryGuidance(memory);
}

function isWeekendDay(dayKey = '') {
  if (!dayKey) return false;
  const weekday = new Date(`${dayKey}T12:00:00Z`).getUTCDay();
  return weekday === 5 || weekday === 6;
}

function buildSurfaceMetadata(memory = null, patternTypes = []) {
  const typeSet = new Set(patternTypes.filter(Boolean));
  const evidence = getEvidenceRecords(memory, typeSet);
  const signals = getSignalRecords(memory, typeSet);
  return {
    memoryPatternTypes: Array.from(typeSet),
    memoryEvidenceIds: uniqueStrings(evidence.map((record) => record.id)),
    memorySignalIds: uniqueStrings(signals.map((signal) => signal.id)),
    memoryEvidence: evidence,
    memorySignals: signals,
  };
}

export function buildTodayMemoryGuidance({
  memory = null,
  remaining = {},
  state = 'open',
  todayDayId = '',
  recurringPattern = null,
} = {}) {
  const guidance = resolveBrainMemoryGuidance(memory);
  const activeTypes = new Set(guidance.activePatternTypes || []);
  const resolvedTypes = new Set(guidance.resolvedPatternTypes || []);
  const recurringMemoryType = getMemoryTypeForRecurringPattern(recurringPattern?.patternType);
  const suppressRecurringPattern = Boolean(recurringMemoryType && resolvedTypes.has(recurringMemoryType));
  const relevantTypes = [];
  const priorityBoosts = {};
  let preferredActionFamily = '';

  const currentFatCrowding = (
    state !== 'closed'
    && Number(remaining?.kcal || 0) > 100
    && Number(remaining?.fatG || 0) <= 15
  );
  if (
    activeTypes.has(BRAIN_MEMORY_TYPES.recurringFatCrowding)
    && currentFatCrowding
  ) {
    relevantTypes.push(BRAIN_MEMORY_TYPES.recurringFatCrowding);
    priorityBoosts['today-action-family'] = 6;
    priorityBoosts['today-fat-tight'] = 8;
    priorityBoosts['today-fat-over-constrained'] = 8;
    priorityBoosts['today-template-suggestion'] = 4;
    preferredActionFamily = 'lean_recovery';
  }

  const currentProteinGap = (
    Number(remaining?.kcal || 0) > 100
    && Number(remaining?.proteinG || 0) > 25
  );
  if (
    activeTypes.has(BRAIN_MEMORY_TYPES.recurringProteinMiss)
    && currentProteinGap
  ) {
    relevantTypes.push(BRAIN_MEMORY_TYPES.recurringProteinMiss);
    priorityBoosts['today-protein-gap'] = 8;
    priorityBoosts['today-open-protein-gap'] = 8;
    priorityBoosts['today-template-suggestion'] = Math.max(priorityBoosts['today-template-suggestion'] || 0, 4);
  }

  if (
    activeTypes.has(BRAIN_MEMORY_TYPES.recurringCalorieOvershoot)
    && state !== 'open'
  ) {
    relevantTypes.push(BRAIN_MEMORY_TYPES.recurringCalorieOvershoot);
    priorityBoosts['today-action-family'] = Math.max(priorityBoosts['today-action-family'] || 0, 4);
  }

  if (
    activeTypes.has(BRAIN_MEMORY_TYPES.recurringWeekendDrift)
    && isWeekendDay(todayDayId)
    && state !== 'open'
  ) {
    relevantTypes.push(BRAIN_MEMORY_TYPES.recurringWeekendDrift);
    priorityBoosts['today-action-family'] = Math.max(priorityBoosts['today-action-family'] || 0, 4);
  }

  const metadata = buildSurfaceMetadata(memory, relevantTypes);

  return {
    ...metadata,
    status: relevantTypes.length || suppressRecurringPattern ? 'applied' : 'inactive',
    preferredActionFamily,
    priorityBoosts,
    suppressRecurringPattern,
    suppressedMemoryPatternType: suppressRecurringPattern ? recurringMemoryType : '',
    confidenceCap: guidance.confidenceCap || '',
    canInfluenceGuidance: relevantTypes.length > 0 || suppressRecurringPattern,
    canTriggerTargetChangeAlone: false,
  };
}

function getTodayPriorityBoost(lineId = '', priorityBoosts = {}) {
  if (Object.prototype.hasOwnProperty.call(priorityBoosts, lineId)) {
    return Number(priorityBoosts[lineId] || 0);
  }
  if (lineId.startsWith('today-template-suggestion')) {
    return Number(priorityBoosts['today-template-suggestion'] || 0);
  }
  return 0;
}

export function applyTodayMemoryGuidanceToLines(lines = [], memoryGuidance = null) {
  if (!memoryGuidance?.canInfluenceGuidance) return lines;

  return (Array.isArray(lines) ? lines : []).map((line) => {
    if (!line?.id) return line;
    const priorityBoost = getTodayPriorityBoost(line.id, memoryGuidance.priorityBoosts || {});
    if (!priorityBoost) return line;

    return {
      ...line,
      priority: Number(line.priority || 0) + priorityBoost,
      confidence: memoryGuidance.confidenceCap || line.confidence,
      memoryInfluenced: true,
      memoryPatternTypes: memoryGuidance.memoryPatternTypes,
      evidenceIds: uniqueStrings([...(line.evidenceIds || []), ...(memoryGuidance.memoryEvidenceIds || [])]),
      signalIds: uniqueStrings([...(line.signalIds || []), ...(memoryGuidance.memorySignalIds || [])]),
      brainEvidence: memoryGuidance.memoryEvidence || [],
      brainSignals: memoryGuidance.memorySignals || [],
      evidence: {
        ...(line.evidence || {}),
        memoryPatternTypes: memoryGuidance.memoryPatternTypes,
        memoryEvidenceIds: memoryGuidance.memoryEvidenceIds,
        memorySignalIds: memoryGuidance.memorySignalIds,
      },
    };
  });
}

function getInsightMemoryTypes(card = {}) {
  const types = [];
  if (card.id === 'insights-weekend-pattern') types.push(BRAIN_MEMORY_TYPES.recurringWeekendDrift);
  if (card.id === 'insights-calories') types.push(BRAIN_MEMORY_TYPES.recurringCalorieOvershoot);
  if (card.id === 'insights-protein-adherence') types.push(BRAIN_MEMORY_TYPES.recurringProteinMiss);
  if (card.id === 'insights-logging-consistency' || card.id === 'insights-trust') {
    types.push(BRAIN_MEMORY_TYPES.recurringLoggingGap);
  }
  if (card.id === 'insights-pattern-clean') {
    types.push(BRAIN_MEMORY_TYPES.stableTargetExecution, BRAIN_MEMORY_TYPES.consistentProteinExecution);
  }
  if (card.id === 'insights-macro-balance') {
    types.push(BRAIN_MEMORY_TYPES.recurringProteinMiss, BRAIN_MEMORY_TYPES.recurringFatCrowding);
  }
  if (card.id === 'insights-adaptive-outlook') {
    types.push(BRAIN_MEMORY_TYPES.recurringLoggingGap, BRAIN_MEMORY_TYPES.recurringCalorieOvershoot);
  }
  if (card.id === 'insights-recurring-pattern') {
    const recurringType = getMemoryTypeForRecurringPattern(card.patternType);
    if (recurringType) types.push(recurringType);
  }
  return uniqueStrings(types);
}

function getInsightPriorityBoost(card = {}, activeTypes = new Set()) {
  const matching = getInsightMemoryTypes(card).filter((type) => activeTypes.has(type));
  if (!matching.length) return 0;

  return matching.reduce((boost, type) => {
    if (type === BRAIN_MEMORY_TYPES.recurringWeekendDrift) return Math.max(boost, 10);
    if (type === BRAIN_MEMORY_TYPES.recurringFatCrowding) return Math.max(boost, 9);
    if (type === BRAIN_MEMORY_TYPES.recurringProteinMiss) return Math.max(boost, 8);
    if (type === BRAIN_MEMORY_TYPES.recurringLoggingGap) return Math.max(boost, 8);
    if (type === BRAIN_MEMORY_TYPES.recurringCalorieOvershoot) return Math.max(boost, 6);
    if (type === BRAIN_MEMORY_TYPES.stableTargetExecution) return Math.max(boost, 4);
    if (type === BRAIN_MEMORY_TYPES.consistentProteinExecution) return Math.max(boost, 3);
    return boost;
  }, 0);
}

function shouldSuppressResolvedInsight(card = {}, resolvedTypes = new Set()) {
  if (card.id === 'insights-weekend-pattern') {
    return resolvedTypes.has(BRAIN_MEMORY_TYPES.recurringWeekendDrift);
  }
  if (card.id === 'insights-recurring-pattern') {
    const recurringType = getMemoryTypeForRecurringPattern(card.patternType);
    return Boolean(recurringType && resolvedTypes.has(recurringType));
  }
  return false;
}

export function applyInsightsMemoryGuidanceToCards(cards = [], memory = null) {
  const guidance = resolveBrainMemoryGuidance(memory);
  const activeTypes = new Set(guidance.activePatternTypes || []);
  const resolvedTypes = new Set(guidance.resolvedPatternTypes || []);

  return (Array.isArray(cards) ? cards : [])
    .filter(Boolean)
    .filter((card) => !shouldSuppressResolvedInsight(card, resolvedTypes))
    .map((card) => {
      const matchingTypes = getInsightMemoryTypes(card).filter((type) => activeTypes.has(type));
      const priorityBoost = getInsightPriorityBoost(card, activeTypes);
      if (!matchingTypes.length || !priorityBoost) return card;

      const metadata = buildSurfaceMetadata(memory, matchingTypes);
      const historyConfidenceIsCapped = matchingTypes.includes(BRAIN_MEMORY_TYPES.recurringLoggingGap);
      return {
        ...card,
        score: Number(card.score || 0) + priorityBoost,
        confidence: historyConfidenceIsCapped ? 'low' : card.confidence,
        memoryInfluenced: true,
        memoryPatternTypes: metadata.memoryPatternTypes,
        evidenceIds: uniqueStrings([...(card.evidenceIds || []), ...metadata.memoryEvidenceIds]),
        signalIds: uniqueStrings([...(card.signalIds || []), ...metadata.memorySignalIds]),
        brainEvidence: metadata.memoryEvidence,
        brainSignals: metadata.memorySignals,
        evidence: {
          ...(card.evidence || {}),
          memoryPatternTypes: metadata.memoryPatternTypes,
          memoryEvidenceIds: metadata.memoryEvidenceIds,
          memorySignalIds: metadata.memorySignalIds,
        },
      };
    });
}

export function getRecommendationMemorySupport({ memory = null, recommendationType = '' } = {}) {
  const requestedTypes = RECOMMENDATION_MEMORY_TYPES[recommendationType] || [];
  const guidance = resolveBrainMemoryGuidance(memory);
  const activeTypes = new Set(guidance.activePatternTypes || []);
  const supportingTypes = requestedTypes.filter((type) => activeTypes.has(type));
  const metadata = buildSurfaceMetadata(memory, supportingTypes);

  return {
    ...metadata,
    recommendationType,
    supported: supportingTypes.length > 0,
    canTriggerTargetChangeAlone: false,
  };
}
