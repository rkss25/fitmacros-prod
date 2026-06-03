import { DASHBOARD_CHART_COLORS } from '../../../components/ui/charts/chartTheme';
import {
  buildEngineInsightsHighlightCards,
  buildEngineInsightsTrendCards,
} from '../../../core/engine/indexPublic';

const INSIGHTS_CONSISTENCY_COLOR = '#6366F1';
const INSIGHTS_ADHERENCE_COLOR = '#14B8A6';

function getTrendCardColor(id) {
  if (id === 'calorie-trend-chart') {
    return DASHBOARD_CHART_COLORS.calories;
  }

  if (id === 'macro-intake-trend-chart' || id === 'macro-split-trend-chart') {
    return 'var(--accent)';
  }

  if (id === 'macro-adherence-chart') {
    return 'var(--accent)';
  }

  if (id === 'consistency-adherence-chart') {
    return 'var(--accent)';
  }

  if (id === 'weight-analysis-chart') {
    return DASHBOARD_CHART_COLORS.calories;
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

  if (id === 'fat') {
    return DASHBOARD_CHART_COLORS.fat;
  }

  if (id === 'calories' || id === 'intake') {
    return DASHBOARD_CHART_COLORS.calories;
  }

  if (id === 'burn') {
    return 'var(--accent)';
  }

  if (id === 'balance') {
    return 'var(--accent)';
  }

  if (id === 'projected') {
    return DASHBOARD_CHART_COLORS.calories;
  }

  if (id === 'status') {
    return 'var(--text-muted)';
  }

  if (id === 'consistency') {
    return INSIGHTS_CONSISTENCY_COLOR;
  }

  if (id === 'adherence') {
    return INSIGHTS_ADHERENCE_COLOR;
  }

  return null;
}

function decorateFooterItem(item) {
  if (!item || typeof item !== 'object') return item;

  const dotColor = item.dotColor || getMacroColor(item.colorKey || item.key);

  return {
    ...item,
    dotColor,
  };
}

function decorateTrendCard(card) {
  if (!card || typeof card !== 'object') {
    return card;
  }

  const shouldShowFooterMarkers = card.id !== 'weight-analysis-chart';

  return {
    ...card,
    color: getTrendCardColor(card.id),
    footerItems: Array.isArray(card.footerItems)
      ? card.footerItems.map((item) => (
        shouldShowFooterMarkers ? decorateFooterItem(item) : { ...item, dotColor: '' }
      ))
      : [],
  };
}

export function buildInsightsTrendCards(input = {}) {
  return buildEngineInsightsTrendCards(input).map(decorateTrendCard);
}

export function buildInsightsHighlightCards(input = {}) {
  return buildEngineInsightsHighlightCards(input);
}

export const insightsChartColors = Object.freeze({
  calories: DASHBOARD_CHART_COLORS.calories,
  protein: DASHBOARD_CHART_COLORS.protein,
  carbs: DASHBOARD_CHART_COLORS.carbs,
  fat: DASHBOARD_CHART_COLORS.fat,
  consistency: INSIGHTS_CONSISTENCY_COLOR,
  adherence: INSIGHTS_ADHERENCE_COLOR,
  burn: 'var(--accent)',
  balance: 'var(--accent)',
  projected: DASHBOARD_CHART_COLORS.calories,
});
