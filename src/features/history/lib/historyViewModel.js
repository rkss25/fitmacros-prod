import {
  buildEngineHistoryAdjustmentDraft,
  buildEngineHistoryBaseTotals,
  buildEngineHistoryInsights,
  getEngineHistoryRecommendedCalories,
} from '../../../core/engine/indexPublic';

export function buildEmptyHistoryAdjustmentDraft() {
  return {
    proteinG: '',
    carbsG: '',
    fatG: '',
    kcal: '',
  };
}

export function normalizeHistoryAdjustmentDraft(form = {}) {
  return {
    kcal: Number(form.kcal || 0),
    proteinG: Number(form.proteinG || 0),
    carbsG: Number(form.carbsG || 0),
    fatG: Number(form.fatG || 0),
  };
}

export function buildHistoryInsightsModel({
  historyDays = [],
  activeTarget = null,
  range = null,
} = {}) {
  return buildEngineHistoryInsights({
    historyDays,
    activeTarget,
    range,
  });
}

export function buildHistoryExpandedBaseTotals(entries = []) {
  return buildEngineHistoryBaseTotals({
    entries,
  });
}

export function buildHistoryAdjustmentDraftModel({
  targetTotals = null,
  baseTotals = null,
} = {}) {
  return buildEngineHistoryAdjustmentDraft({
    targetTotals,
    baseTotals,
  });
}

export function getHistoryRecommendedCalories(form = {}) {
  return getEngineHistoryRecommendedCalories(form);
}
