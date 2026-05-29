import { buildInsightsSurfacePresentation } from '../../../core/engine/indexPublic';

export function buildInsightsAnalysisCards(input = {}) {
  return buildInsightsSurfacePresentation(input).smartCards;
}
