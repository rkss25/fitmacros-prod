import { addDaysToDayKey, getTodayKey, isIsoDayKey } from '../../../lib/utils/date.js';

export const BRAIN_COACHING_WINDOW_DAYS = 30;

function getDayKey(day = null) {
  return String(day?.dayId || day?.date || '').trim();
}

export function buildBrainCoachingWindow(todayKey = getTodayKey()) {
  const resolvedTodayKey = isIsoDayKey(todayKey) ? todayKey : getTodayKey();
  const startDate = addDaysToDayKey(
    resolvedTodayKey,
    -(BRAIN_COACHING_WINDOW_DAYS - 1)
  );

  return {
    startDate,
    endDate: resolvedTodayKey,
    days: BRAIN_COACHING_WINDOW_DAYS,
    source: 'canonical_brain_coaching_window',
  };
}

export function filterDaysToBrainCoachingWindow(
  dailyLogs = [],
  window = buildBrainCoachingWindow()
) {
  const startDate = String(window?.startDate || '').trim();
  const endDate = String(window?.endDate || '').trim();

  return (Array.isArray(dailyLogs) ? dailyLogs : [])
    .filter((day) => {
      const dayKey = getDayKey(day);
      return Boolean(
        dayKey
        && (!startDate || dayKey >= startDate)
        && (!endDate || dayKey <= endDate)
      );
    })
    .sort((left, right) => getDayKey(right).localeCompare(getDayKey(left)));
}
