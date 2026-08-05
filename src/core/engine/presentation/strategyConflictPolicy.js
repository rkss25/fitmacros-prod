import { BRAIN_STRATEGY_OBJECTIVES } from '../strategy/strategyTypes.js';

const OBJECTIVE_FAMILIES = Object.freeze({
  [BRAIN_STRATEGY_OBJECTIVES.repairTargetSetup]: 'target_review',
  [BRAIN_STRATEGY_OBJECTIVES.improveLoggingConsistency]: 'logging',
  [BRAIN_STRATEGY_OBJECTIVES.evaluateCalorieIncrease]: 'target_review',
  [BRAIN_STRATEGY_OBJECTIVES.evaluateCalorieDecrease]: 'target_review',
  [BRAIN_STRATEGY_OBJECTIVES.reviewTargetAlignment]: 'target_review',
  [BRAIN_STRATEGY_OBJECTIVES.stabilizeCurrentTargets]: 'stability',
  [BRAIN_STRATEGY_OBJECTIVES.stabilizeWeekendExecution]: 'weekend',
  [BRAIN_STRATEGY_OBJECTIVES.protectProteinExecution]: 'protein',
  [BRAIN_STRATEGY_OBJECTIVES.reduceFatCrowding]: 'fat',
  [BRAIN_STRATEGY_OBJECTIVES.reduceCalorieOvershoot]: 'calories',
  [BRAIN_STRATEGY_OBJECTIVES.preserveConsistentExecution]: 'stability',
});

const FAMILY_KEYWORDS = Object.freeze({
  target_review: ['target', 'adjustment', 'alignment'],
  logging: ['logging', 'coverage', 'complete day'],
  stability: ['steady', 'stable', 'consistency'],
  weekend: ['weekend'],
  protein: ['protein'],
  fat: ['fat crowding', 'fat target'],
  calories: ['calorie overshoot', 'above target', 'calorie target'],
});

function normalizeList(value) {
  return Array.isArray(value) ? value.filter(Boolean).map(String) : [];
}

export function getStrategySemanticFamily(strategy = null) {
  return OBJECTIVE_FAMILIES[strategy?.primaryObjective] || '';
}

function cardMatchesFamily(card = null, family = '') {
  if (!family || !card || card.strategyOwned) return false;
  if (card.semanticFamily === family) return true;

  const haystack = `${card.id || ''} ${card.title || ''} ${card.description || ''}`.toLowerCase();
  return (FAMILY_KEYWORDS[family] || []).some((keyword) => haystack.includes(keyword));
}

function hasTraceOverlap(strategyCard = null, analysisCard = null) {
  const strategyTrace = new Set([
    ...normalizeList(strategyCard?.evidenceIds),
    ...normalizeList(strategyCard?.signalIds),
  ]);
  const analysisTrace = [
    ...normalizeList(analysisCard?.evidenceIds),
    ...normalizeList(analysisCard?.signalIds),
  ];

  return analysisTrace.some((id) => strategyTrace.has(id));
}

function isRecommendationOwnedDuplicate(card = null) {
  const id = String(card?.id || '').toLowerCase();
  return Boolean(
    card?.recommendationOwned
    || id.includes('adaptive-outlook')
    || id.includes('target-alignment')
    || id.includes('logging-coverage')
  );
}

function isIndependentWarning(card = null, traceOverlap = false) {
  const tone = String(card?.tone || '').trim().toLowerCase();
  return ['warning', 'danger', 'critical'].includes(tone) && !traceOverlap;
}

export function harmonizeStrategyAndAnalysisCards({
  strategy = null,
  strategyCards = [],
  analysisCards = [],
} = {}) {
  const family = getStrategySemanticFamily(strategy);
  const primaryStrategyCard = (strategyCards || []).find((card) => card?.isSummary)
    || (strategyCards || [])[0]
    || null;
  const suppressedAnalysisCards = [];
  const retainedAnalysisCards = [];

  (analysisCards || []).forEach((card) => {
    const familyMatch = cardMatchesFamily(card, family);
    const traceOverlap = hasTraceOverlap(primaryStrategyCard, card);
    const preserveWarning = isIndependentWarning(card, traceOverlap);
    const shouldSuppress = Boolean(
      familyMatch
      && !preserveWarning
      && (traceOverlap || isRecommendationOwnedDuplicate(card))
    );

    if (shouldSuppress) {
      suppressedAnalysisCards.push({
        id: String(card?.id || ''),
        family,
        reason: traceOverlap
          ? 'strategy_analysis_trace_overlap'
          : 'strategy_recommendation_duplicate',
      });
    } else {
      retainedAnalysisCards.push(card);
    }
  });

  return {
    cards: [...(strategyCards || []), ...retainedAnalysisCards],
    retainedAnalysisCards,
    suppressedAnalysisCards,
    diagnostics: {
      strategyFamily: family,
      suppressedCount: suppressedAnalysisCards.length,
      suppressedIds: suppressedAnalysisCards.map((item) => item.id).filter(Boolean),
      reasons: [...new Set(suppressedAnalysisCards.map((item) => item.reason))],
    },
  };
}
