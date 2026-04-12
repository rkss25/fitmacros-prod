import { runCoreEngine } from './index';
import { analyzeInsightsSurface, analyzeTodaySurface, buildEngineProjectionGuidanceInput } from './indexPublic';

export { runCoreEngine };

export function runProjectionGuidanceEngine({ scenario = {}, savedProfile = {}, historyDays = [], todayKey } = {}) {
  const input = buildEngineProjectionGuidanceInput({ scenario, savedProfile, todayKey, historyDays });
  return runCoreEngine(input);
}

export { analyzeTodaySurface, analyzeInsightsSurface };
