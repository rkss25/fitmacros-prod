import { buildInsightsSurfacePresentation } from '../../../core/engine/indexPublic';

export function buildInsightsAnalysisModel(input = {}) {
  return buildInsightsSurfacePresentation(input);
}

export function buildInsightsAnalysisCards(input = {}) {
  return buildInsightsAnalysisModel(input).smartCards;
}
