import { buildEngineHistoryInsights } from '../behavior/behavior';
import { analyzeInsightsSurface } from '../surfaceAnalysisModules/insights';
import { analyzeTodaySurface } from '../surfaceAnalysisModules/today';

export const ENGINE_SURFACE_ROLES = Object.freeze({
  today: Object.freeze({
    id: 'today',
    label: 'Today',
    intent: 'immediate_action',
    owns: Object.freeze(['remaining_macros', 'same_day_guidance', 'template_fit']),
    description: 'Immediate action for the active day.',
  }),
  insights: Object.freeze({
    id: 'insights',
    label: 'Insights',
    intent: 'range_analysis',
    owns: Object.freeze(['range_patterns', 'coverage_confidence', 'trend_quality']),
    description: 'Range analysis over logged days and selected coverage.',
  }),
  projection: Object.freeze({
    id: 'projection',
    label: 'Projection',
    intent: 'scenario_planning',
    owns: Object.freeze(['scenario_targets', 'estimated_impact', 'planning_tradeoffs']),
    description: 'Scenario planning without rewriting saved targets.',
  }),
  history: Object.freeze({
    id: 'history',
    label: 'History',
    intent: 'evidence_review',
    owns: Object.freeze(['saved_daily_totals', 'adjustment_evidence', 'range_totals']),
    description: 'Evidence review and logged-day adjustment support.',
  }),
});

function getSurfaceRole(surface = '') {
  return ENGINE_SURFACE_ROLES[surface] || Object.freeze({
    id: surface || 'unknown',
    label: surface || 'Unknown',
    intent: 'unknown',
    owns: Object.freeze([]),
    description: '',
  });
}

function getEngineContext(engineOutput = null) {
  return engineOutput?.context || engineOutput?.contract?.context || {};
}

function buildBaseSurfaceModel(surface, { engineOutput = null, context = null } = {}) {
  const role = getSurfaceRole(surface);

  return {
    surface,
    role,
    intent: role.intent,
    owns: role.owns,
    context: context || getEngineContext(engineOutput),
    source: 'core-engine',
  };
}

export function buildTodaySurfacePresentation(input = {}) {
  const cards = analyzeTodaySurface(input);

  return {
    ...buildBaseSurfaceModel('today', input),
    cards,
    guidanceCards: cards,
    primaryItems: cards,
  };
}

export function buildInsightsSurfacePresentation(input = {}) {
  const cards = analyzeInsightsSurface(input);

  return {
    ...buildBaseSurfaceModel('insights', input),
    cards,
    smartCards: cards,
    primaryItems: cards,
  };
}

export function buildHistorySurfacePresentation(input = {}) {
  const insights = buildEngineHistoryInsights(input);

  return {
    ...buildBaseSurfaceModel('history', input),
    insights,
    summary: insights,
    primaryItems: insights,
  };
}

export function buildProjectionSurfacePresentation({ engineOutput = null, scenario = {}, savedProfile = {}, historyDays = [] } = {}) {
  return {
    ...buildBaseSurfaceModel('projection', { engineOutput }),
    scenario,
    savedProfile,
    historyDays,
    engineOutput,
    guidance: engineOutput?.presentation?.guidance || {},
    smartInsights: engineOutput?.presentation?.smartInsights || [],
    recommendations: engineOutput?.recommendations || {},
    primaryItems: engineOutput?.presentation?.smartInsights || [],
  };
}

export function buildEngineSurfacePresentation(surface, input = {}) {
  if (surface === 'today') return buildTodaySurfacePresentation(input);
  if (surface === 'insights') return buildInsightsSurfacePresentation(input);
  if (surface === 'history') return buildHistorySurfacePresentation(input);
  if (surface === 'projection') return buildProjectionSurfacePresentation(input);
  return buildBaseSurfaceModel(surface, input);
}
