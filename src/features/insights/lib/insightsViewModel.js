import { DASHBOARD_CHART_COLORS } from '../../dashboard/lib/chartTheme';
import {
  buildEngineInsightsHighlightCards,
  buildEngineInsightsTrendCards,
} from '../../../core/engine/indexPublic';

function getTrendCardColor(id) {
  if (id === 'calorie-trend-chart') {
    return DASHBOARD_CHART_COLORS.calories;
  }

  if (id === 'protein-trend-chart') {
    return DASHBOARD_CHART_COLORS.protein;
  }

  if (id === 'logging-trend-chart') {
    return DASHBOARD_CHART_COLORS.adherence;
  }

  return null;
}

function getMacroColor(id) {
  if (id === 'protein') {
    return DASHBOARD_CHART_COLORS.protein;
  }

  if (id === 'carbs') {
    return DASHBOARD_CHART_COLORS.carbs;
  }

  return DASHBOARD_CHART_COLORS.fat;
}

function decorateTrendCard(card) {
  if (!card || typeof card !== 'object') {
    return card;
  }

  if (card.id === 'macro-split-chart') {
    return {
      ...card,
      data: Array.isArray(card.data)
        ? card.data.map((item) => ({
            ...item,
            color: getMacroColor(item.id),
          }))
        : [],
    };
  }

  return {
    ...card,
    color: getTrendCardColor(card.id),
  };
}

export function buildInsightsTrendCards(input = {}) {
  return buildEngineInsightsTrendCards(input).map(decorateTrendCard);
}

export function buildInsightsHighlightCards(input = {}) {
  return buildEngineInsightsHighlightCards(input);
}
