import {
  buildEngineProjectionScenarioState,
  buildEngineProjectionSimulationOutput,
} from '../../core/engine/indexPublic';

export function buildProjectionScenarioState({ profile = {}, target = null }) {
  return buildEngineProjectionScenarioState({ profile, target });
}

export function simulateNutritionScenario(rawInput = {}, historyDays = []) {
  return buildEngineProjectionSimulationOutput({ ...rawInput, historyDays });
}
