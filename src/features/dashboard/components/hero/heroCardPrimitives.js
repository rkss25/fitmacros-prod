import { Activity, Flame, Gauge, TrendingUp } from 'lucide-react';

import { typography } from '../../../../styles/typography';
import { DASHBOARD_CHART_COLORS } from '../../lib/chartTheme';
import { addDaysToDayKey, getTodayKey, getWeekdayFromDayKey } from '../../../../lib/utils/date';

export const HERO_CHART_FRAME_HEIGHT = 112;
export const HERO_DONUT_SIZE = 96;
export const HERO_CARD_HEIGHT = 186;
export const HERO_EMPTY_TRACK_COLOR = DASHBOARD_CHART_COLORS.emptyTrack;
export const HERO_DONUT_CENTER = HERO_DONUT_SIZE / 2;

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function clampPercent(value, max = 150) {
  return Math.max(0, Math.min(Math.round(Number(value) || 0), max));
}

export function computeStrictAdherencePercent(actual, target) {
  const safeActual = Number(actual || 0);
  const safeTarget = Number(target || 0);

  if (!safeTarget) return 0;

  const deviation = Math.abs(safeActual - safeTarget) / safeTarget;
  return Math.max(0, Math.min(100, Math.round(100 - deviation * 100)));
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
  const safeActual = Number(actual || 0);
  const safeTarget = Number(target || 0);

  if (!safeTarget) {
    return {
      label: 'Set target',
      color: 'var(--text-muted)',
      background: 'color-mix(in srgb, var(--text) 6%, transparent)',
    };
  }

  const deviation = Math.abs(safeActual - safeTarget) / safeTarget;

  if (deviation <= 0.05) {
    return {
      label: 'On target',
      color: 'var(--success, #16a34a)',
      background: 'color-mix(in srgb, var(--success, #16a34a) 12%, transparent)',
    };
  }

  if (deviation <= 0.1) {
    return {
      label: 'Close',
      color: 'var(--warning, #ca8a04)',
      background: 'color-mix(in srgb, var(--warning, #ca8a04) 12%, transparent)',
    };
  }

  if (deviation <= 0.2) {
    return {
      label: 'Moderate',
      color: 'var(--orange, #ea580c)',
      background: 'color-mix(in srgb, var(--orange, #ea580c) 12%, transparent)',
    };
  }

  return {
    label: 'Off track',
    color: 'var(--danger, #dc2626)',
    background: 'color-mix(in srgb, var(--danger, #dc2626) 12%, transparent)',
  };
}

export function getHeroTitleIcon(title) {
  if (title === 'Calories') return Flame;
  if (title === 'Macro Adherence') return Gauge;
  if (title === 'Calorie Trend' || title === 'Calorie History') return Activity;
  return TrendingUp;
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
  const loggedDayIds = new Set(
    (historyDays || [])
      .filter((day) => Number(day?.entryCount || 0) > 0 && String(day?.dayId || '').trim())
      .map((day) => String(day.dayId).trim()),
  );

  const todayKey = getTodayKey();
  if (!loggedDayIds.has(todayKey)) return 0;

  let streak = 0;
  let cursor = todayKey;

  while (cursor && loggedDayIds.has(cursor)) {
    streak += 1;
    cursor = addDaysToDayKey(cursor, -1);
  }

  return streak;
}

export const heroCardStyles = Object.freeze({
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-3)',
    minHeight: HERO_CARD_HEIGHT,
    height: '100%',
  },
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'var(--space-2)',
  },
  titleRow: {
    display: 'inline-flex',
    alignItems: 'baseline',
    gap: 6,
    minWidth: 0,
  },
  titleIcon: {
    width: 16,
    height: 16,
    borderRadius: 999,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 0,
    color: 'var(--text-muted)',
    background: 'color-mix(in srgb, var(--text) 6%, transparent)',
    flexShrink: 0,
    transform: 'translateY(-2.5px)',
  },
  title: {
    fontSize: 'var(--type-size-label)',
    lineHeight: 'var(--line-height-tight)',
    fontWeight: 'var(--font-weight-semibold)',
    letterSpacing: '-0.01em',
    color: 'var(--text)',
  },
  tonePill: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 22,
    padding: '0 8px',
    borderRadius: 999,
    fontSize: '10px',
    fontWeight: 'var(--font-weight-semibold)',
    letterSpacing: '0.01em',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
  helperText: {
    ...typography.helper,
    color: 'var(--text-muted)',
  },
  primaryValue: {
    fontSize: 'clamp(26px, 6.5vw, 36px)',
    lineHeight: 1,
    letterSpacing: '-0.04em',
    fontWeight: 'var(--font-weight-bold)',
    color: 'var(--text)',
  },
  primaryUnit: {
    fontSize: 'var(--type-size-caption)',
    fontWeight: 'var(--font-weight-medium)',
    color: 'var(--text-muted)',
    lineHeight: 1,
  },
  secondaryValue: {
    fontSize: '18px',
    lineHeight: 1,
    letterSpacing: '-0.02em',
    fontWeight: 'var(--font-weight-bold)',
    color: 'var(--text)',
  },
  compactFooter: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  compactFooterChip: {
    display: 'inline-flex',
    alignItems: 'baseline',
    gap: 4,
    padding: '7px 9px',
    borderRadius: 'var(--radius-md)',
    background: 'color-mix(in srgb, var(--text) 5%, transparent)',
  },
  compactFooterLabel: {
    ...typography.miniCardLabel,
  },
  compactFooterValue: {
    fontSize: 'var(--type-size-label)',
    lineHeight: 1,
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--text)',
    letterSpacing: '-0.01em',
  },
  compactFooterUnit: {
    fontSize: '10px',
    lineHeight: 1,
    fontWeight: 'var(--font-weight-medium)',
    color: 'var(--text-muted)',
  },
});
