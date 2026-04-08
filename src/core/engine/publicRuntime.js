import { runCoreEngine } from './index';
import { analyzeInsightsSurface, analyzeTodaySurface, buildEngineProjectionGuidanceInput } from './indexPublic';

export { runCoreEngine };

export function runProjectionGuidanceEngine({ scenario = {}, savedProfile = {}, todayKey } = {}) {
  const input = buildEngineProjectionGuidanceInput({ scenario, savedProfile, todayKey });
  return runCoreEngine(input);
}

export { analyzeTodaySurface, analyzeInsightsSurface };
