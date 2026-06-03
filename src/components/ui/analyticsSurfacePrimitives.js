import { typography } from '../../styles/typography';

export const ANALYTICS_HERO_CARD_MIN_HEIGHT = 186;
export const ANALYTICS_WIDGET_CARD_MIN_HEIGHT = 146;

export const analyticsSectionStyles = Object.freeze({
  section: {
    display: 'grid',
    gap: 10,
  },
  headerRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
});

export const analyticsWidgetChromeStyles = Object.freeze({
  topRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  topMeta: {
    display: 'inline-flex',
    alignItems: 'baseline',
    gap: 6,
  },
  labelWrap: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    minWidth: 0,
  },
  iconWrap: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 14,
    height: 14,
    lineHeight: 0,
    transform: 'translateY(-2.5px)',
    flexShrink: 0,
  },
  label: {
    ...typography.helper,
    fontSize: '11px',
    color: 'var(--text-secondary)',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 22,
    padding: '0 8px',
    borderRadius: 999,
    border: '1px solid var(--divider)',
    fontSize: '10px',
    lineHeight: 1,
    fontWeight: 'var(--font-weight-regular)',
    whiteSpace: 'nowrap',
  },
  chartWrap: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 72,
  },
  textStack: {
    display: 'grid',
    gap: 2,
  },
  primaryText: {
    fontSize: '11px',
    lineHeight: 1.35,
    fontWeight: 'var(--font-weight-regular)',
    color: 'var(--text-primary)',
  },
  secondaryText: {
    fontSize: '11px',
    lineHeight: 1.3,
    fontWeight: 'var(--font-weight-regular)',
    color: 'var(--text-secondary)',
  },
});

export function getAnalyticsWidgetSlotStyle(columns, isDragging = false) {
  return {
    display: 'grid',
    gap: 8,
    minHeight: ANALYTICS_WIDGET_CARD_MIN_HEIGHT,
    flex: `0 0 calc((100% - ${(columns - 1) * 12}px) / ${columns})`,
    cursor: 'grab',
    opacity: isDragging ? 0.58 : 1,
  };
}

export function getAnalyticsWidgetPlaceholderStyle(columns) {
  return {
    display: 'grid',
    gap: 8,
    minHeight: ANALYTICS_WIDGET_CARD_MIN_HEIGHT,
    flex: `0 0 calc((100% - ${(columns - 1) * 12}px) / ${columns})`,
    appearance: 'none',
    borderRadius: 'var(--radius-lg)',
    border: '1px dashed color-mix(in srgb, var(--divider) 72%, transparent)',
    background: 'color-mix(in srgb, var(--main-background) 92%, transparent)',
    color: 'var(--text-soft-ui)',
    alignItems: 'center',
    justifyItems: 'center',
    cursor: 'pointer',
  };
}

export function getAnalyticsPlaceholderButtonStyle(minHeight = ANALYTICS_HERO_CARD_MIN_HEIGHT) {
  return {
    display: 'block',
    width: '100%',
    minHeight,
    height: '100%',
    padding: 0,
    margin: 0,
    appearance: 'none',
    border: 'none',
    background: 'transparent',
    color: 'inherit',
    textAlign: 'inherit',
    cursor: 'pointer',
  };
}

export function getAnalyticsPlaceholderCardStyle(minHeight = ANALYTICS_HERO_CARD_MIN_HEIGHT) {
  return {
    display: 'grid',
    minHeight,
    height: '100%',
    borderStyle: 'dashed',
    borderColor: 'color-mix(in srgb, var(--divider) 76%, transparent)',
    background: 'color-mix(in srgb, var(--main-background) 60%, transparent)',
  };
}

export function getAnalyticsPlaceholderBodyStyle(minHeight = ANALYTICS_HERO_CARD_MIN_HEIGHT) {
  return {
    minHeight,
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
  };
}

export const analyticsPlaceholderChromeStyles = Object.freeze({
  copyBlock: {
    display: 'grid',
    gap: 8,
    alignItems: 'center',
    justifyItems: 'center',
  },
  copy: {
    maxWidth: 220,
    fontSize: 'var(--type-size-label)',
    lineHeight: 'var(--line-height-body)',
    fontWeight: 'var(--font-weight-regular)',
    color: 'var(--text-muted)',
  },
  action: {
    fontSize: '11px',
    lineHeight: 1.2,
    fontWeight: 'var(--font-weight-medium)',
    color: 'var(--text)',
  },
});
