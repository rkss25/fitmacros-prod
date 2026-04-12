import { getTodayKey } from '../../../lib/utils/date';
import { buildEngineProjectionGuidanceInput } from '../../../core/engine/indexPublic';
import { runProjectionGuidanceEngine } from '../../../core/engine/publicRuntime';

export function buildProjectionGuidanceInput({ scenario = {}, savedProfile = {} } = {}) {
  return buildEngineProjectionGuidanceInput({
    scenario,
    savedProfile,
    todayKey: getTodayKey(),
  });
}

export function buildProjectionGuidanceEngineOutput({ scenario = {}, savedProfile = {}, historyDays = [] } = {}) {
  return runProjectionGuidanceEngine({
    scenario,
    savedProfile,
    historyDays,
    todayKey: getTodayKey(),
  });
}
