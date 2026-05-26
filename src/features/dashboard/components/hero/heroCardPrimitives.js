import { appIcons } from '../../../../components/ui/appIcons';

import {
  computeEngineStrictAdherencePercent,
  getEngineLoggingStreak,
  getMetricStatus,
} from '../../../../core/engine/indexPublic';

import { DASHBOARD_CHART_COLORS } from '../../lib/chartTheme';
import { addDaysToDayKey, getTodayKey, getWeekdayFromDayKey } from '../../../../lib/utils/date';

export const HERO_CHART_FRAME_HEIGHT = 132;
export const HERO_CHART_NO_FOOTER_FRAME_HEIGHT = 176;
export const HERO_DONUT_SIZE = 96;
export const HERO_CARD_HEIGHT = 186;
export const HERO_EMPTY_TRACK_COLOR = DASHBOARD_CHART_COLORS.emptyTrack;
export const HERO_DONUT_CENTER = HERO_DONUT_SIZE / 2;

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function clampPercent(value, max = 150) {
  return Math.max(0, Math.min(Math.round(Number(value) || 0), max));
}

export function computeStrictAdherencePercent(actual, target) {
  return computeEngineStrictAdherencePercent(actual, target);
}

export function formatSignedCalories(value) {
  const safeValue = Math.round(Number(value) || 0);
  if (safeValue === 0) return 'On target';
  return `${Math.abs(safeValue)} kcal ${safeValue > 0 ? 'remaining' : 'over'}`;
}

export function getAdherenceTone(percent) {
  const safePercent = clampPercent(percent, 100);

  if (safePercent === 0) {
    return {
      label: 'No data',
      color: 'var(--text-muted)',
      background: 'color-mix(in srgb, var(--text) 6%, transparent)',
    };
  }

  if (safePercent >= 90) {
    return {
      label: 'Good',
      color: 'var(--success, #16a34a)',
      background: 'color-mix(in srgb, var(--success, #16a34a) 12%, transparent)',
    };
  }

  if (safePercent >= 75) {
    return {
      label: 'Caution',
      color: 'var(--warning, #ca8a04)',
      background: 'color-mix(in srgb, var(--warning, #ca8a04) 12%, transparent)',
    };
  }

  return {
    label: 'Poor',
    color: 'var(--danger, #dc2626)',
    background: 'color-mix(in srgb, var(--danger, #dc2626) 12%, transparent)',
  };
}

export function getCalorieTone(actual, target) {
  return getMetricStatus({ actual, target });
}

export function getHeroTitleIcon(title) {
  if (title === 'Calories') return appIcons.dashboard.hero.calories;
  if (title === 'Macro Adherence') return appIcons.dashboard.hero.adherence;
  if (title === 'Calorie Trend' || title === 'Calorie History') return appIcons.dashboard.hero.activity;
  return appIcons.dashboard.hero.progress;
}

export function buildLocalLastSevenDayKeys() {
  const todayKey = getTodayKey();
  return Array.from({ length: 7 }, (_, index) => {
    const dayKey = addDaysToDayKey(todayKey, index - 6);
    return {
      dayId: dayKey,
      label: WEEKDAY_LABELS[getWeekdayFromDayKey(dayKey)] || '',
      isToday: dayKey === todayKey,
    };
  });
}

// ─── Smart range — full resolution with sparse labels ────────────────────────
//
// Used by CalorieHistoryHeroCard and MacroTrendHeroCard when mode='range',
// and by the Calorie Summary / Protein Tracker insight cards.
//
// Returns ALL raw days as individual chart points so Recharts renders a
// smooth, fully-resolved curve and tooltip fires on every single day.
//
// Only 7 "representative" days carry a non-empty label — these are the
// evenly-spaced bucket midpoints. All other days get label:''. The X axis
// shows exactly 7 readable tick labels regardless of period length.

const BUCKET_COUNT = 7;

function bucketLabel(firstDayId, lastDayId) {
  if (!firstDayId) return '';
  const [y1, m1, d1] = firstDayId.split('-').map(Number);
  const [y2, m2, d2] = (lastDayId || firstDayId).split('-').map(Number);
  const start    = new Date(y1, m1 - 1, d1);
  const end      = new Date(y2, m2 - 1, d2);
  const spanMs   = end - start;
  const spanDays = Math.round(spanMs / 86400000) + 1;
  const mid      = new Date(start.getTime() + spanMs / 2);
  if (spanDays <= 1)   return WEEKDAY_LABELS[start.getDay()] || '';
  if (spanDays <= 13)  return mid.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  if (spanDays < 300)  return mid.toLocaleDateString(undefined, { month: 'short' });
  return String(mid.getFullYear());
}

function dayTooltipLabel(dayId) {
  if (!dayId) return '';
  const [y, m, d] = dayId.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function buildSmartRangeDays(historyDays = [], targetKcal = 0) {
  const sorted = [...historyDays]
    .filter((d) => d?.dayId)
    .sort((a, b) => (a.dayId < b.dayId ? -1 : 1));

  if (!sorted.length) return [];

  const THRESHOLD = 0.15;
  const todayKey  = getTodayKey();
  const total     = sorted.length;

  // Determine which day indices carry a visible X-axis label.
  // We pick exactly BUCKET_COUNT evenly-spaced representative days.
  const labelledDayIds = new Set();
  if (total <= BUCKET_COUNT) {
    // All days get a label when there are 7 or fewer
    sorted.forEach((d) => labelledDayIds.add(String(d.dayId)));
  } else {
    // Pick the midpoint of each evenly-sized bucket
    for (let i = 0; i < BUCKET_COUNT; i++) {
      const startIdx = Math.floor((i / BUCKET_COUNT) * total);
      const endIdx   = Math.floor(((i + 1) / BUCKET_COUNT) * total) - 1;
      const slice    = sorted.slice(startIdx, endIdx + 1);
      const firstId  = String(slice[0]?.dayId || '');
      const lastId   = String(slice[slice.length - 1]?.dayId || firstId);
      // Store both firstId and lastId so bucketLabel can compute the right text,
      // keyed to firstId so we can look it up per-day below.
      labelledDayIds.add(firstId + '|' + lastId);
    }
  }

  // Build a lookup: dayId → axis label text
  const labelMap = new Map();
  if (total <= BUCKET_COUNT) {
    sorted.forEach((item) => {
      const dayId = String(item.dayId || '').trim();
      const [y, m, d] = dayId.split('-').map(Number);
      labelMap.set(dayId, WEEKDAY_LABELS[new Date(y, m - 1, d).getDay()] || '');
    });
  } else {
    for (const entry of labelledDayIds) {
      const [firstId, lastId] = entry.split('|');
      labelMap.set(firstId, bucketLabel(firstId, lastId));
    }
  }

  // Return every raw day as an individual point.
  // label is non-empty only for the 7 representative days.
  return sorted.map((item) => {
    const dayId    = String(item.dayId || '').trim();
    const kcal     = Math.round(Number(item.totals?.kcal    || 0));
    const proteinG = Number(item.totals?.proteinG || 0);
    const carbsG   = Number(item.totals?.carbsG   || 0);
    const fatG     = Number(item.totals?.fatG     || 0);
    const onTarget = targetKcal > 0 && kcal > 0
      && Math.abs(kcal - targetKcal) / targetKcal <= THRESHOLD;

    return {
      dayId,
      label:        labelMap.get(dayId) || '',   // non-empty for 7 rep days only
      tooltipLabel: dayTooltipLabel(dayId),       // always the full date for tooltip
      kcal,
      onTarget,
      isToday:  dayId === todayKey,
      proteinG,
      carbsG,
      fatG,
    };
  });
}

export function getLoggingStreak(historyDays = []) {
  return getEngineLoggingStreak(historyDays, getTodayKey());
}
