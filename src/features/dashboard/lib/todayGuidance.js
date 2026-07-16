import { buildTodaySurfacePresentation } from '../../../core/engine/indexPublic';

export function buildTodayGuidanceCards({
  totals = {},
  activeTarget = null,
  todayEntriesCount = 0,
  templates = [],
  historyDays = [],
  todayDayId = null,
  engineOutput = null,
} = {}) {
  return buildTodaySurfacePresentation({
    totals,
    activeTarget,
    todayEntriesCount,
    templates,
    historyDays,
    todayDayId,
    engineOutput,
  }).guidanceCards;
}
