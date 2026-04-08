import { buildEngineInsightsRules } from '../../../core/engine/indexPublic';

export function buildInsightsRules({
  historyDays = [],
  activeTarget = null,
  range = null,
} = {}) {
  return buildEngineInsightsRules({
    historyDays,
    activeTarget,
    range,
  });
}
