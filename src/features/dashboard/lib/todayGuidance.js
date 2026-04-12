import { analyzeTodaySurface } from '../../../core/engine/publicRuntime';

export function buildTodayGuidanceCards({
  totals = {},
  activeTarget = null,
  todayEntriesCount = 0,
  templates = [],
  historyDays = [],
  todayDayId = null,
} = {}) {
  return analyzeTodaySurface({
    totals,
    activeTarget,
    todayEntriesCount,
    templates,
    historyDays,
    todayDayId,
  });
}
