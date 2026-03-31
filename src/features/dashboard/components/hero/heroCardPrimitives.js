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
