import { Activity, Flame, Gauge, TrendingUp } from 'lucide-react';

import { typography } from '../../../../styles/typography';

export const HERO_CARD_HEIGHT = 220;
export const HERO_CHART_FRAME_HEIGHT = 112;
export const HERO_DONUT_SIZE = 120;
export const HERO_CALORIES_ACCENT = 'var(--calories-widget-accent, #f59e0b)';

export function clampPercent(value, max = 150) {
  return Math.max(0, Math.min(Math.round(Number(value) || 0), max));
}

export function formatSignedCalories(value) {
  const safeValue = Math.round(Number(value) || 0);
  if (safeValue === 0) return 'On target';
  return `${Math.abs(safeValue)} kcal ${safeValue > 0 ? 'remaining' : 'over'}`;
}

export function getAdherenceTone(percent) {
  const safePercent = clampPercent(percent, 200);

  if (safePercent === 0) {
    return {
      label: 'No data',
      color: 'var(--text-muted)',
      background: 'color-mix(in srgb, var(--text) 6%, transparent)',
    };
  }

  if (safePercent >= 90 && safePercent <= 110) {
    return {
      label: 'Good',
      color: 'var(--success, #16a34a)',
      background: 'color-mix(in srgb, var(--success, #16a34a) 12%, transparent)',
    };
  }

  if ((safePercent >= 75 && safePercent < 90) || (safePercent > 110 && safePercent <= 125)) {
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
  if (title === 'Calorie History' || title === 'Calorie Trend') return Activity;
  return TrendingUp;
}

export function getLoggingStreak(historyDays = [], targetDayId) {
  const historyMap = new Map(
    (historyDays || []).map((item) => [String(item?.dayId || ''), item]),
  );

  const resolvedTargetDayId = String(targetDayId || new Date().toISOString().slice(0, 10)).trim()
    || new Date().toISOString().slice(0, 10);

  function hasLogged(summary) {
    if (!summary) return false;
    const totals = summary?.totals || {};
    return Number(totals.kcal || 0) > 0;
  }

  if (!hasLogged(historyMap.get(resolvedTargetDayId))) {
    return 0;
  }

  let streak = 0;
  let cursor = new Date(`${resolvedTargetDayId}T12:00:00`);

  while (!Number.isNaN(cursor.getTime())) {
    const dayId = cursor.toISOString().slice(0, 10);
    if (!hasLogged(historyMap.get(dayId))) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export const heroCardStyles = Object.freeze({
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-3)',
    minHeight: HERO_CARD_HEIGHT,
    height: HERO_CARD_HEIGHT,
  },
  headerRow: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 'var(--space-2)',
  },
  titleRow: {
    display: 'inline-flex',
    alignItems: 'center',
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
    color: 'var(--text-muted)',
    background: 'color-mix(in srgb, var(--text) 6%, transparent)',
    flexShrink: 0,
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
  metricGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 'var(--space-2)',
  },
  metricCard: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 4,
    minWidth: 0,
    minHeight: 46,
    padding: '8px 10px',
    borderRadius: 'var(--radius-md)',
    background: 'color-mix(in srgb, var(--text) 5%, transparent)',
  },
  metricLabel: {
    ...typography.miniCardLabel,
  },
  metricValueRow: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 4,
    minWidth: 0,
    flexWrap: 'wrap',
  },
  metricValue: {
    fontSize: 'var(--type-size-label)',
    lineHeight: 1,
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--text)',
    letterSpacing: '-0.01em',
  },
  metricUnit: {
    fontSize: '10px',
    lineHeight: 1,
    fontWeight: 'var(--font-weight-medium)',
    color: 'var(--text-muted)',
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
