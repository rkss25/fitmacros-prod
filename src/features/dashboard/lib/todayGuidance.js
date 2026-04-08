import { analyzeTodaySurface } from '../../../core/engine/publicRuntime';

export function buildTodayGuidanceCards({
  totals = {},
  activeTarget = null,
  todayEntriesCount = 0,
  templates = [],
} = {}) {
  return analyzeTodaySurface({
    totals,
    activeTarget,
    todayEntriesCount,
    templates,
  });
}
