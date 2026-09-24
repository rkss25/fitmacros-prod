import { buildTodaySurfacePresentation } from '../../../core/engine/indexPublic';

export function buildTodayGuidanceModel({
  totals = {},
  activeTarget = null,
  todayEntriesCount = 0,
  templates = [],
  historyDays = [],
  todayDayId = /** @type {string | null} */ (null),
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
  });
}

export function buildTodayGuidanceCards(input = {}) {
  return buildTodayGuidanceModel(input).guidanceCards;
}
